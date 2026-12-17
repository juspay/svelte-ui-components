import type { Snippet } from 'svelte';
import type { ChartHighlightAPI } from '../_chart/highlight';
import type { SeriesAggregate } from '../_chart/aggregate';

// ── Fill types (A1-2 pattern, A1-3 gradient) ──────────────────

export type BarFillPattern = {
  pattern: {
    /** SVG pattern element type: 'lines' | 'dots' | 'crosshatch' */
    type: 'lines' | 'dots' | 'crosshatch';
    /** Foreground stroke/fill color of the pattern marks */
    color?: string;
    /** Background fill color (defaults to transparent) */
    background?: string;
    /** Pattern cell size in px (default 8) */
    size?: number;
    /** Stroke width for line-based patterns (default 1.5) */
    strokeWidth?: number;
  };
};

export type BarFillGradientStop = {
  offset: number;
  color: string;
  opacity?: number;
};

export type BarFillGradient = {
  gradient: {
    stops: BarFillGradientStop[];
    /** 'vertical' → top-to-bottom (default), 'horizontal' → left-to-right */
    direction?: 'vertical' | 'horizontal';
  };
};

/** A bar's fill: plain CSS color string, SVG pattern fill, or linear gradient fill. */
export type BarFill = string | BarFillPattern | BarFillGradient;

// ── Data shapes ───────────────────────────────────────────────

export type BarChartDataPoint = {
  label: string;
  /** Value used for a standard bar. Ignored when [low, high] tuple is supplied. */
  value: number;
  /**
   * A1-1 floating / columnrange bar: [low, high] tuple where both are absolute
   * domain values. When present the bar spans from low to high instead of
   * from zero to value.
   */
  range?: [number, number];
  /** Per-bar fill: plain color, pattern, or gradient. Overrides series color. */
  color?: BarFill;
  /**
   * Custom text for this bar's value label, rendered verbatim instead of the
   * `valueFormat(value)` output. Lets a caller label a single bar differently —
   * e.g. a funnel baseline showing a raw count while the rest show a percentage.
   */
  valueLabel?: string;
};

export type BarChartSeries = {
  name: string;
  data: BarChartDataPoint[];
  /** Series-level fill: plain color, pattern, or gradient. */
  color?: BarFill;
  /**
   * Shows an aggregate of this series' `value`s beside its legend label (e.g.
   * "Revenue  $128K"). Aggregates that series' own values only -- in
   * `groupMode="stacked"` this is never the per-category stack total, which
   * is a separate, existing computation. Omit (or `'none'`, the default) to
   * show no aggregate; every chart renders unchanged without it.
   */
  aggregate?: SeriesAggregate;
  /**
   * Formatter for this series' legend aggregate. Defaults to the chart's own
   * `valueFormat` (or the built-in number formatter) -- set this only when
   * the aggregate needs a different unit than the axis, e.g. a percentage
   * average alongside a currency-formatted axis.
   */
  aggregateFormat?: (value: number) => string;
};

// ── Render-overlay escape hatch (A1-4) ───────────────────────

/**
 * Geometry for a single rendered bar, in inner (post-margin) coordinates — the
 * same space the overlay `<g>` draws in, so values map 1:1 without re-applying
 * the margin. `labelX`/`labelY` are the value-label anchor when `showValues` is
 * on, otherwise the bar's top-centre.
 */
export type BarChartBarPosition = {
  /** Zero-based index in render order. */
  index: number;
  /** Series index (0-based). */
  seriesIndex: number;
  /** Category / point index (0-based). */
  pointIndex: number;
  /** Bar rectangle x (left edge). */
  x: number;
  /** Bar rectangle y (top edge). */
  y: number;
  /** Bar rectangle width. */
  width: number;
  /** Bar rectangle height. */
  height: number;
  /** The datum's numeric value. */
  value: number;
  /** The datum's category label. */
  label: string;
  /** Value-label anchor x. */
  labelX: number;
  /** Value-label anchor y. */
  labelY: number;
};

export type BarChartRenderContext = {
  /** Inner drawing width (pixels) */
  innerWidth: number;
  /** Inner drawing height (pixels) */
  innerHeight: number;
  /**
   * Full margin offsets applied to the main <g> transform.
   * All four edges are exposed so consumers can compute chart
   * boundaries in both dimensions (e.g. innerWidth + margin.right
   * for a right-edge annotation, innerHeight + margin.bottom for
   * a bottom-edge connector in a funnel overlay).
   */
  margin: { top: number; right: number; bottom: number; left: number };
  /**
   * Per-bar geometry in render order. Lets an overlay anchor annotations
   * (e.g. an icon above the first funnel step's value) to a specific bar
   * without re-deriving the band scale from innerWidth.
   */
  bars: BarChartBarPosition[];
};

// ── Component property types ──────────────────────────────────

export type BarChartProperties = OptionalBarChartProperties & BarChartEventProperties;

export type OptionalBarChartProperties = {
  data?: BarChartDataPoint[];
  series?: BarChartSeries[];
  orientation?: 'vertical' | 'horizontal';
  showValues?: boolean;
  showGridlines?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  barPadding?: number;
  /**
   * Corner radius on bar/column shapes in pixels. Defaults to
   * `DEFAULT_CHART_CORNER_RADIUS` (4), mirroring the design system's base
   * `--radius` token. SVG `rx`/`ry` cannot read CSS `var()`, so pass this
   * prop explicitly to track a changed `--radius` at runtime.
   */
  barRadius?: number;
  aspectRatio?: number;
  /**
   * Upper bound (px) on the rendered chart height. The chart height is derived from
   * its width via `aspectRatio`; on wide or scrollable surfaces that can balloon the
   * chart. Cap it here to keep the chart compact (defaults to `Infinity` = uncapped).
   */
  maxHeight?: number;
  /** Lower bound (px) on the rendered chart height (defaults to `0`). */
  minHeight?: number;
  xAxisLabel?: string;
  yAxisLabel?: string;
  yDomain?: [number, number];
  valueFormat?: (value: number) => string;
  groupMode?: 'grouped' | 'stacked';
  showLegend?: boolean;
  /**
   * When `true` and `groupMode="stacked"`, normalises each category's stack to
   * 100% so bars represent proportions rather than absolute values. The Y axis
   * runs 0–100 and value labels are suffixed with `%` (unless `valueFormat` is
   * provided to override the default formatter).
   */
  stackNormalize?: boolean;
  /**
   * When `true`, wraps the SVG in a horizontally-scrollable container so that
   * wide charts with many categories remain readable at small container widths.
   * Combine with `minBandWidth` to control how much each category band expands
   * before the chart begins to overflow and scroll.
   */
  scrollable?: boolean;
  /**
   * Minimum pixel width per category band when `scrollable` is `true`.
   * The chart's inner width grows until every band is at least this many pixels
   * wide, then the scroll container takes over. Has no effect when `scrollable`
   * is `false`. Default is `48`.
   */
  minBandWidth?: number;
  /**
   * Fixed horizontal inset (px) between the svg edges and the plot, overriding
   * the auto-computed left/right margins. Use for edge-to-edge funnels where
   * the auto layout's tick-label padding leaves dead space beside the first and
   * last bars. Category tick labels near the edges may clip if they are wider
   * than their band, so pair small values with short labels.
   */
  marginX?: number;
  tooltipSnippet?: Snippet<[BarChartDataPoint, number]>;
  empty?: Snippet;
  /**
   * A1-4 escape hatch: a Snippet rendered inside the SVG transform group after
   * all bars. Use for overlays, annotations, or drop-off indicators that must
   * live in SVG coordinate space.
   */
  renderOverlay?: Snippet<[BarChartRenderContext]>;
  /**
   * Called once on mount with an imperative `ChartHighlightAPI` handle.
   * Use `api.highlight(index)` to emphasise a specific bar (by its zero-based
   * position within the category axis) and dim all others. Pass `null` to clear.
   * The `type` field on the handle is always `'bar-chart'`.
   */
  onchartready?: (api: ChartHighlightAPI) => void;
  /** @deprecated Use `onchartready` instead. */
  onChartReady?: (api: ChartHighlightAPI) => void;
  /**
   * Declarative complement to `onChartReady`. When set to a non-null number the
   * bar at that zero-based category index is highlighted (full opacity) and the
   * remaining bars are dimmed. Set to `null` or omit to show all bars normally.
   */
  highlightedIndex?: number | null;
  /**
   * When `true`, each series' values are expressed as a percentage of that
   * series' own first data point. A value equal to the baseline renders as 100,
   * a value twice the baseline as 200, and so on. Useful for comparing relative
   * growth across series that start at very different absolute levels.
   * Has no effect on series that have no data or whose first point is zero.
   */
  normaliseToFirstPoint?: boolean;
  /**
   * When set, only the top `topN` bars (by descending value) are shown
   * individually. The remaining bars are aggregated into a single bar whose
   * value is the sum of all omitted bars and whose label is `overflowLabel`
   * (default `"Other"`). Has no effect when the data has `topN` or fewer bars.
   * In multi-series mode the ranking is based on the first series.
   */
  topN?: number;
  /**
   * Label for the aggregated overflow bar produced by `topN`. Defaults to
   * `"Other"`. Has no effect when `topN` is not set.
   */
  overflowLabel?: string;
  /**
   * When `true`, bar rectangles are not rendered. Only the axis labels, gridlines,
   * and legend remain visible. Useful for building legend-only or label-only
   * thumbnails alongside a full chart.
   */
  hideBarGraphics?: boolean;
  /** Legend items become click/keyboard toggles for series visibility. */
  interactiveLegend?: boolean;
  /** Hide the legend when the measured chart width is below this px value; 0 disables. */
  hideLegendBelow?: number;
  /** Render the tooltip into document.body (position:fixed) so scroll/overflow ancestors never clip it. */
  tooltipPortal?: boolean;
  /**
   * Accessible name of the chart (`aria-label` on its `<svg>`). Say what the chart
   * shows, e.g. `"Monthly revenue, January to June"`. When omitted a name is
   * derived from the chart's own data (`"{yAxisLabel} bar chart"`, else the series names, else `"Bar chart"`), so an unlabelled chart is still
   * identifiable -- but a name written for the page is almost always better.
   */
  ariaLabel?: string;
  /**
   * Optional longer description (trend, range, the takeaway) announced after the
   * name. Rendered as an SVG `<desc>` referenced by `aria-describedby`.
   */
  ariaDescription?: string;
  testId?: string;
  classes?: string;
};

export type BarChartEventProperties = {
  onbarclick?: (event: { index: number; dataPoint: BarChartDataPoint }) => void;
  /** @deprecated Use `onbarclick` instead. */
  onBarClick?: (event: { index: number; dataPoint: BarChartDataPoint }) => void;
  onbarhover?: (event: { index: number; dataPoint: BarChartDataPoint } | null) => void;
  /** @deprecated Use `onbarhover` instead. */
  onBarHover?: (event: { index: number; dataPoint: BarChartDataPoint } | null) => void;
};
