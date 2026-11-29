<script lang="ts">
  import type { Snippet } from 'svelte';
  import AnimatedNumber from '#lib/AnimatedNumber/AnimatedNumber.svelte';

  let counter = $state(99);
  let revenue = $state(1234567);
  let percent = $state(42);
  let money = $state(99.99);
  let statValue = $state('₹1.23Cr');

  const STAT_VALUES = ['₹1.23Cr', '₹1.45Cr', '₹9.80Cr', '₹12.4Cr', '₹98.7L'] as const;
  let statIndex = $state(0);

  const cycleStat = (): void => {
    statIndex = (statIndex + 1) % STAT_VALUES.length;
    statValue = STAT_VALUES[statIndex];
  };

  let signed = $state(-42);

  const burst = (): void => {
    // Finite, synchronous timeouts -- never a repeating interval, which is what
    // put thinking-indicator on the visual suite's permanently-excluded list.
    [40, 80, 120, 160, 200].forEach((delay, step) => {
      setTimeout(() => (counter = 500 + step * 111), delay);
    });
  };

  function scrollNumberRow(event: KeyboardEvent & { currentTarget: HTMLDivElement }): void {
    const region = event.currentTarget;
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      region.scrollWidth <= region.clientWidth ||
      (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
    ) {
      return;
    }

    event.preventDefault();
    region.scrollLeft += event.key === 'ArrowRight' ? 40 : -40;
  }

  function watchNumberRow(region: HTMLDivElement): { destroy(): void } {
    const update = () => {
      region.tabIndex = region.scrollWidth > region.clientWidth ? 0 : -1;
    };
    const observer = new ResizeObserver(update);
    observer.observe(region);
    for (const child of region.children) {
      observer.observe(child);
    }
    update();
    return { destroy: () => observer.disconnect() };
  }

  const randomise = (): void => {
    counter = Math.floor(Math.random() * 10000);
    revenue = Math.floor(Math.random() * 99999999);
    percent = Math.floor(Math.random() * 101);
    money = Math.round(Math.random() * 100000) / 100;
  };
</script>

{#snippet numberRow(label: string, content: Snippet)}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="demo-row big"
    role="region"
    aria-label={label}
    tabindex="-1"
    onkeydown={scrollNumberRow}
    use:watchNumberRow
  >
    {@render content()}
  </div>
{/snippet}

<div class="page-header">
  <span class="category-badge">Data Display</span>
  <h1>AnimatedNumber</h1>
</div>

<h2 class="demo-examples-heading">Examples</h2>

<p class="intro">
  A per-digit odometer. Each digit is an overflow-clipped column holding the glyphs 0&ndash;9; a
  value change rewrites one CSS custom property per column and a tokenised <code>transition</code>
  does the rest. No <code>requestAnimationFrame</code>, no timer, no
  <code>element.animate()</code>, no <code>$effect</code>.
</p>

<h3>Click to watch it roll</h3>
{#snippet numberExample1()}
  <AnimatedNumber value={counter} testId="counter" />
{/snippet}
{@render numberRow('Rolling counter', numberExample1)}
<div class="demo-row">
  <button onclick={() => (counter += 1)}>+1</button>
  <button onclick={() => (counter += 7)}>+7</button>
  <button onclick={() => (counter += 100)}>+100</button>
  <button onclick={() => (counter = Math.max(0, counter - 137))}>&minus;137</button>
  <button onclick={() => (counter = 99)}>reset to 99</button>
</div>
<p class="state-display">
  99 &rarr; 100 is the interesting one: the two existing columns roll, the new leading column mounts
  at rest.
</p>

<h3>Grouping, currency and percent</h3>
{#snippet numberExample2()}
  <AnimatedNumber
    value={revenue}
    format={{ style: 'currency', currency: 'INR' }}
    testId="revenue"
  />
{/snippet}
{@render numberRow('Currency amount', numberExample2)}
{#snippet numberExample3()}
  <AnimatedNumber value={money} format={{ style: 'currency', currency: 'USD' }} testId="money" />
  <AnimatedNumber value={percent / 100} format={{ style: 'percent' }} testId="percent" />
{/snippet}
{@render numberRow('Dollar and percent amounts', numberExample3)}
<div class="demo-row">
  <button onclick={randomise}>randomise all</button>
  <button onclick={() => (money = 100.01)}>$99.99 &rarr; $100.01</button>
  <button onclick={() => (money = 99.99)}>back to $99.99</button>
</div>

<h3>Indian grouping (the shape changes, not just the digits)</h3>
{#snippet numberExample4()}
  <AnimatedNumber value={revenue} locale="en-IN" testId="en-in" />
{/snippet}
{@render numberRow('Indian grouping', numberExample4)}
<p class="state-display">
  en-IN groups 1,00,000 rather than 100,000 &mdash; the separator positions move.
</p>

<h3>Pre-formatted strings &mdash; the StatCard case</h3>
{#snippet numberExample5()}
  <AnimatedNumber value={statValue} testId="stat" />
{/snippet}
{@render numberRow('Pre-formatted amount', numberExample5)}
<div class="demo-row">
  <button onclick={cycleStat}>next value</button>
</div>
<p class="state-display">
  No number is passed at all &mdash; just the string <code>StatCard.value</code> already holds.
  <code>₹1.23Cr &rarr; ₹1.45Cr</code> rolls two digits and leaves ₹, 1, . and Cr alone.
  <code>₹12.4Cr &rarr; ₹98.7L</code> is a genuinely different shape and degrades to a swap.
</p>

<h3>Edge cases</h3>
{#snippet numberExample6()}
  <AnimatedNumber value={signed} testId="signed" />
  <AnimatedNumber value={0} testId="zero" />
  <AnimatedNumber value={Number.NaN} testId="nan" />
  <AnimatedNumber value={Number.POSITIVE_INFINITY} testId="infinity" />
{/snippet}
{@render numberRow('Signed and special number values', numberExample6)}
{#snippet numberExample7()}
  <AnimatedNumber value={3.14159} format={{ minimumFractionDigits: 5 }} testId="fraction" />
  <AnimatedNumber value={98765432109876} testId="huge" />
  <AnimatedNumber value="N/A" testId="no-digits" />
  <!-- A string whose literals include an ordinary space. Durations reach this
         shape ("12m 15s"), and so does any caller formatting its own value. -->
  <AnimatedNumber value="12m 15s" testId="spaced" />
{/snippet}
{@render numberRow('Fraction and large number values', numberExample7)}

<div class="demo-row">
  <button onclick={() => (signed = signed > 0 ? -signed : Math.abs(signed) || 5)}>flip sign</button>
  <button onclick={burst}>burst: 5 changes in 200ms</button>
</div>
<p class="state-display">
  Sign crossing, signed zero, NaN, Infinity, fractions, a 14-digit value, and a string with no
  digits at all. The burst button checks that rapid retargeting settles on the final value rather
  than stranding mid-roll.
</p>

<h3>Entry animation</h3>
<p>
  <code>animateOnMount</code> rolls the columns up from zero when the number first appears. It is off
  by default. It matters most where the figure lands once and then never changes &mdash; a dashboard metric
  that arrives with a fetch and then sits there &mdash; because without it such a number is static for
  its whole life and the odometer never does anything at all.
</p>
{#snippet numberExample8()}
  <AnimatedNumber value={60000} animateOnMount testId="entry" />
  <AnimatedNumber
    value={1240}
    format={{ style: 'currency', currency: 'INR' }}
    animateOnMount
    testId="entry-currency"
  />
{/snippet}
{@render numberRow('Entry animation amounts', numberExample8)}

<h3>Theming through the motion tokens</h3>
{#snippet numberExample9()}
  <span class="slow"><AnimatedNumber value={counter} testId="slow" /></span>
  <span class="snappy"><AnimatedNumber value={counter} testId="snappy" /></span>
{/snippet}
{@render numberRow('Motion timing amounts', numberExample9)}
<p class="state-display">
  Left: <code>--motion-duration: 2s</code>. Right:
  <code>--animated-number-digit-transition-duration: 120ms</code>. Same component, same value.
</p>

<style>
  .demo-row {
    display: flex;
    gap: 1rem;
    align-items: center;
    flex-wrap: wrap;
    margin-bottom: 0.75rem;
  }
  .demo-row.big {
    min-width: 0;
    overflow-x: auto;
    font-size: 2.5rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  /*
   * Native demo controls take their paint from the shell's `--doc-*` tokens, which
   * switch with the theme. A literal `#fff` background kept its light surface in
   * dark mode while the UA repainted the label in the dark scheme's `buttontext`
   * (white), so all eleven actions rendered white on white. Every state names its
   * own foreground/background pair, so none can fall back to a UA default.
   */
  button {
    padding: 0.4rem 0.8rem;
    border-radius: 6px;
    border: 1px solid var(--doc-btn-border, #d1d5db);
    background: var(--doc-btn-bg, #ffffff);
    color: var(--doc-text-primary, #374151);
    cursor: pointer;
    font: inherit;
  }
  button:hover:not(:disabled) {
    background: var(--doc-btn-hover-bg, #f9fafb);
    border-color: var(--doc-accent-border, #818cf8);
  }
  button:active:not(:disabled) {
    background: var(--doc-accent-subtle-bg, #e0e7ff);
    border-color: var(--doc-accent-border, #818cf8);
  }
  button:focus-visible {
    outline: 2px solid var(--doc-accent, #4f46e5);
    outline-offset: 2px;
  }
  button:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .slow {
    --motion-duration: 2s;
  }
  .snappy {
    --animated-number-digit-transition-duration: 120ms;
    --animated-number-digit-transition-easing: cubic-bezier(0.2, 0.9, 0.3, 1.3);
  }
  .state-display {
    color: var(--doc-text-muted, #4b5563);
    font-size: 0.9rem;
    margin: 0 0 1.5rem;
  }
</style>
