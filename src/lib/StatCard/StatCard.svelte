<script lang="ts">
  import type { StatCardProperties } from './properties';
  import DeltaIndicator from '../DeltaIndicator/DeltaIndicator.svelte';
  import Tooltip from '../Tooltip/Tooltip.svelte';
  import CheckListItem from '../CheckListItem/CheckListItem.svelte';
  import AnimatedNumber from '../AnimatedNumber/AnimatedNumber.svelte';
  import { isAnimatableMetric } from './metric';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    title,
    value,
    delta,
    deltaPositive,
    subtitle,
    footer,
    valueSnippet,
    animateValue = false,
    animatePrimary = false,
    primary = 'auto',
    animateOnMount = false,
    rows,
    rowsDirection = 'column',
    tooltip,
    checkbox,
    headerRight,
    children,
    testId,
    classes,
    onclick,
    oncheckboxchange: oncheckboxchangeProp,
    onCheckboxChange: onCheckboxChangeLegacy
  }: StatCardProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const oncheckboxchange = $derived(
    resolveDeprecatedProp(
      'StatCard',
      'onCheckboxChange',
      'oncheckboxchange',
      onCheckboxChangeLegacy,
      oncheckboxchangeProp
    )
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(oncheckboxchange);
  });

  const isInteractive = $derived(typeof onclick === 'function');
  let actionButton: HTMLButtonElement | null = $state(null);
  const actionName = $derived(
    [title, value, subtitle]
      .filter((text) => typeof text === 'string' && text.length > 0)
      .join(' ') || 'Open metric details'
  );

  /**
   * Which ONE value on this card rolls.
   *
   * A card has several numeric slots and they are not equally important. The
   * business variant renders `subtitle` at 44px as the headline and its rows at
   * 18-20px underneath, so animating "the values" animated the small ones and
   * left the number the card is actually about sitting still -- backwards, and
   * visible on every dashboard.
   *
   * `primary` resolves three ways so a caller can be as specific as it needs:
   *   'auto'      measure the rendered slots and pick the largest metric
   *   'subtitle'  | 'value' | <row index>   name it outright
   * 'auto' is the default because it follows the card's own type scale rather
   * than a second copy of it kept in a mapper, so a card that restyles keeps
   * animating the right thing. A caller that disagrees names the slot instead.
   *
   * Measured after mount rather than guessed from props: the sizes come from
   * tokens the consuming app can override, so only the resolved style knows.
   */
  let autoKey = $state<string | null>(null);

  /**
   * Re-measured whenever the card's values change, not once at mount.
   *
   * A card whose figures arrive from a fetch renders empty first: the balance
   * card mounted with no balance, so the measurement found no metric, and
   * because an attachment only re-runs when its argument changes it never looked
   * again -- the number arrived and sat there unanimated. Keying the attachment
   * on the values themselves fixes that, and also re-picks the primary if the
   * card's content later changes shape.
   */
  const valueSignature = $derived(
    JSON.stringify([
      value,
      subtitle,
      (rows ?? []).map((row) => [
        row.value,
        row.comparisonValue,
        (row.breakdown ?? []).map((item) => item.value)
      ])
    ])
  );

  const measurePrimary =
    (_signature: string) =>
    (node: HTMLElement): void => {
      if (!animatePrimary || primary !== 'auto') {
        return;
      }
      let best: string | null = null;
      let bestSize = -1;
      for (const slot of node.querySelectorAll('[data-sc-slot]')) {
        if (!(slot instanceof HTMLElement)) {
          continue;
        }
        if (!isAnimatableMetric(slot.textContent ?? '')) {
          continue;
        }
        const size = Number.parseFloat(getComputedStyle(slot).fontSize);
        if (Number.isFinite(size) && size > bestSize) {
          bestSize = size;
          best = slot.dataset.scSlot ?? null;
        }
      }
      autoKey = best;
    };

  /**
   * A numeric `primary` names a row by index, and rows carry `data-sc-slot`
   * values of `row-<index>`. Passing the number through `String` alone yielded
   * `'0'`, which matches no slot at all, so `primary={0}` resolved to nothing
   * and the card animated none of its values. The custom element declares the
   * prop as a String, so `primary="0"` arrives the same way and needs the same
   * normalisation -- hence matching the digits rather than only `typeof`.
   */
  const slotKeyFor = (value: 'auto' | 'subtitle' | 'value' | number | string): string =>
    typeof value === 'number' || /^\d+$/.test(String(value)) ? `row-${value}` : String(value);

  const primaryKey = $derived(primary === 'auto' ? autoKey : slotKeyFor(primary));

  /**
   * `animateValue` keeps its old meaning -- every value on the card -- but is
   * now gated on the value being a metric at all, so an identifier that merely
   * contains digits is never rolled. See metric.ts: this is what stopped a store
   * domain and a GA4 account id spinning on the anomaly cards.
   */
  const animates = (key: string, text: unknown): boolean => {
    if (typeof text !== 'string' || !isAnimatableMetric(text)) {
      return false;
    }
    return animatePrimary ? key === primaryKey : animateValue;
  };

  /**
   * When `deltaPositive` is explicitly provided use it; otherwise infer from
   * the leading character of `delta` — '+' → positive, '-' → negative,
   * anything else (e.g. '0%') → undefined (neutral, no colour applied).
   */
  const resolvedDeltaPositive = $derived(
    typeof deltaPositive === 'boolean'
      ? deltaPositive
      : typeof delta === 'string' && delta.trim().length > 0
        ? delta.trimStart().startsWith('+')
          ? true
          : delta.trimStart().startsWith('-')
            ? false
            : null
        : null
  );

  const hasDelta = $derived(typeof delta === 'string' && delta.trim().length > 0);
  const hasRows = $derived(Array.isArray(rows) && rows.length > 0);
  const hasTitle = $derived(typeof title === 'string' && title.length > 0);

  /**
   * The header is rendered when ANY header content is present — not only a title.
   * This keeps `checkbox` and `headerRight` visible on title-less cards.
   */
  const hasHeaderContent = $derived(
    hasTitle || Boolean(checkbox) || typeof headerRight === 'function'
  );

  const handleCheckboxChange = (checked: boolean): void => {
    oncheckboxchange?.(checked);
  };

  const handleCardClick = (event: MouseEvent): void => {
    const target = event.composedPath()[0];
    const control =
      target instanceof Element
        ? target.closest(
            'button, a[href], input, select, textarea, [role="button"], [role="checkbox"], [role="link"], [contenteditable="true"]'
          )
        : null;
    // Snippet and slotted controls own their actions. Only this card's action
    // button, or a click on its noninteractive body, delegates to onclick.
    if (control !== null && control !== actionButton) {
      return;
    }
    onclick?.(event);
  };

  /**
   * Keep header checkbox interaction from bubbling to the card's click/keydown
   * handler — otherwise toggling the checkbox on an interactive card would also
   * fire its `onclick` action.
   */
  const stopHeaderInteraction = (event: Event): void => {
    event.stopPropagation();
  };
</script>

<!-- Card pointer activation delegates to the same native action button's handler.
     Child controls remain siblings of that button and keep their own semantics. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
  {@attach measurePrimary(valueSignature)}
  class="statcard {classes ?? ''}"
  class:statcard-interactive={isInteractive}
  data-pw={typeof testId === 'string' ? testId : null}
  testID={typeof testId === 'string' ? testId : null}
  onclick={isInteractive ? handleCardClick : null}
>
  {#if isInteractive}
    <button bind:this={actionButton} type="button" class="statcard-action" aria-label={actionName}
    ></button>
  {/if}
  {#if hasHeaderContent}
    <div
      class="statcard-header"
      data-pw={typeof testId === 'string' ? `${testId}-header` : null}
      testID={typeof testId === 'string' ? `${testId}-header` : null}
    >
      <div class="statcard-header-left">
        {#if hasTitle}
          {#if tooltip}
            <Tooltip
              text={tooltip.text}
              position={tooltip.position ?? 'top'}
              testId={tooltip.testId}
            >
              <span class="statcard-title-tooltip-trigger">
                <span class="statcard-title statcard-title-tooltip">{title}</span>
                <span class="statcard-tooltip-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.2" />
                    <rect x="7.25" y="6.9" width="1.5" height="4.1" rx="0.75" fill="currentColor" />
                    <circle cx="8" cy="4.8" r="0.9" fill="currentColor" />
                  </svg>
                </span>
              </span>
            </Tooltip>
          {:else}
            <div
              class="statcard-title"
              data-pw={typeof testId === 'string' ? `${testId}-title` : null}
              testID={typeof testId === 'string' ? `${testId}-title` : null}
            >
              {title}
            </div>
          {/if}
        {/if}
        {#if checkbox}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="statcard-header-checkbox"
            onclick={stopHeaderInteraction}
            onkeydown={stopHeaderInteraction}
          >
            <CheckListItem
              text={checkbox.text}
              checked={checkbox.checked ?? false}
              onclick={handleCheckboxChange}
            />
          </div>
        {/if}
      </div>
      {#if headerRight}
        <div class="statcard-header-right">{@render headerRight()}</div>
      {/if}
    </div>
  {/if}

  {#if hasRows && rows}
    <div
      class="statcard-rows"
      class:statcard-rows-horizontal={rowsDirection === 'row'}
      data-pw={typeof testId === 'string' ? `${testId}-rows` : null}
      testID={typeof testId === 'string' ? `${testId}-rows` : null}
    >
      {#each rows as row, rowIndex (rowIndex)}
        {#if rowIndex > 0}
          <div
            class="statcard-row-divider"
            data-pw={typeof testId === 'string' ? `${testId}-row-divider-${rowIndex}` : null}
            testID={typeof testId === 'string' ? `${testId}-row-divider-${rowIndex}` : null}
          ></div>
        {/if}
        <div
          class="statcard-row"
          data-pw={typeof row.testId === 'string' ? row.testId : null}
          testID={typeof row.testId === 'string' ? row.testId : null}
        >
          {#if typeof row.heading === 'string' && row.heading.length > 0}
            <div class="statcard-row-heading-wrap">
              {#if row.tooltip}
                <Tooltip
                  text={row.tooltip.text}
                  position={row.tooltip.position ?? 'top'}
                  testId={row.tooltip.testId}
                >
                  <div class="statcard-row-heading statcard-row-heading-tooltip">{row.heading}</div>
                </Tooltip>
              {:else}
                <div class="statcard-row-heading">{row.heading}</div>
              {/if}
            </div>
          {/if}
          <div class="statcard-row-value-line">
            <div
              class="statcard-value"
              class:statcard-value-success={row.valueVariant === 'success'}
              class:statcard-value-warning={row.valueVariant === 'warning'}
              data-sc-slot={`row-${rowIndex}`}
              data-pw={typeof testId === 'string' ? `${testId}-value-${rowIndex}` : null}
              testID={typeof testId === 'string' ? `${testId}-value-${rowIndex}` : null}
            >
              {#if animates(`row-${rowIndex}`, row.value)}
                <AnimatedNumber value={row.value} {animateOnMount} />
              {:else}
                {row.value}
              {/if}
            </div>
            {#if typeof row.comparisonValue === 'string' && row.comparisonValue.length > 0}
              <div
                class="statcard-comparison-value"
                data-pw={typeof testId === 'string' ? `${testId}-comparison-${rowIndex}` : null}
                testID={typeof testId === 'string' ? `${testId}-comparison-${rowIndex}` : null}
              >
                / {#if animates(`row-${rowIndex}-comparison`, row.comparisonValue)}<AnimatedNumber
                    {animateOnMount}
                    value={row.comparisonValue}
                  />{:else}{row.comparisonValue}{/if}
              </div>
            {/if}
            {#if typeof row.change === 'number'}
              <DeltaIndicator
                value={row.change}
                invertColors={row.invertChangeColors ?? false}
                testId={testId ? `${testId}-delta-${rowIndex}` : null}
              />
            {:else if row.change === null}
              <!-- Comparison expected but not computable — a stated "N/A" beats
                   silently rendering nothing (design-system trend states). -->
              <div
                class="statcard-delta statcard-delta-na"
                data-pw={typeof testId === 'string' ? `${testId}-delta-na-${rowIndex}` : null}
                testID={typeof testId === 'string' ? `${testId}-delta-na-${rowIndex}` : null}
              >
                N/A
              </div>
            {/if}
            {#if typeof row.additionalContent === 'string' && row.additionalContent.length > 0}
              <div
                class="statcard-row-additional"
                class:statcard-row-additional-break={row.additionalContentBreak === true}
                data-pw={typeof testId === 'string' ? `${testId}-additional-${rowIndex}` : null}
                testID={typeof testId === 'string' ? `${testId}-additional-${rowIndex}` : null}
              >
                {row.additionalContent}
              </div>
            {/if}
          </div>
          {#if typeof row.subtitle === 'string' && row.subtitle.length > 0}
            <div
              class="statcard-row-subtitle"
              data-pw={typeof testId === 'string' ? `${testId}-subtitle-${rowIndex}` : null}
              testID={typeof testId === 'string' ? `${testId}-subtitle-${rowIndex}` : null}
            >
              {row.subtitle}
            </div>
          {/if}
          {#if Array.isArray(row.breakdown) && row.breakdown.length > 0}
            {#if typeof row.breakdownHeading === 'string' && row.breakdownHeading.length > 0}
              <div class="statcard-breakdown-heading">{row.breakdownHeading}</div>
            {/if}
            <div class="statcard-breakdown-grid">
              {#each row.breakdown as breakdownItem, breakdownIndex (breakdownIndex)}
                <div
                  class="statcard-breakdown-item"
                  data-pw={typeof testId === 'string'
                    ? `${testId}-breakdown-item-${rowIndex}-${breakdownIndex}`
                    : null}
                  testID={typeof testId === 'string'
                    ? `${testId}-breakdown-item-${rowIndex}-${breakdownIndex}`
                    : null}
                >
                  <div class="statcard-breakdown-label">{breakdownItem.label}</div>
                  <div class="statcard-breakdown-value-line">
                    <div class="statcard-breakdown-value">
                      {#if animates(`breakdown-${rowIndex}-${breakdownIndex}`, breakdownItem.value)}
                        <AnimatedNumber value={breakdownItem.value} {animateOnMount} />
                      {:else}
                        {breakdownItem.value}
                      {/if}
                    </div>
                    {#if typeof breakdownItem.change === 'number'}
                      <DeltaIndicator
                        value={breakdownItem.change}
                        invertColors={breakdownItem.invertChangeColors ?? false}
                      />
                    {/if}
                  </div>
                </div>
              {/each}
            </div>
          {/if}
        </div>
      {/each}
    </div>
  {:else}
    <div class="statcard-value-row">
      {#if typeof valueSnippet === 'function'}
        <div
          class="statcard-value"
          data-pw={typeof testId === 'string' ? `${testId}-value` : null}
          testID={typeof testId === 'string' ? `${testId}-value` : null}
        >
          {@render valueSnippet()}
        </div>
      {:else if typeof value === 'string' && value.length > 0}
        <div
          class="statcard-value"
          data-sc-slot="value"
          data-pw={typeof testId === 'string' ? `${testId}-value` : null}
          testID={typeof testId === 'string' ? `${testId}-value` : null}
        >
          {#if animates('value', value)}
            <AnimatedNumber {value} {animateOnMount} />
          {:else}
            {value}
          {/if}
        </div>
      {/if}

      {#if hasDelta}
        <div
          class="statcard-delta"
          class:statcard-delta-positive={resolvedDeltaPositive === true}
          class:statcard-delta-negative={resolvedDeltaPositive === false}
        >
          {delta}
        </div>
      {/if}
    </div>
  {/if}

  {#if typeof subtitle === 'string' && subtitle.length > 0}
    <div
      class="statcard-subtitle"
      data-sc-slot="subtitle"
      data-pw={typeof testId === 'string' ? `${testId}-subtitle` : null}
      testID={typeof testId === 'string' ? `${testId}-subtitle` : null}
    >
      {#if animates('subtitle', subtitle)}
        <AnimatedNumber value={subtitle} {animateOnMount} />
      {:else}
        {subtitle}
      {/if}
    </div>
  {/if}

  {#if children}
    <div class="statcard-children">{@render children()}</div>
  {/if}

  {#if typeof footer === 'function'}
    <div class="statcard-footer">{@render footer()}</div>
  {/if}
</div>

<style>
  .statcard {
    display: flex;
    flex-direction: column;
    gap: var(--statcard-gap, 4px);
    padding: var(--statcard-padding, 16px);
    background: var(--statcard-background, #ffffff);
    border: var(--statcard-border, 1px solid #e5e7eb);
    border-radius: var(--statcard-border-radius, var(--radius, 4px));
    box-shadow: var(--statcard-box-shadow, none);
    width: var(--statcard-width, auto);
    min-width: var(--statcard-min-width, 0);
    max-width: var(--statcard-max-width, none);
    height: var(--statcard-height, auto);
    color: var(--statcard-color, inherit);
    cursor: var(--statcard-cursor, default);
    box-sizing: border-box;
  }

  .statcard-interactive {
    position: relative;
    cursor: var(--statcard-cursor, pointer);
  }

  .statcard-interactive:has(> .statcard-action:focus-visible) {
    outline: var(--statcard-focus-outline, 2px solid currentColor);
    outline-offset: var(--statcard-focus-outline-offset, 2px);
  }

  .statcard-action {
    position: absolute;
    inset: 0;
    z-index: 0;
    padding: 0;
    border: 0;
    border-radius: inherit;
    background: transparent;
    cursor: inherit;
    outline: none;
  }

  .statcard-interactive > :not(.statcard-action) {
    position: relative;
    z-index: 1;
    pointer-events: none;
  }

  /* Text clicks reach the card action; controls and tooltip triggers stay usable. */
  .statcard-interactive
    :global(
      :is(
        button,
        input,
        select,
        textarea,
        a,
        slot,
        [role='checkbox'],
        [tabindex],
        .tooltip-container
      )
    ) {
    pointer-events: auto;
  }

  .statcard-header {
    order: var(--statcard-header-order, 0);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--statcard-header-gap, 8px);
  }

  .statcard-header-left {
    display: flex;
    align-items: center;
    gap: var(--statcard-header-left-gap, 8px);
    flex: 1;
    min-width: 0;
  }

  .statcard-header-right {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  /* Wrapper keeps the checkbox in the event path (to stop bubbling to the card
     action). `margin-left: auto` pushes it to the header's right edge so the title
     stays left and the checkbox reads as a right-aligned control. (A previous
     `display: contents` here removed the box, which silently defeated the flex
     alignment.) */
  .statcard-header-checkbox {
    display: flex;
    align-items: center;
    margin-left: auto;
  }

  .statcard-title {
    font-size: var(--statcard-title-font-size, 12px);
    font-weight: var(--statcard-title-font-weight, 500);
    color: var(--statcard-title-color, #6b7280);
    line-height: var(--statcard-title-line-height, 1.4);
    white-space: var(--statcard-title-white-space, nowrap);
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .statcard-title-tooltip-trigger {
    display: inline-flex;
    align-items: center;
    gap: var(--statcard-tooltip-icon-gap, 4px);
    min-width: 0;
  }

  .statcard-title-tooltip {
    cursor: default;
    /* Default surface (Euler) uses the ⓘ icon as the tooltip affordance, so the
       title carries no underline. The Shopify theme flips both tokens — dotted
       underline on, icon off — via its own stylesheet. */
    text-decoration: var(--statcard-title-tooltip-decoration, none);
    text-underline-offset: 2px;
  }

  .statcard-tooltip-icon {
    display: var(--statcard-tooltip-icon-display, inline-flex);
    align-items: center;
    justify-content: center;
    width: var(--statcard-tooltip-icon-size, 14px);
    height: var(--statcard-tooltip-icon-size, 14px);
    flex-shrink: 0;
    color: var(--statcard-tooltip-icon-color, currentColor);
    cursor: default;
  }

  .statcard-tooltip-icon svg {
    width: 100%;
    height: 100%;
  }

  .statcard-value-row {
    order: var(--statcard-value-row-order, 0);
    display: flex;
    align-items: var(--statcard-value-row-align, baseline);
    gap: var(--statcard-value-row-gap, 8px);
    flex-wrap: wrap;
  }

  .statcard-value {
    font-size: var(--statcard-value-font-size, 24px);
    font-weight: var(--statcard-value-font-weight, 600);
    color: var(--statcard-value-color, inherit);
    line-height: var(--statcard-value-line-height, 1.2);
  }

  .statcard-value-success {
    color: var(--statcard-value-success-color, #16a34a);
  }

  .statcard-value-warning {
    color: var(--statcard-value-warning-color, #b45309);
  }

  /* Per-row value typography override — falls back to the card-level value
     tokens so an unset row matches today's shared appearance exactly, then to
     the same literals as the last resort. Scoped to the row's value line so
     the single (non-rows) card value is unaffected. Mirrors the fallback
     shape of --statcard-row-subtitle-font-size below. */
  .statcard-row-value-line .statcard-value {
    font-size: var(--statcard-row-value-font-size, var(--statcard-value-font-size, 24px));
    font-weight: var(--statcard-row-value-font-weight, var(--statcard-value-font-weight, 600));
  }

  .statcard-delta {
    font-size: var(--statcard-delta-font-size, 13px);
    font-weight: var(--statcard-delta-font-weight, 500);
    color: var(--statcard-delta-color, #6b7280);
    line-height: var(--statcard-delta-line-height, 1.4);
  }

  .statcard-delta-positive {
    color: var(--statcard-delta-positive-color, #166534);
  }

  .statcard-delta-negative {
    color: var(--statcard-delta-negative-color, #dc2626);
  }

  .statcard-delta-na {
    color: var(--statcard-delta-na-color, var(--statcard-delta-color, #6b7280));
  }

  /* Inline comparison denominator ("₹60k / ₹10L") — a muted, slightly smaller
     companion to the metric value, baseline-aligned by the value row. */
  .statcard-comparison-value {
    font-size: var(--statcard-comparison-font-size, 16px);
    font-weight: var(--statcard-comparison-font-weight, 700);
    color: var(--statcard-comparison-color, #c7c7c7);
    line-height: var(--statcard-comparison-line-height, 1.4);
    white-space: nowrap;
  }

  .statcard-subtitle {
    order: var(--statcard-subtitle-order, 0);
    font-size: var(--statcard-subtitle-font-size, 12px);
    font-weight: var(--statcard-subtitle-font-weight, 400);
    color: var(--statcard-subtitle-color, #4b5563);
    line-height: var(--statcard-subtitle-line-height, 1.4);
  }

  /* Per-row subtitle — falls back to the card-level subtitle tokens so a
     consumer that already themes `.statcard-subtitle` gets a matching look
     with no extra wiring, then to the same literals as the last resort. */
  .statcard-row-subtitle {
    order: var(--statcard-row-subtitle-order, 0);
    font-size: var(--statcard-row-subtitle-font-size, var(--statcard-subtitle-font-size, 12px));
    font-weight: var(
      --statcard-row-subtitle-font-weight,
      var(--statcard-subtitle-font-weight, 400)
    );
    color: var(--statcard-row-subtitle-color, var(--statcard-subtitle-color, #4b5563));
    line-height: var(
      --statcard-row-subtitle-line-height,
      var(--statcard-subtitle-line-height, 1.4)
    );
  }

  /* Multi-row layout */
  .statcard-rows {
    order: var(--statcard-rows-order, 0);
    display: flex;
    flex-direction: column;
    gap: var(--statcard-rows-gap, 0px);
  }

  .statcard-row-divider {
    height: var(--statcard-row-divider-height, 1px);
    background: var(--statcard-row-divider-color, #e5e7eb);
    margin: var(--statcard-row-divider-margin, 8px 0);
  }

  /* Horizontal layout: lay the metric sections side by side with vertical
     dividers. Each section flexes to share the available width equally. */
  .statcard-rows-horizontal {
    flex-direction: row;
  }

  .statcard-rows-horizontal .statcard-row {
    flex: 1;
    min-width: 0;
  }

  .statcard-rows-horizontal .statcard-row-divider {
    align-self: stretch;
    flex-shrink: 0;
    width: var(--statcard-row-divider-height, 1px);
    height: auto;
    margin: var(--statcard-row-divider-margin-horizontal, 0 16px);
  }

  .statcard-row {
    display: flex;
    flex-direction: column;
    gap: var(--statcard-row-gap, 4px);
  }

  .statcard-row-heading-wrap {
    order: var(--statcard-row-heading-order, 0);
    display: flex;
    align-items: center;
  }

  .statcard-row-heading {
    font-size: var(--statcard-row-heading-font-size, 12px);
    font-weight: var(--statcard-row-heading-font-weight, 500);
    color: var(--statcard-row-heading-color, #6b7280);
    line-height: var(--statcard-row-heading-line-height, 1.4);
  }

  .statcard-row-heading-tooltip {
    cursor: default;
    text-decoration: underline dotted;
    text-underline-offset: 2px;
  }

  .statcard-row-value-line {
    order: var(--statcard-row-value-line-order, 0);
    display: flex;
    align-items: baseline;
    gap: var(--statcard-row-value-gap, 8px);
    flex-wrap: wrap;
  }

  .statcard-row-additional {
    /* Default: flows inline in the wrapping flex row and only breaks if it
       does not fit — matches short unit suffixes like "%" or "ms". */
    font-size: var(--statcard-row-additional-font-size, 12px);
    font-weight: var(--statcard-row-additional-font-weight, 400);
    color: var(--statcard-row-additional-color, #4b5563);
    line-height: 1.4;
  }

  .statcard-row-additional-break {
    /* Opt-in: forces its own line regardless of available width, for
       descriptive text that should never sit beside the value/delta. */
    flex-basis: var(--statcard-row-additional-flex-basis, 100%);
  }

  /* Breakdown grid */
  .statcard-breakdown-heading {
    font-size: var(--statcard-breakdown-heading-font-size, 11px);
    font-weight: var(--statcard-breakdown-heading-font-weight, 600);
    color: var(--statcard-breakdown-heading-color, #6b7280);
    letter-spacing: 0.04em;
    text-transform: var(--statcard-breakdown-heading-text-transform, uppercase);
    margin-top: var(--statcard-breakdown-heading-margin-top, 6px);
  }

  .statcard-breakdown-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(var(--statcard-breakdown-col-min, 100px), 1fr));
    gap: var(--statcard-breakdown-gap, 8px);
    margin-top: var(--statcard-breakdown-margin-top, 4px);
  }

  .statcard-breakdown-item {
    display: flex;
    flex-direction: var(--statcard-breakdown-item-flex-direction, column);
    align-items: var(--statcard-breakdown-item-align-items, stretch);
    flex-wrap: var(--statcard-breakdown-item-flex-wrap, nowrap);
    gap: var(--statcard-breakdown-item-gap, 2px);
  }

  /* The metric value and its change indicator share one line (label sits above
     as the caption). Previously the delta was a third stacked child, so it
     rendered on its own line beneath the number. */
  .statcard-breakdown-value-line {
    order: var(--statcard-breakdown-value-line-order, 0);
    display: flex;
    align-items: baseline;
    gap: var(--statcard-breakdown-value-gap, 6px);
    flex-wrap: wrap;
  }

  .statcard-breakdown-label {
    font-size: var(--statcard-breakdown-label-font-size, 11px);
    font-weight: var(--statcard-breakdown-label-font-weight, 400);
    color: var(--statcard-breakdown-label-color, #4b5563);
    line-height: 1.4;
  }

  .statcard-breakdown-value {
    font-size: var(--statcard-breakdown-value-font-size, 14px);
    font-weight: var(--statcard-breakdown-value-font-weight, 600);
    color: var(--statcard-breakdown-value-color, inherit);
    line-height: 1.2;
  }

  .statcard-children {
    margin-top: var(--statcard-children-margin-top, 4px);
  }

  .statcard-footer {
    margin-top: var(--statcard-footer-margin-top, 8px);
    padding-top: var(--statcard-footer-padding-top, 8px);
    border-top: var(--statcard-footer-border-top, 1px solid #e5e7eb);
  }
</style>
