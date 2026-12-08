# EmptyState

A centered placeholder component for empty lists, search results, or views. Displays an optional icon/illustration, a required title, an optional description, and an optional action area (e.g. buttons). Inherits text color from its parent for seamless light/dark theme support.

## Usage

```svelte
<script>
  import { EmptyState, Button } from '@juspay/svelte-ui-components';
</script>

<EmptyState title="No results found" description="Try adjusting your search or filters.">
  {#snippet icon()}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  {/snippet}
  <Button text="Clear filters" />
</EmptyState>
```

### Minimal (Text Only)

```svelte
<EmptyState title="Empty inbox" description="Messages you receive will show up here." />
```

### With Icon, No Action

```svelte
<EmptyState title="No notifications" description="You're all caught up!">
  {#snippet icon()}
    <svg>...</svg>
  {/snippet}
</EmptyState>
```

### Title Only (No Description)

```svelte
<EmptyState title="No results found" />
```

### Density

`density` sets sane padding/gap defaults for the placeholder's context, without a
wrapper class. Omit it for today's default sizing.

```svelte
<!-- Roomier, for a full route/view standing in for its content -->
<EmptyState density="page" title="No results found" />

<!-- Tighter, for a constrained panel, popover, or rail -->
<EmptyState density="panel" title="Nothing here yet" />
```

### Authored Layout

Use `unstyled` when a product owns the illustration size, spacing, and typography.
The root retains `classes` and `testId`; named snippets render directly beneath it,
without sized, faded, or padded slot wrappers. The fallback title still respects
`headingLevel`. Density and component appearance tokens apply only in styled mode.

```svelte
<EmptyState unstyled title="" classes="product-empty-state">
  {#snippet icon()}<img src="/empty-orders.svg" alt="" />{/snippet}
  {#snippet titleSnippet()}<h2>No orders yet</h2>{/snippet}
  {#snippet descriptionSnippet()}<p>Your orders appear here.</p>{/snippet}
</EmptyState>
```

### Left-Aligned (or any other alignment)

`align-items` was previously hardcoded to `center`. `--empty-state-align-items`
now reaches it directly — no wrapper class required. `--empty-state-text-align` (default `center`)
aligns the text itself, so set both for content that wraps:

```svelte
<div style="--empty-state-align-items: flex-start; --empty-state-text-align: left;">
  <EmptyState title="Left-aligned" description="Aligned via a CSS variable." />
</div>
```

## Props

| Prop               | Type                         | Required | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------ | ---------------------------- | -------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| unstyled           | `boolean`                    | No       | `false` | Render authored layout without component styles or slot wrappers.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| title              | `string`                     | Yes      | `-`     | Primary heading text. When `titleSnippet` is provided this value is not rendered, but the prop is still required for backward-compatibility (pass `""` as the minimal valid value).                                                                                                                                                                                                                                                                                                                                                                 |
| description        | `string`                     | No       | `-`     | Supporting text displayed below the title. Omitted entirely when absent or empty. Silently discarded when `descriptionSnippet` is provided.                                                                                                                                                                                                                                                                                                                                                                                                         |
| titleSnippet       | `Snippet`                    | No       | `-`     | Optional snippet that replaces the `title` string at render time. Use for rich markup (e.g. formatted text, inline icons). Takes full rendering priority over `title`.                                                                                                                                                                                                                                                                                                                                                                              |
| descriptionSnippet | `Snippet`                    | No       | `-`     | Optional snippet that replaces the `description` string at render time. Use for rich markup (e.g. links, emphasis). Takes full rendering priority over `description`.                                                                                                                                                                                                                                                                                                                                                                               |
| classes            | `string`                     | No       | `-`     | CSS class string applied to the component's top-level element. Useful for theming — define classes with CSS variable overrides and pass them to create variant styles.                                                                                                                                                                                                                                                                                                                                                                              |
| testId             | `string`                     | No       | `-`     | Value applied to the `data-pw` attribute on the root element for test selection. When supplied, the title and rendered description wrappers receive `${testId}-title` and `${testId}-description` respectively; no description wrapper is added when no description is rendered.                                                                                                                                                                                                                                                                    |
| density            | `'page' \| 'panel'`          | No       | `-`     | Sets sane padding/gap defaults for the placeholder's context, without a wrapper class. Omit for today's default sizing (unchanged). Also reflected onto the root element as `data-density`, so a consumer's own CSS can target it too. `--empty-state-padding` / `--empty-state-gap` still take priority over either density's default when set.                                                                                                                                                                                                    |
| headingLevel       | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | No       | `-`     | Renders the title as that heading level for the page outline; omitted (or not 1-6) keeps the plain div. Size, weight, colour and line height stay the title's own.                                                                                                                                                                                                                                                                                                                                                                                  |
| variant            | `'nodata'`                   | No       | `-`     | Applies the "no data" look for a page or panel standing in for missing content: roomier vertical padding, a centred column of actions, a spaced title and a description capped to a readable width. Omit for today's look, unchanged. Reflected onto the root element as `data-variant`. Every value is a `--empty-state-nodata-*` token, so it can be tuned per instance. The variant does not read the plain `--empty-state-padding` or `--empty-state-description-max-width`, and it replaces the `display`, `flex-direction` and `align-items` of the actions area (`--empty-state-actions-display`, `--empty-state-actions-flex-direction`, `--empty-state-actions-align-items`); `--empty-state-actions-justify-content`, `--empty-state-actions-gap` and `--empty-state-actions-margin-top` still apply. Its padding replaces `density`'s padding, but `density`'s gap still applies. |
| illustration       | `string`                     | No       | `-`     | Source of a picture drawn above the title. When set it replaces the `icon` snippet. Styled mode only: ignored when `unstyled`, where the `icon` snippet renders instead. Omit for no picture.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| illustrationAlt    | `string`                     | No       | `''`    | Alternative text for `illustration`. Empty marks the picture as decoration.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| illustrationWidth  | `number`                     | No       | `-`     | The picture's own width in pixels. With `illustrationHeight` it reserves the picture's box before the file arrives, so the page does not jump. Ignored unless both are positive whole numbers.                                                                                                                                                                                                                                                                                                                                                      |
| illustrationHeight | `number`                     | No       | `-`     | The picture's own height in pixels. See `illustrationWidth`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## Snippets

Svelte 5 Snippet props — pass content blocks to the component.

| Snippet            | Type      | Description                                                                                                                                                       |
| ------------------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| icon               | `Snippet` | Icon or illustration area above the title. Rendered inside a sized container with configurable dimensions and color.                                              |
| titleSnippet       | `Snippet` | Rich-markup override for the title area. When provided, it takes full rendering priority over the `title` string prop — only the snippet is rendered.             |
| descriptionSnippet | `Snippet` | Rich-markup override for the description area. When provided, it takes full rendering priority over the `description` string prop — only the snippet is rendered. |
| children           | `Snippet` | Action area below the description. Typically used for buttons like "Create new", "Clear filters", "Try again", etc.                                               |

### Rich-Markup Title and Description via Snippets

Use `titleSnippet` and `descriptionSnippet` when the plain string props are not enough — for example, to add inline icons, links, or formatted text.

```svelte
<script>
  import { EmptyState, Button } from '@juspay/svelte-ui-components';
</script>

<!-- Rich title with an inline badge -->
<EmptyState title="No results">
  {#snippet titleSnippet()}
    <span>No results <em>yet</em></span>
  {/snippet}
  {#snippet descriptionSnippet()}
    Try a <a href="/help">different search</a> or clear your filters.
  {/snippet}
  <Button text="Clear filters" />
</EmptyState>
```

```svelte
<!-- Minimal snippet usage — title only -->
<EmptyState title="">
  {#snippet titleSnippet()}
    <strong>Nothing here</strong> — check back later
  {/snippet}
</EmptyState>
```

## CSS Variables

Override these custom properties to theme the component.

| Variable                                      | Default        | CSS Property    | Description                                                                                 |
| --------------------------------------------- | -------------- | --------------- | ------------------------------------------------------------------------------------------- |
| `--empty-state-padding`                       | `32px 16px`    | padding         | Padding of the empty state container. Overrides either density's own default when set.      |
| `--empty-state-illustration-max-height`       | `200px`        | max-height      | Tallest the `illustration` picture may draw.                                                |
| `--empty-state-nodata-title-margin-bottom`    | `16px`         | margin-bottom   | Space under the title when `variant="nodata"`.                                              |
| `--empty-state-nodata-padding`                | `10vh 16px`    | padding         | Padding of the container when `variant="nodata"`.                                           |
| `--empty-state-nodata-description-max-width`  | `28rem`        | max-width       | Widest the description grows when `variant="nodata"`.                                       |
| `--empty-state-nodata-actions-display`        | `flex`         | display         | Layout of the actions area when `variant="nodata"`.                                         |
| `--empty-state-nodata-actions-flex-direction` | `column`       | flex-direction  | Direction of the actions area when `variant="nodata"`.                                      |
| `--empty-state-nodata-actions-align-items`    | `center`       | align-items     | Alignment of the actions area when `variant="nodata"`.                                      |
| `--empty-state-align-items`                   | `center`       | align-items     | Cross-axis alignment of the container's own children (e.g. `flex-start` to left-align).     |
| `--empty-state-text-align`                    | `center`       | text-align      | Text alignment of all content.                                                              |
| `--empty-state-gap`                           | `0px`          | gap             | Gap between flex children. Overrides either density's own default when set.                 |
| `--empty-state-icon-size`                     | `48px`         | width, height   | Width and height of the icon container.                                                     |
| `--empty-state-icon-color`                    | `currentColor` | color           | Color of the icon. Inherits from parent by default.                                         |
| `--empty-state-icon-opacity`                  | `0.4`          | opacity         | Opacity of the icon for subtle visual treatment.                                            |
| `--empty-state-icon-margin-bottom`            | `16px`         | margin-bottom   | Space below the icon or illustration.                                                          |
| `--empty-state-title-font-size`               | `16px`         | font-size       | Font size of the title.                                                                     |
| `--empty-state-title-font-weight`             | `600`          | font-weight     | Font weight of the title.                                                                   |
| `--empty-state-title-color`                   | `inherit`      | color           | Color of the title. Inherits from parent by default.                                        |
| `--empty-state-title-line-height`             | `inherit`      | line-height     | Line height of the title; keeps a heading-level title off a global h1-h6 line height.       |
| `--empty-state-description-font-size`         | `14px`         | font-size       | Font size of the description.                                                               |
| `--empty-state-description-color`             | `inherit`      | color           | Color of the description. Inherits from parent by default.                                  |
| `--empty-state-description-opacity`           | `0.8`          | opacity         | Opacity of the description for visual hierarchy.                                            |
| `--empty-state-description-max-width`         | `360px`        | max-width       | Maximum width of the description for readability.                                           |
| `--empty-state-actions-display`               | `block`        | display         | Display mode of the actions container. Set to `flex` to lay out actions in a row or column. |
| `--empty-state-actions-flex-direction`        | `row`          | flex-direction  | Direction of the actions when `display` is `flex` (e.g. `column` to stack buttons).         |
| `--empty-state-actions-align-items`           | `stretch`      | align-items     | Cross-axis alignment of the actions when `display` is `flex` (e.g. `center`).               |
| `--empty-state-actions-justify-content`       | `normal`       | justify-content | Main-axis alignment of the actions when `display` is `flex`.                                |
| `--empty-state-actions-gap`                   | `0`            | gap             | Gap between action items when `display` is `flex`.                                          |
| `--empty-state-actions-margin-top`            | `16px`         | margin-top      | Space above the actions container.                                                          |

## Web Component

Tag: `<sui-empty-state>`

```html
<sui-empty-state title="No results" description="Try a different search.">
  <svg slot="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
  <button>Clear filters</button>
</sui-empty-state>
```

These props are exposed as attributes on the web component: `density`, `variant`, `illustration`,
`illustration-alt`, `illustration-width`, `illustration-height`, `heading-level` and the boolean
`unstyled`.

```html
<sui-empty-state density="panel" title="Nothing running" />

<sui-empty-state
  variant="nodata"
  title="No orders yet"
  illustration="/empty.svg"
  illustration-alt=""
  illustration-width="160"
  illustration-height="120"
  heading-level="2"
/>
```

`--empty-state-align-items` works across the shadow boundary just like every other
CSS custom property — set it on the host element (or an ancestor) directly:

```html
<sui-empty-state
  title="Left-aligned"
  style="--empty-state-align-items: flex-start; --empty-state-text-align: left;"
/>
```

### Slots

| Slot Name             | Maps to Snippet      | Description                                                                                                     |
| --------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------- |
| `icon`                | `icon`               | Icon or illustration content displayed above the title.                                                         |
| `title-snippet`       | `titleSnippet`       | Rich-markup override for the title area; defaults to the plain `title` string.                                  |
| `description-snippet` | `descriptionSnippet` | Rich-markup override for the description area; defaults to the plain `description` string (omitted when empty). |
| (default)             | `children`           | Action content (buttons, links) displayed below description.                                                    |
