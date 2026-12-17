<script lang="ts">
  import { onMount, onDestroy, tick } from 'svelte';
  import { get } from 'svelte/store';
  import Button from '../Button/Button.svelte';
  import Card from '../Card/Card.svelte';
  import Input from '../Input/Input.svelte';
  import Progress from '../Progress/Progress.svelte';
  import { pauseAllConfirmationTimers } from './timers';
  import type {
    HITLAction,
    HITLAskForTextExtraAction,
    HITLExtraAction,
    HITLProperties,
    HITLQuestion,
    HITLQuestionAnswer,
    HITLResponse,
    HITLSection
  } from './properties';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  // What an extra action or an answer adds to the settled event;
  // confirm/cancel add nothing.
  type HITLSettleDetail = { value?: string; message?: string; answers?: HITLQuestionAnswer[] };

  /**
   * Human-in-the-loop approval card: the assistant wants to run an action and the
   * person approves or cancels it. Unless disabled, a countdown sweeps across the
   * confirm button and auto-approves when it completes; interacting with any
   * HITL pauses every sibling's countdown.
   */
  let {
    confirmationId,
    title,
    description,
    sections,
    details,
    functionArguments,
    hiddenKeys,
    onconfirm: onconfirmProp,
    onConfirm: onConfirmLegacy,
    confirmLabel = 'Confirm',
    confirmDisabled = false,
    cancelLabel = 'Cancel',
    showCancel = true,
    showConfirm = true,
    showEmptyParameters = true,
    countdownSeconds = 10,
    expiresAt,
    autoCancelSeconds = 0,
    isMicMuted = false,
    // The resolver this replaced defaulted to null, and the call sites test for
    // exactly null before awaiting it.
    onmictoggle: onmictoggleProp,
    onMicToggle: onMicToggleLegacy,
    isHistoryMode = false,
    initialState = null,
    approvedIcon,
    rejectedIcon,
    badgeLabel = 'ACTION',
    approvedLabel = 'Approved',
    autoApprovedLabel = 'Completed',
    rejectedLabel = 'Action halted',
    expiredLabel = 'Action timed out',
    testId,
    confirmTestId,
    cancelTestId,
    completionTestId,
    completionTextTestId,
    actions,
    questions,
    answerOnSelect = false,
    questionsSettleAs = 'approved',
    sendAnswersLabel = 'Send answers',
    optionClasses,
    selectedOptionClasses,
    children,
    classes
  }: HITLProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onconfirm = $derived(
    resolveDeprecatedProp('HITL', 'onConfirm', 'onconfirm', onConfirmLegacy, onconfirmProp)
  );
  const onmictoggle = $derived(
    resolveDeprecatedProp(
      'HITL',
      'onMicToggle',
      'onmictoggle',
      onMicToggleLegacy,
      onmictoggleProp
    ) ?? null
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onconfirm, onmictoggle);
  });

  const DEFAULT_HIDDEN_KEYS = [
    'action',
    'userhasconfirmed',
    'confirmed',
    'userid',
    'sessionid',
    'timestamp'
  ];

  let isProcessing = $state(false);
  let localResponse = $state<HITLResponse | null>(null);
  let countdownActive = $state(false);
  // Seeded from the prop; startCountdown re-seeds it on every (re)start.
  // svelte-ignore state_referenced_locally
  let timeRemaining = $state(countdownSeconds);
  // svelte-ignore state_referenced_locally
  let countdownDuration = $state(countdownSeconds);
  let relativeDeadline: number | null = null;
  let countdownDeadline: number | null = null;
  let countdownInterval: ReturnType<typeof setInterval> | null = null;
  let autoCancelTimeout: ReturnType<typeof setTimeout> | null = null;
  let originalMicState: boolean | null = null;
  let initialMicToggle: Promise<void> | null = null;

  // Expiry from the caller takes precedence, including during a live request.
  // History mode renders the settled state from props; live mode from local state.
  // A history card with no initialState renders as expired rather than falling
  // through to the pending interactive card — a replayed card must never be able
  // to fire onconfirm.
  const userResponse = $derived.by((): HITLResponse | null => {
    if (initialState?.status === 'EXPIRED') {
      return 'expired';
    }
    if (isHistoryMode) {
      if (initialState === null) {
        return 'expired';
      }
      return initialState.approved === true ? 'approved' : 'rejected';
    }
    return localResponse;
  });
  const isCompleted = $derived(userResponse !== null);
  const isApproved = $derived(userResponse === 'approved' || userResponse === 'auto-approved');
  const elapsedTime = $derived(Math.max(0, countdownDuration - timeRemaining));
  const approvalBlocked = (action: HITLAction): boolean => action !== 'rejected' && confirmDisabled;

  const completionText = $derived(
    userResponse === 'auto-approved'
      ? autoApprovedLabel
      : userResponse === 'approved'
        ? approvedLabel
        : userResponse === 'expired'
          ? expiredLabel
          : rejectedLabel
  );

  const stopCountdown = (): void => {
    if (countdownInterval !== null) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    countdownActive = false;
  };

  const clearAutoCancel = (): void => {
    if (autoCancelTimeout !== null) {
      clearTimeout(autoCancelTimeout);
      autoCancelTimeout = null;
    }
  };

  const restoreMicState = async (): Promise<void> => {
    // An elapsed deadline may decide in the same mount that starts auto-mute.
    // Finish that call and flush its controlled prop before restoring it.
    if (initialMicToggle !== null) {
      await initialMicToggle;
      await tick();
      initialMicToggle = null;
    }
    // Consume restoration before awaiting: a failed decision may be retried
    // before the caller has updated isMicMuted, but must not toggle twice.
    const stateToRestore = originalMicState;
    originalMicState = null;
    if (onmictoggle !== null && stateToRestore !== null && isMicMuted !== stateToRestore) {
      try {
        await onmictoggle();
      } catch {
        // Mic restoration is best-effort; a failure must not block the decision.
      }
    }
  };

  // Latched by the first decision path (click, countdown, auto-cancel) BEFORE its
  // await, so a second path cannot also run restoreMicState — two restorations
  // toggle the mic back to the wrong state, since the isMicMuted prop cannot have
  // updated in between.
  let decisionPending = false;

  const settle = async (action: HITLAction, detail: HITLSettleDetail = {}): Promise<void> => {
    // The controlled state may have changed while mic restoration was pending.
    if (isCompleted || approvalBlocked(action)) {
      if (approvalBlocked(action)) {
        decisionPending = false;
      }
      return;
    }
    try {
      await onconfirm?.({
        confirmationId,
        action,
        approved: action !== 'rejected',
        // Only the keys that were set, so a plain confirm/cancel event keeps
        // exactly its old three-key shape.
        ...(typeof detail.value === 'string' ? { value: detail.value } : {}),
        ...(typeof detail.message === 'string' ? { message: detail.message } : {}),
        ...(Array.isArray(detail.answers) ? { answers: detail.answers } : {})
      });
      // Only publish success after the handoff succeeds. History/expiry updates
      // received during the request remain authoritative.
      if (!isCompleted && !approvalBlocked(action)) {
        localResponse = action;
      } else if (approvalBlocked(action)) {
        decisionPending = false;
      }
    } catch {
      // The decision failed to hand off; release the card for another attempt.
      decisionPending = false;
    }
  };

  const decide = async (action: HITLAction, detail: HITLSettleDetail = {}): Promise<void> => {
    if (decisionPending || isCompleted || approvalBlocked(action)) {
      return;
    }
    decisionPending = true;
    isProcessing = true;
    try {
      await restoreMicState();
      if (approvalBlocked(action)) {
        decisionPending = false;
        return;
      }
      await settle(action, detail);
    } finally {
      isProcessing = false;
    }
  };

  const startCountdown = (): void => {
    if (confirmDisabled) {
      return;
    }
    countdownActive = true;
    const now = Date.now();
    // Relative duration is anchored once; rerenders must not extend it. An
    // explicit absolute expiry remains live while this timer is running.
    relativeDeadline ??= now + countdownSeconds * 1000;
    const updateCountdown = (): void => {
      // A sibling card's interaction pauses this countdown on its next tick.
      if (
        countdownSeconds <= 0 ||
        confirmDisabled ||
        isHistoryMode ||
        isCompleted ||
        get(pauseAllConfirmationTimers)
      ) {
        stopCountdown();
        return;
      }
      const currentTime = Date.now();
      const nextDeadline =
        typeof expiresAt === 'number' && Number.isFinite(expiresAt)
          ? expiresAt
          : (relativeDeadline ?? now);
      if (nextDeadline !== countdownDeadline) {
        countdownDeadline = nextDeadline;
        countdownDuration = Math.max(0, (nextDeadline - currentTime) / 1000);
      }
      timeRemaining = Math.max(0, (nextDeadline - currentTime) / 1000);
      if (timeRemaining <= 0) {
        stopCountdown();
        void decide('auto-approved');
      }
    };
    updateCountdown();
    if (countdownActive) {
      countdownInterval = setInterval(updateCountdown, 100);
    }
  };

  // Any interaction pauses this card's own countdown and every sibling's.
  const pauseTimers = (): void => {
    pauseAllConfirmationTimers.set(true);
    stopCountdown();
    clearAutoCancel();
  };

  const interact = async (action: HITLAction, detail: HITLSettleDetail = {}): Promise<void> => {
    if (approvalBlocked(action)) {
      return;
    }
    pauseTimers();
    await decide(action, detail);
  };

  // The 'ask-for-text' action whose reply box is open, if any. While set, the
  // box replaces the action row.
  let replyAction = $state<HITLAskForTextExtraAction | null>(null);
  let replyText = $state('');
  const canSendReply = $derived(replyText.trim().length > 0 && !isProcessing);

  // A side action never settles the card, so `onconfirm` never fires for it.
  // 'decision' settles immediately; 'ask-for-text' settles once text is sent.
  // All three count as interacting with the card.
  const selectExtraAction = (action: HITLExtraAction): void => {
    if (decisionPending || isProcessing || isCompleted) {
      return;
    }
    if (action.kind === 'decision') {
      void interact(action.settleAs, { value: action.value });
      return;
    }
    pauseTimers();
    if (action.kind === 'ask-for-text') {
      replyText = '';
      replyAction = action;
      return;
    }
    action.onSelect();
  };

  const sendReply = (): void => {
    const text = replyText.trim();
    if (replyAction === null || text.length === 0) {
      return;
    }
    void decide(replyAction.settleAs, { value: replyAction.value, message: text });
  };

  const closeReply = (): void => {
    replyAction = null;
    replyText = '';
  };

  // Picks per question, by index.
  let picks = $state<string[][]>([]);
  const questionList = $derived(questions ?? []);
  // A single-select question needs no Send when answerOnSelect settles it on
  // click, so Send exists only if something is left to collect.
  const settlesOnClick = (question: HITLQuestion): boolean =>
    answerOnSelect && question.multiSelect !== true;
  const showSendAnswers = $derived(
    questionList.length > 0 && questionList.some((question) => !settlesOnClick(question))
  );
  const canSendAnswers = $derived(
    !isProcessing &&
      questionList.every(
        (question, index) => settlesOnClick(question) || (picks[index] ?? []).length > 0
      )
  );

  const answerFor = (question: HITLQuestion, picked: string[]): HITLQuestionAnswer => ({
    ...(typeof question.header === 'string' ? { header: question.header } : {}),
    question: question.question,
    picks: picked
  });

  const pickOption = (questionIndex: number, label: string): void => {
    const question = questionList.at(questionIndex);
    if (decisionPending || isProcessing || isCompleted || typeof question !== 'object') {
      return;
    }
    if (settlesOnClick(question)) {
      void interact(questionsSettleAs, { answers: [answerFor(question, [label])] });
      return;
    }
    pauseTimers();
    const current = picks[questionIndex] ?? [];
    const has = current.includes(label);
    const next =
      question.multiSelect === true
        ? has
          ? current.filter((picked) => picked !== label)
          : [...current, label]
        : has
          ? []
          : [label];
    picks = questionList.map((_, index) => (index === questionIndex ? next : (picks[index] ?? [])));
  };

  const sendAnswers = (): void => {
    if (!canSendAnswers) {
      return;
    }
    void interact(questionsSettleAs, {
      answers: questionList.map((question, index) => answerFor(question, picks[index] ?? []))
    });
  };

  onMount(() => {
    if (isHistoryMode) {
      return;
    }
    if (onmictoggle !== null) {
      originalMicState = isMicMuted;
      if (!isMicMuted) {
        try {
          // Preserve the existing synchronous mount invocation. Only the
          // decision waits for its result and the controlled prop update.
          initialMicToggle = Promise.resolve(onmictoggle()).catch(() => {
            // Auto-mute is best-effort; settlement still follows a failed call.
          });
        } catch {
          initialMicToggle = Promise.resolve();
        }
      }
    }
    pauseAllConfirmationTimers.set(false);
    if (countdownSeconds > 0) {
      if (!confirmDisabled) {
        startCountdown();
      }
    } else if (autoCancelSeconds > 0) {
      autoCancelTimeout = setTimeout(() => {
        void decide('rejected');
      }, autoCancelSeconds * 1000);
    }
  });

  onDestroy(() => {
    stopCountdown();
    clearAutoCancel();
  });

  const titleCase = (key: string): string => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, (character) => character.toUpperCase());
  };

  const formatValue = (value: unknown, indentLevel: number): string => {
    const indent = '  '.repeat(indentLevel);
    if (value === null) {
      return '';
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed || trimmed === '-') {
        return '';
      }
      if (trimmed === '*') {
        return 'All';
      }
      return trimmed.replace(/\s+/g, ' ');
    }
    if (typeof value === 'number') {
      return value.toString();
    }
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    if (Array.isArray(value)) {
      return value
        .map((item) => {
          if (typeof item === 'object' && item !== null) {
            return formatValue(item, indentLevel + 1);
          }
          return `${indent}• ${formatValue(item, 0)}`;
        })
        .filter((line) => line)
        .join('\n');
    }
    if (typeof value === 'object') {
      const entries = Object.entries(value);
      if (entries.length === 0) {
        return '{}';
      }
      return entries
        .map(([key, nested]) => {
          const readableKey = titleCase(String(key));
          if (typeof nested === 'object' && nested !== null && !Array.isArray(nested)) {
            return `${indent}${readableKey}:\n${formatValue(nested, indentLevel + 1)}`;
          }
          const formatted = formatValue(nested, indentLevel + 1);
          return formatted ? `${indent}${readableKey}: ${formatted}` : '';
        })
        .filter((line) => line)
        .join('\n');
    }
    return JSON.stringify(value);
  };

  const formatArguments = (args: Record<string, unknown>): HITLSection[] => {
    const hidden = (hiddenKeys ?? DEFAULT_HIDDEN_KEYS).map((key) => key.toLowerCase());
    const built: HITLSection[] = [];
    for (const [key, value] of Object.entries(args)) {
      if (hidden.includes(key.toLowerCase()) || value === null) {
        continue;
      }
      const wildcardKey = key
        .replace(/([A-Z])/g, ' $1')
        .trim()
        .replace(/\btype\b/gi, '')
        .trim();
      const formatted =
        typeof value === 'string' && value.trim() === '*'
          ? `All ${wildcardKey}s`
          : formatValue(value, 0);
      if (formatted.trim()) {
        built.push({ label: key.replace(/([A-Z])/g, ' $1').trim(), value: formatted });
      }
    }
    return built;
  };

  // What a card with nothing to list shows. A card that asks questions already
  // has content of its own, and showEmptyParameters={false} opts a card out
  // explicitly. `children` is deliberately NOT a reason to hide it: it is a
  // pre-existing prop, so treating it as one would silently change the output
  // of every existing children-only consumer -- including one whose children
  // snippet renders nothing yet (e.g. gated on its own internal state), which
  // is exactly the "No parameters" case this placeholder exists for.
  const emptyParameters = $derived<HITLSection[]>(
    questionList.length > 0 || !showEmptyParameters
      ? []
      : [{ label: 'PARAMETERS', value: 'No parameters' }]
  );

  const parameterSections = $derived.by((): HITLSection[] => {
    if (sections && sections.length > 0) {
      return sections;
    }
    if (functionArguments && Object.keys(functionArguments).length > 0) {
      const formatted = formatArguments(functionArguments);
      return formatted.length > 0 ? formatted : emptyParameters;
    }
    return emptyParameters;
  });
</script>

<div
  class="hitl {classes ?? ''}"
  data-confirmation-id={confirmationId}
  data-pw={typeof testId === 'string' ? testId : null}
  testID={typeof testId === 'string' ? testId : null}
>
  <Card
    cssVars={{
      '--card-background': 'var(--hitl-background, #ffffff)',
      '--card-border': 'var(--hitl-border, 1px solid #e4e4e7)',
      '--card-border-radius': 'var(--hitl-border-radius, 0.5rem)',
      '--card-content-padding': 'var(--hitl-padding, 1.25rem)',
      '--card-overflow': 'visible',
      '--card-width': '100%'
    }}
  >
    <div class="confirmation-header">
      <span class="badge">{badgeLabel}</span>
      <span class="title" data-pw={testId && `${testId}-title`}>{title}</span>
    </div>

    <div class="header-border"></div>

    {#if typeof description === 'string' && description.length > 0}
      <p class="description" data-pw={testId && `${testId}-description`}>{description}</p>
    {/if}

    <div class="confirmation-body">
      {#if typeof details === 'function'}
        <div class="rich-details">
          {@render details()}
        </div>
      {:else}
        {#each parameterSections as section, sectionIndex (sectionIndex)}
          <div class="params">
            <span class="parameter-label">{section.label}</span>
            <span class="parameter-value">{section.value}</span>
          </div>
        {/each}
      {/if}

      {#if isCompleted && userResponse !== null}
        <div
          class="completion"
          data-pw={completionTestId ?? (testId && `${testId}-completion`) ?? null}
        >
          <span class="completion-icon" class:halted={!isApproved} aria-hidden="true">
            {#if isApproved}
              {#if approvedIcon}
                {@render approvedIcon()}
              {:else}
                <svg viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="9" stroke="currentColor" stroke-width="1.5" />
                  <path
                    d="M6 10.2l2.6 2.6L14 7.4"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              {/if}
            {:else if rejectedIcon}
              {@render rejectedIcon()}
            {:else}
              <svg viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="currentColor" stroke-width="1.5" />
                <path d="M6 10h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            {/if}
          </span>
          <span
            class="completion-text"
            class:halted={!isApproved}
            data-pw={completionTextTestId ?? (testId && `${testId}-completion-text`) ?? null}
          >
            {completionText}
          </span>
        </div>
      {:else}
        {#if children}
          <div class="extra-content">
            {@render children()}
          </div>
        {/if}
        {#if questionList.length > 0}
          <div class="questions">
            {#each questionList as question, questionIndex (questionIndex)}
              <div
                class="question"
                role="group"
                aria-label={question.header ?? question.question}
                data-pw={testId && `${testId}-question-${questionIndex}`}
              >
                {#if typeof question.header === 'string'}
                  <span class="question-header">{question.header}</span>
                {/if}
                <span class="question-text">{question.question}</span>
                <div class="question-options">
                  {#each question.options as option, optionIndex (option.label)}
                    {@const picked = (picks[questionIndex] ?? []).includes(option.label)}
                    <Button
                      variant="secondary"
                      text={option.label}
                      title={option.description}
                      {...settlesOnClick(question) ? {} : { ariaPressed: picked }}
                      enable={!isProcessing}
                      classes={[optionClasses, picked ? selectedOptionClasses : '']
                        .filter((value) => typeof value === 'string' && value.length > 0)
                        .join(' ')}
                      testId={testId && `${testId}-question-${questionIndex}-option-${optionIndex}`}
                      onclick={() => pickOption(questionIndex, option.label)}
                    />
                  {/each}
                </div>
              </div>
            {/each}
          </div>
        {/if}
        {#if replyAction !== null}
          <div class="reply-box" data-pw={testId && `${testId}-reply`}>
            <Input
              bind:value={replyText}
              placeholder={replyAction.placeholder ?? ''}
              ariaLabel={replyAction.ariaLabel ?? replyAction.label}
              autofocus
              useTextArea={replyAction.multiline === true}
              autoResize={replyAction.multiline === true}
              rows={3}
              minRows={3}
              maxRows={10}
              testId={testId && `${testId}-reply-input`}
              onkeydown={(event) => {
                // One line: Enter sends. Multiline: Enter is a newline and
                // Ctrl/Cmd+Enter sends.
                const sends =
                  replyAction?.multiline === true ? event.metaKey || event.ctrlKey : true;
                if (event.key === 'Enter' && sends) {
                  event.preventDefault();
                  sendReply();
                }
              }}
            />
            <div class="action-buttons">
              <div class="cancel-button">
                <Button
                  variant="secondary"
                  text={replyAction.backLabel ?? 'Back'}
                  enable={!isProcessing}
                  testId={testId && `${testId}-reply-back`}
                  onclick={closeReply}
                />
              </div>
              <div class="confirm-button">
                <Button
                  text={replyAction.submitLabel ?? 'Send'}
                  classes={replyAction.submitClasses}
                  enable={canSendReply}
                  testId={testId && `${testId}-reply-send`}
                  onclick={sendReply}
                />
              </div>
            </div>
          </div>
        {:else}
          <div class="action-buttons">
            {#if showCancel}
              <div class="cancel-button">
                <Button
                  variant="secondary"
                  text={cancelLabel}
                  enable={!isProcessing}
                  testId={cancelTestId ?? (testId && `${testId}-cancel`)}
                  onclick={() => interact('rejected')}
                />
              </div>
            {/if}
            {#each actions ?? [] as action, index (action.testId ?? `${index}-${action.label}`)}
              <div class="extra-action-button">
                <Button
                  variant="secondary"
                  text={action.label}
                  enable={!isProcessing}
                  testId={action.testId ?? (testId && `${testId}-action-${index}`)}
                  classes={action.classes}
                  ariaLabel={action.ariaLabel}
                  onclick={() => selectExtraAction(action)}
                />
              </div>
            {/each}
            {#if showSendAnswers}
              <div class="confirm-button">
                <Button
                  text={sendAnswersLabel}
                  enable={canSendAnswers}
                  testId={testId && `${testId}-send-answers`}
                  onclick={sendAnswers}
                />
              </div>
            {/if}
            {#if showConfirm}
              <div class="confirm-button">
                {#if countdownActive && !confirmDisabled}
                  <div class="progress-anchor">
                    <Progress value={elapsedTime} max={countdownDuration} />
                  </div>
                {/if}
                <Button
                  text={confirmLabel}
                  enable={!isProcessing && !confirmDisabled}
                  testId={confirmTestId ?? (testId && `${testId}-confirm`)}
                  onclick={() => interact('approved')}
                />
              </div>
            {/if}
          </div>
        {/if}
      {/if}
    </div>
  </Card>
</div>

<style>
  .hitl {
    position: relative;
    width: 100%;
    max-width: var(--hitl-max-width, 100%);
    margin: var(--hitl-margin, 0);
    animation: hitl-slide-in var(--hitl-slide-in-animation-duration, var(--motion-duration, 0.3s))
      var(--hitl-slide-in-animation-easing, var(--motion-easing, ease-out)) forwards;
    contain: layout style;
  }

  .confirmation-header {
    display: flex;
    flex-direction: column;
    gap: var(--hitl-header-gap, 2px);
    margin-bottom: var(--hitl-header-margin-bottom, 0.75rem);
  }

  .badge {
    font-size: var(--hitl-badge-font-size, 0.6875rem);
    font-weight: var(--hitl-badge-font-weight, 600);
    letter-spacing: var(--hitl-badge-letter-spacing, 0.06em);
    color: var(--hitl-badge-color, #595959);
    text-transform: uppercase;
  }

  .title {
    font-size: var(--hitl-title-font-size, 1rem);
    font-weight: var(--hitl-title-font-weight, 600);
    color: var(--hitl-title-color, #1f1f23);
  }

  .header-border {
    height: 1px;
    background-color: var(--hitl-divider-color, #e4e4e7);
  }

  .description {
    margin: 0;
    padding: var(--hitl-description-padding, 0.25rem 0);
    font-size: var(--hitl-description-font-size, 0.8125rem);
    line-height: var(--hitl-description-line-height, inherit);
    color: var(--hitl-description-color, #5c5c5c);
  }

  .confirmation-body {
    display: flex;
    flex-direction: column;
    gap: var(--hitl-content-gap, 1rem);
    margin-top: var(--hitl-content-margin-top, 0.75rem);
  }

  .params {
    display: flex;
    flex-direction: column;
    gap: var(--hitl-param-gap, 0.25rem);
  }

  .rich-details {
    min-width: 0;
    width: 100%;
  }

  .parameter-label {
    font-size: var(--hitl-param-label-font-size, 0.6875rem);
    font-weight: var(--hitl-param-label-font-weight, 600);
    letter-spacing: var(--hitl-param-label-letter-spacing, 0.04em);
    color: var(--hitl-param-label-color, #595959);
    word-spacing: var(--hitl-param-label-word-spacing, normal);
    text-transform: uppercase;
  }

  .parameter-value {
    white-space: pre-line;
    overflow-wrap: break-word;
    font-size: var(--hitl-param-value-font-size, 0.875rem);
    line-height: var(--hitl-param-value-line-height, 1.4);
    color: var(--hitl-param-value-color, #1f1f23);
    word-spacing: var(--hitl-param-value-word-spacing, normal);
    /* Capitalize suits prose values; a command or a path has to read verbatim,
       so the consumer can turn it off. */
    text-transform: var(--hitl-param-value-text-transform, capitalize);
  }

  /* Rendered only when `children` is supplied; the flex gap on
     .confirmation-body already spaces it from the params above and the
     action-buttons row below, so no default-behavior change when it's absent. */
  .extra-content {
    width: 100%;
  }

  /* The question and reply rules are written down the structure they live in
     (.confirmation-body > ...), so a class of the same name that a consumer passes through
     `classes`, which lands on the root, cannot match them. */
  .confirmation-body > .questions {
    display: flex;
    flex-direction: column;
    gap: var(--hitl-questions-gap, 0.75rem);
  }

  .questions > .question {
    display: flex;
    flex-direction: column;
    gap: var(--hitl-question-gap, 0.375rem);
  }

  /* Same voice as the parameter blocks above: the header reads like a
     parameter label, the question like its value. */
  .question > .question-header {
    font-size: var(--hitl-param-label-font-size, 0.6875rem);
    font-weight: var(--hitl-param-label-font-weight, 600);
    letter-spacing: var(--hitl-param-label-letter-spacing, 0.04em);
    color: var(--hitl-param-label-color, #595959);
    text-transform: uppercase;
  }

  .question > .question-text {
    font-size: var(--hitl-param-value-font-size, 0.875rem);
    line-height: var(--hitl-param-value-line-height, 1.4);
    color: var(--hitl-param-value-color, #1f1f23);
  }

  .question > .question-options {
    display: flex;
    flex-wrap: wrap;
    gap: var(--hitl-question-options-gap, 0.5rem);
  }

  .confirmation-body > .reply-box {
    display: flex;
    flex-direction: column;
    gap: var(--hitl-reply-gap, 0.5rem);
    width: 100%;
    --input-container-width: 100%;
  }

  /* Wraps so a narrow card (a phone, a chat column) puts the buttons that do not
     fit on their own line instead of running past the card. Each wrapper is
     `flex: 1`, and its automatic minimum is its button's text width, so a row
     that fits is laid out exactly as before; one that does not breaks between
     buttons and the ones on a short line grow to fill it. `.hitl` is
     `contain: layout`, so an overflowing button here would be invisible to the
     page's own scrollWidth and unreachable by scrolling. The wrapping itself comes from the
     zero-specificity rule below, so --hitl-buttons-wrap: nowrap still turns it off. */
  .action-buttons {
    display: flex;
    gap: var(--hitl-buttons-gap, 0.75rem);
    width: 100%;
  }

  /* Zero specificity, so a consumer's own flex-wrap rule for the row keeps winning. The default
     wraps, because a row that does not fit otherwise runs past the card; a row that fits is laid
     out exactly as before. Set --hitl-buttons-wrap: nowrap to keep the single line. */
  :where(.action-buttons) {
    flex-wrap: var(--hitl-buttons-wrap, wrap);
  }

  .cancel-button,
  .confirm-button,
  .extra-action-button {
    flex: 1;
    position: relative;
    --button-width: 100%;
  }

  /* The countdown sweep: a transparent Progress stretched over the confirm
     button whose bar darkens what is underneath as it advances. */
  .progress-anchor {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    border-radius: var(--hitl-border-radius, 0.5rem);
    overflow: hidden;
    --progress-track-background: transparent;
    --progress-bar-background: transparent;
    /* Named so a consumer can reach it. HITL sets the Progress child's token
       directly, which beats anything declared at :root, so a `<sui-hitl>`
       consumer had no way to slow or stop the countdown sweep -- custom
       properties are the only thing that crosses a shadow boundary, and this
       one was spoken for. */
    --progress-bar-transition: var(--hitl-countdown-transition, width 0.1s linear);
    --progress-track-height: 100%;
    --progress-container-padding: 0;
  }

  .progress-anchor > :global(*) {
    height: 100%;
  }

  .progress-anchor :global(.bar) {
    backdrop-filter: var(--hitl-countdown-filter, brightness(0.8));
  }

  .completion {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--hitl-completion-gap, 0.5rem);
    background: var(--hitl-completion-background, #f4f4f5);
    border-radius: var(--hitl-border-radius, 0.5rem);
    padding: var(--hitl-completion-padding, 1rem);
    animation: hitl-fade-in var(--hitl-completion-animation-duration, var(--motion-duration, 0.3s))
      var(--hitl-completion-animation-easing, var(--motion-easing, ease-in-out));
  }

  .completion-icon {
    display: inline-flex;
    width: var(--hitl-completion-icon-size, 1.25rem);
    height: var(--hitl-completion-icon-size, 1.25rem);
    color: var(--hitl-approved-color, #166534);
  }

  /* :global() rather than the plain scoped selector: sui-hitl's wrapper mirrors
     this file's default SVG into a <slot> fallback so the icon survives when a
     consumer slots nothing, and that markup is written in a different .svelte
     file -- Svelte's scoped-style hash is only ever added to elements written in
     THIS file's own template, so an unscoped selector is the only one that also
     matches the mirrored copy. Same idiom as Checkbox.wc.svelte's `.icon :global(svg)`. */
  .completion-icon :global(svg) {
    width: 100%;
    height: 100%;
  }

  .completion-icon.halted {
    color: var(--hitl-halted-color, #b45309);
  }

  .completion-text {
    font-size: var(--hitl-completion-font-size, 0.875rem);
    font-weight: var(--hitl-completion-font-weight, 600);
    color: var(--hitl-approved-color, light-dark(#15803d, #4ade80));
  }

  .completion-text.halted {
    color: var(--hitl-halted-color, #b45309);
  }

  @keyframes hitl-slide-in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes hitl-fade-in {
    from {
      opacity: 0;
    }

    to {
      opacity: 1;
    }
  }

  /* Two entrance animations: a slide-in and a fade-in. `animation: none` is safe
     for both -- an entrance animates FROM an offset TO the resting state, so
     removing it shows the resting state immediately, which is the frame the
     animation was travelling towards anyway. That is the opposite of the timed
     loaders in Button and ListItem, where the base rule is the FINISHED state and
     stopping the animation would claim completion that has not happened. */
  @media (prefers-reduced-motion: reduce) {
    .hitl,
    .completion {
      animation: none;
    }
  }
</style>
