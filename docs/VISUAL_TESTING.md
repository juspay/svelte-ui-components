# Visual regression testing

Every component demo route is screenshotted and compared against a committed
baseline. This catches the class of change the functional Playwright suite
cannot see: a shifted border-radius, a colour that no longer resolves, a layout
that collapses. Those assertions pass a DOM check and still ship a broken
component.

## Running it

```bash
pnpm run test:visual           # compare against committed baselines
pnpm run test:visual:update    # regenerate baselines after an intended change
```

Both require Docker. There is no host-native mode, and that is a deliberate
constraint rather than an oversight — see below.

## Why it only runs in a container

A screenshot comparison is valid only if the renderer that produced the baseline
and the renderer checking it are the same. They are not the same across macOS
and Linux (different font stacks and glyph rasterisation), between a bare
`ubuntu-latest` runner and the Playwright image (different font packages and
freetype builds), or between two Playwright versions (each bundles its own
Chromium).

Any of those shifts antialiasing along every glyph edge, which with an exact
comparison fails every route at once while nothing about the components changed.
The usual workaround is a pixel tolerance, which then hides the small real
regressions the suite exists to catch.

So the renderer is pinned instead: `mcr.microsoft.com/playwright:v1.60.0-noble`,
used by `scripts/visual-test.sh` locally and by the `container:` block in
`.github/workflows/visual.yml`. A baseline regenerated on a laptop is the same
measurement CI takes, which is what lets almost every route compare with `maxDiffPixelRatio: 0` and no allowance. That is not pixel identity: see "What the comparison catches, and what it does not" below.

**Three places pin the version and must move together:**

| File                           | What it pins               |
| ------------------------------ | -------------------------- |
| `package.json`                 | `@playwright/test` version |
| `scripts/visual-test.sh`       | `IMAGE`                    |
| `.github/workflows/visual.yml` | `container.image`          |

The script fails fast if the image and `node_modules` disagree, so a partial
bump is caught before it produces a bogus diff on every route.

## What is compared

`main.content` on each `/components/<slug>` route — the demo area only.

The rendered `docs/*.md` block that the demo layout appends below every demo is
hidden first. Those pixels are documentation, not component rendering; including
them would mean every prose edit failed this suite.

Routes are discovered from `src/routes/components/` at run time rather than
hand-listed, so **a new component demo without a baseline fails the suite**.
That is intentional: an opt-in list is how visual coverage silently rots.

The SUI homepage has its own captures at 390 × 844 and 1440 × 900 in light and
dark mode. Each layout captures the full page at rest and the viewport with the
release environment menu open. Run the focused comparison with
`pnpm run test:visual --grep 'SUI homepage'`.

### What is NOT compared

The general component-route sweep captures each route **in its at-rest state**. Anything that only appears
after interaction — an open Modal, a fired Toast, an expanded Menu, a hovered
Tooltip — is not covered, because nothing clicks the demo's buttons first. The
components' _triggers_ are compared; their overlay states are not.

This is a real coverage gap, not an oversight, and worth knowing before treating
a green run as "the UI is unchanged". Extending coverage means adding
interaction steps per route, which is a larger piece of work than baselining the
default render.

## How determinism is achieved

Four separate causes of instability had to be handled. Each was found by
inspecting a failing diff, not by guessing.

**Off-origin requests are stubbed.** The BrandLoader demo points at
`https://picsum.photos/64/64?random=41`, which returns _a different photograph
on every request_ — its baseline could never reproduce. `i.pravatar.cc` behaves
the same way elsewhere. All off-origin images are now served as a fixed local
stub and other off-origin requests are refused, which also removes a network
dependency: without it the suite fails whenever a third-party image host is slow.

**The clock is paused.** `page.clock.install()` alone leaves time running, so an
interval kept ticking on wall-clock time. `page.clock.pauseAt()` is what stops it:
timers then fire only when the test advances them, and the test advances a fixed
amount. Pinning only the date (`setFixedTime`) was not enough: the Chat and
ThinkingIndicator demos append content on an interval, which grew the element
between successive screenshots so the comparison never stabilised. Two demos run
a timer _cascade_ rather than a one-shot timer and need enough fake time to
reach their terminal state — `chat` and `tool-call-log`, both listed in
`SETTLE_OVERRIDES`.

**The viewport is sized to each page.** Capturing a demo taller than the
viewport made Playwright scroll the element to stitch the shot, and scrolling is
itself an input: content that renders lazily on scroll changed height
mid-capture. A fixed tall viewport was not enough — 11 of the demos exceed
4000px, the tallest at 12209px, so exactly those kept scrolling and exactly
those stayed flaky. Each test now grows the viewport to its own page height
first, looping until the height stops changing, since growing the viewport can
itself reveal more content.

**Two demos can never be fitted, and are pinned instead.** The demo shell is
`min-height: 100vh`, so a page that adds its own full-height element grows by
exactly what the viewport gains — fitting it is an infinite loop. Measured
against a fixed control:

| Route          | Content height vs viewport | Sized against |
| -------------- | -------------------------- | ------------- |
| `table`        | 36388px at every viewport  | its content   |
| `brand-loader` | grows 1× the viewport gain | the viewport  |
| `status`       | grows 3× the viewport gain | the viewport  |

The loop used to run out of attempts on those two and capture at whatever size
the attempt budget happened to leave, which is why `brand-loader` was one of the
routes that kept flaking. `status` was the clearest symptom: its baseline had
grown to 60209px, of which roughly 92% was stretched empty space, because each
attempt inflated the viewport and the page inflated to match. Growth that tracks
the viewport is now detected and the page is captured at the default viewport —
a size somebody chose rather than one the loop ran out of patience at. The
`status` baseline is 2609px and 84% smaller as a result, with all seven of its
demo variants still in frame.

A page that is neither fitted nor viewport-relative fails, rather than being
captured mid-scroll.

**CSS animations are removed via a stylesheet.** `animation: none` on every
element and pseudo-element. Playwright's `animations: 'disabled'` alone left
ThinkingIndicator oscillating between two heights. Tagging animating elements
with a marker class did not work either — Svelte rewrites the class attribute on
re-render and dropped the marker. A stylesheet rule cannot be overwritten that
way. `animation: none` renders each element from its base CSS rather than a
keyframe, so entry animations settle rather than freezing mid-transition; the
Modal and Toast baselines were checked by eye to confirm this.

Images are also awaited explicitly, since a late-arriving image changes both the
pixels and — before it has intrinsic size — the element's height.

### Masked regions

Two routes contain genuinely non-deterministic pixels and have that region
masked; the rest of the route is still compared. Masking a region is always
preferable to skipping a route.

| Route           | Masked      | Why                                                                             |
| --------------- | ----------- | ------------------------------------------------------------------------------- |
| `lottie-player` | `.demo-row` | Lottie drives frames from rAF in JS; `animations: 'disabled'` cannot pin those. |
| `media-player`  | `.demo-row` | Renders a real `<video>`; the decoded frame depends on decoder timing.          |

## What the comparison catches, and what it does not

`toHaveScreenshot` has two thresholds, and the suite sets only one of them to zero.
`maxDiffPixelRatio: 0` allows no pixel to differ _by more than the per-pixel
`threshold`_, which `playwright.visual.config.ts` sets explicitly to `0.2`. A pixel
counts as different only when its pixelmatch YIQ delta exceeds `35215 × 0.2²`, about
1408.6. So this is not a pixel-identity check.

- **Colour-only changes under that delta are invisible.** The contrast fix
  `#637c95` to `#4d6174` measures 354.6 and passed the whole suite with no baseline
  touched. Guard colour in a unit test: `src/lib/a11y-contrast.test.ts` pins the
  contrast defaults. Geometry is what this suite guards well, because a size mismatch
  fails before any pixel is compared.
- **The threshold stays at 0.2 because capture noise reaches it.** Measured on 14
  Sep 2026 with two captures of every route and no change between them, `hitl`
  differed from itself by up to 1314.3 and `theme-switcher` by 520.2: 93% and 37% of
  the 1408.6 budget. `theme-switcher` has since been pinned. The `hitl` cause was
  later traced to the fake clock still running, and `clock.pauseAt` was added, but
  the comparison has not been re-run since, so the threshold stays until it is. See
  issue #622.
- **`--update-snapshots` cannot repair a stale baseline that differs by less than the
  threshold.** It applies the same threshold, so it writes nothing and reports
  success. Delete the PNG and run the suite again: a missing baseline is not a
  comparison.

## When a diff appears

CI uploads a `visual-report` artifact on failure containing expected/actual/diff
PNG triplets. Look at the diff before doing anything else.

- **Unintended change** → fix the component. The baseline is correct.
- **Intended change** → run `pnpm run test:visual:update` and commit the changed
  PNGs _in the same commit as the code that changed them_, so review sees the
  rendering change next to its cause.

Never regenerate baselines to turn a red suite green without looking at the
diff. That converts the tool into a rubber stamp.

### Excluded routes

None at present. A route that cannot be baselined is declared in `EXCLUDED` and becomes a
skipped test rather than being omitted, so it still appears in the report with its reason
attached. `thinking-indicator` and `task-list` used to be listed; both were removed once the
cause that earned the entry was fixed (the fake clock was never paused), so re-check an
entry's reason before assuming it still holds, and before adding one.
`thinking-indicator` is now baselined as a whole route and by
`tests/visual/thinking-indicator-states.visual.ts`; `task-list` is baselined with a small
pixel allowance in `TOLERANCES`.

**Do not use `test.skip(condition, reason)` inside the describe body to add to
this list.** That form applies to the whole enclosing describe: it skipped
every route while the job still exited 0, which is a gate that reports success
without checking anything.

## Cost

Around 115 baseline PNGs, ~11MB total. `main.content` stretches to the viewport, so a short
demo's PNG is mostly empty — which compresses well, but means a baseline refresh
is a visible diff in review.
