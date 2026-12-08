<script lang="ts">
  import type { EmptyStateProperties } from './properties';

  let {
    title,
    unstyled = false,
    description,
    icon,
    children,
    classes,
    testId,
    titleSnippet,
    descriptionSnippet,
    density,
    headingLevel,
    variant,
    illustration,
    illustrationAlt,
    illustrationWidth,
    illustrationHeight
  }: EmptyStateProperties = $props();

  const isNoData = $derived(variant === 'nodata');
  const hasIllustration = $derived(typeof illustration === 'string' && illustration.length > 0);
  // Both sizes must be real, or neither is written: half a box reserves nothing useful.
  const reserveBox = $derived(
    typeof illustrationWidth === 'number' &&
      typeof illustrationHeight === 'number' &&
      Number.isInteger(illustrationWidth) &&
      Number.isInteger(illustrationHeight) &&
      illustrationWidth > 0 &&
      illustrationHeight > 0
  );

  // Only a real level renders a heading; anything else keeps the plain div.
  const headingTag = $derived(
    typeof headingLevel === 'number' &&
      Number.isInteger(headingLevel) &&
      headingLevel >= 1 &&
      headingLevel <= 6
      ? `h${headingLevel}`
      : 'div'
  );
</script>

<div
  class={`${unstyled ? '' : 'empty-state'} ${classes ?? ''}`}
  data-pw={typeof testId === 'string' ? testId : null}
  testID={typeof testId === 'string' ? testId : null}
  data-density={typeof density === 'string' ? density : null}
  data-variant={isNoData ? 'nodata' : null}
>
  {#if unstyled}
    {@render icon?.()}
    {#if typeof titleSnippet === 'function'}
      {@render titleSnippet()}
    {:else}
      <svelte:element
        this={headingTag}
        data-pw={typeof testId === 'string' ? `${testId}-title` : null}
        testID={typeof testId === 'string' ? `${testId}-title` : null}>{title}</svelte:element
      >
    {/if}
    {#if typeof descriptionSnippet === 'function'}
      {@render descriptionSnippet()}
    {:else if typeof description === 'string' && description.length > 0}
      <div
        data-pw={typeof testId === 'string' ? `${testId}-description` : null}
        testID={typeof testId === 'string' ? `${testId}-description` : null}
      >
        {description}
      </div>
    {/if}
    {@render children?.()}
  {:else}
    {#if hasIllustration}
      <div class="empty-state-illustration">
        <img
          src={illustration}
          alt={typeof illustrationAlt === 'string' ? illustrationAlt : ''}
          width={reserveBox ? illustrationWidth : null}
          height={reserveBox ? illustrationHeight : null}
        />
      </div>
    {:else if typeof icon === 'function'}
      <div class="empty-state-icon">
        {@render icon()}
      </div>
    {/if}
    <svelte:element
      this={headingTag}
      class="empty-state-title"
      data-pw={typeof testId === 'string' ? `${testId}-title` : null}
      testID={typeof testId === 'string' ? `${testId}-title` : null}
    >
      {#if typeof titleSnippet === 'function'}
        {@render titleSnippet()}
      {:else}
        {title}
      {/if}
    </svelte:element>
    {#if typeof descriptionSnippet === 'function'}
      <div
        class="empty-state-description"
        data-pw={typeof testId === 'string' ? `${testId}-description` : null}
        testID={typeof testId === 'string' ? `${testId}-description` : null}
      >
        {@render descriptionSnippet()}
      </div>
    {:else if typeof description === 'string' && description.length > 0}
      <div
        class="empty-state-description"
        data-pw={typeof testId === 'string' ? `${testId}-description` : null}
        testID={typeof testId === 'string' ? `${testId}-description` : null}
      >
        {description}
      </div>
    {/if}
    {#if typeof children === 'function'}
      <div class="empty-state-actions">
        {@render children()}
      </div>
    {/if}
  {/if}
</div>

<style>
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: var(--empty-state-align-items, center);
    padding: var(--empty-state-padding, 32px 16px);
    text-align: var(--empty-state-text-align, center);
    gap: var(--empty-state-gap, 0px);
    color: inherit;
  }

  /* Density-scoped fallbacks. Higher specificity than `.empty-state` alone, so
     these only take over when `data-density` is actually set — no attribute,
     no match, today's defaults above stand untouched. `--empty-state-padding`
     and `--empty-state-gap` are read first in both cases, so an instance-level
     override always wins over either density's default. */
  .empty-state[data-density='page'] {
    padding: var(--empty-state-padding, 48px 24px);
    gap: var(--empty-state-gap, 12px);
  }

  .empty-state[data-density='panel'] {
    padding: var(--empty-state-padding, 16px 12px);
    gap: var(--empty-state-gap, 4px);
  }

  /* The no-data look. Higher specificity than the bare rules above, so it only takes
     over when data-variant is set; every value is a token read first, so an
     instance-level override always wins. */
  .empty-state[data-variant='nodata'] {
    padding: var(--empty-state-nodata-padding, 10vh 16px);
  }

  .empty-state[data-variant='nodata'] .empty-state-title {
    margin-bottom: var(--empty-state-nodata-title-margin-bottom, 16px);
  }

  .empty-state[data-variant='nodata'] .empty-state-description {
    max-width: var(--empty-state-nodata-description-max-width, 28rem);
  }

  .empty-state[data-variant='nodata'] .empty-state-actions {
    display: var(--empty-state-nodata-actions-display, flex);
    flex-direction: var(--empty-state-nodata-actions-flex-direction, column);
    align-items: var(--empty-state-nodata-actions-align-items, center);
  }

  .empty-state-illustration {
    display: flex;
    justify-content: center;
    margin-bottom: var(--empty-state-icon-margin-bottom, 16px);
  }

  .empty-state-illustration img {
    display: block;
    max-width: 100%;
    max-height: var(--empty-state-illustration-max-height, 200px);
    object-fit: contain;
  }

  .empty-state-icon {
    width: var(--empty-state-icon-size, 48px);
    height: var(--empty-state-icon-size, 48px);
    color: var(--empty-state-icon-color, currentColor);
    opacity: var(--empty-state-icon-opacity, 0.4);
    margin-bottom: var(--empty-state-icon-margin-bottom, 16px);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .empty-state-icon :global(svg) {
    width: 100%;
    height: 100%;
  }

  .empty-state-title {
    font-size: var(--empty-state-title-font-size, 16px);
    font-weight: var(--empty-state-title-font-weight, 600);
    color: var(--empty-state-title-color, inherit);
  }

  /* A div inherited its line-height already; as a heading it must not take a global
     h1..h6 line-height instead. Only a title that is not a div matches, so the default
     title is not touched. */
  .empty-state-title:not(div) {
    line-height: var(--empty-state-title-line-height, inherit);
  }

  .empty-state-description {
    font-size: var(--empty-state-description-font-size, 14px);
    color: var(--empty-state-description-color, inherit);
    opacity: var(--empty-state-description-opacity, 0.8);
    max-width: var(--empty-state-description-max-width, 360px);
    margin-top: 4px;
  }

  .empty-state-actions {
    display: var(--empty-state-actions-display, block);
    flex-direction: var(--empty-state-actions-flex-direction, row);
    align-items: var(--empty-state-actions-align-items, stretch);
    justify-content: var(--empty-state-actions-justify-content, normal);
    gap: var(--empty-state-actions-gap, 0);
    margin-top: var(--empty-state-actions-margin-top, 16px);
  }
</style>
