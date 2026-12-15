# Skeleton

Render the real layout while a request is pending. Supply representative values so text and controls occupy the space the result will need. Skeleton measures the rendered children and overlays shimmer blocks while preserving container backgrounds and borders. For a fixed rectangle or a stack of identical rows, see [Shimmer](./Shimmer.md).

## Usage

```svelte
<script lang="ts">
  import { Skeleton, Table } from '@juspay/svelte-ui-components';

  let { rows }: { rows: string[][] | null } = $props();
  const placeholders = Array.from({ length: 5 }, () => ['••••••••', '••']);
</script>

<Skeleton loading={rows === null} label="Loading campaigns" testId="campaigns">
  <div data-shimmer-ignore-header>
    <Table
      sortable={false}
      tableHeaders={['Campaign', 'Orders']}
      tableData={rows ?? placeholders}
    />
  </div>
</Skeleton>
```

Keep column labels real. Use shorter values for counts and preserve the shape of structured cells, for example `{ text: '••••' }` for a tag. Disable sorting and omit actions on placeholder rows. Wrap the entire table so the fieldset and overlay sit outside the table. Header text remains visible and accessible. The body is inert during loading.

For a card or a row of metrics, put the values in the same elements used after the request completes.

```svelte
<Skeleton loading={pending} label="Loading overview">
  <div class="tiles">
    {#each metrics as metric (metric.id)}
      <article>
        <h3 data-shimmer-ignore>{metric.title}</h3>
        <strong>{pending ? '••••' : metric.value}</strong>
      </article>
    {/each}
  </div>
</Skeleton>
```

### Forms

```svelte
<form onsubmit={showFormData}>
  <Skeleton loading={pending} label="Loading profile">
    <label>Name <input name="name" value={pending ? '••••••' : profile.name} /></label>
  </Skeleton>
  <button type="submit">Show FormData</button>
</form>
```

The disabled fieldset excludes placeholder controls from native validation and FormData, including the first child. Keep a submit button outside the loading region if it should still work. Values remain in the DOM. Use dummy data and avoid starting work in child components that depends on real values.

## Props

| Prop        | Type      | Required | Default   | Description                                                                   |
| ----------- | --------- | -------- | --------- | ----------------------------------------------------------------------------- |
| loading     | `boolean` | Yes      | —         | Measure and mask the children.                                                |
| children    | `Snippet` | Yes      | —         | The layout to measure. Remains mounted across toggles.                        |
| label       | `string`  | No       | `Loading` | Status text announced once per loading cycle.                                 |
| minDuration | `number`  | No       | `0`       | Minimum loading time in milliseconds, including time already spent waiting.   |
| classes     | `string`  | No       | —         | Extra classes on the root.                                                    |
| testId      | `string`  | No       | —         | Root `data-pw` and `testID`. Blocks use `<testId>-block` or `skeleton-block`. |

## Measurement

The root has `data-skeleton` and `aria-busy`. An active outer Skeleton covers nested instances with one overlay and one status. Once loading ends the wrappers use `display: contents` and the overlay is removed. The loading root needs a layout box. Put flex or grid styling on a child container. Use positive, axis-aligned scaling. Rotation and skew are outside the measurement model.

| Child attribute                             | Effect                                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `data-shimmer-ignore`                       | Preserve a static heading or other real subtree. Keep interactive controls outside the loading region.  |
| `data-shimmer-ignore-header`                | Preserve descendant table heads, including sticky headers inside a scrollport.                          |
| `data-shimmer-no-children`                  | Measure a compound element as a single block.                                                           |
| `data-shimmer-lines`                        | Give each text run its own block. Put it on a cell or a wrapper inside the cell.                        |
| `data-shimmer-width`, `data-shimmer-height` | Override a measured leaf dimension with a positive number of CSS pixels, clipped to the available area. |

Text inside a table cell shares one block by default. For two stacked placeholders, use `<td data-shimmer-lines><div>Campaign</div><div>15 Dec</div></td>`.

Resize, scroll, DOM mutations, media loads and font completion schedule a new measurement. The last of at most 600 blocks expands to include excess rectangles. Split very long lists into sections for finer detail.

## CSS Variables

| Variable                            | Default                             | Description                                                                                   |
| ----------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------- |
| `--shimmer-background`              | `#e0e0e0`                           | Base fill. Import the library's theme-dark.css and set `data-theme="dark"` for dark surfaces. |
| `--shimmer-highlight`               | `rgba(255, 255, 255, 0.4)`          | Sweeping highlight.                                                                           |
| `--shimmer-opacity`                 | `1`                                 | Block opacity.                                                                                |
| `--shimmer-border-radius`           | `var(--radius, 4px)`                | Used when the measured element has no rounding.                                               |
| `--shimmer-duration`                | `var(--motion-duration, 1.5s)`      | Sweep duration.                                                                               |
| `--skeleton-block-animation-easing` | `var(--motion-easing, ease-in-out)` | Sweep easing.                                                                                 |
| `--sui-skeleton-display`            | `block`                             | Custom element host display.                                                                  |

Reduced motion keeps the base fill and removes the highlight.

## Web Component

Tag: `<sui-skeleton>`. Put markup in the default slot. Remove the Boolean `loading` attribute when data arrives. Use `min-duration` and `test-id` for the corresponding Svelte props.

While loading, the `<sui-skeleton>` host sits inside a temporary disabled fieldset styled with `display: contents`. When loading ends, the host returns to its original position.

```html
<sui-skeleton loading label="Loading profile" test-id="profile">
  <article>
    <strong>••••••••</strong>
    <p>••••••••••••</p>
  </article>
</sui-skeleton>
```

## Live examples

The `/components/skeleton` demo has independent Loading switches for a profile card, stat tiles, Table, a form with a FormData readout, a scrolling table with sticky headings, a scaled card, nested loaders, a 620-item list, locally hosted Nunito Sans and a dark surface.
