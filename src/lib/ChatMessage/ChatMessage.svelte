<script lang="ts">
  import Button from '../Button/Button.svelte';
  import LoadingDots from '../LoadingDots/LoadingDots.svelte';
  import TypewriterText from '../TypewriterText/TypewriterText.svelte';
  import copySvg from '#lib/assets/copy.svg?raw';
  import checkmarkSvg from '#lib/assets/checkmark.svg?raw';
  import retrySvg from '#lib/assets/retry.svg?raw';
  import thumbUpSvg from '#lib/assets/thumb-up.svg?raw';
  import thumbDownSvg from '#lib/assets/thumb-down.svg?raw';
  import { onDestroy } from 'svelte';
  import { loadEscapedMarkdownRenderer } from '../MarkdownText/load';
  import { watchMarkdownCode } from '../_interaction/scrollRegions';
  import { partyOf } from '../Chat/roles';
  import type { ChatMessageProperties } from './properties';
  import type { EscapedMarkdownOptions } from '../MarkdownText/properties';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    role,
    content = '',
    html,
    markdown,
    markdownTableLabel,
    body,
    streaming = false,
    typewriter = false,
    typewriterSpeed,
    clampLines = 0,
    marker = false,
    status,
    avatar,
    header,
    attachments,
    allowCopy = false,
    actions,
    copyLabel = 'Copy',
    retryLabel = 'Retry',
    expandLabel = 'Expand message',
    collapseLabel = 'Collapse message',
    feedbackUpLabel = 'Good response',
    feedbackDownLabel = 'Bad response',
    onretry: onretryProp,
    onRetry: onRetryLegacy,
    onfeedback: onfeedbackProp,
    onFeedback: onFeedbackLegacy,
    oncopy: oncopyProp,
    onCopy: onCopyLegacy,
    testId,
    classes
  }: ChatMessageProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onretry = $derived(
    resolveDeprecatedProp('ChatMessage', 'onRetry', 'onretry', onRetryLegacy, onretryProp)
  );
  const onfeedback = $derived(
    resolveDeprecatedProp(
      'ChatMessage',
      'onFeedback',
      'onfeedback',
      onFeedbackLegacy,
      onfeedbackProp
    )
  );
  const oncopy = $derived(
    resolveDeprecatedProp('ChatMessage', 'onCopy', 'oncopy', onCopyLegacy, oncopyProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onretry, onfeedback, oncopy);
  });

  // A long message can be collapsed to a few lines and opened by click or keyboard.
  // Consumers had been rebuilding this around the `body` snippet; it belongs here so
  // the chrome, the clamp and the expanded state stay one component's concern.
  let expanded = $state(false);
  let clampable = $derived(typeof clampLines === 'number' && clampLines > 0);
  let clampActive = $derived(clampable && !expanded);
  // Turning clamping off must not leave the message stuck open: without this, a parent
  // that sets clampLines to 0 and later restores it would get an already-expanded bubble
  // instead of the clamped default. A prop going away cannot be observed from a $derived
  // without writing to state, so this is the sanctioned escape hatch rather than a
  // reactive convenience.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    if (!clampable) {
      expanded = false;
    }
  });
  // Ties the toggle to the region it expands. Per-instance, so two clamped messages
  // on one page never collide.
  const uid = $props.id();
  const bodyId = `chat-message-body-${uid}`;
  // Spread rather than a ternary: Button's testId is `string | undefined` and the
  // repo forbids the `undefined` literal, so the prop is omitted instead of blanked.
  let clampToggleTestId = $derived(
    typeof testId === 'string' ? { testId: `${testId}-clamp-toggle` } : {}
  );
  const toggleExpanded = () => {
    if (clampable) {
      expanded = !expanded;
    }
  };

  let party = $derived(partyOf(role));

  let copied = $state(false);
  let copyResetTimer: ReturnType<typeof setTimeout> | null = null;

  onDestroy(() => {
    if (copyResetTimer !== null) {
      clearTimeout(copyResetTimer);
    }
  });

  let hasMarkdown = $derived(typeof markdown === 'string' && markdown.length > 0);

  // Load the parser when Markdown is supplied, including after initial mount.
  let renderMarkdownFn = $state<
    ((source: string, options?: EscapedMarkdownOptions) => string) | null
  >(null);

  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    if (!hasMarkdown || renderMarkdownFn !== null) {
      return;
    }
    let cancelled = false;
    void loadEscapedMarkdownRenderer()
      .then((module) => {
        if (!cancelled) {
          renderMarkdownFn = module.renderEscapedMarkdown;
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  });

  // Both rendering branches share the same options-aware renderer. Capture the label
  // reactively so a locale/name update also refreshes already-revealed typewriter HTML.
  let messageMarkdownRenderer = $derived.by(() => {
    const renderer = renderMarkdownFn;
    if (renderer === null) {
      return null;
    }
    const options: EscapedMarkdownOptions =
      typeof markdownTableLabel === 'string' ? { tableLabel: markdownTableLabel } : {};
    return (source: string) => renderer(source, options);
  });
  let effectiveHtml = $derived(
    hasMarkdown && messageMarkdownRenderer !== null ? messageMarkdownRenderer(markdown ?? '') : html
  );
  let hasHtml = $derived(typeof effectiveHtml === 'string' && effectiveHtml.length > 0);
  const hasCode = $derived(/<pre(?:\s|>)/i.test(effectiveHtml ?? ''));

  let hasBody = $derived(typeof body === 'function');

  /* The typewriter reveals SOURCE text, not rendered HTML: typing a pre-rendered
     `html` string character by character would put its tags on screen. So it drives
     off `markdown` or `content` and leaves an `html`-only message to the normal
     path. `markdown` is typed through the same pipeline the static branch uses, so
     rich text reveals as rich text rather than as raw syntax that reformats at the
     end. */
  let typewriterSource = $derived(hasMarkdown ? (markdown ?? '') : content);
  /* Gated on the pipeline for a markdown source. The renderer loads asynchronously, and
     without this the typewriter starts on the SOURCE: `**bold**` is typed literally and
     then reformats when the module resolves. Waiting matches what the static branch
     already does — degrade to the `html`/`content` fallback until the renderer is there —
     rather than showing syntax the consumer never asked to display. */
  let typewriterActive = $derived(
    typewriter &&
      !hasBody &&
      typewriterSource.length > 0 &&
      (!hasMarkdown || renderMarkdownFn !== null)
  );
  let typewriterRenderText = $derived(
    hasMarkdown && messageMarkdownRenderer !== null ? { renderText: messageMarkdownRenderer } : {}
  );
  // Clamped at the boundary the way LoadingDots clamps `dots`, so the prop's floor is part
  // of this component's contract rather than something a consumer discovers. The finite
  // check is not redundant: `typeof NaN === 'number'`, and `Math.max(1, NaN)` is `NaN`, so
  // without it the documented floor is not actually enforced.
  let typewriterPacing = $derived(
    typeof typewriterSpeed === 'number' && Number.isFinite(typewriterSpeed)
      ? { speed: Math.max(1, typewriterSpeed) }
      : {}
  );
  let hasContent = $derived(hasBody || hasHtml || content.length > 0 || typewriterActive);
  let showTyping = $derived(streaming && !hasContent);
  let showRetry = $derived(typeof onretry === 'function');
  let showFeedback = $derived(typeof onfeedback === 'function');
  let showActions = $derived(
    !streaming && (allowCopy || showRetry || showFeedback || typeof actions === 'function')
  );

  function htmlToText(source: string): string {
    if (typeof DOMParser === 'undefined') {
      return source;
    }
    return new DOMParser().parseFromString(source, 'text/html').body.textContent ?? '';
  }

  async function copy(): Promise<void> {
    const text =
      content.length > 0
        ? content
        : hasMarkdown
          ? (markdown ?? '')
          : typeof html === 'string'
            ? htmlToText(html)
            : '';
    if (typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
        if (copyResetTimer !== null) {
          clearTimeout(copyResetTimer);
        }
        copyResetTimer = setTimeout(() => {
          copied = false;
        }, 1500);
      } catch {
        copied = false;
      }
    }
    oncopy?.(text);
  }
</script>

<article
  class="chat-message party-{party} role-{role} {classes ?? ''}"
  class:streaming
  class:error={status === 'error'}
  aria-label={party === 'sender' ? 'Your message' : 'Message'}
  data-pw={typeof testId === 'string' ? testId : null}
  testID={typeof testId === 'string' ? testId : null}
>
  <div class="row">
    {#if typeof avatar === 'function'}
      <div class="avatar">{@render avatar()}</div>
    {/if}

    <div class="content">
      {#if typeof header === 'function'}
        <div class="header">{@render header()}</div>
      {/if}

      <!-- The bubble deliberately carries no role and no handler of its own. A button has
           presentational children, so making the bubble one would flatten the paragraphs and
           lists a message body renders; and a click target that is not focusable is a control
           keyboard users cannot reach. The Button below is the whole control. -->
      <div
        class="bubble"
        class:clampable
        class:has-marker={marker}
        style={clampable ? `--chat-message-clamp-lines-prop: ${clampLines};` : null}
        data-clamped={clampActive ? 'true' : null}
        data-expanded={clampable ? String(expanded) : null}
      >
        {#if marker}
          <span class="marker" aria-hidden="true"></span>
        {/if}

        {#if hasBody}
          <div class="body" id={bodyId}>{@render body?.()}</div>
        {:else if typewriterActive}
          <!-- ChatMessageList is a role="log" aria-live="polite" region, so a body whose text
               grows one character at a time would be announced as it grows. Silence it only
               WHILE it is growing: leaving it off once streaming ends would suppress the
               settled message too, which is the announcement the live region exists for.
               `aria-live="off"` is the spec answer (the innermost live setting wins), and
               `aria-busy` is the purpose-built one — "being modified, wait before exposing" —
               so the two together do not depend on a single behaviour being implemented. -->
          <div
            class="body"
            id={bodyId}
            {@attach hasMarkdown ? watchMarkdownCode : null}
            aria-live={streaming ? 'off' : null}
            aria-busy={streaming ? 'true' : null}
          >
            <TypewriterText
              text={typewriterSource}
              isStreaming={streaming}
              {...typewriterRenderText}
              {...typewriterPacing}
            />
          </div>
        {:else if hasHtml}
          <div class="body" id={bodyId} {@attach hasCode ? watchMarkdownCode : null}>
            <!-- eslint-disable-next-line svelte/no-at-html-tags -->
            {@html effectiveHtml}
          </div>
        {:else if content.length > 0}
          <div class="body text" id={bodyId}>{content}</div>
        {/if}

        {#if clampable}
          <div class="clamp-toggle">
            <Button
              variant="ghost"
              size="sm"
              onclick={toggleExpanded}
              ariaExpanded={expanded}
              ariaControls={bodyId}
              text={expanded ? collapseLabel : expandLabel}
              {...clampToggleTestId}
            />
          </div>
        {/if}

        {#if showTyping}
          <span class="typing"><LoadingDots /></span>
        {/if}
      </div>

      {#if typeof attachments === 'function'}
        <div class="message-attachments">{@render attachments()}</div>
      {/if}

      {#if showActions}
        <div class="actions">
          {#if allowCopy}
            <div class="action">
              <Button onclick={copy} ariaLabel={copyLabel}>
                {#if copied}
                  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                  {@html checkmarkSvg}
                {:else}
                  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                  {@html copySvg}
                {/if}
              </Button>
            </div>
          {/if}
          {#if showRetry}
            <div class="action">
              <Button onclick={() => onretry?.()} ariaLabel={retryLabel}>
                <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                {@html retrySvg}
              </Button>
            </div>
          {/if}
          {#if showFeedback}
            <div class="action">
              <Button onclick={() => onfeedback?.('up')} ariaLabel={feedbackUpLabel}>
                <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                {@html thumbUpSvg}
              </Button>
            </div>
            <div class="action">
              <Button onclick={() => onfeedback?.('down')} ariaLabel={feedbackDownLabel}>
                <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                {@html thumbDownSvg}
              </Button>
            </div>
          {/if}
          {#if typeof actions === 'function'}
            {@render actions()}
          {/if}
        </div>
      {/if}
    </div>
  </div>
</article>

<style>
  .chat-message {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    max-width: var(--chat-message-max-width, 82%);
    margin: var(--chat-message-margin, 0);
  }

  /* The root had no min-width, so its initial value, auto, is what every parent saw: a
     content-based minimum in a flex row or a grid track, and 0 in a block. Falling back to
     0 would change the first two, so an unset token must leave the property alone. It does
     that with revert-layer, which gives this declaration up and lets any lower layer, such
     as an app rule inside @layer, decide; where nothing else sets min-width the value is
     still auto. A plain auto here would beat a layered rule, because unlayered rules win.
     :where() keeps the rule at no specificity, so an app rule on .chat-message that
     already sets min-width is not tied by Svelte's scope class. */
  :where(.chat-message) {
    min-width: var(--chat-message-min-width, revert-layer);
  }

  .chat-message.party-sender {
    align-self: flex-end;
    align-items: flex-end;
  }

  .chat-message.party-responder {
    align-self: flex-start;
    align-items: flex-start;
  }

  .row {
    display: flex;
    gap: var(--chat-message-gap, 10px);
    align-items: flex-end;
    width: 100%;
  }

  .chat-message.party-sender .row {
    flex-direction: row-reverse;
  }

  .avatar {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: var(--chat-message-content-gap, 6px);
    min-width: 0;
  }

  .header {
    font-size: var(--chat-message-header-font-size, 0.75rem);
    color: var(--chat-message-header-color, #71717a);
  }

  .bubble {
    box-sizing: border-box;
    padding: var(--chat-message-bubble-padding, 9px 13px);
    border-radius: var(--chat-message-bubble-border-radius, 16px);
    font-size: var(--chat-message-font-size, 0.9375rem);
    line-height: var(--chat-message-line-height, 1.5);
    color: var(--chat-message-color, #27272a);
    background: var(--chat-message-background, #f4f4f5);
    border: var(--chat-message-border, none);
    box-shadow: var(--chat-message-box-shadow, none);
    word-wrap: break-word;
    overflow-wrap: anywhere;
  }

  /* Only the marker variant becomes a containing block: making every bubble relative
     would silently re-base any absolutely-positioned content a consumer renders in a
     body snippet. */
  .bubble.has-marker {
    position: relative;
  }

  .marker {
    /* Decorative and absolutely positioned, so it sits over the bubble's leading
       padding — where a link at the start of a responder message also sits. Without
       this it silently eats those clicks. */
    pointer-events: none;
    position: absolute;
    inset-block: var(--chat-message-marker-inset-block, 0);
    /* Logical, so the bar follows `role` alignment into RTL instead of pinning left. */
    inset-inline-start: var(--chat-message-marker-offset, 0px);
    width: var(--chat-message-marker-width, 2px);
    border-radius: var(--chat-message-marker-border-radius, 0);
    background: var(--chat-message-marker-color, #6d28d9);
  }

  .chat-message.party-sender .bubble {
    color: var(--chat-message-sender-color, #ffffff);
    background: var(--chat-message-sender-background, #18181b);
    border: var(--chat-message-sender-border, none);
    border-radius: var(
      --chat-message-sender-border-radius,
      var(--chat-message-bubble-border-radius, 16px)
    );
  }

  .chat-message.party-responder .bubble {
    color: var(--chat-message-responder-color, var(--chat-message-color, #27272a));
    background: var(--chat-message-responder-background, transparent);
    border: var(--chat-message-responder-border, none);
    padding: var(--chat-message-responder-padding, 2px 0);
  }

  .chat-message.error .bubble {
    color: var(--chat-message-error-color, #e0334b);
  }

  .text {
    white-space: pre-wrap;
  }

  .typing {
    display: inline-flex;
    align-items: center;
  }

  .message-attachments {
    display: flex;
    flex-direction: column;
    gap: var(--chat-message-attachments-gap, 8px);
    margin: var(--chat-message-attachments-margin, 4px 0 0 0);
  }

  .message-attachments:empty {
    display: none;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: var(--chat-message-actions-gap, 2px);
    opacity: var(--chat-message-actions-opacity, 0);
    transition: var(--chat-message-actions-transition, opacity 0.15s ease);
    --button-width: var(--chat-message-action-size, 28px);
    --button-height: var(--chat-message-action-size, 28px);
    --button-padding: var(--chat-message-action-padding, 6px);
    --button-border-radius: var(--chat-message-action-border-radius, 6px);
    --button-color: var(--chat-message-action-background-color, transparent);
    --button-text-color: var(--chat-message-action-color, #71717a);
    --button-content-gap: 0px;
    --button-hover-color: var(--chat-message-action-hover-background-color, #f4f4f5);
  }

  /* The sender bubble is a dark fill in light mode, so the neutral action grey
     above lands at 1.81:1 on it. Actions inside that bubble take their own ink. */
  .chat-message.party-sender .actions {
    --button-text-color: var(--chat-message-sender-action-color, #d4d4d8);
  }

  /* The sender bubble is a dark fill in light mode and a light one in dark, so
     anything rendered inside it -- links and inline buttons included -- has to
     invert with it rather than take one fixed colour. */
  .chat-message.party-sender .bubble :global(a) {
    color: var(--chat-message-sender-link-color, light-dark(#a5b4fc, #4338ca));
  }

  .chat-message.party-sender .bubble :global(.button-text) {
    color: var(--chat-message-sender-action-color, light-dark(#d4d4d8, #27272a));
  }

  .chat-message:hover .actions,
  .chat-message:focus-within .actions {
    opacity: 1;
  }

  .action {
    display: flex;
  }

  .action :global(svg) {
    height: 100%;
    width: 100%;
  }

  @media (hover: none) {
    .actions {
      opacity: 1;
    }
  }

  .clamp-toggle {
    display: flex;
    margin-top: var(--chat-message-clamp-toggle-margin-top, 4px);
  }

  /* Clamp the rendered body, not the source: the message keeps its markup and its
     copy text, and expanding is a state change rather than a re-render. */
  .bubble[data-clamped='true'] .body {
    display: -webkit-box;
    line-clamp: var(--chat-message-clamp-lines, var(--chat-message-clamp-lines-prop, 2));
    -webkit-line-clamp: var(--chat-message-clamp-lines, var(--chat-message-clamp-lines-prop, 2));
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .body :global(p) {
    margin: var(--chat-message-paragraph-margin, 0 0 0.5em 0);
  }

  .body :global(p:last-child) {
    margin-bottom: 0;
  }

  .body :global(a) {
    color: var(--chat-message-link-color, light-dark(#6d28d9, #a5b4fc));
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .body :global(code) {
    font-family: var(--chat-message-code-font-family, ui-monospace, monospace);
    font-size: 0.88em;
    background: var(--chat-message-code-background, rgba(0, 0, 0, 0.05));
    padding: 1px 5px;
    border-radius: 4px;
  }

  .body :global(pre) {
    background: var(--chat-message-pre-background, rgba(0, 0, 0, 0.05));
    padding: 10px 12px;
    border-radius: 8px;
    overflow-x: auto;
    margin: 0.5em 0;
  }

  .body :global(pre code) {
    background: transparent;
    padding: 0;
  }

  .body :global(pre:focus-visible) {
    outline: var(--chat-message-code-focus-outline, 2px solid currentColor);
    outline-offset: 2px;
  }

  /* --chat-message-list-padding is also what ChatMessageList reads for its own padding, so an
     app that sets it to 0 for the list loses the indent of every list inside a message. The
     body-list tokens are read first so the two can differ; the older names stay as the
     fallback, which leaves a message that sets neither as it was. */
  .body :global(ul),
  .body :global(ol) {
    margin: var(--chat-message-body-list-margin, var(--chat-message-list-margin, 0.4em 0));
    padding-left: var(--chat-message-body-list-padding, var(--chat-message-list-padding, 1.4em));
  }

  .body :global(li) {
    margin: 0.2em 0;
  }

  .body :global(h1),
  .body :global(h2),
  .body :global(h3),
  .body :global(h4),
  .body :global(h5),
  .body :global(h6) {
    margin: var(--chat-message-heading-margin, 0.8em 0 0.4em 0);
    line-height: 1.3;
  }

  .body :global(h1) {
    font-size: 1.35em;
  }

  .body :global(h2) {
    font-size: 1.2em;
  }

  .body :global(h3) {
    font-size: 1.1em;
  }

  .body :global(h4),
  .body :global(h5),
  .body :global(h6) {
    font-size: 1em;
  }

  .body :global(blockquote) {
    margin: 0.5em 0;
    padding: 2px 0 2px 12px;
    border-left: 3px solid var(--chat-message-blockquote-border-color, rgba(0, 0, 0, 0.15));
    opacity: var(--chat-message-blockquote-opacity, 0.85);
  }

  /* Fallback for a bare <table> in caller-supplied `html`, which has no scroll
     container of its own: it keeps the block treatment so a wide table scrolls
     rather than overflowing the message. A table that came from `markdown` (or
     from `renderMarkdown`) arrives inside `.markdown-table-wrapper`, and the
     rules below take it back out of block layout. */
  .body :global(table) {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    border-collapse: collapse;
    margin: 0.5em 0;
  }

  /* The wrapper scrolls, not the table. `display: block` on a <table> is what
     makes `overflow-x` work on the element itself, but it strips the table's
     semantics for assistive technology -- a screen reader loses row and column
     navigation. MarkdownText separates the scroll container from the table for
     exactly that reason; this component rendered the same wrapper markup and
     styled the table instead, so a chat table was scrollable and no longer a
     table. Chat is where markdown tables overwhelmingly land. */
  .body :global(.markdown-table-wrapper) {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    margin: 0.5em 0;
  }

  /* The wrapper is a tab stop (the renderer emits tabindex="0" so the scroll is
     reachable by keyboard). The browser's default ring already applies; this
     replaces it with the same 2px treatment the rest of the library uses, since
     the 1px UA default is easy to miss against a message bubble. */
  .body :global(.markdown-table-wrapper:focus-visible) {
    outline: 2px solid var(--chat-message-table-focus-outline-color, #3b82f6);
    outline-offset: 2px;
  }

  /* Without an intrinsic width the table is exactly its container's width and a
     wide table compresses instead of scrolling. `max-content` supplies it;
     `min-width` keeps a narrow table filling the bubble. */
  .body :global(.markdown-table-wrapper table) {
    display: table;
    width: max-content;
    min-width: 100%;
    overflow-x: visible;
    margin: 0;
  }

  .body :global(th),
  .body :global(td) {
    padding: 5px 10px;
    border: 1px solid var(--chat-message-table-border-color, rgba(0, 0, 0, 0.12));
    text-align: left;
  }

  .body :global(th) {
    background: var(--chat-message-table-header-background, rgba(0, 0, 0, 0.04));
  }

  .body :global(img) {
    max-width: 100%;
    border-radius: var(--chat-message-image-border-radius, 8px);
  }

  .body :global(hr) {
    border: none;
    border-top: 1px solid var(--chat-message-hr-color, rgba(0, 0, 0, 0.12));
    margin: 0.8em 0;
  }
  /* The actions row is revealed on hover by fading opacity 0 -> 1. Under a
     reduced-motion preference it appears at once instead: the row is a set of
     controls the user is reaching for, so arriving instantly is the better
     outcome, not a degraded one. */
  @media (prefers-reduced-motion: reduce) {
    .actions {
      transition: none;
    }
  }
</style>
