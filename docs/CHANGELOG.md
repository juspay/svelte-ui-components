# Changelog All notable changes to this project will be documented in this file. The format is
based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> Releases after 4.62.2 are not written back to this file, because release runs no longer push to
> `release`. Their notes are on [GitHub Releases](https://github.com/juspay/svelte-ui-components/releases).

## [Unreleased](https://github.com/juspay/svelte-ui-components/compare/HEAD..4.62.1)

4.62.1 fixed the lazy loaders, but markdown.ts still imported './render'
statically, so loading markdown.js directly in Node still failed with
ERR_MODULE_NOT_FOUND. markdown.ts now imports './render.js', and the
guard test also covers the renderers' static runtime imports. All three
built modules (markdown.js, render.js, load.js) now load in plain Node.

-
fix(MarkdownText): import render.js by full file name in markdown.ts too ([73b27b7](https://github.com/juspay/svelte-ui-components/commit/73b27b7e71fc5ae57a6ca3584caa111105394670))

## [4.62.1](https://github.com/juspay/svelte-ui-components/compare/4.62.1..4.62.0) - 2 December 2026

The lazy loaders imported './markdown' and './render' without an extension.
Packaging keeps a dynamic import's specifier as written, and Node's ESM
resolver does not guess extensions the way Vite does, so any consumer
that loads the package outside a bundler failed with ERR_MODULE_NOT_FOUND
the moment ChatMessage or TypewriterText asked for a renderer. Lighthouse
hit it in three Node-run harnesses after moving to 4.62.0.

The loaders now import './markdown.js' and './render.js'. A test fails if
any shipped file adds a relative dynamic import without an extension.

-
fix(MarkdownText): load the markdown renderers by full file name so Node can resolve them ([1b6ab0c](https://github.com/juspay/svelte-ui-components/commit/1b6ab0c109f455fc246768318435107578ef682c))

## [4.62.0](https://github.com/juspay/svelte-ui-components/compare/4.62.0..4.61.0) - 2 December 2026

A consumer that marks steps with its own glyphs (a tick for done, a dot for
the current step, an exclamation mark for a failure, nothing for pending)
could not use Step: the circle shows the step number or the in-progress
spinner, and icon only takes an image URL. Step and each Stepper step now
accept an optional `marker` snippet. When it is set it renders inside the
circle in place of the number, spinner and icon, and the per-status circle
colours still apply. A snippet that renders nothing leaves an empty circle.
Without `marker` nothing changes.

-
feat(Step): add a marker snippet drawn inside the step circle ([c6e0523](https://github.com/juspay/svelte-ui-components/commit/c6e0523fb4194fd8487a701ce7f0834f9d0cb6d0))

## [4.61.0](https://github.com/juspay/svelte-ui-components/compare/4.61.0..4.60.5) - 30 November 2026

Select: `triggerPrefix` shows "prefix: label" in a single-choice trigger (for example
"Status: Active"), so a labelled filter no longer needs `multiple` plus a `triggerSummary`.

Button: with the new `trackPending` prop, an `onclick` that returns a Promise shows the loader
and ignores clicks until it settles. A Promise that resolves false, or rejects, shows an error
toast when `errorMessage` is set. `trackPending` is off by default, so an async handler that
awaits a modal or a navigation leaves the button enabled exactly as before. `onclick` is typed
`unknown` so existing handlers that return a value keep compiling.

Both are registered in the web-component wrappers and the docs, with tests that fail without
the change.

-
feat(Select,Button): add Select triggerPrefix and an opt-in async Button onclick (trackPending) ([7e4cb35](https://github.com/juspay/svelte-ui-components/commit/7e4cb35d4346332c1d3a2129f7dac3d9b0a7273c))

## [4.60.5](https://github.com/juspay/svelte-ui-components/compare/4.60.5..4.60.4) - 30 November 2026

-
docs: add SUI documentation homepage ([5c49516](https://github.com/juspay/svelte-ui-components/commit/5c49516493a36d23dd5343f4f43bcf8376211e83))

## [4.60.4](https://github.com/juspay/svelte-ui-components/compare/4.60.4..4.60.3) - 30 November 2026

The v1 components write every &lt;img&gt; src through the legacySrc action, which
keeps Svelte 4's rules (no empty src, no rewrite of an unchanged URL). Actions
never run on the server, so a server-rendered or prerendered image had no src
until the page hydrated. Svelte 4 rendered it into the HTML. Nimble's
prerendered brand loader showed no logo until its JavaScript started, and
its brand-loader test failed.

- compat.ts: initialSrc(() =&gt; value) gives the first src, read untracked, so
the attribute is written once: on the server, or on a client-only mount
before the action runs. Svelte keeps the server's src while hydrating and
legacySrc stays the only writer after that. Empty values give no
attribute, as legacySrc does.
- All 17 images that use legacySrc, in 14 components, also pass
src={initialSrc(() =&gt; value)}.
- Tests: server render of BrandLoader carries src (fails without the fix),
an empty value leaves it off, every legacySrc image has initialSrc, and a
client mount keeps following later URL changes.
- docs/V1_COMPAT.md: the new row, and server markup beyond image sources is
not compared with 1.34.1.

-
fix(v1): render image src in server and prerendered markup ([4d48d06](https://github.com/juspay/svelte-ui-components/commit/4d48d06dcea68f10ef88470f6a82f731e22427e6))

## [4.60.3](https://github.com/juspay/svelte-ui-components/compare/4.60.3..4.60.2) - 29 November 2026

-
fix: resolve post-merge component audit findings ([7d1d6cf](https://github.com/juspay/svelte-ui-components/commit/7d1d6cf19e2ae8d081dd62233e71045acb2bbf95))

## [4.60.2](https://github.com/juspay/svelte-ui-components/compare/4.60.2..4.60.1) - 29 November 2026

-
fix: repair component usability and theme regressions ([0ed4997](https://github.com/juspay/svelte-ui-components/commit/0ed49970d6049f8aa1b3ab70e403ae6dbcde4bb1))

## [4.60.1](https://github.com/juspay/svelte-ui-components/compare/4.60.1..4.60.0) - 29 November 2026

-
fix: repair component layout and native form behavior ([4c2e06d](https://github.com/juspay/svelte-ui-components/commit/4c2e06da90e26eabf2480a1749e81a20f2d8ab70))

## [4.60.0](https://github.com/juspay/svelte-ui-components/compare/4.60.0..4.59.0) - 28 November 2026

Consumers written against 1.x (one `properties` object per component, the
`default*Properties` exports, `on:event` listeners reading `event.detail`, named
slots) can upgrade Svelte and change one import path, or alias the package:

import { Button } from '@juspay/svelte-ui-components/v1';

src/lib/v1 is the 1.34.1 source compiled by Svelte 5 in legacy mode. Svelte 5
runs legacy components differently in a few observable ways, and
src/lib/v1/compat.ts restores Svelte 4's behaviour for each one the parity
check found: events dispatched during initialisation, the bind-on-create call,
the order a phone Input announces its state, a bound object reassigned from a
child's `$:` block, `{null}` and `{undefined}` as text, empty and unchanged
`src`, a parent update that removes a branch, an Accordion whose content arrives
after mount, and an Accordion whose measurement never settles (the page hangs).

tests/v1-parity renders 706 cases on two stacks, the published 1.34.1 on
Svelte 4 and this entry on Svelte 5, and compares every pixel of each
screenshot and every recorded event, with no tolerance. 699 are identical and 7
are known differences with their cause in docs/V1_COMPAT.md. The packaged dist
gives the same result. Screenshots rasterise on one thread without GPU or
partial raster, so both stacks repeat exactly; a control case that must differ
guards the comparator.

The check runs in CI as `v1-parity` and gates `checks` next to `parity`. The
style gates and the legacy palette generator skip src/lib/v1, whose CSS is kept
as 1.34.1 shipped it; changing it would change what it renders.

-
feat(v1): ship the 1.34.1 API on Svelte 5 as `./v1`, checked pixel for pixel ([33f57d1](https://github.com/juspay/svelte-ui-components/commit/33f57d1e6ae9375bd2a02b140e3775b4db38cce2))
-
ci: harden the workflows so the zizmor check passes ([c8224de](https://github.com/juspay/svelte-ui-components/commit/c8224de1e4d0761f1fcb9824015e89d0ec776b98))

## [4.59.0](https://github.com/juspay/svelte-ui-components/compare/4.59.0..4.58.1) - 28 November 2026

-
feat: reduce consumer bundles and share component behavior ([f574e62](https://github.com/juspay/svelte-ui-components/commit/f574e6291215a5a87224c2bcada01e30b012c835))

## [4.58.1](https://github.com/juspay/svelte-ui-components/compare/4.58.1..4.58.0) - 28 November 2026

Under day-first locales (en-IN, en-GB) the picker formats its typed fields as
"10 Jul 2026", and parseDateDisplay accepted only ISO, "Jul 10, 2026" and
M/D/YYYY, so the picker marked its own fields invalid. The hint already asks for
"12 Mar 2025". The parser now also reads "10 Jul 2026", "10 Jul, 2026" and
"10 July 2026" (and en-IN's "Sept"); every existing format parses as before.

-
fix(DateRangePicker): read day-first dates such as 10 Jul 2026 ([7bc3bed](https://github.com/juspay/svelte-ui-components/commit/7bc3bed913fa9b5bb48f7358fbaf063b63275af4))

## [4.58.0](https://github.com/juspay/svelte-ui-components/compare/4.58.0..4.57.24) - 28 November 2026

-
feat(wc): add selective imports and complete the UI audit fixes ([c7d33cb](https://github.com/juspay/svelte-ui-components/commit/c7d33cb305ca152de250f1ada00732c82fba3c90))

## [4.57.24](https://github.com/juspay/svelte-ui-components/compare/4.57.24..4.57.23) - 28 November 2026

-
fix: prevent navigation controls from submitting host forms ([96991f0](https://github.com/juspay/svelte-ui-components/commit/96991f09018c5faa432703acb09bf41f5d3b5259))

## [4.57.23](https://github.com/juspay/svelte-ui-components/compare/4.57.23..4.57.22) - 28 November 2026

Lighthouse carried these as a local pnpm patch on 4.57.3. Moving them into
the library lets it drop the patch.

Select
- aria-controls and aria-activedescendant point at the listbox only while
it is rendered, so a closed combobox no longer references a missing id.
- bottomContent renders beside the listbox, never inside it (a listbox may
only contain options), whether or not search sits in the menu.
- Tab from the trigger walks into the menu's focusable stops and out again
for every variant, not only the in-menu search one.

Sheet
- The overlay wrapper no longer carries role="button". It contains the
dialog, so the role nested the whole panel inside a button. A named native
&lt;button&gt; behind the panel is now the dismiss control, rendered only while
dismissOnOutsideClick is true.
- Tab from the panel or the backdrop enters the dialog in the requested
direction.

Table
- New focusHorizontalOverflow prop: makes a captioned, horizontally
overflowing table's scroll group a Tab stop, so keyboard users can scroll
a read-only table with no focusable cell. Exposed on sui-table too.

-
fix(Select,Sheet,Table): close the keyboard and screen-reader gaps from the Lighthouse audit ([81fa3d4](https://github.com/juspay/svelte-ui-components/commit/81fa3d4428ff2b128177a771194215c9e305403a))

## [4.57.22](https://github.com/juspay/svelte-ui-components/compare/4.57.22..4.57.21) - 28 November 2026

-
fix(Carousel): align active slides with the rendered viewport ([0cb3a82](https://github.com/juspay/svelte-ui-components/commit/0cb3a821e0e1de9dfa937a569d4aa07b6973c0cd))

## [4.57.21](https://github.com/juspay/svelte-ui-components/compare/4.57.21..4.57.20) - 28 November 2026

-
fix: make standalone web-component form validation work on direct visits ([a8520d0](https://github.com/juspay/svelte-ui-components/commit/a8520d0a9c1aefe3fa6f6d4ec76a289ac75e5a78))

## [4.57.20](https://github.com/juspay/svelte-ui-components/compare/4.57.20..4.57.19) - 27 November 2026

legacyLoaderDisables and disabledKeepsFont, as legacy-loader-disables and
disabled-keeps-font, so the custom element exposes every Button prop
(scripts/wc-parity/prop-parity.test.ts).

-
fix(Button): make the 1.x behaviours opt-in so 4.x consumers are unchanged ([4f158e2](https://github.com/juspay/svelte-ui-components/commit/4f158e21bc0f98e2646d55197503fe6d9fc2bc4e))
-
fix(Button): keep 1.x behaviour for disabled font, loader-less showLoader and label overflow ([f9e6682](https://github.com/juspay/svelte-ui-components/commit/f9e6682f346a807a21d7fce8cae0cac5c48d41c0))
-
fix(wc): declare the Button opt-in props on the sui-button wrapper ([0d5db86](https://github.com/juspay/svelte-ui-components/commit/0d5db8638266565db7f63ea8d66ab1fc9651503e))

## [4.57.19](https://github.com/juspay/svelte-ui-components/compare/4.57.19..4.57.18) - 27 November 2026

`pnpm test:parity` renders the same case files against the published
release pinned in tests/parity/baseline (4.57.18) and against src/lib, on
the same Svelte, Vite and plugin versions, and requires every pixel and
every recorded event to match. A control case must fail and a blank
screenshot fails unless a case expects it, so a green run measured
something. A case that differs only under parallel load is rerun alone
three times; if all three match it is reported as flaky and does not fail
the run (--strict makes it fail).

676 cases cover the 19 components V2 Nimble uses. On this branch they
match the release exactly (0 different pixels, source and packaged
output). The new `parity` CI job runs the check and the `checks` gate
requires it.

-
test: add a pixel parity check against the latest published release ([97b3d31](https://github.com/juspay/svelte-ui-components/commit/97b3d31f99d00ad678366f7b189c2fbcaee5d92b))

## [4.57.18](https://github.com/juspay/svelte-ui-components/compare/4.57.18..4.57.17) - 25 November 2026

-
fix(DateRangePicker): include visible labels in trigger names ([cac3ba5](https://github.com/juspay/svelte-ui-components/commit/cac3ba590529e8cd576814abf45cc76e39883cbf))

## [4.57.17](https://github.com/juspay/svelte-ui-components/compare/4.57.17..4.57.16) - 25 November 2026

-
test: record the auto-hiding speech alert, wait for the orb's first paint, poll the Sheet edge, give the Sankey sweep a slow-test budget ([b5b9f79](https://github.com/juspay/svelte-ui-components/commit/b5b9f7953c70dcb4c0a62e4e223a78589f6325dd))

## [4.57.16](https://github.com/juspay/svelte-ui-components/compare/4.57.16..4.57.15) - 24 November 2026

-
fix: harden component interactions and load documentation per route ([4ce5be9](https://github.com/juspay/svelte-ui-components/commit/4ce5be963a9412b3f7d522d65e716a664d1182d7))

## [4.57.15](https://github.com/juspay/svelte-ui-components/compare/4.57.15..4.57.14) - 24 November 2026

In Firefox, waitForLoadState('networkidle') twice hung for the full 30s
timeout in the Status default-icon spec (runs 45105249052, 45185821111)
although the trace showed every request answered within a second. The
spec now waits for load, then for the page's resource-timing entries to
stop growing across 500ms.

The Shimmer walkthrough compared two transform readings about 500ms
apart. The sweep repeats every 1.5s, and on a slow runner the gap
stretched to a full cycle (0.04px apart). It now polls until the
highlight has moved.

-
test: settle Status network checks without networkidle, poll the Shimmer sweep ([0eb93d9](https://github.com/juspay/svelte-ui-components/commit/0eb93d9bf5211b625b9595adbbc5ca39d88fd909))
-
ci: give Firefox a silent sound server in the engines run ([142213e](https://github.com/juspay/svelte-ui-components/commit/142213ee40dc838deb18e0016dc37af1d46e4df8))

## [4.57.14](https://github.com/juspay/svelte-ui-components/compare/4.57.14..4.57.13) - 23 November 2026

Each passed in the fast Linux WebKit engines run and failed in the three slower
ones (52m against 1.1h on the same runner image):
- Sankey contrast took 28s of its 30s budget and ThinkingIndicator contrast 80s
of 90s even when fast; both take paired screenshots per label, so the budgets
get headroom (90s and 240s).
- the VoiceOrb theme check read the canvas once after a fixed 300ms and caught
the recolour midway; it polls for the dark reading instead.
- the ModalAnimation walkthrough required more than 30px of fly travel, but the
pause only guarantees opacity &lt;= 0.8, i.e. 12px of the 60px still to go. The
threshold is now the 10px that window guarantees, still apart from settled (&lt;5).

-
test: stop four WebKit checks depending on how fast the runner is ([dea2233](https://github.com/juspay/svelte-ui-components/commit/dea22334983e968a09041e30b6345478f8f85907))

## [4.57.13](https://github.com/juspay/svelte-ui-components/compare/4.57.13..4.57.12) - 23 November 2026

Linux WebKit draws an unstyled &lt;input type=file&gt; 347px wide, so NativeFileInput
overflowed a 320px screen. The native control now has max-width: 100% at zero
specificity, keeping its native look while any consumer width still wins. The
ChatMessageList demo's composer input had the flex minimum of its intrinsic
width and pushed Send past the edge; it gets min-width: 0.

-
test: make the clipboard, motion and Tab-sweep checks hold on Linux WebKit ([f282c2c](https://github.com/juspay/svelte-ui-components/commit/f282c2cc9b5671b104e6c1dae623346130c404e0))
-
fix: keep the native file input and the chat demo composer inside a 320px screen ([82a65a9](https://github.com/juspay/svelte-ui-components/commit/82a65a935c3e1b93802b1209da2267f02897ef01))

## [4.57.12](https://github.com/juspay/svelte-ui-components/compare/4.57.12..4.57.11) - 23 November 2026

The WC source/track review test read `paused` after clicking play. Its audio
fixture is one second of silence, and a media element that reaches its end is
paused again, so on a slow runner the poll could miss the playback entirely; a
rejected play() is caught by the player and was invisible. The Firefox engines
run failed there with no evidence. The test now waits for the `play` event and
records onplayerror, so a failure says which of the two happened.

-
test: assert media playback started by its play event and report play() errors ([442e833](https://github.com/juspay/svelte-ui-components/commit/442e833b0d98304f977309189a03baa300beda05))
-
ci(browser-engines): restore the weekly Firefox and WebKit run ([7997329](https://github.com/juspay/svelte-ui-components/commit/79973291bae214f1a22ab8a2f014eabde4b5f0c6))
-
chore(mcp): normalise package.json so npm publish stops correcting it ([a3cdd76](https://github.com/juspay/svelte-ui-components/commit/a3cdd7686bca75e67bc0641aafeabc0aeb981ff0))

## [4.57.11](https://github.com/juspay/svelte-ui-components/compare/4.57.11..4.57.10) - 22 November 2026

BZ-7160 made the dismissal layer call preventDefault() on the Escape it handles,
which cancels Firefox's native clear of an input[type=search]. The ISSUE-023 spec
still required that clear to happen in Firefox, so it failed in the
browser-engines run on release. It now asserts that no input event follows
Escape in any engine, which also fails if the native clear ever returns.

## [4.57.10](https://github.com/juspay/svelte-ui-components/compare/4.57.10..4.57.9) - 22 November 2026

Every publish warned that npm auto-corrected package.json: it rewrote bin.sui-codemod without its leading ./ and reported the original as invalid, and normalised repository.url. The published package was already right; the warning was noise that could hide a real one. This applies npm pkg fix and updates the layout test that pinned the ./ form.

-
chore: normalise package.json so npm publish stops correcting it ([af6566f](https://github.com/juspay/svelte-ui-components/commit/af6566f72a19db4df25c86f04afce83b40f1a000))

## [4.57.9](https://github.com/juspay/svelte-ui-components/compare/4.57.9..4.57.8) - 22 November 2026

SvelteKit 3 removed $lib in favour of the #lib subpath import, and the SvelteKit 3 upgrade kept $lib alive only through the deprecated alias option. This moves the 698 imports in src/ and tests/ to #lib with explicit file extensions, declares #lib in package.json imports, and drops the alias from vite.config.ts and the hand-written $lib aliases in the web-component, fixture and overlay-host builds.

Five scripts identify a wrapper's component by its first $lib import (check-wc-contract.js, migrate/analyze.ts, migrate/remove-wc-alias-props.ts, migrate/rename-internal-usages.ts, wc-parity/prop-parity.ts). Left alone, their patterns would have matched 0 of 104 wrappers and passed silently. They now accept #lib and $lib, and match 104 of 104 as before.

-
refactor: replace the $lib alias with #lib subpath imports ([23299f6](https://github.com/juspay/svelte-ui-components/commit/23299f61a2bd7763b6e8977cc232d05fc05994ff))

## [4.57.8](https://github.com/juspay/svelte-ui-components/compare/4.57.8..4.57.7) - 22 November 2026

Clears the last 5 root audit advisories, which are fixed only in SvelteKit 3: @sveltejs/kit 2.70.4 -&gt; 3.4, adapter-static 3 -&gt; 4, @sveltejs/package 2 -&gt; 3, and Svelte 5.56 -&gt; 5.59 (SvelteKit 3 needs 5.57.1 or later). The unused @sveltejs/adapter-auto is dropped.

SvelteKit 3 no longer reads svelte.config.js. Its options move into sveltekit() in vite.config.ts, and the compiler options move to svelte.compiler.js, which both ESLint configs and the compiler-warning test import.

The docs app moves off removed APIs: $app/stores to $app/state, and `base` to asset() for files in static/ and resolve() for pages. Nav slugs are now typed from the generated routes, so a nav entry without a page is a type error.

$lib is kept through SvelteKit's deprecated alias option. Moving about 700 imports and the scripts that parse $lib specifiers to #lib is left for its own change.

The packaged dist is byte-identical to 4.57.7 apart from the order of type unions in seven .d.ts files. dist-wc now bundles Svelte 5.59.1.

-
build(deps): upgrade to SvelteKit 3 ([937d5ec](https://github.com/juspay/svelte-ui-components/commit/937d5ec012f2dece5ef0bd6b559728dcb94aff2c))
-
build(mcp): declare npm as the mcp package's package manager ([01312ba](https://github.com/juspay/svelte-ui-components/commit/01312ba8db6c79d9a5957cc024e60652e326cec4))

## [4.57.7](https://github.com/juspay/svelte-ui-components/compare/4.57.7..4.57.6) - 22 November 2026

pnpm audit on the root reported 29 advisories. In-range bumps clear 24 of them: vite 8.0.16 -&gt; 8.3.8, vitest 5.0.0 -&gt; 5.1.1 (@vitest/mocker), @sveltejs/kit 2.70.3 -&gt; 2.70.4, @sveltejs/adapter-static 3.0.10 -&gt; 3.0.11, eslint 10.4.1 -&gt; 10.15.0 and typescript-eslint 8.60.1 -&gt; 8.73.0 (minimatch 11), plus transitive undici and fast-uri. The 5 that remain are fixed only in SvelteKit 3, a major upgrade left for its own change.

-
build(deps): bump root dev dependencies with open security advisories ([f455bb4](https://github.com/juspay/svelte-ui-components/commit/f455bb4c5e2b8191f9666199fcbb7dcf4ad10155))

## [4.57.6](https://github.com/juspay/svelte-ui-components/compare/4.57.6..4.57.5) - 20 November 2026

Root pnpm-lock.yaml: brace-expansion 5.0.9 -&gt; 5.0.13, devalue 5.8.1 -&gt; 5.9.4, source-map-js 1.2.1 -&gt; 1.2.4. mcp/package-lock.json: @modelcontextprotocol/sdk 1.29.0 -&gt; 1.32.2 plus the in-range fixes npm audit offered, taking the mcp package from 7 advisories to 0. Replaces the Dependabot PR, which carried the same bumps but also wrote an mcp importer into the root pnpm-lock.yaml although the repo has no pnpm workspace.

-
build(deps): bump vulnerable transitive dependencies in both lockfiles ([53d47e3](https://github.com/juspay/svelte-ui-components/commit/53d47e37f96b65ff959259f39523108480107808))

## [4.57.5](https://github.com/juspay/svelte-ui-components/compare/4.57.5..4.57.4) - 20 November 2026

Select.children is rendered only as the children of the native &lt;select&gt;. A &lt;select&gt; builds its option list from its own tree children and ignores options a &lt;slot&gt; projects into it (checked in Chromium and WebKit: the slot reports the options as assigned, the select still has none). A slot would look wired and give an empty picker, so the prop is recorded as structurally unreachable with a new nativeSelectContent shape, and the test re-derives that shape from Select.svelte. The items property stays the host path; docs/Select.md now says so.

## [4.57.4](https://github.com/juspay/svelte-ui-components/compare/4.57.4..4.57.3) - 20 November 2026

A typed date has no time of day, so with the time inputs showing, a
same-day range such as an hour preset (06:00 to 18:00) parsed its end date
to midnight, before the start. The end-date field was marked invalid and
the consumer saw it empty after Apply. With the time inputs showing,
isTimeRangeValid already keeps a same-day start time at or before the end
time, so the date now only crosses the other boundary on a different day.
Without time inputs the full comparison stays, so a typed date can never
produce a range that ends before it starts.

maxRangeDays rounded the elapsed time between a timed boundary and a
midnight date, so from a start after noon it counted the same day as two
days and the next day as none. The typed-date check and the calendar grid
now both count calendar days.

The change moves DateRangePicker's two allowlisted outline suppressions
down, so their entries in check-focus-visible.js move with them.

-
fix(ci): pin Playwright jobs to ubuntu-24.04 ([16801c3](https://github.com/juspay/svelte-ui-components/commit/16801c3456217cf4996294e07dd8663686823709))
-
fix(package): export CheckListItem, GridItem and Toggle property types ([d93ac38](https://github.com/juspay/svelte-ui-components/commit/d93ac386d7cc8b105d605f3a83a371fe3bcf2699))

## [4.57.3](https://github.com/juspay/svelte-ui-components/compare/4.57.3..4.57.2) - 3 November 2026

With inlineTriggers set, the textarea text is transparent and its ::selection
rule restores the colour. That rule set only `color`, and a ::selection rule
replaces the browser's whole highlight, so the highlight background fell to
transparent: selected text looked unselected in Chromium, WebKit and Firefox.

Paint the background too, from a new --chat-composer-selection-background
token whose default is the system Highlight colour, the one a composer
without inline mentions already selects with.

Co-Authored-By: Claude Opus 5.5 &lt;noreply@anthropic.com&gt;

## [4.57.2](https://github.com/juspay/svelte-ui-components/compare/4.57.2..4.57.1) - 26 October 2026

## [4.57.1](https://github.com/juspay/svelte-ui-components/compare/4.57.1..4.57.0) - 26 October 2026

## [4.57.0](https://github.com/juspay/svelte-ui-components/compare/4.57.0..4.56.0) - 26 October 2026

## [4.56.0](https://github.com/juspay/svelte-ui-components/compare/4.56.0..4.55.4) - 26 October 2026

## [4.55.4](https://github.com/juspay/svelte-ui-components/compare/4.55.4..4.55.3) - 25 October 2026

## [4.55.3](https://github.com/juspay/svelte-ui-components/compare/4.55.3..4.55.2) - 25 October 2026

## [4.55.2](https://github.com/juspay/svelte-ui-components/compare/4.55.2..4.55.1) - 24 October 2026

Advance only the Typewriter visual clock to its complete single-chain state.
Assert that the live answer equals the historic reference before capture,
without changing the baseline, screenshot tolerance or product cadence.

Refs: BZ-7178

## [4.55.1](https://github.com/juspay/svelte-ui-components/compare/4.55.1..4.55.0) - 24 October 2026

-
ci: shard the Playwright suite across four parallel runners ([5e649c6](https://github.com/juspay/svelte-ui-components/commit/5e649c61c7da37889ef8cf2b582a4db88fbe5347))
-
ci: warn when the merged Playwright report is missing shards ([2168421](https://github.com/juspay/svelte-ui-components/commit/216842140ed01d9d1f47be033411d1207eda8740))

## [4.55.0](https://github.com/juspay/svelte-ui-components/compare/4.55.0..4.54.2) - 11 October 2026

- Add inlineTriggers: a trigger such as "@" opens the menu on the word at the caret, anywhere in the text
- Picking a row replaces only that word and keeps the rest of the text
- Colour known mentions in place with --chat-composer-mention-color via a text layer behind the textarea
- Open the command menu in the browser's top layer where popovers exist, so an ancestor's overflow or mask never clips it
- Render each row as a ghost Button that sets its own fill, so an app-wide --button-color or --button-background never reaches it
- Fall back to the Menu tokens for the menu surface, border, shadow, text, divider and highlighted row
- Add --chat-composer-slash-item-* tokens for row fill, hover, colour, corners, padding and gap
- Cover inline triggers, mention colouring, the top-layer menu and ghost rows in the slash-command tests

Co-Authored-By: Claude Opus 5.5 &lt;noreply@anthropic.com&gt;

-
feat(chatcomposer): inline @ mentions and menu-item rows in the command menu ([f247b47](https://github.com/juspay/svelte-ui-components/commit/f247b477fbba58a03bf6103a0425da13f01cd5f8))

## [4.54.2](https://github.com/juspay/svelte-ui-components/compare/4.54.2..4.54.1) - 11 October 2026

A column header clamped to a canvas edge was inset 2px from it, but its
label plate is drawn 3px beyond the text, so the plate hung 0.71px outside
the svg and was clipped there. The right edge had the same 1px twin
whenever the right clamp bound.

Inset the clamp by the plate padding, now a shared constant so the two
cannot drift again, and add a fixture that makes each clamp bind plus a
spec asserting every header plate lies inside the svg. The fixture keeps the
cases out of the docs demo, so its visual baseline does not move.

-
fix(sankey): keep header label plates inside the chart svg ([e4a38d6](https://github.com/juspay/svelte-ui-components/commit/e4a38d6dc1ed1ea0e7d1097701bc27a6c6d706cd))
-
fix(scroll-lock): restore an owner's inline style verbatim and tolerate sealed owners ([496939a](https://github.com/juspay/svelte-ui-components/commit/496939a27003c593da9bc693b9e30726b763f30a))

## [4.54.1](https://github.com/juspay/svelte-ui-components/compare/4.54.1..4.54.0) - 10 October 2026

Bridge the Input label-suffix slot and the Progress leading-label,
header-start, header-end, and note slots only when filled. Document the
parameterized DockPanel and WindowedList snippets as Svelte-only, and drop
the DiffViewer chevron transition under prefers-reduced-motion.

Reject a serialized element lookalike in resolveScrollContainer. A
custom-element scrollContainer can carry nodeType 1 and a plain style
object, and acquireScrollLock then throws on the missing setProperty.

-
fix: bridge remaining content slots and reject scroll lookalikes ([f5db457](https://github.com/juspay/svelte-ui-components/commit/f5db45783ad8773aa1832022fd25692bc5baaa0b))

## [4.54.0](https://github.com/juspay/svelte-ui-components/compare/4.54.0..4.53.1) - 10 October 2026

- A command opens on the first character of its name: "/model" on "/", "@support" on "@"
- Typing a trigger lists only the commands that share it, so "/" and "@" can coexist
- Read the trigger as a whole code point, so emoji triggers match descriptions too
- Letters, digits and whitespace never trigger; existing "/" commands behave as before
- Second-stage choices work for any trigger
- Move the ChatComposer focus-visible allowlist entry to the shifted outline line

Co-Authored-By: Claude Opus 5.5 &lt;noreply@anthropic.com&gt;

-
feat(chatcomposer): open the command menu on each command's own trigger character ([45c6bbe](https://github.com/juspay/svelte-ui-components/commit/45c6bbea4a8978f48785b4f9ea02d90e45688424))

## [4.53.1](https://github.com/juspay/svelte-ui-components/compare/4.53.1..4.53.0) - 10 October 2026

Found while checking the open and closed issues against the released tree. Each correction was
checked against the source it describes.

- README: add a Charts group (AreaChart, BarChart, DualAxisBarChart, FunnelChart, LineChart,
PieChart, SankeyChart); it had no mention of charts.
- Pill: the muted tone token defaults to hex 5b626d, not 6b7280, and --pill-border needs no
dark value.
- ToolCallLog: Pill's root can be a button (as="button" with ariaExpanded), so that is not why
chips stay bespoke markup; the doc and the component comment now give the real reason, which
is their mixed content.
- Select: document the search-position attribute of the custom element.
- Toolbar: document back-href on the custom element.
- EmptyState: left alignment of wrapped text also needs --empty-state-text-align.
- Visual suite: docs/VISUAL_TESTING.md states the 0.2 per-pixel threshold and what it hides, the
delete-the-PNG repair path, that the clock is paused with pauseAt, and that no route is excluded.
The spec paragraph saying the hitl cause is not established is replaced, and the
"byte-comparisons" wording in the config is corrected.

No behaviour changes; the one source file touched changes a CSS comment.

-
fix(date-range-picker): let compareCalendar reach the compare draft so Apply and Cancel work ([3d6b629](https://github.com/juspay/svelte-ui-components/commit/3d6b629871b682cd851b2fa8936d8dbd7a8a1b0d))
-
docs(audit): correct docs and comments that no longer match release 4.53.0 ([4919eb8](https://github.com/juspay/svelte-ui-components/commit/4919eb80776ae17600d8ce1ea9bf92c884600007))
-
fix(package): keep the theme CSS import when a bundler drops side-effect-free modules ([85c6dd0](https://github.com/juspay/svelte-ui-components/commit/85c6dd0b1d2310b0f8bec80b180ed3f90a08e669))
-
ci(browser-engines): pause the weekly run until its first run is green ([91c2880](https://github.com/juspay/svelte-ui-components/commit/91c288077fe509ddf16ca6687cc377b69be58894))

## [4.53.0](https://github.com/juspay/svelte-ui-components/compare/4.53.0..4.52.1) - 10 October 2026

Brings the audit work that never reached release onto d3610f2: the local candidate 2c9e94c,
merged three-way from its 4e073fd parent. The HITL expiry, Toast lifecycle, compiled chart
label and Select placement changes that merged in the meantime are kept as they are.

Behavior:
- Pill and Tabs semantics, with independent native primary and dismiss buttons where a pill is
both actionable and dismissible.
- Form-associated controls: required, first-invalid, name, value, fieldset and cross-document
adoption behavior, in the Svelte components and the custom elements.
- Contextual names, headings and landmarks across Chat, Book, Pagination, Table, Modal,
MediaPlayer and the attachment strip. MediaPlayer's video surface is now a native button
instead of a video carrying role="button".
- Tabs RTL, fit, font, zero-axis and scale behavior, and scrolling for keyboard, chat,
Markdown tables and Table.
- Shared public-API and custom-element scroll locks across separately built bundles and
adopted elements.

New optional props: ariaLabel (AttachmentChipRow, Book, ChatMessageList, MediaPlayer,
Pagination), Chat messageListLabel, markdownTableLabel, and Table label members
selectionColumn, rowAction and pageNavigation. No existing prop default changes in the
components, and Table's rowsPerPage label keeps its released text.

Consumer-facing text and examples:
- The example pages for the touched components (60 route files) now carry real headings and
the new names, and show suppressRoleAndTabindex where a nested item must not be a button.
- The install-time notice and the codemod --help text no longer announce changes "coming in
4.0.0" at 4.52; they describe the current migration guidance and the same codemod command.

Tests and tooling:
- The overlay specs keep the pointer and keyboard activations and the full inline-declaration
oracle, and add real Tab traversal and host edits made while a lock is held.
- Hover-label cases for the Table sort and ChatComposer attach buttons, in light and dark.
- Durable narration observer for the chart narration tests.
- scripts/check-focus-visible.js: the Select search-field note and line reference follow the
current suppression.
- .github/workflows/browser-engines.yml runs the functional and walkthrough suites in Firefox
and WebKit weekly, with no retries.
- docs/Resizable.md notes that arrow-key direction became edge-aware in 4.37.0, and the
Windows junction comment in scripts/link-local-peers.mjs no longer claims no elevation.

Refs #651, #679, #681

-
feat(a11y): close the remaining audit defects in forms, tabs, overlays and naming ([0a8701d](https://github.com/juspay/svelte-ui-components/commit/0a8701de8590f4b0b15e7225e428269a10875f2a))

## [4.52.1](https://github.com/juspay/svelte-ui-components/compare/4.52.1..4.52.0) - 9 October 2026

-
fix(select): preserve viewport fitting for auto placement ([607f693](https://github.com/juspay/svelte-ui-components/commit/607f693ef2cd8fda3fcec9a48a54e0318c9adc50))
-
build(deps): bump proxy-addr ([656cb4b](https://github.com/juspay/svelte-ui-components/commit/656cb4b661b54e8e9ea966a514f0bed16a269a49))

## [4.52.0](https://github.com/juspay/svelte-ui-components/compare/4.52.0..4.51.0) - 9 October 2026

-
feat(a11y): resolve the component-library audit and add the props it needed ([f127358](https://github.com/juspay/svelte-ui-components/commit/f12735889acf858f485b3c9e16a054ad2cc5960d))
-
fix(overlays): support owned scroll containers across modal surfaces ([5b95c2a](https://github.com/juspay/svelte-ui-components/commit/5b95c2a789ee8c69a04b2d9fb6325ff34fb12847))
-
fix(ci): give the release verify job 60 minutes for the integration suite ([59df660](https://github.com/juspay/svelte-ui-components/commit/59df660f8f442ebb2b62ad673d5001e316b2710b))

## [4.51.0](https://github.com/juspay/svelte-ui-components/compare/4.51.0..4.50.0) - 7 October 2026

A Scroller's scroll container is a flex row (a column when vertical) and nothing on it read a
justify-content, so an app that wanted a short row at the end, as Lighthouse does for the chat
attachment chips (an AttachmentChipRow renders a Scroller), reached into .scroll-container with a
:global() rule. Add --scroller-justify-content, read by the scroll container, so the same placement
is a custom property on the class the app already passes to the root, which inherits through the
component boundary and the shadow root.

The declaration sits in an anonymous cascade layer, inside :where(), and falls back to revert-layer,
as the scrollbar tokens do. Unset, the computed style is the base one: an app rule such as
`.scroll-container { justify-content: center }`, a `*` reset, or a rule in an earlier layer keeps
winning. A plain `justify-content: var(--scroller-justify-content, normal)` fails five of the new
tests, each variant measured. A set token wins over a rule in an earlier layer and loses to an
unlayered rule of the app.

The docs recommend `safe flex-end` over `flex-end`: a plain flex-end puts the overflow before the
start edge, where a scroll container has no scrollable range, so the first items of an overflowing
row are cut off and cannot be scrolled to (measured for a Scroller and an AttachmentChipRow in three
engines).

Compiled stylesheet against the base: 11 lines added, none removed or reordered. Before/after
browser measurement of 8 unset scenarios (48831 computed property values and 107 boxes in
Chromium 148, 41020 in Firefox 150, 44872 in WebKit 26.4) showed no difference. The new spec runs on
a new fixture app (tests/fixtures/scroller-justify-content), so the docs demo is unchanged. The
Playwright project runs Chromium only; the same spec was also run through a scratch config in
Firefox and WebKit, not by CI.

Refs: BZ-6632

## [4.50.0](https://github.com/juspay/svelte-ui-components/compare/4.50.0..4.49.0) - 7 October 2026

Chat wraps ChatMessageList and forwards scrollPolicy, pinHold and the jump controls to it, but not
hideScrollbar, so an app that renders Chat could not hide the message list's scrollbar without a
rule that reaches into the component.

Add hideScrollbar to Chat (default false, as in ChatMessageList) and the hide-scrollbar attribute to
&lt;sui-chat&gt;, forwarded the way pinHold is. A Chat that does not set it renders the list as before.

How it was verified. tests/chat-hide-scrollbar.spec.ts has 4 browser tests on a new fixture app, run
through a scratch config in Chromium, Firefox and WebKit: 4 of 4 in each. They read the class and
the computed scrollbar width of the list a default Chat and a hideScrollbar Chat render, check that
the hidden list still scrolls, and cover &lt;sui-chat&gt; with the attribute, with the property set to
true and back to false, and without either. With only Chat.svelte put back to the base (0 added, 2
removed), the 2 tests that need the prop fail in Chromium and the 2 that describe the default still
pass. The repository's Playwright project runs Chromium only, so CI cannot see Firefox and WebKit.
The computed scrollbar-width assertion skips Firefox, whose Playwright build hides every scrollbar.
pnpm lint exits 0.

The new fixture imports Chat, which shares Scroller with the scroller-scrollbar fixture. With
both in the build, Vite links Scroller's stylesheet ahead of that fixture's own, so the app's
rules in consumer.css came after the library's and 3 tests in tests/scroller-scrollbar.spec.ts
failed on their own source-order check (14 of 17 passed in Chromium). That fixture now puts
consumer.css at the head of the page from main.ts, so the order no longer depends on which other
fixtures share Scroller.

Default behaviour: unchanged. The /components/chat demo and its visual baseline are unchanged.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.49.0](https://github.com/juspay/svelte-ui-components/compare/4.49.0..4.48.0) - 6 October 2026

ChatMessage styles the &lt;ul&gt; and &lt;ol&gt; of its body from --chat-message-list-margin and
--chat-message-list-padding. ChatMessageList reads --chat-message-list-padding for its own padding
too, so a page that sets it to 0 for the list also removes the indent of every list inside a
message, and there was no way to give the two different values.

Add --chat-message-body-list-margin and --chat-message-body-list-padding, read first, with the older
names as the fallback, so the indent is
var(--chat-message-body-list-padding, var(--chat-message-list-padding, 1.4em)). A message that sets
neither new token is what it was, including one that sets the older names, and the older names keep
their meaning for ChatMessageList. The docs say that the two share a name and what the new tokens
are for.

How it was verified. tests/chat-message-body-list-tokens.spec.ts has 10 browser tests on a new
fixture app, run through a scratch config in Chromium, Firefox and WebKit: 10 of 10 in each. They
measure the margin and indent of a bulleted and a numbered list against the computed font size:
unset, each older name alone, each new token alone and beside the older names, a ChatMessageList
whose own padding is 0 with and without the new token, and &lt;sui-chat-message&gt; with tokens set on the
element. With only ChatMessage.svelte put back to the base (2 added, 6 removed), the 5 tests that
use a new token fail in Chromium and the 5 that do not still pass: unset, each older name alone, the
older name inside a list, and an unset element. The repository's Playwright project runs Chromium
only, so CI cannot see Firefox and WebKit. pnpm lint exits 0.

Default behaviour: unchanged for a message that sets neither new token. The older names are not
renamed or removed, so this is not breaking. The /components/chat-message demo and its visual
baseline are unchanged. Not measured: RTL (the indent is padding-left, as before), print, zoom.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.48.0](https://github.com/juspay/svelte-ui-components/compare/4.48.0..4.47.0) - 6 October 2026

ChatMessageList lays its messages out in an inner column that only had a gap token, so an app that
reserves room below the last message for a floating composer, or centres the column at a maximum
width on a wide screen, had to reach into the component with :global() rules on .inner.

Add --chat-message-list-inner-padding-bottom, -padding-inline, -width, -max-width and
-margin-inline. The declarations sit in :where() and fall back to revert-layer, as the list's
overflow tokens do. Unset, the column has no padding, margin, width of its own or maximum width, as
before. A rule of an app's own that reaches .inner wins over a set token wherever its stylesheet
loads; inside a cascade layer it wins only while the token is unset, because a set token is an
unlayered declaration and beats the layer.

An auto inline margin turns the column's stretch off, so centring it takes width 100% beside a
maximum width and auto margins; without the width the column shrinks to its content. The docs say
so, and that padding counts in the width only under box-sizing: border-box, which the shadow root of
&lt;sui-chat-message-list&gt; does not set.

How it was verified. tests/chat-message-list-inner-tokens.spec.ts has 14 browser tests on a new
fixture app, run through a scratch config in Chromium, Firefox and WebKit: 14 of 14 in each. With
only ChatMessageList.svelte put back to the base (0 added, 17 removed), 9 of the 14 fail in
Chromium and the 5 that do not need a token still pass: the unset column, a rule of an app's own
with the tokens unset and set, a layered rule while unset, and an unset element. The repository's
Playwright project runs Chromium only, so CI cannot see Firefox and WebKit. pnpm lint exits 0.

Default behaviour: unchanged for a list that sets no token. One edge, the same as the list's
overflow tokens and not measured here: a rule with no specificity (only * and :where()) that sets
one of these properties on .inner and loads before the library stylesheet sits at the same
unlayered level as the declaration, so an unset token rolls it back. RTL, forced-colors and zoom
were not measured. The /components/chat-message-list demo and its visual baseline are unchanged.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.47.0](https://github.com/juspay/svelte-ui-components/compare/4.47.0..4.46.0) - 6 October 2026

Img sized itself with --image-width and --image-height and had no way to cap that size. An image
sized with auto, so that it keeps its own dimensions, could not be held inside its container
without a class on the image that set max-width and max-height from outside the component. An app
that previews photos of any size wrote exactly that rule next to its own markup.

The &lt;img&gt; and the &lt;svg&gt; host that inlineSvg renders now read --image-max-width and
--image-max-height. Both take a length, a percentage or none, resolve like any max-width, and apply
on top of the size tokens: a cap wins over --image-width on the same axis, and beside the 24px
default a cap changes only the axis it names. Both cross the &lt;sui-img&gt; shadow root like the other
variables. No prop was added, so the web-component wrapper is unchanged.

An Img that sets neither token must compute what it did before, beside whatever max-width rule the
app already has, so the rule is written in a cascade layer: @layer svelte-ui-img { :where(img, svg)
{ max-width: var(--image-max-width, revert-layer); ... } }. A layer loses to every rule outside a
layer, whatever its selector and whichever stylesheet loads first, and revert-layer hands the
property back to any earlier layer, and to none when there is none, so an unset token declares
nothing. The first version used revert-layer without the layer and a before/after diff caught it:
beside an app rule of * { max-width: 100% } placed ahead of the library stylesheet, an unset image
went from 100% to none in all three engines, because the library's rule ties that one at zero
specificity, wins on order, and revert-layer then discards the app's rule too. A none fallback
outside a layer does the same in all three engines, and inside one outranks a reset the app keeps
in an earlier layer. :where() is kept as a second line behind the layer and keeps the rule at zero
specificity should it ever leave it.

Unset equals the base release (db47d8f, 4.42.0), measured two ways in Chromium 148.0.7778.96,
Firefox 150.0.2 and WebKit 26.4:
- The compiled Img stylesheet differs from the base by added lines only: one @layer block, with
nothing removed or reordered.
- A before/after run over a fixture built once against each tree compared every computed property
and the box of 22 elements (7 unset images, their 7 hosts, a bare img and svg, and 3 sui-img with
their inner image) under 9 placements of an app reset: none, img and svg rules ahead of and
behind the library stylesheet, * and :where() rules ahead of and behind it, and a cascade layer
named ahead of and behind the library's. 594 element measurements, 249840 computed properties,
0 differences.
- The same comparison over the 103 pages of the docs site, built from each tree, covers 70 Img
elements on 14 routes: 0 differences in computed style and box. The one page whose size changes
is /components/img, because its docs text grows; the visual suite hides that text. One WebKit
page, thinking-indicator, measured 50px shorter once and 9918px in six reruns on both trees.

Default behaviour a consumer can see: none with both tokens unset. With a token set:
- A rule outside a layer for the same property decides over the token, whatever its selector and
whichever stylesheet loads first: img { max-width: 100% }, * { ... } and :where(img) { ... }. The
token is then ignored, as the rule an app wrote before the tokens existed keeps winning.
- A reset in a cascade layer gives way to a token when its layer is first named before the
library's, and none opts out of it; one first named after the library's decides in every case.
The library's layer is named where its stylesheet first loads, so an app that needs the order
fixed lists svelte-ui-img in a @layer statement ahead of that stylesheet.
- svelte-ui-img is the library's first cascade layer, so a page's layer list gains one name. A build
step that lowers cascade layers to plain CSS was not tried against it.

Verified with tests/img-max-size.spec.ts on a new fixture app, tests/fixtures/img-max-size, so the
scenario matrix stays off the docs demo, whose baseline does not move: the demo markup is untouched
and the docs text is hidden by the visual suite. The 229 tests cover the unset twins on the img and
the svg path, every cap, the interaction with the size tokens and object-fit, nine reset placements
and sui-img. 108 of them (?hosts=1) lay an unset Img out beside a bare element of the same size in
a flex row, a flex column, a grid track, a table cell, a float and an absolutely positioned box, on
the img and the svg path, at the 24px default, at auto and at 100%, under each of the nine reset
placements. They compare computed max-width, max-height, min-width and min-height, the box, its
offset and the host's box. They compare with a bare element rather than a number because the engines
disagree on some of these boxes: a table-cell host is 28px tall in Chromium and 29.6px in Firefox,
and a 100% image in a table cell is 100px tall in Chromium and Firefox and 200px in WebKit. The
fixture now says so when a page never settles, as a broken image measures 0x0 on both sides of a
comparison. The file was run in Chromium, Firefox and WebKit through a scratch Playwright config,
since the repo project runs Chromium only: 687 passed, 0 failed.

Negative controls, in Chromium over all 229 tests, each restored to a byte-identical tree (sha256
over every tracked and untracked file). Each count is the number of tests that fail, with the
host-kind tests among them in brackets:
- Img.svelte reverted to the base: 24 (0), since an unset Img equals the base.
- A none fallback in the layer: 23 (12). A none fallback outside a layer: 92 (48).
- No layer, :where() kept: 49 (24). No layer and no :where(): 142 (72).
- No max-width declaration: 18 (0). No max-height declaration: 12 (0). An img-only selector: 6 (0).
- A 100% fallback on both declarations: 37 (12).
- A 0 fallback on the max-width declaration alone: 48 (24). On both declarations: 60 (24).
- min-width: 0 and min-height: 0 added to the layer: 54 (54), all in the flex and grid boxes.
- The layer without :where(): 0, since the layer already decides every case.
Each of the 108 host-kind tests fails under at least one of these. Controls on the test side:
- A fixture whose image does not decode fails all 11 tests that were run, at the readiness check.
The old check, which reported ready after its timeout, let two older tests pass over the broken
image, and the host-kind tests failed on "the bare element has its image".
- A bare element given min-width: 0 fails 54 (54).
- A * reset emptied of its rules fails 22 (12), on the check that the reset is as placed.

docs/Img.md gains the two token rows and a note on capping an image to its container, and
tests/fixtures/README.md a paragraph on the new fixture.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.46.0](https://github.com/juspay/svelte-ui-components/compare/4.46.0..4.45.0) - 6 October 2026

A Scroller with hideScrollbar={false} showed the browser scrollbar and gave an app
no hook to theme it, so apps reached into .scroll-container with :global() rules.
Add --scroller-scrollbar-width and --scroller-scrollbar-color, read by the scroll
container only while the scrollbar is shown.

The two declarations sit in an anonymous cascade layer, inside :where(), and fall
back to revert-layer. Unset, the computed style is the base one: an inherited
scrollbar-color is not cut off, an app rule such as * { scrollbar-width: thin }
is not displaced, and ::-webkit-scrollbar rules stay in force. A plain declaration
(auto, initial or inherit as the fallback) fails at least one of those; each
variant was measured.

Where the app's own CSS wins over a set token: an unlayered rule, a rule in a layer
that first appears after the library's CSS, and any !important rule. A set token wins
over a rule in an earlier layer. A set width token turns off ::-webkit-scrollbar
styling in Chromium and WebKit; a set color token does so in Chromium only, because
WebKit does not implement scrollbar-color. The docs say all of this.

Compiled stylesheet against the base: 18 lines added, none removed or reordered.
Before/after browser measurement of 7 unset scenarios (2695 to 3206 computed
property values and 35 box groups per engine) showed no difference in Chromium 148,
Firefox 150 (headless and headed) or WebKit 26.4. The cascade statements in the docs
were probed in the same three engines. The new spec runs on a new fixture app
(tests/fixtures/scroller-scrollbar), so the docs demo is unchanged.
The Playwright project runs Chromium only; the same spec was also run through a
scratch config in Firefox and WebKit, not by CI. WebKit does not implement
scrollbar-color and headless Firefox reports scrollbar-width none everywhere, so
those assertions skip there.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.45.0](https://github.com/juspay/svelte-ui-components/compare/4.45.0..4.44.1) - 6 October 2026

The ChatMessage root exposed a max-width token and no min-width one, so an app that needed a
message to shrink below its content, or short messages to keep a floor, reached into the
component with a :global() rule on .chat-message. The root now reads --chat-message-min-width.

With the token unset the declaration gives itself up (revert-layer), so the root keeps the value
it always had. A fallback of 0 would have changed a flex row and a grid track, where auto is a
content-based minimum. A plain auto would have beaten a rule an app keeps inside an @layer, since
an unlayered declaration wins over a layered one whatever its specificity. Where nothing else sets
min-width the computed value is still auto, which resolves to 0 in a block parent.

Setting the token to 0, or to a length, replaces the content-based minimum: a message in a flex
row or a grid track can then shrink below its content and a long code line scrolls inside the
bubble. The shrink shows once --chat-message-max-width is lifted. With the default 82% a flex row
already holds the message at the cap, so 0 changes only its computed min-width there, while in a
grid track Chromium and Firefox still size the track from the content and 0 brings the message
back to the cap. In a column flex parent and a block parent 0 changes nothing. A length is also a
floor for short messages, and lets a message wider than its parent shrink to it.

On &lt;sui-chat-message&gt; the token reaches the message inside the shadow root, not the element. The
element is the flex or grid item and keeps its own content-based minimum, so a floor works but 0
on a parent does not shrink it; min-width: 0 on the element does. docs/ChatMessage.md says so in
its Web Component section. A host-level token is not added here.

The declaration sits in a :where() rule, so it has no specificity. An app rule such as
.chat-message { min-width: 0 }, in or out of an @layer, keeps winning over an unset token. The
one rule that does not is a universal * rule placed before the library stylesheet: it ties with
the declaration, which comes later, and loses. The docs state that and name the token as the way
out.

Measured against 4.42.0 with the token unset:
- The compiled component stylesheet gains one rule (53 to 54 blocks) and loses or reorders no
line; the built stylesheet gains one block and loses none.
- Every element's computed styles and box match in 282 cases per engine (14 parent kinds, 2
max-width settings and 10 contents, plus the real ChatMessageList at two widths), for an unset,
an auto, an initial and an invalid token: 0 of 282 differ in Chromium 148.0.7778.96, Firefox
150.0.2 and WebKit 26.4. A token of 0 differs in 222 of 282 and a 120px floor in all 282.
- With an @layer rule of min-width 0 or 77px on the root, unset still matches 4.42.0 in 0 of 282.
The earlier fallback of auto differed in 222 and 282 of them.
- Of 22 app-rule scenarios per engine, 17 match, 9 of them with the rule inside an @layer, and
the earlier fallback of auto differed in 7 of those. The other 5 are the universal rule placed
before the library and 4 where the app sets the token itself.
- A browser without revert-layer, emulated by an unknown keyword in its place, matches in the same
282 cases.
- The seven docs routes that render ChatMessage (chat, chat-bubble, chat-compositions,
chat-message, chat-message-list, chat-suggestions, markdown-text) at 1280 and 390px: boxes,
min-width and max-width match. Only /components/chat-message differs, in the heights of 3
container elements, from the longer docs text, which the visual suite hides. In Firefox at
390px the timer-driven /components/chat moved 5 elements in one change run, and 2 of 8 base
runs move 5 against the first base run as well.

Verified with tests/chat-message-min-width.spec.ts on the new tests/fixtures/chat-message-min-width
app, so the scenario matrix is not a docs demo. Its 54 tests cover unset beside a twin element,
auto, 0, a length floor, the default cap, app rules in and out of an @layer, and
&lt;sui-chat-message&gt; in a flex row and a grid track. The Playwright project runs Chromium only, so
the same file also ran through a scratch Playwright config in Chromium, Firefox and WebKit: 162 of
162 passed. Seven reverts were each restored to a byte-identical tree before the passing run. A
fallback of auto fails the 3 layer tests, 0 fails 22, deleting the rule fails 22 (20 in WebKit),
dropping :where() fails the 3 app-rule tests, max-content fails 27, an always-on 300px floor
fails 45 (43 in WebKit), and a host-level token in the wrapper fails the 2 wc tests. 160 of the
162 test and engine pairs fail under at least one revert; the two that cannot are WebKit grid-cap
tests, as WebKit holds the cap in a grid either way.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.44.1](https://github.com/juspay/svelte-ui-components/compare/4.44.1..4.44.0) - 6 October 2026

Visible default change: in the default theme the open picker's footer was unreadable. Cancel and
Clear were white text on the white panel (contrast 1.00:1, 1.09:1 on hover) and an enabled Apply
was white text on a white background with no border (1.00:1 until hover). Only the disabled Apply
was legible. They now read as follows, all measured in the rendered footer:

- Cancel and Clear: #3a4550 text on the white panel, 9.78:1 (8.97:1 on the #f5f5f5 hover fill)
- Apply: white text on Button's own primary fill #3a4550, 9.78:1 (hover #333333 unchanged, 12.63:1)
- the disabled Apply keeps #cccccc / #888888 at 0.4 opacity, unchanged: 2.21:1 as stated and 1.30:1
once the dimming blends it into the panel; disabled controls are exempt from 4.5:1, and the
spec pins both ratios as unchanged rather than asserting that they pass

Cause: the footer set --button-text-color to var(--drp-cancel-color, inherit). A custom property
whose fallback is inherit takes the ancestor's --button-text-color, which is usually unset, so
Button fell through to its white primary label. The Apply background was var(--drp-apply-background,
currentColor), and currentColor on Button's inner element is its own white label.

The three default chains now end in a literal that suits the light panel. Cancel and Clear read
--drp-*-color, then an ancestor's --button-text-color (resolved once on the footer, inside :where()
so it carries no specificity), then --button-secondary-text-color, then #3a4550. Apply reads
--drp-apply-background, then #3a4550. No token is renamed or removed; a consumer value still wins.
The label chain restates --button-secondary-text-color after the footer's resolved colour, so its
last literal sits beside a token the dark layer already overrides and scripts/check-css-contract.js
needs no change. Inside the footer the first link always resolves, so that restated link is never
reached there.

Apply does not follow an ancestor's --button-color, before or after. Its fill and white label are
a fixed pair: measured, an ancestor fill of #e0e0e0 would leave the white label at 1.32:1 and a
transparent one at 1.00:1, the defect again. A themed app sets --drp-apply-background instead.

Compiled stylesheet against the base: one rule added (the :where() footer rule), three fallbacks
changed (inherit and currentColor became the literals above), nothing removed or reordered.

Before and after, same fixture, Chromium 148, Firefox 150 and WebKit 26.4, 193 button states in 44
scenarios per engine: no box, border, opacity or shadow moves (0 non-colour differences), and only
colour fields change. 48 of those states (15 scenarios, rest and hover) are byte-identical in every
engine: each state a --drp-* token decides, each Cancel and Clear state an ancestor
--button-text-color decides (Apply never read that token, so with only that token set Apply's
background does change, from white to #3a4550), and the untouched disabled Apply. The
&lt;sui-date-range-picker&gt; bundle shows the same result, 36 states in 8 configurations per engine.

Where defaults now differ for apps that theme through ancestors: an ancestor --button-text-color
still reaches Cancel and Clear exactly as before, so an app that sets a light one for all buttons
keeps a light Cancel label until it sets --drp-cancel-color, and Cancel and Clear hover text still
follows an ancestor --button-hover-text-color (no token for it here; deferred). The library dark
theme now gives Cancel #d1d5db (11.13:1, was white 16.4:1) and Apply a 9.78:1 label (was 1.00:1);
its #3a4550 fill sits 1.68:1 from the dark panel. A token set by hand to the old documented
default differs: --drp-cancel-color and --drp-clear-color set to inherit now render like unset,
while --drp-apply-background set to currentColor still renders the old white fill.

docs/DateRangePicker.md: the three default rows now show #3a4550, and a short section says what
the old defaults rendered, that Apply ignores an ancestor --button-color, and the two hand-set
cases above.

Tests: tests/date-range-picker-footer-contrast.spec.ts on a new fixture, tests/fixtures/
drp-footer-contrast (one paragraph in its README), so the docs demo and its visual baseline are
untouched: the demo route renders no open picker (19 closed triggers, 0 footers) and the docs
text sits in the section the visual suite hides. 17 tests cover contrast at rest, hover and
disabled, range, single with Clear, the standalone compare panel, consumer tokens winning exactly,
ancestor tokens, a dark ancestor, an ancestor --button-color, and the hand-set old defaults.
The repo project runs Chromium only, so the same spec was also run on Firefox and WebKit through a
scratch Playwright configuration outside the repo: 51 of 51 passed. Fourteen of fifteen mutations
of the component each fail at least one test, including a full revert to the base declarations;
the survivor is the restated link above, unreachable in the footer. Four corrupted expectations
each fail the intended test.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.44.0](https://github.com/juspay/svelte-ui-components/compare/4.44.0..4.43.0) - 6 October 2026

Banner's rightContent slot had no hook for its left margin, so an app that wants the slot and
the dismiss button at the end of the row reaches into .banner-right from outside with
margin-left: auto. --banner-right-margin-left is read as margin-left on that wrapper, and auto
takes the row's spare width.

The rule is written inside :where(), so it has no specificity and an app's own rules on
.banner-right keep winning whichever stylesheet loads first. With the token set that includes a
margin reset: * { margin: 0 } loaded after the library's stylesheet ties with the token and comes
later, so it wins, and html * { margin: 0 } wins wherever it is loaded. docs/Banner.md says so and
gives the workaround, measured in all three engines: write the reset inside an @layer, or, for *
and :where(*), load it before the library's stylesheet.

The unset fallback is revert-layer rather than 0: the slot has no margin of its own, but a
declaration of 0 would beat a margin the app wrote inside an @layer, and revert-layer gives the
declaration up instead.

With the token unset the layout equals 4.42.0 in every measured case but one. revert-layer rolls
back the whole unlayered level, so an unlayered rule with no specificity (a selector made only of *
and :where()) that sets a non-zero left margin on .banner-right, as margin-left, a margin shorthand
or margin-inline-start in a left-to-right row, and is loaded before the library's stylesheet, is
rolled back to 0 with it. The same rule loaded after the library, or written with a class selector,
is not. docs/Banner.md states this exception.

Measured against 4.42.0 with the token unset: the compiled stylesheet gains one declaration (all 55
base declarations are present, in order, none removed). 100 elements, every computed property and
every box, under 27 app stylesheets (a rule before or after the library's, plain or in an @layer,
resets, the shapes above): identical in 21 and different in the 6 exception shapes, in Chromium 148,
Firefox 150.0.2 and WebKit 26.4. The /components/banner route renders no right content and is
identical with its docs hidden, as the visual suite has them (50 elements, three engines).

tests/banner-right-margin.spec.ts drives tests/fixtures/banner-right-margin and &lt;sui-banner&gt;, 29
tests, among them the vertical writing mode, the exception and the reset cases. Chromium runs in
the repo's project. The same file was also run in Firefox 150.0.2 and WebKit 26.4 through a scratch
Playwright config: 87 of 87 pass, and 54 of 87 pass on the 4.42.0 sources, where the 11 tests that
need the rule fail in every engine.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.43.0](https://github.com/juspay/svelte-ui-components/compare/4.43.0..4.42.0) - 6 October 2026

ChatMessageList could not hide its own scrollbar, which Scroller can, and had no hook for
overscroll-behavior or overflow-x, so an app reached into the list with :global() rules.

Add hideScrollbar (default false, so the list keeps the scrollbar it always showed), which applies
Scroller's hide-scrollbar class and rules, and two tokens: --chat-message-list-overflow-x and
--chat-message-list-overscroll-behavior. The web component maps hideScrollbar to the
hide-scrollbar attribute. docs/ChatMessageList.md gains the prop row, two token rows and a note.

Both declarations sit inside :where(), so they add no specificity, and an unset token falls back
to revert-layer rather than to a value. The declarations are unlayered, and an unlayered
declaration beats any rule inside a cascade @layer whatever its specificity (a Tailwind v4
utility, say), so a fixed fallback of visible or auto would have overridden a layered rule that
wins on the old list. revert-layer hands the property back to the cascade below it: that layered
rule if there is one, otherwise the initial value, which is what the list had (overflow-x
visible, computing to auto beside overflow-y auto; overscroll-behavior auto). An engine without
revert-layer falls to the same initial value.

Unset is the old list. The compiled stylesheet differs from the base by one added hunk and no
removed or changed declaration. Before and after, in Chromium, Firefox and WebKit, every scenario
that uses none of the hooks, or sets a token to what the list already computed, differs in no
computed style, box, scroll size or attribute: lists under fourteen kinds of parent, with a rule
of an app's own, with the same rule inside a cascade layer, and the &lt;sui-chat-message-list&gt;
shadow tree with and without a layered rule adopted into it. The scenarios that use the hooks
all moved, and a build with the fixed fallbacks makes the layered-rule scenarios differ, so the
comparison can see the difference it is looking for.

The docs routes that render the list (chat-message-list, chat, chat-compositions) show the same
demo in all three engines, compared over repeated captures because chat has a timer-driven demo;
the docs text the layout appends below chat-message-list is new, and the visual suite hides it.

A rule of an app's own keeps winning when its selector has element, class or attribute
specificity, wherever its stylesheet loads. Inside a cascade layer it wins only while the token is
unset (revert-layer); a set token is an unlayered declaration and beats a layered rule. A rule with
no specificity at all (* or :where()) that loads before the library stylesheet does not win: the
library's declaration comes later at equal specificity. The docs say so, and that the class
hide-scrollbar is the library's own name, as in Scroller.

The scenario matrix lives in tests/fixtures/chat-message-list-scroll, driven by
tests/chat-message-list-scroll-tokens.spec.ts, so the docs demo and its visual baseline do not
move. The repo's Playwright project is Chromium only; the same file also ran in Firefox and WebKit
through a scratch Playwright config: Chromium 29 passed, Firefox 21 passed and 8 skipped, WebKit
25 passed and 4 skipped. Each skip is an assertion that engine cannot make (overlay scrollbars
take no layout space; Playwright's Firefox hides every scrollbar and chains a wheel scroll
whatever overscroll-behavior says) and the spec header names it. Two vitest cases cover the class
binding.

Negative controls, each run in all three engines: both fallbacks back to the fixed visible and
auto, each one alone, an overflow-x fallback of auto or hidden, an overscroll fallback of none,
the declarations ignoring their tokens, and the :where() wrapper dropped each failed the intended
tests. After each, the file sha256 and a hash of the whole tree matched the passing state and the
spec passed again.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.42.0](https://github.com/juspay/svelte-ui-components/compare/4.42.0..4.41.0) - 6 October 2026

The Modal sized its content panel by height only. The three size classes read a width token with
no ceiling and the footer action row could not wrap, so any consumer width token wider than the
screen, any wide child and any long footer label pushed the dialog off-screen. A 34.375rem token
put a medium dialog at -87px to 462px on a 375px phone, and a 700px unbreakable body did the same.
Height already had a viewport cap; width never did, which is why apps wrapped every width token in
their own min() and re-declared the footer row from outside.

The content panel now carries a per-alignment max-width. Each alignment resolves its own ceiling
on the overlay and the panel only reads it, so the panel rule stays a single class. A centred
dialog is capped at 100vw minus a gutter; top and bottom sheets are capped at 100vw. The ceiling
caps the width a size token or a child asks for instead of wrapping the token in min(), so a
keyword token such as fit-content keeps working and a consumer token still wins until it exceeds
the ceiling.

A percentage size token resolves against the shrink-to-fit transition wrapper, and a plain
max-width on the panel narrows that wrapper: calc(100% - 32px) rendered 311px instead of 343px on
a 375px phone. The ceiling is therefore written as a max-width that contains a percentage, which
the wrapper ignores while it works out its own width, so a percentage token resolves against the
same box as before. Because the wrapper can now be wider than the capped panel, it is bounded to
the overlay (or to the ceiling, where an embedded overlay is narrower), it stops taking pointer
events, and the panel is inset by half of what the wrapper has beyond the ceiling.

Every declaration this change adds to a selector an app may already target sits in a :where()
rule, so it has no specificity and an app rule for the same property wins whatever its selector
and whichever stylesheet loads first: the panel ceiling and its inset inside the wrapper, the
wrapper's pointer-events and max-width, and the footer row's flex-wrap and justify-content. Svelte
compiles :where(.x) to :where(.x.svelte-hash), and the compiled selectors measure (0,0,0). A
bare .modal-content { max-width: 600px } or margin: 0 auto, and a .modal-content
.footer-action-buttons { justify-content: flex-end } rule, therefore keep working as they did
before this change. A max-width of an app's own replaces the ceiling, so it has to fit the
viewport itself, and a universal * rule that comes later in the cascade ties with these rules.

The default height cap now subtracts the same gutter, so one token governs both axes for size
small, medium and large; fit-content height stays bounded by --modal-fit-content-max-height. The
footer action row gains flex-wrap and a justify token.

New tokens: --modal-viewport-gutter (32px), --modal-center-max-width (100vw minus the gutter),
--modal-top-max-width (100vw), --modal-bottom-max-width (100vw) and
--modal-footer-action-buttons-justify-content (flex-start, equal to the previous behaviour). A
private --_modal-max-width carries the choice from the overlay to the panel and the wrapper, and
the transition wrapper element gains a modal-animation class that Modal's own rules select; a
ModalAnimation used on its own is not restyled. docs/Modal.md documents each token, the corrected
--modal-max-height default and a Viewport fit section. The docs demo is unchanged; the scenario
matrix lives in a fixture app, tests/fixtures/modal-viewport, so it is not a page the visual suite
has to baseline.

Default behaviour a consumer can see:
- A centred modal wider than the viewport minus 32px is capped to it. One with no width token
whose content was wider than the screen minus 32px either ran edge to edge or overflowed the
screen, and now keeps 16px either side. Top and bottom sheets are capped at the viewport width.
Opt out of the centred ceiling with --modal-center-max-width: none.
- Footer actions that do not fit wrap onto a second row instead of overflowing.
- With the transition wrapper on, which is the default, a percentage width keeps its width but
moves when the wrapper spans nearly the whole viewport, as it does on a phone. A capped panel is
centred. A percentage panel narrower than the ceiling is offset from the start edge by half the
gutter, 16px at 375px, instead of flush with it, so it is not centred: 90% sits at 16px with
21.5px on the other side. enableTransition={false} already centred it, and where the wrapper is
narrower than the ceiling the position is unchanged.
- A percentage token beside content that cannot shrink below the viewport width now resolves
against the wrapper bounded to the viewport. At 375px, 90% beside an unbreakable 700px child is
337.5px where it was 658.8px and ran off the screen, and 50% is 187.5px where it was 366px. This
is the one case where the width is not the smaller of the previous width and the ceiling.
- The default height cap reads the gutter token, whose default is the same 32px.
- The transition wrapper no longer takes pointer events, so the area beside the panel that it
covers counts as the overlay: a click there calls onoverlayclick and ondismiss, where it used to
land on the wrapper and do nothing. That area exists beside a percentage panel narrower than its
wrapper, beside a capped panel, and beside every top or bottom sheet narrower than the viewport,
because the wrapper stretches across the sheet by default. A drag that starts inside the panel and
is released beside it also dismisses in Chromium and WebKit, which send the click to the nearest
common ancestor, as a drag released on the far overlay already did; Firefox sends no click. A
click inside the panel never dismisses. This matches the documented meaning of onoverlayclick, a
click outside the modal content; pointer-events: auto on .modal-animation restores the old
behaviour.
- The ceiling is chosen on the overlay, so a rule that sets one of the width tokens on the panel
itself is ignored; set them through classes or an ancestor, and with usePortal an ancestor of
the portal target. The ceilings are measured against the viewport, so a host that embeds the
modal in a narrower region sets --modal-center-max-width itself.
- A unitless --modal-viewport-gutter: 0 makes the calc() invalid and drops both caps, the height
cap included; write 0px.

The ceiling reaches &lt;sui-modal&gt;. The default footer it builds from its footer property is half
covered: the footer container tokens (background, padding, border-top, border-radius,
justify-content) reach it because Modal.svelte renders that container, but the action row and the
buttons are created in the wrapper's own template, outside Modal.svelte's scoped footer rules, so
the wrap, the gap, the width, the justify token and the per-button tokens do not. That predates
this change, is documented in docs/Modal.md and is left for a separate change because fixing it
alters the default look of the element.

Verified in Chromium with tests/modal-viewport-width.spec.ts: 72 tests, 69 against the fixture app
and 3 against the compiled sui-modal bundle. They cover enableTransition true and false, align
center, top and bottom, percentage and keyword tokens including where each panel starts, the
549/550 boundary, every new token, an app-wide centred token leaving top and bottom sheets alone,
sheets with start, end and centre alignment, a click beside a capped panel, a percentage panel
and a top and a bottom sheet, a drag released beside the panel, an embedded overlay, usePortal,
the 700px body, footer wrap and justify, and sui-modal. Six tests place an app rule ahead of the
library stylesheet, as an app's is, and assert that it wins: two on the footer row, two with
margin: 0 auto on the panel, a bare max-width on the panel and pointer-events on the wrapper.
Restoring the earlier scoped selectors fails exactly those six, and removing one declaration of
the change fails the tests that exercise it. Reverting Modal.svelte and ModalAnimation.svelte to
the parent release fails 40 of the 69 fixture tests. The percentage and keyword behaviour was
also measured in Chromium, Firefox and WebKit over 360 viewport, alignment, transition, body and
token combinations against a build of the parent release: the width is the smaller of the
previous width and the ceiling in 358 of them, the other two being the percentage case beside
the 700px child above, no panel leaves the viewport, and the three engines agree.

Lighthouse adoption follows verification of the actual npm release.

-
feat(modal): clamp every size to the viewport and let footer actions wrap ([ba46fc8](https://github.com/juspay/svelte-ui-components/commit/ba46fc86b3a182926d9b8be3932ebb4d946d56e6))

## [4.41.0](https://github.com/juspay/svelte-ui-components/compare/4.41.0..4.40.1) - 6 October 2026

A Button is as wide as its label and the label does not wrap (white-space: nowrap), so fit-content
never drops below the label's full width. --button-max-width and --button-min-width reach only the
inner button, and a percentage there resolves against .button-container, which is as wide as the
label unless fullWidth or --button-width sizes it. A Button in a parent narrower than its label (a
flex row, a grid cell or a plain block) therefore could not give width back: an 80-character label
in a 240px parent measured 471px wide in the test fixture's font and overflowed it by 231px.

Add one opt-in boolean prop, shrinkable (default false). When set, .button-container gets
min-width: 0, width: 100% and max-width: var(--button-width, max-content), .button-el gets
max-width: var(--button-max-width, 100%), and an icon snippet gets flex-shrink: 0. A label that does
not fit is truncated with the existing ellipsis on .button-text. A label that fits keeps its natural
width and its place in the parent, whatever the parent's justify-items, justify-self or the root's
auto margins say.

The box is width: 100% bounded by max-content, not fit-content, because of the grid. Firefox and
WebKit size a 1fr or auto grid track to at least the content width of an item whose width is an
intrinsic keyword such as fit-content, so the track grew to the label and the Button never shrank in
a grid cell (Chromium shrinks the track). Measured on a bare div with a 470px nowrap child, a
percentage or auto width is not counted that way and fit-content, max-content, min-content and
fit-content(100%) are (Chromium counts all of them but the fit-content keyword). width: auto would
shrink the track too and was rejected: it stretches the box across a block, stretch or
justify-items: normal parent, so margin: auto on the root stops centring it.

Two things follow from the box being a percentage clamped to the label's width, both in a flex row.
Each shrinkable button starts from an equal share of the row, so a short label narrower than that
share keeps its natural width beside a long one and the long label gives up the rest (with the
earlier fit-content box it was squeezed to 25.9px beside an 80-character label). A label wider than
the share is cut to it: "Save changes" beside a long label in a 240px row with an 8px gap is 116px
and so is the long one. When the row is too narrow for every label each shrinkable button still
gives up width, and flex-shrink: 0 through classes keeps one readable. And flex-grow or flex: 1 on
the root no longer widens it past its label; fullWidth fills the row.

What the prop does not do, as docs/Button.md and the JSDoc now state it. Wrapping with
--button-white-space: normal already works without it; what the prop adds there is that a single
word wider than the parent is contained and clipped instead of overflowing. Only the text label is
truncated: custom children content is left as it is and has to manage its own overflow. With
iconOnly it changes nothing while the square fits; in a narrower parent the padding gives way before
the glyph does, and the button never gets narrower than its padding. On a root reset to
display: inline (all: unset) the container rules are inert and the inner button's max-width caps it
against the parent, as --button-max-width: 100% already does there in a block parent. It has no
effect on the buttons a Modal renders from footer.primaryButton and footer.secondaryButton (a footer
row sized to its labels, wrappers that are flex: none): in a 320px Modal the label stayed about
471px wide in all three engines, while in footerSnippet it truncated at 280px.

API and tokens: a new prop shrinkable on Button and ButtonProperties, and a shrinkable attribute
and property on &lt;sui-button&gt;. No new CSS variables. The --button-max-width and --button-min-width
rows in docs/Button.md now say that they reach only the inner button, and the max-width row says
that a percentage resolves against the container. The wrapper adds :host([shrinkable]) with
min-width: 0 and max-width: 100%, because the host is the flex or grid item there, and mirrors the
property onto the attribute from an effect, since reflect: true is inert for props that reach
Button through the ...props rest.

The rules are gated on a .button-shrinkable class instead of being hoisted onto every container,
and the class carries the component prefix because classes lands on the same element. An
unconditional declaration would outrank a consumer's own max-width class on the root, and a
consumer class named shrinkable must not opt a Button in.

How it was verified. tests/button-shrinkable.spec.ts has 80 browser tests that assert bounding boxes
against tests/fixtures/button-shrinkable, a fixture app registered in vite.config.fixtures.ts, so
the scenario matrix stays out of the public /components/button demo and its visual baseline. The
repo's Playwright project runs Chromium only, so CI runs them in Chromium alone and cannot see the
Firefox and WebKit grid behaviour above. Those two engines were measured with a rig outside CI: the
same spec through a scratch Playwright config on Firefox 150.0.2 and WebKit 26.4 (Playwright 1.60.0,
Chromium 148.0.7778.96), 80 of 80 in each engine. The same rig cloned the compiled Button into 10
parent kinds (flex row, two flex columns, block, inline-flex, inline-block, four grid tracks) with a
long and a short label and justify-items normal, start, center and end on the grids, before and
after: 264 rows. The 198 rows with a short label or no prop are unchanged, and the 66 long-label
rows all fit their parent in the three engines (8 grid rows each in Firefox and WebKit overflowed
before). 240 more rows of &lt;sui-button&gt; are identical before and after.

Reverting the container rule to min-width: 0 and max-width: 100% fails 2 tests in Chromium (the
shared row and flex-grow ones) and 15 in each of Firefox and WebKit, 13 of them grid cells. Setting
the width to auto, with max-width: 100%, instead fails 8 in Chromium and in Firefox, and a width of
100% with max-width: 100% (no max-content bound) fails 23 in Chromium. Removing the container rule,
the inner rule, the icon rule, the :host rule, the attribute effect, the class directive or the
max-width token fails its intended assertion, and so does making the container rule or the icon rule
unconditional. The compiled stylesheet of Button differs from the base commit by three added rules
and no removed line, each selector containing .button-shrinkable.

Default behaviour: unchanged for every Button that does not set shrinkable. Things a consumer
could notice. A &lt;sui-button&gt; that already carries an unrelated shrinkable attribute is now opted in.
With shrinkable set, the root's width and max-width come from the rules above, so a max-width class
on the root no longer applies to that Button (--button-max-width is the supported cap) and
flex-grow does not widen it. A horizontal margin on the root is added to the 100% width, so in a
block or grid parent the margin box runs past the parent by the margin (a flex row is not
affected). In a vertical writing mode Firefox gives the box the parent's full width, because width
is physical; that case was not otherwise measured. The /components/button demo and its docs text
gain content, so that route's full-page visual baseline moves.

Lighthouse adoption follows verification of the actual npm release.

-
feat(button): add a shrinkable prop so a label can truncate inside a constrained parent ([4791ac0](https://github.com/juspay/svelte-ui-components/commit/4791ac08ffe6af0065162752db459740b8ead98a))

## [4.40.1](https://github.com/juspay/svelte-ui-components/compare/4.40.1..4.40.0) - 6 October 2026

Table's built-in paginator puts the page-size select and the Pagination stepper in one
flex row that could not wrap. That row is 320px wide on page 1 and 440px on the page with
the widest stepper (page 4 of 8). The outer footer row already wrapped, but this one did
not, so inside a host narrower than the row the Table clipped its own footer under the
container's overflow. This is a limit of Table in any narrow container; a Modal at phone
width is where a visual review of the Modal viewport cap exposed it.

Measured with a plain host element around a Table, in Chromium, Firefox and WebKit at
host widths 400, 340, 320, 288, 260 and 240, on page 1 and on page 4. Before, Next page was
19 of 36px visible in a 320px host and 0px visible at 288, 260 and 240; on page 4 it was
0px visible at every width, 400 included. A control sat outside the host in 30 of those 36
engine/width/page cells and a real click on Next failed in 27. After, no control is
outside the host in any of them and Next changes the range text in all 36.

What changed in the library is layout only, two declarations in Table.svelte and no markup
(plus a paragraph in docs/Table.md, a fixture page and the spec below):

- .table-paginator-controls gets flex-wrap: wrap, so the select moves onto its own line
above the stepper once both no longer fit.
- The Pagination nav inside it gets flex-wrap: wrap as well. Wrapping the controls alone
is not enough: the widest stepper is 356px and stays wider than a 340px host (Next at
337-373px), and a 6-item stepper is still wider than the 208px a 240px host leaves.
Wrapping only the stepper keeps everything inside but splits it beside the select
already at 400px on page 4; wrapping the controls row keeps it whole there.
- No max-width is needed: the row shrinks to its container once both can wrap, and the
Table container's scrollWidth equals its clientWidth at every width measured.
- Wrapped lines start-align, which is where the outer row already puts a wrapped line;
no justify-content was added.

Defaults are unchanged while the row fits. "Fits" means within the footer's padded content
box: where the row ran past that 16px padding but stayed inside the host (Next ending at 337px
against a content edge near 325px in a 340px host on page 1), it now wraps, by design.

- The compiled Table stylesheet gains exactly one declaration (flex-wrap: wrap on the
controls) and one rule (flex-wrap: wrap on the nested .pagination); the scoped class
hash is unchanged.
- The docs route /components/table, docs section hidden as the visual suite does, is
byte-identical before and after at 1280px in Chromium, Firefox and WebKit (0 differing
pixels; two captures of the same unchanged build also differ by 0).
- A sweep of that route across 11 viewport widths from 1280 to 375 in the three engines
(330 paginators): all 234 that fit before are geometry-identical after, none changed;
the 96 that overflowed before changed (93) or had nothing left to wrap (3).
Chromium is also pixel-identical at 1280, 1180, 1100, 1000, 900 and 800.
- At 375px the docs shell leaves a 35px content column (260px sidebar, 80px padding), so
every paginator with controls overflows there and changes by design.
- A Table with paginatorSlot is identical in all 30 engine/width cases; one with the
page-size selector suppressed, and the loading state, are identical wherever the row
fit before, and the loading controls stay disabled.
- One consequence, only where the row already overflowed: the footer's minimum width
drops, so a width: fit-content host in a 375px viewport goes from 474px to 359px and
the page stops scrolling sideways. At 600px and 1280px it is unchanged at 546.67px.

Verified: a Playwright spec on a fixture page (tests/table-paginator-narrow-host.spec.ts,
15 tests) asserts every control is inside the host, hit-testable at its centre, nothing
clipped, that wrapped lines start-align, and that a real pointer click on Next changes the
range. Reverting the fix fails 12 of the 15; removing only the stepper rule fails 7; removing
only the controls rule fails the stepper-stays-whole test and nothing else; a justify-content
of flex-end fails the alignment assertion and nothing else; and the click step alone, run with
the fix reverted, fails in 8 of 10 clipped cases. The tree was restored to its passing sha256
after each control. Chromium is the only functional project, so CI covers Chromium; Firefox
and WebKit were checked by rig only.

Lighthouse adoption follows verification of the actual npm release.

-
fix(table): let the built-in paginator controls wrap in a narrow container ([5e76791](https://github.com/juspay/svelte-ui-components/commit/5e76791e9c74a5f3df8bab6fdcdb224d07072b3e))

## [4.40.0](https://github.com/juspay/svelte-ui-components/compare/4.40.0..4.39.0) - 6 October 2026

DateRangePicker and Calendar had no token for filling a container. The picker root was hard-coded
to display inline-block, and Calendar sized its day-name row, its grid columns and its day cells
from --calendar-cell-size alone, so a host had to reach into the library's own selectors (.drp-root,
.day-names, .grid, .cell) from outside.

Three CSS custom properties now carry that decision, with no new props and no script changes.
--drp-root-display sets the display of the picker root and defaults to inline-block.
--calendar-grid-columns sets the column tracks of the day-name row and the day grid and defaults to
repeat(7, var(--calendar-cell-size, 36px)). --calendar-cell-width sets the width of each day cell
and defaults to var(--calendar-cell-size, 36px). Every default is today's value, so a consumer that
sets none of the three sees no change, and a consumer that sets --calendar-cell-size still gets
columns, day names and cells of that size. Cell height still follows --calendar-cell-size. The
library did not read any of the three names before, so the only consumer that could notice a change
is one whose own stylesheet already defines a custom property with one of those names.

A single-month picker without presets (mode="single") fills its container by setting
--drp-root-display to block, --drp-panel-min-width and --calendar-width to 100%,
--calendar-grid-columns to repeat(7, minmax(0, 1fr)) and --calendar-cell-width to 100%. Set the two
grid tokens together: fluid columns with the default fixed-width cells bring back the gaps that
broke the range highlight. The picker trigger is not stretched and keeps the width
--drp-trigger-min-width gives it.

The panel is content-box, so with --drp-panel-min-width at 100% its border sits outside the host:
1px per side on a page without a border-box reset, and always inside the web component, where a
page-level reset does not reach the shadow root. A host leaves 2px of room or sets
--drp-panel-border to none. Range mode shows two months side by side, and a presets sidebar is at
least 140px wide: measured with four presets, a single-month picker is about 316px wide in a 300px
host and overhangs hosts from 305px to 314px, and a range-mode picker with presets needs about
393px. The recipe was verified only for a single-month picker without presets.

The recipe does not combine with responsiveLayout at narrow widths. At and below the sheet's
breakpoints (688px for a single-month picker, 1023px in range mode) the panel is a fixed sheet with
min-width 0, so --drp-panel-min-width no longer applies and the viewport, not the host, sizes it.

The web component wrappers need no change, because a custom property set on the host reaches the
shadow root. The sui-date-range-picker element is its own box and still needs the existing
--sui-date-range-picker-display token set to block.

docs/Calendar.md gains a Fluid grid section, and docs/DateRangePicker.md gains the display token
row and a Filling a container section that states these limits.

Lighthouse adoption follows verification of the actual npm release.

Refs: BZ-6632

## [4.39.0](https://github.com/juspay/svelte-ui-components/compare/4.39.0..4.38.0) - 6 October 2026

The DateRangePicker panel had no viewport awareness. It is an absolutely positioned box that can be
up to --drp-panel-max-width wide, so on a phone it ran off the edge of the screen and took Apply
with it, there was no way to ask for the presets above the calendars, and a host application had to
rewrite the component's internals with page-level CSS to cope. Two related defects sat underneath.
The single-month calendar (dualMonth={false} in range mode, and every single-date picker) always
opened on the current month, ignored presets and typed dates, and did not enforce maxRangeDays. And
the open panel inherited pointer-events: none from a host ancestor, which left a panel opened from
the keyboard unclickable.

New API. presetsPosition ('side' | 'top', default 'side', attribute presets-position) lays the
presets out as a wrapping row above the calendars. responsiveLayout (boolean, default false,
attribute responsive-layout) is opt-in: at 1023px and below in range mode, or 688px and below in
single mode, the panel becomes a fixed sheet confined to the viewport with the presets on top. At
688px and below it also shows one month, stacks the date and time inputs, hides the arrow between
them and takes its padding from --drp-calendars-padding-narrow. The breakpoints are literals because
a media query cannot read a custom property. Two matchMedia queries drive both the layout classes
and the month count, so the breakpoints have one source of truth. A picker subscribes to them only
while responsiveLayout is true, releases them when the prop turns false or the picker is destroyed,
and tolerates a missing or partial matchMedia, so a picker that never sets the prop never calls
matchMedia. The layout follows the window while the panel is open without losing the draft. If the
flip destroys the focused element, such as a calendar day in the second month, focus moves to the
first control in the panel instead of dropping to the body; focus outside the panel, or on a control
that survives the flip, is left where it is. The above or below decision for a dropdown is measured
again after the flip. A sheet is never marked as opening upward.

New tokens, each with a literal fallback: --drp-sheet-top (auto), --drp-sheet-right,
--drp-sheet-bottom and --drp-sheet-left (16px), --drp-sheet-max-width (48rem),
--drp-sheet-max-height (calc(100dvh - 2rem)), --drp-sheet-z-index (falls back to
--drp-panel-z-index) and --drp-calendars-padding-narrow (16px 8px). New type export
DateRangePickerPresetsPosition. The .drp-panel and .drp-compare-panel class names are unchanged.
docs/DateRangePicker.md documents the props, tokens, breakpoints, the ancestor styles that stop a
fixed sheet being confined to the viewport (transform, perspective, filter, backdrop-filter,
will-change, content-visibility: auto and contain values that include layout or paint displace it,
as measured in Chromium), and that the sheet follows the viewport width alone, so a trigger far from
the left edge can still overflow just above 1023px. The web component wrapper carries both
attributes and does not reflect either by default.

Default-behaviour changes a consumer can see, whether or not the new props are set. First, the open
panel and the standalone compare panel now set pointer-events: auto, so a panel opened under a
pointer-events: none ancestor stays clickable, and anything inside a panel that used to inherit none
from such an ancestor is now clickable. Second, the single-month calendar (dualMonth={false} in
range mode, and every mode="single" picker) now opens on the month of the committed rangeStart, or
of value when there is no range, instead of the current month, so a single-date picker whose value
is outside the current month opens on that month, and the picker follows the calendar's own previous
and next buttons. In range mode with dualMonth={false} that calendar is also re-created when a
preset or a typed date moves the visible month, so a preset click now moves it to the preset's start
month; a mode="single" picker has no built-in date inputs, and a preset click there still leaves the
month on screen unchanged. Third, with dualMonth={false} in range mode, maxRangeDays is now enforced
in the calendar grid as it already was in the two-month layout; mode="single" keeps the raw
disabledDates. A picker that sets neither new prop makes no matchMedia calls and gets no other new
rule: the compiled component CSS before and after differs only by added lines, namely
pointer-events: auto on the two panels and rules scoped to .drp-panel-sheet, .drp-panel-narrow and
.drp-panel-presets-top.

Verification. jsdom unit tests drive a stubbed matchMedia that evaluates max-width queries against a
width the test controls. They cover the layout classes, the one-month collapse, a live resize with
the draft kept, the prop turning on and off with the listener count following it, a picker without
the prop never calling matchMedia and still mounting under stand-ins that throw, lack
addEventListener or answer nothing, a missing matchMedia, listener cleanup, typed-date navigation in
the collapsed layout, focus moving to the first control in the panel after a flip destroys the
focused day, focus staying put when it is on the trigger or on a control that survives the flip, and
each single-month fix. Playwright specs measure the docs demo's responsive and presets-top examples,
and a separate fixture app (tests/fixtures/date-range-picker, registered in vite.config.fixtures.ts)
that holds the control scenarios so they stay off the public demo and out of its visual baseline.
They measure the panel at 390, 320, 900 and 1280px (inside the viewport, fixed versus absolute,
centring and the width cap, presets above or beside the calendars, one versus two months, stacked
inputs, the hidden arrow, the narrow padding, no horizontal scroll, and the --drp-sheet-* and
--drp-calendars-padding-narrow tokens), resize an open picker, re-measure above or below for a
trigger pinned to the bottom after a flip in both directions, type a date in the following month at
phone width, keep focus in the panel when a collapsing calendar removes the focused day, click Apply
and the compare panel under a pointer-events: none ancestor, and check the web component attributes.
The same picker without responsiveLayout overflows in the fixture as the control. Each behaviour
change that has an assertion was reverted on purpose and the matching assertion failed before the
file was restored byte for byte. Most were reverted one at a time; a few groups of independent
changes were reverted together in one run and the failing tests were attributed by name.

Not covered by any test: a sheet inside a transformed, filtered or contained host was measured by
hand against the demo (it is displaced, as documented) but no application host such as a Modal was
tried; a single-date picker as a sheet at 688px is exercised in jsdom only; focus restoration inside
the web component's shadow root is untested; and the --drp-sheet-top and --drp-sheet-max-* token
overrides are not exercised. Focus staying put when it is not in the panel is covered by the jsdom
tests only. The date-range-picker demo route gained two sections and new docs text, so its full-page
visual baseline moves.

Lighthouse adoption follows verification of the actual npm release.

-
feat(date-range-picker): add presetsPosition and an opt-in responsiveLayout ([eb1b92d](https://github.com/juspay/svelte-ui-components/commit/eb1b92deaf991db503fdf50b33582ca4221cb150))

## [4.38.0](https://github.com/juspay/svelte-ui-components/compare/4.38.0..4.37.1) - 5 October 2026

ListItem laid its left, center and right cells out as a flex row with the direction written as
a literal, and the center and right cells exposed no minimum-width hook. A consumer that needed
to stack the cells on a narrow screen, or to keep a label readable beside a long right-hand
value, had to reach into the component with unscoped descendant rules on .top-section,
.center-content and .right-content, which ties every consumer to ListItem's internal class
names. A long unbreakable value could also squeeze the label to nothing, because the right cell
cannot shrink below its content and the existing --list-item-right-content-flex does not change
that minimum.

Three CSS custom properties are added and no props. --list-item-top-section-flex-direction
(default row) sets the direction of the top row, so column stacks the cells in DOM order.
--list-item-center-content-min-width (default 0) reserves room for the label while the center
cell keeps flex: 1; the floor applies to the whole center cell, so it includes the center text's
padding. --list-item-right-content-min-width (default auto) lets the right cell shrink when set
to 0. Each declaration carries a literal fallback equal to the value it replaced.
docs/ListItem.md gains the three table rows, a note under the table on the cascade change
described below, a section on fitting narrow screens and long values with media and container
query examples, the resets that opt a nested item out of an inherited stack, and a note that the
tokens cross the sui-list-item shadow root. The demo route gains a Narrow fit section covering
the defect, the shrink recipe, stacking, an expanded accordion, loading, left and right only,
and nested items.

Verified in Chromium by tests/list-item-narrow-fit.spec.ts (14 tests): defaults unchanged, the
defect reproduced without tokens, label floor and truncation at 320 and 375 wide, a short value
still flush right, stacking at 320, 375 and 767 wide, accordion, loading, empty center cell,
nested inheritance with a per-instance reset, and the tokens reaching the cells inside
sui-list-item. Reverting each declaration, and corrupting one expected value, makes the intended
assertions fail; restoring the files makes them pass. A vitest case checks the DOM order of the
cells for three prop shapes, and a source-level check pins the three fallbacks. A before and
after measurement of every ListItem on a probe route (80 items at two viewports, covering
accordion, loading, and with and without left, center, right and right-content-text) plus the
original demo rows found identical bounding boxes and computed styles, with the before side
taken from the 4.37.0 tree.

Default-behaviour note: with the new tokens unset every computed value and box is unchanged.
The one thing a consumer could see is that .right-content now declares min-width, and Svelte
scopes ListItem's rule to a specificity of (0,2,0). A consumer rule that sets min-width on
.right-content therefore stops winning when its specificity is below (0,2,0), or is exactly
(0,2,0) and its stylesheet loads before ListItem's; before this change such a rule won whatever
the order, because ListItem declared nothing there. Raise the rule to (0,3,0), or set
--list-item-right-content-min-width instead. The same note sits under the token table in
docs/ListItem.md, because the changelog renders only the commit subject.

Lighthouse adoption follows verification of the actual npm release.

-
feat(list-item): add tokens to stack the top row and let its cells shrink ([d686839](https://github.com/juspay/svelte-ui-components/commit/d686839d8053543ac656ebbbf2db5af4a6f87280))

## [4.37.1](https://github.com/juspay/svelte-ui-components/compare/4.37.1..4.37.0) - 5 October 2026

The built-in rows-per-page selector in Table's paginator footer is a Select, and
its trigger is an ARIA combobox. A combobox takes no accessible name from the
value it displays, so the selector was announced as an unnamed combobox.
Select.ariaLabel has existed since 4.35.0, but Table never passed one and
TableLabels had no member for it, so a consumer could not name the selector
through documented API: paginatorSlot replaces the whole footer, and
TablePaginationConfig has no label field that names the selector (rangeLabel
only formats the range text). Lighthouse papered over it with a document-wide
MutationObserver that stamped an aria-label on every such trigger.

Table now forwards labels?.rowsPerPage ?? 'Rows per page' as the Select's
ariaLabel, the same per-member English fallback the other six generated names
use. API added: TableLabels.rowsPerPage, an optional string defaulting to
'Rows per page'. No tokens were added and no CSS or event changed; the only
markup change is the aria-label attribute on the page-size combobox. sui-table
already declares labels as an Object prop so it needs no wrapper change, but
through sui-table the built-in paginator never renders (the wrapper always
supplies a paginatorSlot snippet), so the label has no effect there; that is the
documented limitation, not a regression. docs/Table.md documents the member and
says it applies only to the Svelte Table. The TableLabels description there and
in properties.ts no longer says omitting the prop changes nothing, because
rowsPerPage adds a name where there was none. docs/Pagination.md gives the
consumer-recipe page-size Select its own ariaLabel and says why a standalone one
needs it.

Verified with a new vitest, src/lib/Table/Table.accessible-name.test.ts, of eight
cases: default name, override, per-member fallback, reactive set and clear,
loading state, two suppressed-selector cases, and the sibling paginator controls
staying named. Negative controls: deleting only the forwarded line fails six of
the eight cases on the combobox role with the names 'Rows per page' and 'Lignes
par page'; a variant that hardcodes the string fails the override and reactivity
cases. A suppressed selector renders nothing for the fix to name, so the two
suppression cases pass with or without the fix and are not counted as coverage
of it. They guard the other direction: each asserts that the paginator still
renders its Next page button and that no element carries the name. They fail
when the name is stamped on the controls wrapper, and the hidden-selector case
fails when that wrapper stops rendering. In Chromium on the docs
/components/table route all six built-in page-size comboboxes report the
accessible name 'Rows per page'. pnpm lint, pnpm check, the whole unit suite (190
files, 2960 tests) and 122 Playwright tests across the table, pagination and
web-component specs pass. The visual suite was not run.

Default-behaviour changes a consumer could see: the page-size combobox now
carries aria-label 'Rows per page' where it carried none, so every paginated
Table gains an accessible name, and two tables on one page share that name
unless labels.rowsPerPage tells them apart. A consumer that already stamps an
aria-label onto the trigger, as Lighthouse does, writes the same string, so the
two do not conflict. The new optional TableLabels member is a compile-time break
only for code that builds Required&lt;TableLabels&gt; or an exhaustive record over its
keys. The change is an attribute only, so no pixel change is expected; the visual
suite was not run, so that is a prediction rather than a measurement.

Tracked as BZ-6632.

Lighthouse adoption follows verification of the actual npm release.

## [4.37.0](https://github.com/juspay/svelte-ui-components/compare/4.37.0..4.36.0) - 4 October 2026

-
feat: add DockPanel and pill composer variant ([2e08d6a](https://github.com/juspay/svelte-ui-components/commit/2e08d6a6898efbca3f09630e856c1ea98fa7fc23))

## [4.36.0](https://github.com/juspay/svelte-ui-components/compare/4.36.0..4.35.1) - 4 October 2026

-
feat: add automatic assistant shell prerequisites ([5241b87](https://github.com/juspay/svelte-ui-components/commit/5241b87ecf8bd27c8ea9ec52719cdd56d5c09357))

## [4.35.1](https://github.com/juspay/svelte-ui-components/compare/4.35.1..4.35.0) - 4 October 2026

Bumps the npm_and_yarn group with 2 updates in the /mcp directory: [fast-uri](https://github.com/fastify/fast-uri) and [ip-address](https://github.com/beaugunderson/ip-address).

Updates `fast-uri` from 3.1.7 to 3.1.8
- [Release notes](https://github.com/fastify/fast-uri/releases)
- [Commits](https://github.com/fastify/fast-uri/compare/v3.1.7...v3.1.8)

Updates `ip-address` from 10.7.0 to 10.7.3
- [Release notes](https://github.com/beaugunderson/ip-address/releases)
- [Commits](https://github.com/beaugunderson/ip-address/compare/v10.7.0...v10.7.3)

---
updated-dependencies:
- dependency-name: fast-uri
dependency-version: 3.1.8
dependency-type: indirect
dependency-group: npm_and_yarn
- dependency-name: ip-address
dependency-version: 10.7.3
dependency-type: indirect
dependency-group: npm_and_yarn
...

Signed-off-by: dependabot[bot] &lt;support@github.com&gt;

-
test(forms): isolate form-association contracts from docs demos ([61b388d](https://github.com/juspay/svelte-ui-components/commit/61b388de49804e35161f6838ba71227e5e5fd974))
-
build(deps): bump the npm_and_yarn group across 1 directory with 2 updates ([6a78a19](https://github.com/juspay/svelte-ui-components/commit/6a78a19281bff96a3817a6c94c34d9121c1d91a9))

## [4.35.0](https://github.com/juspay/svelte-ui-components/compare/4.35.0..4.34.1) - 3 October 2026

Tracks BZ-6605. Integrates the audited r4 source contracts with release 4.34.1, preserving current slash commands, HITL actions and question flows. Adds controlled queries, scoped shortcuts, stacked and idle-action composers, rich HITL details, retryable asynchronous decisions and confirmDisabled in both Svelte and Web Components.

## [4.34.1](https://github.com/juspay/svelte-ui-components/compare/4.34.1..4.34.0) - 3 October 2026

scripts/check-docs-contract.js's rules 1 and 2 (an unregistered `&lt;sui-*&gt;`
tag, an `addEventListener` example for an event nothing dispatches)
validate a page's examples against ONE real component's own registered tag
and dispatched events, by deriving that component's name from the doc
file's own basename. That is meaningless for a reference page that
documents no single component -- CHANGELOG.md, GUIDELINES.md,
MIGRATION_4.0.md, MIGRATION_4.28.md, CHART_INPUT_POLICY.md and
EVENT_CASING_MIGRATION.md all live under docs/ and end in .md, so the
existing `walk(DOCS)` picked them up too.

This surfaced for real, not hypothetically: publishing 4.34.0 regenerated
docs/CHANGELOG.md with an entry whose prose quotes an earlier commit's own
message, including the literal text `window.addEventListener('keydown',
...)` -- a description of a bug fix, not a documentation example. The
checker read it as a broken usage example for a `CHANGELOG.wc.svelte`
wrapper that was never going to exist, failed `npm run lint`, and would
fail it for the next change too, and the one after that: the entry is
permanent, so this was not a one-time false positive to wait out.

Fixed by skipping, in the rules-1-and-2 loop only, any doc file whose
basename does not name a real library component --
`src/lib/&lt;name&gt;/&lt;name&gt;.svelte` existing is the same signal the rest of the
script already relies on to mean "a real component", including a
Svelte-only one with no `.wc.svelte` wrapper (ArmedButton, DiffViewer,
WindowedList), so no separate hardcoded list of reference pages is needed
(one would risk silently missing a future addition). Rules 3 and 4 (in-page
and cross-doc anchor links) are unaffected and keep scanning every file
under docs/, since a broken anchor fails the build regardless of whether
the page is about one component.

Also gave the script an optional root argument (`process.argv[2]`,
defaulting to its own repo-relative path exactly as before), the same
pattern scripts/check-event-casing.js already uses, so a fixture tree can
exercise it in isolation -- this script had no test at all before this
change.

Added scripts/check-docs-contract.test.ts: four cases against minimal
fixture trees. Confirmed on the real repo tree, not just the fixture:
before this fix, `node scripts/check-docs-contract.js` on this exact
checkout (origin/release, nothing else changed) reproduces the original
failure verbatim (docs/CHANGELOG.md:233, undispatched-event); after it, 0
violations, and a mutation test against a real component page
(docs/Button.md, a temporarily-added `&lt;sui-definitely-not-a-real-tag&gt;`)
confirms rule 1 still fails loudly on an actual violation, restored
afterward.

Verified clean: npm run check; npm run lint (the full pipeline, every
sub-check, no exclusions needed this time); npx vitest run, 177 files, 2809
passed, 1 pre-existing skip.

-
fix(docs-contract): skip reference pages that document no single component ([1533adb](https://github.com/juspay/svelte-ui-components/commit/1533adbe42020ddd5fa77b217b3620f91fb3cee1))
-
fix(hitl): point the reduced-motion guard at the classes it actually renders ([e4b1635](https://github.com/juspay/svelte-ui-components/commit/e4b16358006c592fd5d7d8475a2f0666ced8c177))

## [4.34.0](https://github.com/juspay/svelte-ui-components/compare/4.34.0..4.33.3) - 2 October 2026

Adds the component capabilities a consuming app (TARA) needed to delete its
own rendering wrappers and use this library directly. Every change is
additive or opt-in: existing props, defaults and markup are unchanged unless
a consumer passes the new prop, snippet or variable.

New components
- ArmedButton: two-click confirmation. First click arms; the second disarms
before awaiting onconfirm. Blur, a 3s timeout and unmount also disarm.
Icon-at-rest mode; styled only through --armed-btn-* variables.
- DiffViewer: unified diff rendering with gutters and a collapse threshold.
- WindowedList: renders the newest part of a long list with a "show earlier"
control that keeps the reader's place; anchored by item key so appends
join at the bottom without shifting the window.

Component additions
- Toolbar: title / headingLevel (validated 1-6) / subtitle / rootTag, and a
page-header variant (in flow, transparent, wrapping) whose values are set
directly so :root chrome theming cannot leak into it. Variables for the
back-button fill.
- Input: labelSuffix snippet beside the visible label (outside its accessible
name, still in the accessibility tree) and autofocus without scrolling.
- Progress: leadingLabel, headerStart/headerEnd/note snippets, and a
track-scoped width/flex separate from the container; the width slide stops
under reduced motion.
- KeyValue: value tooltip; value font-family/alignment/ligature hooks; label
and value cell flex variables for the horizontal layout.
- Banner: children as the body, so text becomes optional; a shrink variable
for the right slot.
- EmptyState: headingLevel renders the title as a real heading.
- Tabs: link mode for site navigation (nav of real links, aria-current, no
tablist roles), an accessible name, and item hooks.
- HITL: showCancel / showConfirm, a wrapping action row, 'decision' and
'ask-for-text' extra actions (multiline, styled Send), questions answered
inside the card (single/multi select, answerOnSelect, questionsSettleAs),
verbatim parameter values, no "No parameters" placeholder on a card that
asks questions, and `showEmptyParameters` (default true) to hide it
explicitly for a card whose body is its own `children`.
- CommandMenu: enableHotkey, filterFn, itemSnippet, ariaLabel; search state
optionally clears after a controlled close (clearStateOnClose, off by
default); decorative search icon unchanged from before.
- ChatComposer: opt-in slash-command menu.
- ChatMessageList: scrollToBottom(behavior) with a real 'instant' that
respects reduced motion.
- Accordion: collapsed panels are inert only when lazy; opt-in lazy mount.
- Snippet: multiline mode for long output and a top-border hook.
- Button: ariaPressed for toggle buttons; statusText, an sr-only polite
status region beside the button.
- Web-component wrappers declare every prop added here.

Docs
- Reference pages updated for every changed component; new page for
DiffViewer (the one component this initially shipped without any page or
docs/_index.json entry — an adversarial pass against this library's own
DESIGN_PRINCIPLES.md caught it), plus ArmedButton and WindowedList.
Toolbar's page-header section now teaches the variant.

Tooling
- postpackage restores a linked local consumer's Svelte peer for local-link
development; it is a no-op without local consumer config.
- The generated legacy palette and focus-visible allowlist are refreshed for
the new line positions.

Adversarial review against this library's own DESIGN_PRINCIPLES.md and
docs/*.md, run after the above (four independent passes: new-component
contracts, app-usage/reach-in-selector audit, doc-vs-source accuracy,
commit-message fact-check), found and fixed:
- DiffViewer shipped with no docs/DiffViewer.md and no docs/_index.json
entry -- the only one of 106 exported components missing both. Added the
page and index entry, plus a testId prop matching every sibling.
- Web-component wrapper gaps where a Svelte prop this change added never
reached the custom element: Toolbar's new title (plus a stale centerContent
mirror that would have shadowed it even once declared), Banner's new
children (also renamed to bodySnippet at the WC boundary -- children is a
real, getter-only accessor every Element already has), Button's ariaPressed,
and CommandMenu's ariaLabel (renamed to menuAriaLabel for the same ARIAMixin
collision reason as Button's existing buttonAriaLabel/buttonAriaExpanded).
- Wrong CSS variable defaults documented for pre-existing variables the
review happened to touch: Banner's --banner-link-color, --banner-border-
radius, --banner-font-family; EmptyState's --empty-state-description-
opacity; KeyValue's --keyvalue-pair-gap (a single default was documented
where the real fallback differs by layout).
- Undocumented CSS variables this change itself introduced: five on Toolbar,
two on Progress, one on HITL, plus ChatComposer's ~22 slash-menu variable
rows, which had "-" instead of the real CSS property in every row.
- A structurally false claim in Tabs.md ("onkeychange fires alongside
onchange") where the two are actually mutually exclusive per activation;
a false "silently handled" claim on Snippet's clipboard errors, which are
reported through onerror; incomplete type/default columns (missing `| null`
and `null`) on several HITL and ChatComposer props.
- ChatComposer's slash-menu had no default visual for the arrow-key-
highlighted row when a consumer supplies no selected-item class -- added
one, scoped to apply only when slashSelectedItemClasses is unset.
- This message previously overclaimed its own validation: see Validation
below for what actually changed.

Not fixed, and staying that way for now: ArmedButton's --armed-btn-* and
DiffViewer's --diff-* variable names don't match this library's
--{component}-{element}-{property} convention (they read as --armed-button-*
and --diff-viewer-* under it). Both are already read by name in TARA's
committed packages/ui/src/styles/components.css (67 and 21 references
respectively) for every themed variant these two brand-new components have.
Renaming them here without a matching, coordinated rename on the consumer
side would silently drop that theming -- every already-verified ArmedButton
and DiffViewer visual state -- the moment this library is consumed. Left as
a known deviation for a future major, not a silent gap: this paragraph is
that record.

CI-round fixes (CodeRabbit review + two CI failures on the first push):
- ChatComposer: Tab no longer traps Shift+Tab out of an open slash menu.
- CommandMenu: the enableHotkey window listener is a reactive svelte:window
binding, so toggling the prop after mount attaches/detaches it instead of
leaving mount-time state stuck.
- DiffViewer: dropped the local {#if open} guard that reset the body's
horizontal scroll on every re-expand; the body now mounts through
Accordion's own `lazy` and stays mounted across collapses.
- Input: autofocus fires once per mount (a `hasAutoFocused` latch), not on
every later element swap.
- Banner.wc: the default-slot fallback had silently dropped `linkText` for
existing linkText consumers (superseded by the second round, which removes
that fallback).
- tests/wc-default-content.spec.ts: 'sui-input:autofocus' added to
KNOWN_PLATFORM_SHADOWS (a one-shot insertion-time directive this
component's own effect already reproduces; not renamed, since nothing
reads a live value off that accessor the way children/ariaPressed/
ariaLabel's consumers did).

Second round -- a 15-way per-component audit asking one question of every
touched component, "is this byte-identical for a consumer passing none of
the new props?", found seven places where it was not:
- Accordion: `inert` on a collapsed panel is gated behind `lazy`. A
non-lazy accordion's content was always mounted and never inert before;
with `lazy` the two are paired, without it nothing changes.
- Banner.wc: `children` reaches the inner Banner only when `bodySnippet` is
supplied. The earlier default-slot fallback made Banner's `{:else}`
branch (the original text + linkText markup and its CSS-driven ellipsis)
unreachable for every `&lt;sui-banner&gt;`, dropped the `.banner-text` wrapper
and renamed the link class. Default-slot markup without `bodySnippet` was
never supported before this PR, so nothing is lost relative to 4.33.3.
- CommandMenu: the unmount-time reset of the query and highlighted index
(for a parent that sets `open = false` without calling the component's own
`close()`) is the opt-in `clearStateOnClose`, default `false`. The default
search icon's `aria-hidden` is reverted: it had no opt-in surface and never
reached web-component consumers (the wrapper supplies its own icon).
- HITL: `children` no longer hides the "No parameters" placeholder by
itself. It is a pre-existing prop, so doing so changed the output of every
children-only consumer, including the shipped `demo-extra` fixture, which
shrank by 52px. The behaviour is available as the explicit opt-in
`showEmptyParameters={false}`, default `true`; a card that asks
`questions` never shows the placeholder either way. The visual baseline is
not part of this change: release 4.33.3's own hitl.png passes five
consecutive runs against this tree.
- Input: the label is wrapped in a `.label-row` flex container only when
`labelSuffix` is supplied. Unconditionally wrapping it narrowed the native
`&lt;label for&gt;` click target from the full row to the label text -- measured
live in two real browser tabs, 253.48px vs 61.9px, with a synthetic click
in the uncovered region focusing the input on 4.33.3 and missing it on the
wrapped build.
- Progress: removed an unconditional `.bar { transition: none; }` inside the
existing `prefers-reduced-motion` block; it changed every determinate bar
for viewers with that OS setting, with nothing to opt out of.
- Snippet: `class:has-copy` is gated by `multiline && showCopyButton`; it was
appearing on every default instance with the copy button shown.

Third round -- a mechanical pass over every pre-existing source line this
change removed or rewrote (211 lines in 26 files, listed by `git diff -U0`
against 4.33.3), plus the CodeRabbit comments the first fix pass had missed:
- HITL: the `prefers-reduced-motion` selector is restored to its 4.33.3 text
(`.hitl-container, .hitl-completion`, which match nothing in the markup).
Pointing it at the real `.hitl, .completion` is an accessibility fix, but
it changes what every reduced-motion viewer sees, so it belongs in its own
change rather than inside an opt-in-only one.
- Input: the `.label` rule is byte-identical to 4.33.3 again. An earlier fix
of mine had moved its margin onto `.input-container &gt; .label`, which has a
higher specificity than the original rule and could beat a consumer's
override that previously won or tied.
- WindowedList: a reveal's anchor that was truncated away fell back to a stale
"tail" anchor, restoring a window the reader had moved past, and the window
then slid with appends. One anchor, replaced by either a reveal or a
re-anchor, fixes both. Two regression tests; both fail on the old code.
- ArmedButton: teardown is `onDestroy` (matching Snippet) instead of an effect
that tracked nothing.
- Docs: HITL.md type cells with unescaped pipes; KeyValue.md `items` omitted
`title`; Toolbar.md's `center-content` default; Banner.md's
`--banner-border-radius` fallback.
- scripts/link-local-peers.mjs: falls back to a junction where Windows refuses
a directory symlink.
- ArmedButton and DiffViewer had no unit tests; they have them now (their
disarm-before-confirm contract, timer teardown, and DiffViewer keeping its
body node mounted across a collapse each fail under a deliberate mutation).
- Tests for new capabilities that had none (76): Toolbar, KeyValue, Banner,
Button and ChatMessageList (new files); CommandMenu, Input and HITL
(extended). 29 deliberate mutations, each caught by the intended test.
- Regression tests for every item above: Accordion, CommandMenu
(`clearStateOnClose` both ways), Input (bare label vs. labelSuffix row),
Snippet (`has-copy`), HITL (a new unit test file plus
tests/hitl-extra-actions.test.ts), WindowedList, ArmedButton, DiffViewer.
Banner.wc's fix (a shadow-root wrapper) and Progress's revert (a media
query) are not reachable from jsdom; they rest on the before/after harness
below: `sui-banner` shows 0 differences over 6 cases on this tree against
102 on the audited build, and Progress under reduced motion 0 against 16.

Superseded by the fourth round below: this paragraph originally recorded that a few
always-present CSS hooks (KeyValue's value font-family/text-align/ligatures, Tabs'
font-family/ligatures, EmptyState's title line-height) added a declaration at the
component's own scoped specificity where there was none, so a consumer styling the same
property from outside at a lower specificity could lose to it. The fourth round moved every
one of these into a `:where(...)` sibling rule (zero specificity), so a consumer's own
pre-existing rule now always wins, exactly as before these hooks existed -- this is no longer
a live risk, and is kept here only as the record of what changed and why.

Fourth round -- an interaction-level before/after pass (every demo route, on a paused clock:
Tab order, a click on each label's far edge, then hover/click/Escape/role-appropriate keys on
every interactive element, snapshotting DOM + ~75 computed styles + focus + scroll after each
step) first had to be made trustworthy. Web Animations, image loads and ResizeObserver
callbacks run on the real frame timeline, which the paused fake clock does not control, so a
snapshot taken a fixed 100ms+20ms of fake time later could land mid-animation -- the harness
disagreed with ITSELF (same build, two captures) on overlay routes including modal, sheet,
menu, gallery, chat-composer and command-menu. Rebuilt the settle step to wait, in real time,
for every finite Web Animation and pending image/media load to finish and one real animation
frame to pass with no further DOM mutation (polled up to 8 rounds), and rebuilt the comparator
to run two full captures per side and only compare a step once both captures of a side agree
with themselves -- a step where a build disagrees with itself is reported "unstable", not
silently folded into "same". With that fixed, the pass found (and this change closes) six
default-path regressions that the earlier structural-diff passes had not reached because they
compare rendered output, not interactive behaviour:

- CommandMenu: the hotkey listener moved from a raw `window.addEventListener('keydown', ...)`
added in `onMount`/removed in `onDestroy`, to a reactive `&lt;svelte:window onkeydown&gt;` binding.
That changes its registration phase (component init, before the first effect flush, instead
of the mount-effect phase) and changes what answers an event first: Svelte's generated
window-listener wrapper only calls the handler `if (!event.cancelBubble)`, so an earlier
window keydown listener that called `stopPropagation()` now silently defeats Ctrl+K, where
the raw listener always ran regardless. Restored the plain `onMount`/`onDestroy` listener and
moved the `enableHotkey` check inside the handler body, which keeps the opt-out live (it was
the whole point of making it reactive) without moving registration or changing listener
order. The interaction harness's command-menu route went from 184 raw differences between two
captures of the SAME (after) build to 0.
- Tabs: `isLinkMode` read only `item.href`, so a list where every item already happens to carry
an `href` -- for its own routing data, never read by Tabs before -- silently became `&lt;nav&gt;`
link-mode navigation with no new prop passed: tab roles, roving tabindex, arrow keys and the
sliding indicator all drop, and `onchange`/`onkeychange` stop firing. Added `navigation`
(boolean, default `false`); link mode now needs both it and every item's `href`. TARA's own
two `href`-carrying `&lt;Tabs&gt;` lists (sidebar nav, phone dock) pass it explicitly.
- Accordion: `{#if mounted}{@render children?.()}{/if}` wrapped the children in a NEW block for
every accordion, lazy or not. Besides the extra comment anchor, a `{#if}` is a block boundary
Svelte's pause/resume logic uses: a local `transition:`/`in:`/`out:` on a child stopped
following an ancestor `{#if}`/`{#each}` that adds or removes the whole Accordion (it animated
before; it would not now). Replaced with `{@render (mounted ? children : null)?.()}` -- the
same bare render tag the component always had, now choosing its argument -- so a non-lazy
accordion (`mounted` is unconditionally `true`) is byte-identical to 4.33.3's markup and
transition behaviour, not merely visually similar.
- A web-component attribute collision this PR's own fix for the OTHER one should have caught:
`Input.wc.svelte` declared the new `autofocus` prop under its own name, shadowing the native
`HTMLElement.autofocus` accessor and newly observing the attribute -- a host element that
already carried an inert `autofocus` attribute (meaningless on a custom element before this)
would now focus it on connect. Renamed to the wrapper-only `inputAutofocus` /
`input-autofocus`, the same pattern `ariaLabel`/`dir` already use on this and other wrappers,
and added `autofocus` to `HOST_RESERVED_PROPS` in `scripts/wc-parity/prop-parity.ts` so a
future reoccurrence fails the parity test instead of shipping.
- Twelve style/markup leaks of one shape, all through the pre-existing `classes` prop or a
`class:` directive, found by an independent hunk-by-hunk audit (225 units across every hunk
this PR touches, two-lens verified) and confirmed with the interaction harness: a new
internal class name happened to collide with, or (for a false `class:` directive, which
Svelte strips as a whole token) happened to strip, a token in a CONSUMER's own `classes`
string, changing an existing component's cascade with no new prop passed. Button's status
region (`.sr-only`, matched by a consumer's own `classes="sr-only"`, renamed `.button-status`);
Toolbar's `page-header` class directive (stripped a consumer's own `page-header` token --
this library's OWN docs recipe uses that name -- and the `.page-header`/`.titles`/`.subtitle`
rules matched a same-named consumer class on the root) all moved to a `data-variant`
attribute plus selectors written down the structure they live in (`.content &gt; .titles`); the
same class-directive strip on Snippet's `multiline`/`has-copy` and ChatComposer's `has-slash`
moved to `data-*` attributes; HITL's `.questions`/`.question`/`.reply-box` names (matched by a
same-named consumer class) and Input's `.label-row` scoped to `.confirmation-body &gt; ...` /
`.input-container &gt; ...`; Progress's generic `.root`/`.header`/`.note` renamed
`.progress-root`/`.progress-header`/`.progress-note`; and seven specificity leaks -- a new
always-on declaration at the component's own (0,2,0) scoped specificity beating a consumer's
lower-or-equal-specificity override that used to win -- on KeyValue's value font-family/
text-align/ligatures, Tabs' item flex-grow/flex-basis and section-label font hooks, Progress's
track width, and HITL's action-row flex-wrap, each moved into a `:where(...)` (zero
specificity) sibling rule so the hook still works for a consumer who reads it, and a
consumer's own pre-existing rule still wins exactly as before.
- TARA's own usage needed two matching changes: both `&lt;Tabs&gt;` call sites with `href` items in
`apps/web/src/routes/+layout.svelte` gained `navigation`, and `packages/ui`'s
`--tabs-item-flex: 1 1 auto` token (on `.tara-ui-tabs-dock`) split into
`--tabs-item-flex-grow: 1` / `--tabs-item-flex-shrink: 1` to match the new grow/shrink-only
hooks.

Regenerating `scripts/codemod/assets/legacy-palette.css` after the `:where()` fixes above
dropped 4 of its inheritance-restore pins (EmptyState's title line-height; KeyValue's value
font-family and text-align; Tabs' section-label font-family). Not a behaviour change --
documented in the generator's own source comment as a known limitation of its exact
selector-text matching: moving a declaration from `.foo` to `:where(.foo)` is, to that script,
indistinguishable from deleting it and adding unrelated new markup, so it stops pinning a
property it still has every reason to pin. Recorded here because it is precisely the kind of
drift `legacy-palette-drift.test.ts` exists to catch, not a reason to doubt the test.

Residual, confirmed accepted: wrapping previously-unconditional markup in a new opt-in
`{#if}`/`{:else}` (a new snippet prop, or a `rootTag`/`headingLevel`/dynamic-heading
`&lt;svelte:element&gt;`) always adds one comment anchor per PR convention, whether or not the
branch renders anything -- this is not fixable without removing the opt-in feature, and it has
no visible, ARIA, layout or test-observable effect. This is the shape behind Button's status
region, EmptyState's and Toolbar's dynamic tag, Banner's children branch, Snippet's prompt
span, ChatComposer's slash menu, CommandMenu's itemSnippet branch and HITL's five optional
rows; `Tabs.svelte#3.2`/`#4.2`'s attribute-order-only change (role/aria-selected now set by
`svelte:element` in source order instead of baked into a static template) is the same kind of
inherent cost of the `navigation` feature. Every one of these was independently confirmed to
have zero rendered, behavioural or test effect: the interaction harness reports 0 real
differences across all 101 demo routes (668 interactive elements probed, 10,158 of 10,393
steps compared -- the other 235 are steps on routes whose OWN demo script is non-deterministic
under a paused clock, such as voice-orb's live level readout, equally self-unstable on
4.33.3), and the same harness still catches all six of a deliberately-injected mutant's
regressions and every real difference in the previously-audited 00b4178 snapshot, so the 0 is
not a blind spot.

The Banner type break reported against this PR (a value typed with 4.33.3's
`MandatoryBannerProperties`/`BannerProperties` exports no longer compiled, because `text`
moved out of the three-part intersection into a single flat type) is fixed by restoring the
3.33.3 three-part structure (`MandatoryBannerProperties & OptionalBannerProperties &
BannerEventProperties`, `text` back in the mandatory part, still optional). Guarded by a
mutation-tested compile-time check (`Banner.svelte.test.ts`): reverting the type to its
pre-fix shape produces exactly one `svelte-check` error, the guard itself. Re-run across all
508 exported types (the published 4.33.3 tarball vs. this tree): 0 forward-assignability
errors after this fix (every value a consumer could type against the old exports still
compiles against the new ones); the reverse direction lists only type widenings, none of
which breaks a consumer's own code.

Measured LOC (git diff --shortstat against release 4.33.3): 89 files changed, 4921
insertions(+), 518 deletions(-).

Validation, re-run on the final tree rather than carried from earlier states: npm run check
clean (svelte-check over 1149 and 521 files, 0 errors; its 9 and 8 warnings are all in files
this change does not touch); npm run lint clean (prettier, eslint, and the CSS / docs /
web-component / focus-visible / test-focus contract checks, 0 violations); npx vitest run
176 files, 2805 passed / 1 skipped / 0 failed; npm run package clean. Full functional
Playwright suite (no Docker): 975 passed / 2 skipped / 0 failed (one retry of a flaky,
unrelated animation-timing test that passes alone; 4.4 min). Full visual-regression suite
(Docker, pinned mcr.microsoft.com/playwright:v1.60.0-noble, run with the local-peer-consumer
link moved aside so the containerised install does not try to resolve a host-only path, dist
rebuilt on the host afterward): 100 passed / 1 pre-existing unrelated skip / 0 failed, with no
baseline file touched by this change.

Before/after harness, run on this tree (the one later change, restoring a visual baseline to
its 4.33.3 bytes, is a test asset that no compared output reads): it loads all 101 component
demo routes on release 4.33.3 and on this tree under four conditions (default,
prefers-reduced-motion, dark theme, a 390x844 phone viewport) and compares ~34,000 elements
each time (tag, attributes, text, ~75 computed styles, pseudo-element content, geometry,
inert/hidden), plus 58 web-component cases over the 12 touched wrappers using only
4.33.3-era attributes: 0 differences in every pass. A difference only counts if it
reproduces in two independent before/after pairings, and pointed at the earlier tree the
audit examined it reports each of the seven audited regressions (and 0 for the components
that were fine), so it is not blind. 25 labelled Input fields: a real click in the label row
focuses the field 50/50 on 4.33.3 and on this tree (6/50 on the audited build).

Interaction harness (the fourth round's rebuilt one, described above), final run: 101/101
routes captured, 668 interactive elements probed, 10,393 steps per side, 28 label-edge
probes. 10,158 steps compared, 0 real differences; the other 235 are self-unstable steps on
routes whose own demo script is non-deterministic under a paused clock (voice-orb's live
level readout), excluded rather than silently treated as "same". Positive controls on this
exact build: a deliberate six-mutation tree (wrong arrow-key handling, a hover-colour
regression, a dead toggle, a dead dismiss, a dead copy button, a different focus ring) is
still caught in full (7,700 real differences across the five routes checked); the
previously-audited 00b4178 snapshot still shows its known regressions (2,789 real
differences) against the same release-4.33.3 baseline.

Fifth round -- Yama's review of commit 086fa15 raised one MAJOR and one MINOR finding, each
independently adversarially verified (two agents per finding, read-only, before any fix) rather
than taken on trust:

- MAJOR: a disabled item in Tabs' link mode (`navigation`) still navigated on click or
Enter/Space. `aria-disabled` was set correctly, but `onclick`/`onkeydown` were unconditionally
`null` in link mode regardless of `TabItem.disabled` -- `activate()`'s own disabled check,
which tablist mode goes through, is never reached by a link-mode item at all, so a real
`&lt;a href&gt;` with no handler navigates exactly like an enabled one; the properties.ts contract
("clicks skip past it") was simply not honoured for link mode. Fixed with a link-mode-only
click/keydown guard (`blockIfDisabled`/`handleLinkKeydown`) that calls `preventDefault()` for
a disabled item and does nothing otherwise, leaving an enabled item's native navigation
untouched. Mutation-tested: reverting the guard reproduces the exact failure (a dispatched
click/Enter/Space on the disabled item is no longer prevented).
- MINOR: ChatComposer's slash menu rendered `div[role=listbox] &gt; ul &gt; li[role=option]`; a
listbox's accessible children must be its own `option`-rowed elements, and the un-annotated
`&lt;ul&gt;` (implicit `role=list`) sits between them in the accessibility tree, breaking that
ownership chain for assistive tech that computes it from the DOM. Separately, the textarea
driving the menu had no combobox wiring at all. Fixed: the `&lt;ul&gt;` is now `role="presentation"`
(pruned from the ownership path, mirroring CommandMenu's flatter listbox structure), and the
textarea gains `role="combobox"` / `aria-expanded` / `aria-controls` / `aria-autocomplete` /
`aria-activedescendant` -- every one of them gated behind `slashCommands !== null`, so a
consumer not using slash commands keeps the plain `&lt;textarea&gt;` role it always had. Mutation-
tested both ways: removing `role="presentation"` or the `slashCommands !== null` guard each
reproduce the exact failure the corresponding new test catches.

The remaining Yama item (a SUGGESTION, not a finding against the verdict) noted that
ArmedButton/DiffViewer/WindowedList ship with no web-component wrapper, matching the library's
own existing practice for several other components (Animations, SoundKit, Browser, Phone, Book,
...) -- no change made.

Both fixes are confirmed opt-in/scoped: the Tabs guard only ever executes in link mode (a
tablist-mode item's `onclick`/`onkeydown` are unchanged), and the ChatComposer combobox
attributes never appear unless `slashCommands` is set. Re-verified on the final tree: the
interaction harness reports 0 real differences across all 101 routes once more (231 self-
unstable steps, same shape and count as before this round -- unrelated pre-existing noise, not
introduced by these fixes); `npm run check`/`lint`/`package` clean; `npx vitest run` 176 files,
2805 passed, 1 pre-existing skip; full functional Playwright suite 975 passed, 2 skipped, 0
failed; app (`/Users/sachinsharma/Developer/temp/feat/ui-map`) full workspace build clean.

CI-round fix on this push: `build` and `checks` both failed on
`lint:focus-visible` -- a stale allowlist entry in
`scripts/check-focus-visible.js` still pointed at
`ChatComposer.svelte:601` for the `.input` outline-suppression, which the
fifth round's new lines (the combobox id/presentation/option-id wiring
added above it) had shifted to line 623. Caught because CI ran the real
`npm run lint` with its real exit code; my own pre-push check had grepped
its output for the word "error", which this failure message does not
contain ("1 stale allowlist entr(ies)"), so it read as clean when it was
not -- a verification bug, not a lint bug. Fixed the one line number (601
-&gt; 623) and re-verified every gate by its actual exit code this time:
`npm run check` 0, `npm run lint` 0, `npx vitest run` 0 (2805 passed, 1
skipped), `npm run package` 0. The interaction harness and functional
Playwright suite, which do not run this lint rule, were unaffected by the
bug and are re-confirmed clean below regardless.

-
feat(components): add the hooks and primitives apps were rebuilding locally ([fdee407](https://github.com/juspay/svelte-ui-components/commit/fdee4071fdfe50dfa9c5f68d6502b532d4c6ffb9))

## [4.33.3](https://github.com/juspay/svelte-ui-components/compare/4.33.3..4.33.2) - 28 September 2026

Compared against the actual upstream thinking-orbs library (MIT-licensed,
the source the clean-room port was based on) instead of just checking for
broken shapes:

- working, composing: dot radius retuned down to reference's scale (2.2px
fused trains/ribbon dots into a blur; reference's ~1.2px stays crisp).
- solving: removed the seam-ring and meridian strokes added in BZ-6466 --
next to the reference's plain rotating dot-sphere they read as a busy
wireframe skeleton it doesn't have; the same per-tier texture rotation
the wireframe was reading from already carries solved-vs-scrambled alone.
- working, composing, weaving: added the static "ghost sphere" backdrop
each of these has upstream (480 static ring dots + 36 moving particles
for working, ~110-150 static Fibonacci-sphere dots for composing/weaving)
that ours was missing entirely. Live burst-capture playback showed our
working reshaping its whole silhouette every second with nothing static
to anchor it, versus the reference barely changing shape at all -- the
actual motion-fluidity gap a frozen-frame comparison can't show.

Verified against a debug grid matching the reference demo's own parity
harness (same states/sizes/frozen timestamps), plus live burst-capture
before/after for working's motion character. All 273 unit tests pass
(3 updated for the removed meridian feature and the newly-appended ghost
dots); prettier, eslint and svelte-check clean.

Refs BZ-6478 (follow-up to BZ-6466).

## [4.33.2](https://github.com/juspay/svelte-ui-components/compare/4.33.2..4.33.1) - 27 September 2026

The 4.33.1 orb drew breathing and shaping as solid outlines, folded the
composing ribbon over itself, collapsed weaving into a cage, blurred
working at 20 px, and left solving's solved pose indistinguishable from a
scrambled one.

- modeSizing.countAlongPath: marks spaced along a ring, strand or thread
scale with size, not area, so neighbours stay apart at every size
- breathing, shaping: real dotted rings; the far side stays visible
- composing: ripple kept inside the band, narrower ribbon
- weaving: three closed strands wound round the sphere, camera angled so
no strand turns edge-on at any instant
- connecting: fewer nodes and smaller pulses
- working: bolder dots; at 32/20 px faint orbit ellipses carry the trains
- solving: shared landmark phase plus meridian strokes that join when
solved and break when a band turns
- listening: ring gaps kept open at 32/20 px

Eleven geometry tests, each confirmed to fail on the code it replaces.

Refs BZ-6466

## [4.33.1](https://github.com/juspay/svelte-ui-components/compare/4.33.1..4.33.0) - 26 September 2026

ThinkingOrb decided light or dark by reading data-theme="dark" on &lt;html&gt;
and faded far dots toward white or black accordingly. Hosts that mark
dark mode another way (a theme attribute, a class, color-scheme) always
got the light ramp, so in their dark mode the far dots faded toward
white and the depth read inside out.

- Every mark now draws in the base colour and fades with transparency
as it recedes, so the orb reads right on any background with no
theme detection at all.
- A still orb repaints its held pose when its resolved colour changes
after any attribute change on &lt;html&gt; or &lt;body&gt;, an OS colour-scheme
flip, or a colour transition landing.

Refs BZ-6457.

## [4.33.0](https://github.com/juspay/svelte-ui-components/compare/4.33.0..4.32.1) - 25 September 2026

Adds ThinkingOrb and the &lt;sui-thinking-orb&gt; custom element: a small canvas
animation built from dots for the moment a chat UI waits on an AI or agent
turn. Refs BZ-6370.

- Nine states (working, searching, solving, listening, connecting, weaving,
composing, breathing, shaping). Each is a pure (t, ctx) =&gt; Frame function
under src/lib/ThinkingOrb/orb/modes; paintFrame owns the canvas.
- Three fixed sizes (64, 32, 20) with speed, dots and dotSize multipliers.
- The dot colour comes from the color prop, then --sui-thinking-orb-color,
then the inherited text colour. Orbs repaint live on a theme change,
including paused and reduced-motion orbs.
- Opt-in gravity pulls nearby dots and line ends toward the pointer inside
the orb's own canvas. It is off under prefers-reduced-motion.
- role="img" with a default label per state and an ariaLabel override.
Reduced motion holds one still instant.
- The orb keeps its own clock, so a paused or off-screen orb resumes where
it stopped and a speed change never jumps.
- Docs page, docs/_index.json entry, /components/thinking-orb demo, and a
visual baseline.

## [4.32.1](https://github.com/juspay/svelte-ui-components/compare/4.32.1..4.32.0) - 24 September 2026

The Table sort button, the Snippet copy button and the ChatComposer attach
and voice controls are transparent by design, but each rendered through the
default primary variant and repainted itself from a wrapper
(--button-color: transparent on .sort-button, .snippet-copy, .attach/.voice).

A consumer theme that restyles a variant does so on the variant's own
container. Lighthouse's embedded Shopify surface pins the host's ink fill on
every .variant-primary container, and a declaration on the container beats
anything a wrapper passes down, so every one of these buttons painted as a
solid #303030 button there. Measured across 53 embedded routes: 61 table sort
buttons plus the snippet and composer controls.

They are ghost buttons, so they now say so. A primary theme no longer
matches them, and a ghost theme gives them the host's transparent look.

Ghost supplies its own hover label (--_btn-hover-text-color) where primary
supplied none, so an unthemed Snippet copy button would have hovered to
#3a4550 on its #333 fill. Snippet and the composer controls now pair the
hover label with their own text colour, recording red included, which keeps
the unthemed look unchanged. The Table sort button already set its own.

Adds an attach-control demo to the ChatComposer page (no demo rendered the
attach button, so nothing could test it), re-baselines chat-composer.png
for that section alone (every existing control is pixel-identical), and
moves the focus-visible allowlist entry for .input from line 396 to 398.

Refs BZ-6377

## [4.32.0](https://github.com/juspay/svelte-ui-components/compare/4.32.0..4.31.3) - 21 September 2026

Builds a named-tier CSS token system (--duration-*, --ease-*, --distance-*)
sitting between each component's own override token and the existing
--motion-duration/--motion-easing root, documented in DESIGN_PRINCIPLES.md
and anchored on values this library's own AI/chat components already
proved out.

## Motion mechanics

Modal, Sheet, CommandMenu, Menu and ContextMenu are tokenized via a new
shared src/lib/Animations/tokenizedFly.ts helper (reads duration/distance/
easing from getComputedStyle: element token -&gt; named tier -&gt; root token,
first non-empty wins, real cubic-bezier() parsing via a Newton-Raphson
solver verified against a published CSS reference value and an
independent brute-force implementation). All five keep Svelte's in:/out:
transition directives rather than moving to @starting-style: they share a
global scroll-lock reference count and dismissal-owner stack, and the
outro-wait those directives provide is load-bearing for that cleanup
timing. Entrance travel distance drops from 300-500px to 60px (frame-
scrubbed against several candidates -- reads as sliding into place, not
flying in). CommandMenu/Menu/ContextMenu gain a tokenized entrance where
none existed before.

Toast is fully migrated to CSS-native @starting-style + allow-discrete
(zero animation JavaScript) -- the one component with no side effect
beyond a completion callback, so no outro-wait is load-bearing. Fixes a
real, empirically-confirmed reduced-motion staleness bug as a side
effect: the old check was a $derived reading a plain, non-reactive
function, so toggling the OS preference mid-session could leave it stale.
A CSS media query has no dependency list to get stale the same way.

ThinkingIndicator/ToolCallLog/TaskList/ChatBubble converge on one shared
--ease-smooth-out token (the two prior curves were frame-scrubbed and
found visually identical). The chart family and ~20 more components adopt
the token tier additively, with no rendered-value change. Two standalone
bugs fixed: MediaUpload's reduced-motion guard targeted a class absent
from its markup, and RatingGroup's hover scale had no transition at all
(now guarded under prefers-reduced-motion itself).

## Correctness fixes from review

An external review pass plus three independent adversarial-review agents
found and verified several real issues beyond the initial implementation,
all fixed here:

- CommandMenu/Menu/ContextMenu/Sheet's close()/selectItem() (and Modal's
handleEscape/handlePopstate, via the debounce() it already used for
handleOverlayClick) were not idempotent: the new out: transitions keep
a closing panel's handlers live for the outro's duration, so a second
Escape/click/selection landing in that window could fire onclose/
onselect a second time. All five are now guarded.
- CommandMenu/Menu/ContextMenu's panels now go `inert` the instant they
close, not only once their outro finishes, so a screen reader doesn't
perceive a still-fully-exposed dialog/menu after aria-expanded already
reports it closed. Verified live that this only works when applied to
the element actually carrying the out: transition, not an ancestor --
Svelte stops reactively updating an ancestor's own bindings once a
descendant's outro begins.
- Checkbox/Radio's --checkbox-transition/--radio-transition are restored
to wrapping the WHOLE transition value (matching every sibling
"-transition" token in this same change), not just the duration slot --
the prior shape broke a consumer override that already included its own
easing keyword, silently dropping the whole declaration.
- Gallery's lightboxFade now gives an explicitly-passed
lightboxTransitionDuration prop precedence over the ambient CSS token
chain, not the reverse.
- tokenizedFly.ts's parseCssTime/parseCssLength now reject a
unit-matching-but-numberless value (NaN bypasses `??`'s null/undefined-
only check) instead of letting it flow into the transition output, and
its distance resolution now clamps to a non-negative magnitude so a
misconfigured negative distance token cannot flip travel direction,
contradicting its own documented sign-preservation invariant.

One known, deliberately-deferred limitation, documented in place rather
than patched half-verified: CommandMenu's opener-focus capture only runs
on a fresh DOM mount, not on every logical open, so reopening via a
different trigger while still mid-outro from a prior close can restore
focus to the wrong (but still valid) opener. A correct fix needs
reactive re-capture that stays shadow-DOM-aware without an already-
connected node to anchor to, and risks a worse regression (focus
restoring nowhere) if done without live-browser verification.

## Verification

pnpm run check / lint / vitest all clean (2385 tests, including ~25 new
ones added by this change: tokenizedFly.ts's bezier solver, token
resolution, and reduced-motion backstop; idempotency and inert-timing
regressions for all five tokenized overlay components). Docker-pinned
Playwright visual suite: 94 passed, 5 re-confirmed clean on an isolated
re-run after flagging as end-of-run resource fatigue in the initial
sequential pass (not pixel diffs), 1 pre-existing documented exclusion --
zero unexpected visual regressions anywhere in the library. Live-browser
spot checks on Modal/Sheet/Toast/CommandMenu confirmed correct open/
close, scroll-lock, and a mid-transition capture directly confirming the
60px distance and direction resolve correctly at runtime.

-
feat(motion): unified motion token system, tokenized overlay transitions ([13cd979](https://github.com/juspay/svelte-ui-components/commit/13cd979ba3be1d1df4324f9e7402691a62bf1b7d))

## [4.31.3](https://github.com/juspay/svelte-ui-components/compare/4.31.3..4.31.2) - 20 September 2026

-
fix(stat-card): support value snippets through the WC bundle ([3893440](https://github.com/juspay/svelte-ui-components/commit/3893440ee9b5f7bc3433991b3c53af78d16990c8))

## [4.31.2](https://github.com/juspay/svelte-ui-components/compare/4.31.2..4.31.1) - 20 September 2026

`eslint.config.js` ignores `src/wc/**` wholesale. The exclusion arrived with
the wrapper build in b209cb7 and carries no stated reason, and it has a cost:
a dead `AnimatedNumber` import survived a refactor in StatCard.wc.svelte until
a reviewer read the diff, because `unused-imports/no-unused-imports` never ran
on the file. `pnpm run lint` was green the whole time.

Un-ignoring the directory is not a small change -- the main config over
`src/wc/**` reports 106 errors today, mostly `no-restricted-syntax` and
type-assertion rules the wrappers were never written against. That is a real
cleanup and it is not this one.

So this runs exactly one rule over exactly that directory. It is not a step
toward linting `src/wc/**` properly; it is the narrow rule that pays for itself
now. Red-checked: injecting an unused import into a wrapper fails it.

`reportUnusedDisableDirectives` is off here because the wrappers' inline
`@typescript-eslint` disables are load-bearing under the main config and only
look unused under this narrowed one -- reporting them would be an artefact of
the narrowing.

-
chore(lint): catch dead imports in the web-component wrappers ([5b19fb8](https://github.com/juspay/svelte-ui-components/commit/5b19fb84245996e6b141256b7f4c5a3d50038d4d))

## [4.31.1](https://github.com/juspay/svelte-ui-components/compare/4.31.1..4.31.0) - 19 September 2026

`&lt;sui-stat-card animate-primary primary="auto"&gt;` rolled TWO values where the
Svelte component rolls one. Yama flagged it as MAJOR on #641; this is the fix.

The wrapper passed `valueSnippet` UNCONDITIONALLY, to bridge the light-DOM
`value-snippet` slot. That put StatCard permanently into its
`{#if typeof valueSnippet === 'function'}` branch -- which is the one branch
that does NOT carry `data-sc-slot="value"`. `measurePrimary` only scans
`[data-sc-slot]`, so through the custom element the value was never a candidate
for `primary: 'auto'` at all: `auto` could only ever resolve to the subtitle.
The wrapper then re-implemented the animation decision from props and animated
the value as well, so the element rendered a second odometer that the component
never would.

Patching that condition was not enough, and an earlier attempt at it is what
Yama caught: it treated `'auto'` as "the value is primary", which is wrong
exactly when the subtitle is larger, and it left `auto` unable to select the
value in any case.

So the wrapper stops having an opinion. `hasValueSnippetSlot` claims the snippet
only when the consumer really slotted content -- the same `$host().querySelector`
idiom Card.wc.svelte and ~12 other wrappers already use. Otherwise StatCard
renders its own value branch and makes its own decision, which means one
implementation of "which value is primary" instead of two that can disagree.

Two branches rather than one conditional snippet prop: a `{#snippet}` declared
at template top level is hoisted to module scope while the `&lt;slot&gt;` inside it
compiles to `$.slot(node, $$props, ...)`, and `$$props` exists only inside the
component function. The hoisted form throws at render as a silently empty shadow
root rather than a build error. PieChart.wc.svelte carries the same shape for
the same reason.

The guard also stops this snippet shadowing `props.valueSnippet` in Svelte's
spread-props lookup. An earlier version of this message claimed that made
`el.valueSnippet = fn` work; it does not. Measured with a real `createRawSnippet`
against a built element, the JS-assigned snippet still does not render, so
something further down the custom-element prop path drops it. Not chased here.
The light-DOM `value-snippet` slot is the supported route and is tested.

Four browser cases, red-checked against the previous wrapper (3 of the 4 fail on
it; the fourth guards that the fix does not break the slot it guards):
- `auto` + larger subtitle animates ONE value  (the reported defect)
- `auto` + larger value animates the VALUE     (impossible before, not merely wrong)
- `animate-value` still animates through the element
- slotted `value-snippet` content still replaces the built-in value

Known and unchanged: `hasValueSnippetSlot` is read once at setup, so light-DOM
content slotted after connect is not picked up. That is the same accepted
limitation every host-guarded wrapper here carries, not something this
introduces.

Drops the now-dead `AnimatedNumber` import with the fallback snippet it served.
eslint did not catch it: `.wc.svelte` files match an ignore pattern, so
eslint-plugin-unused-imports never sees them. Yama did.

Review round 2 also asked for the two `&lt;StatCard&gt;` branches to be collapsed into
one call with `valueSnippet={hasValueSnippetSlot ? impl : props.valueSnippet}`.
Tried it: it builds cleanly and then silently drops slotted content, because the
top-level snippet is hoisted and its `&lt;slot&gt;` never assigns. The parity spec
catches it. Kept the branching and recorded the measurement next to it.

The two `auto` tests no longer gate their wait on an odometer existing -- a
zero-animation regression would have surfaced as a wait timeout rather than a
count. They wait for the card to render and then assert the count.

-
fix(stat-card): let StatCard decide which value animates, in the custom element too ([08c7ea4](https://github.com/juspay/svelte-ui-components/commit/08c7ea477c4ce6d6d7cffe5158b11953dc27e463))

## [4.31.0](https://github.com/juspay/svelte-ui-components/compare/4.31.0..4.30.0) - 19 September 2026

Two things found by adopting the odometer in a real dashboard rather than by any
test in this repo.

The first is that the component was useless on exactly the surface it was built
for. Rolling was gated on the mount latch, which is right for a number that was
always going to be on screen and wrong for one that ARRIVES -- and actively
wrong where the value then never changes again. That is the ordinary dashboard
case: metrics land once with a fetch and sit there. Gated off on mount, such a
number is static for its whole life and the odometer does nothing at all, so
adopting it buys nothing. The previous commit's own adoption notes argued the
first-paint suppression was a feature; on a dashboard it is the whole problem.

`animateOnMount` rolls every column up from zero as the number appears. Opt-in,
default off, and independent of the rolls that follow -- a later change animates
either way. The mechanism needed nothing new: a newly-born column already rolls
in from 0, because 0 is what it implicitly was before it existed. Only the latch
had to let it. StatCard forwards it to all four of its AnimatedNumber sites.

`nothing animates on first paint` still holds for every instance that did not
ask, and now says so explicitly rather than by accident; the new test asserts
the opt-in one DOES move, by sampling its rendered position rather than by
counting animation objects, since an animation can exist and move nothing.

The second is a space. Every column is `display: inline-block`, which makes each
one its own inline formatting context, and collapsible whitespace at the edges
of one of those is removed -- so a literal column holding one ordinary space
rendered at zero width and the string closed up: "12m 15s" painted as "12m15s".
Nothing here could have caught it. The accessible name is built from the value
rather than the columns, so it still read "12m 15s"; the column count was right;
only the pixels were wrong. Measured on the dashboard: the `m` literal 14.97px,
the `s` 9.36px, the space between them 0.

`white-space: pre` on the literal is the narrowest fix. It changes nothing for a
literal that is not whitespace, and a column holds a single character, so there
is no wrapping behaviour to lose. Digits are exempt -- never whitespace, and
their column carries its own width. The test asserts the rendered WIDTH rather
than the property, so it pins the behaviour rather than this fix, and it fails
on the old CSS at exactly 0px.

Reachable from any caller that formats its own string, which is seven of the
nine adopters.

A third thing, found by pixel-comparing all 85 Lighthouse routes before and
after rather than by reading anything: a consumer's bare element selector
repainted the number.

Every part of this component is a `&lt;span&gt;` -- root, columns, glyphs, and the
selection-copy node. Lighthouse ships a bare `span` rule in static/style/text.css
setting colour, font-size and font-weight from its own tokens, and a type
selector beats plain inheritance. So adopting the odometer took every headline
dashboard metric from 24px/600 to 12px/400 in the tertiary text colour, on nine
routes, while the label beside it -- a text node in a div -- was untouched.
Before the adoption the value was itself a bare text node and inherited
correctly, which is why no test here could have caught it and why the sweep did.

The classes now declare the inherited font properties rather than leaving them
to inheritance, so a plain type selector loses on specificity. `line-height` is
deliberately excluded: the column box is this component's own geometry. The test
injects the real rule shape -- without `!important`, because the real rule has
none and a consumer who writes one has overridden on purpose -- and asserts
against the PARENT's resolved font, since the contract is "renders as the text
it replaces" rather than any fixed size. It fails on the old CSS at 9px against
a 40px parent.

Measured after the fix across the nine affected routes: 115 odometers, zero
font mismatches against their parents.

Adopting this on a real dashboard showed the opt-in was aimed wrongly, in two
ways that only a populated page could reveal.

A card has several numeric slots and they are not equally important. The business
variant renders its headline in `subtitle` at 44px with supporting rows at 18-20px
beneath it, so "animate this card's values" animated the small ones and left the
number the card is about sitting still. Backwards, on every dashboard.

And those values are not all metrics. The anomaly cards put a store domain and a
GA4 account id through the same slot, so `demo-store.myshopify.com` and
`Shinchan Store GA4 (987654321)` rolled digit by digit as though they were
measurements.

`animatePrimary` animates exactly ONE value per card. `primary` resolves three
ways: 'auto' measures the card's own rendered slots and takes the largest that is
actually a metric, or a caller names 'subtitle', 'value' or a row index. 'auto' is
the default because it follows the card's type scale rather than a second copy of
it kept in a mapper, and it is measured after mount because the sizes come from
tokens a consuming app can override. `subtitle` is now animatable at all, which it
was not.

metric.ts decides what counts. Digits plus decoration -- currency, sign, percent,
separators and SHORT unit words -- so `₹60k`, `90%`, `₹1.23Cr`, `12m 15s` and `-8%`
animate, while a dotted hostname, a parenthesised id or any long alphabetic run
does not. `animateValue` keeps its old meaning but is gated on the same test, so
no path can animate an identifier any more.

Measured on the dashboard after the change: /ai went from 15 animated values to 7,
one per card, and the two 44px headlines now roll where they previously did not.
/analytics went from 17 to 8. /ai/anomaly went from 26 to 0.

The auto measurement re-runs when the card's values change, rather than once at
mount. A card whose figures arrive from a fetch renders empty first -- the credit
balance card mounted with no balance, so the measurement found no metric, and an
attachment only re-runs when its argument changes, so it never looked again and
the number arrived unanimated. Keying it on the values themselves also re-picks
the primary if the card's content later changes shape.

primary.test.ts pins the half of this that does not need a layout engine: an
explicit `primary` animates exactly one slot, and the metric gate keeps an
identifier out even when it IS the named slot or when `animateValue` asks for
everything -- 15 cases.

`auto` needs real font sizes, which jsdom reports as 0, so it is covered by
tests/statcard-primary.test.ts in the browser: a card shaped like the business
variant (44px subtitle over 18px rows) must animate the subtitle and nothing
else, and must animate NOTHING on a card whose values are a hostname and a
parenthesised account id. An earlier draft of this message claimed the browser
suite already covered `auto`. It did not -- there was no such test, and the
default path every adopter uses was the one path with no end-to-end coverage.

The custom-element wrappers declare the new props. prop-parity caught that they
did not: a prop the Svelte component accepts and the element does not is a
capability that silently exists in one build and not the other. StatCard's value
fallback also honours `animatePrimary`, not only `animateValue`, so the element
can animate its value however the flag is set -- the same reason that branch
exists at all.

The StatCard demo route gains the shape this exists for -- a 44px subtitle over
18px rows -- and a second card whose values are a hostname and a parenthesised
account id, so both halves of `auto` are visible and testable in a browser. The
first test fails on the old behaviour: with subtitle animation removed, no slot
animates at all and the card reports its three slots unanimated.

-
feat(animated-number): add an entry animation, and keep a literal space from collapsing ([8339db8](https://github.com/juspay/svelte-ui-components/commit/8339db8888b69f917094bf3f77b17680ec95f0c9))

## [4.30.0](https://github.com/juspay/svelte-ui-components/compare/4.30.0..4.29.1) - 18 September 2026

AnimatedNumber renders a number as one overflow-clipped column per digit and
rolls each column to its new digit. It accepts a `number`, formatted through
`Intl.NumberFormat`, or an already-formatted `string`, which is what let nine
components adopt it without any of them changing a public prop's type. Every
adoption is a new boolean defaulting to false, and each has a test asserting
that unset renders the previous markup with no AnimatedNumber in the DOM at all.

The motion is not a CSS transition, and that is the component rather than a
detail of it. Each column holds all ten glyphs and each glyph resolves its OWN
position from one scalar: mod() places it on the wheel relative to the digit on
show, round(down, ...) re-centres that so a glyph sits on whichever side it is
nearer, and clamp() parks anything further than one box away at exactly one box
away. The scalar is `--animated-number-digit + --animated-number-delta`: the
digit jumps to its new value and the delta is animated from -delta back to 0, so
their sum travels from the old digit to the new one.

Animating each glyph's own transform instead interpolates the RESOLVED before
and after values, so a glyph parked a full box above whose offset wrapped to a
full box below is tweened straight through the middle -- 99 -&gt; 100 put a
full-size 5 across the digits, caught frame by frame. Recomputing every offset
from one moving scalar cannot do that. A single sliding strip cannot either, but
pays for it at the wrap: 9 -&gt; 0 travels nine positions to express a step of one.
Both are now pinned by tests that fail on the old behaviour.

How far a wheel turns is taken from the direction the whole NUMBER moved rather
than the column's own before-and-after. That is what makes 99 -&gt; 100 work:
judged per column each nine sees a difference of -9 and rolls nine positions
backwards while its neighbour rolls one forwards.

Three things this cost that are worth recording:

- `@property` declared inside a shadow root does not register, measured in both
Chromium and WebKit. Relying on the at-rule would have left
&lt;sui-animated-number&gt; silently un-animated while the Svelte component moved,
which no unit test could see. Registration is done from script instead, and
the custom elements were driven through both shadow boundaries to confirm it.
- A burst dropped the "still rolling" class while four animations were still
running, because each roll waits on the animations present when it started and
an earlier roll waits on a strictly smaller set. Measured popping the outgoing
digit out of existence from 948ms.
- WebKit rounds the used height a percentage translate resolves against: at a
70.39px box it parked a clamped glyph 70.0px away, leaving a 0.39px sliver of
the wrong digit inside the window on every frame. The column and the glyph now
share one box LENGTH, so they are the same size by construction.

Without @property, mod(), round() and linear() the component changes instantly
instead: transform falls back to none, which is where the current glyph already
sits. The duration and easing chain is resolved in CSS and read back before
anything animates, so --motion-duration, the component's own token and the
prefers-reduced-motion block all work exactly as they would on a transition.

A post-completion audit against the reference's full source found four more,
each proved with a failing test before it was fixed:

- The string path split its input with `\D`, which is ASCII-only without the
`u` flag, so every Arabic-Indic, Bengali and Devanagari numeral counted as a
non-digit and the leading run swallowed the whole string. The value, the
accessible name and the absence of a throw all stayed correct -- the number
just silently stopped rolling, on the path seven of the nine adopters use.
The split now asks the same `digitValue` the columns do.
- Literals were keyed by the column count, so adding a digit renumbered every
literal after it and Svelte rebuilt each one: `99% -&gt; 100%` discarded the `%`
node. Counted within the type instead, which still keeps accounting format's
two `literal` parts distinct.
- An empty value announced `role="img"` with `aria-label=""` -- a graphic with
no accessible name, reachable from Badge, which renders
`&lt;AnimatedNumber value={value ?? ''} /&gt;`. It is now a plain span unless it has
something to say. `aria-live` stays regardless: a live region has to be in the
DOM before the change it announces.
- Ten internal custom properties shared the public `--animated-number-*`
namespace with the seven documented tokens. Renamed to `--_animated-number-*`
while this is still unpublished and the rename is free.

The locale test that came out of the first of those was itself wrong: it wrote
Devanagari code points literally, and engines disagree about which numbering
system a locale resolves to -- bn-BD is `beng` in Node and Chromium but `latn`
in WebKit, ne-NP is `deva` in Node and WebKit but `latn` in Chromium. It now
formats its own input through the locale under test, which is the actual
contract and holds everywhere.

`BuiltinCell.svelte.test.ts` also carried an eslint error and a dead helper.
Neither surfaced because `npm run lint` chains prettier before eslint with `&&`,
and prettier already fails on release for an unrelated file.

A second audit, this time of the nine adopters rather than the odometer, found
one more. Every column keeps a visually-hidden node carrying the real value, so
that selecting and copying the number yields the number rather than the glyph
stack. Being clipped rather than `display: none` is what keeps it in the text
layer where selection reaches it -- and that kept it in the accessibility tree
too. Sitting inside the `role="img"` root was assumed to be enough, on the
reading that `img` has presentational children; ARIA says a user agent SHOULD
treat them that way and Chromium does not. Measured inside one counter:
`image "99"`, `StaticText "99"` and `InlineTextBox "99"` -- the number announced
twice, and for Badge, whose root is a `status` live region, twice on every
change. It now carries `aria-hidden` of its own, which selection is unaffected
by. `tests/animated-number-a11y.test.ts` reads the browser's own accessibility
tree over CDP, because no DOM-level assertion can tell the two states apart.

That audit also drove all nine adopters in a real browser for the first time --
they were covered only by jsdom, which has no animation at all. All nine roll and
settle correctly. Their accessibility trees now differ from the unanimated form
only by `StaticText "x"` becoming `image "x"`, which is the point: the unit
travels with the number for anyone navigating by graphic. Six are pixel-identical
either way; Badge grows 1.39px taller and DeltaIndicator 3.31px wider, both
documented, and Badge's is removed exactly by `--animated-number-row-height: 1em`.

Two failures already on release are fixed here rather than separately, because
one of them was hiding a defect in this branch. `npm run lint` chains prettier
before eslint with `&&`, prettier failed on DateRangePicker.svelte, and so eslint
had not run in that script for anyone. DateRangePicker.svelte is reformatted, and
two check-focus-visible allowlist entries had stale line numbers -- the tool
advises removing such entries, which here would turn two real, compensated
outline suppressions into WCAG 2.4.7 violations, so the line numbers were
corrected instead. `npm run lint` now reaches eslint and all seven contract
checks.

Review on the pull request found two more, both real and both reachable through
ordinary props.

The first is the same ASCII-only `\D` this commit already fixed once. `digitRun`
in motion.ts is a separate code path that never got the same treatment, so
`trendBetween` stripped every Arabic-Indic, Devanagari and Bengali numeral to an
empty run, returned 0 for "no direction", and left each column judging itself --
which is exactly the state that rolls a 9 -&gt; 0 column nine positions backwards.
Measured on the real module: trendBetween('٩٩', '١٠٠') was 0, and wheelDelta(0,
9, 0) was -9. It now reduces a run through the caller's own glyph lookup, and
the default lookup reads any Unicode decimal digit rather than only ASCII.

The second is that glyphs were built as `zero + index`, which assumes a
numbering system's ten digits are ten consecutive code points. `hanidec` is not:
its digits are the Han numerals, whose code points are scattered, so the derived
list was ten unrelated characters and the number rendered as motionless
literals. `zh-u-nu-hanidec` reaches it with a plain locale string. Separately,
integer length counted `part.value.length`, which counts UTF-16 units, so every
digit of a supplementary-plane system such as `mathbold` counted twice and the
place-value keys stopped lining up across a magnitude change -- columns that
should have survived were rebuilt. Glyphs now come from formatting 0-9 through
the resolved system, and the length counts code points.

Two CI jobs were failing for reasons that predate this branch. `svelte-check`
had one error in tests/walkthrough/table.walkthrough.ts, which CI only ever runs
on pull_request and so had never run on release's own pushes; narrowed rather
than asserted, since that file is not a `.test.ts` and does not get the
type-assertion exemption those have. And the visual suite had no baseline for
the new route, which it generated itself in its pinned container; that PNG is
committed here.

The visual suite then failed on two routes this branch does not touch, and the
cause turned out to predate it by a long way. `hitl` has been failing on every
branch since the drain fix landed -- measured identical on fix/visual-clock-drain
(#638, merged with this check red), on fix/633-select-auto-placement (#639) and
on both runs here: 900x3519 against a 900x3517 baseline.

`clock.install` does not stop the clock. It replaces the timer functions and the
replacements keep ticking with real time, so elapsed time in the page was the
`runFor` budget PLUS however long the run spent waiting -- and every wait between
install and capture leaked in. On the hitl route, which advances 1500ms of
budget, the page saw 9578ms with the drain and 4541ms without it, varying run to
run (9312 / 9303 / 9341 / 9317 across four). Its demo auto-approves after a 10s
countdown, so on a slow enough host the countdown finished mid-capture and the
card rendered "Completed" instead of Confirm/Cancel -- 2px shorter, and a size
mismatch is rejected before any pixel is compared, so the threshold that exists
for this route's noise never applied. `carousel` is the same cause with a smaller
number: autoplay every 2500ms, the track caught mid-slide at -41.3522 / -35.9429
/ -41.342 on three consecutive runs. That one is intermittent, which is why it
failed once here and passed on the re-run.

`clock.pauseAt` is what stops it. Both routes then settle at exactly 1500ms every
time: hitl holds Confirm/Cancel, carousel's track sits at translateX(0) -- which
are the states their existing baselines already encode, so neither needed
regenerating. Of the 99 baselined routes, hitl is the only one whose settled DOM
changes at all; the other 98 had no timer still running by the time they were
captured, which is why this went unnoticed.

`settleClock` now asserts the page saw exactly its budget, per route and without
a tolerance. That assumption is what the suite rests on and it was silently false
throughout: nothing failed loudly, two routes just drifted, and the drift read as
rendering noise for long enough to earn a threshold, a tolerance table and three
rounds of investigation into the wrong layer. The assertion fails on the old
behaviour and passes on the new one, checked both ways on both routes.

The threshold in playwright.visual.config.ts is deliberately left at 0.2. Pinning
the clock removes the source its value was derived from, but lowering it is a
measurement to make in the container, not a number to guess at from here.

-
docs(parity): remove the Bits UI comparison documents ([8a2848f](https://github.com/juspay/svelte-ui-components/commit/8a2848f9b6a45255661a7e3215d6edab5f741345))
-
fix(visual): let the page drain between clock advances, not after all of them ([f0b1be6](https://github.com/juspay/svelte-ui-components/commit/f0b1be655d0f5f5f90ddea6cd17b67c879dbf63b))

## [4.29.1](https://github.com/juspay/svelte-ui-components/compare/4.29.1..4.29.0) - 15 September 2026

Updates `@vitest/mocker` from 4.1.8 to 5.0.0
- [Release notes](https://github.com/vitest-dev/vitest/releases)
- [Changelog](https://github.com/vitest-dev/vitest/blob/main/docs/releases.md)
- [Commits](https://github.com/vitest-dev/vitest/commits/v5.0.0/packages/mocker)

---
updated-dependencies:
- dependency-name: "@vitest/mocker"
dependency-version: 5.0.0
dependency-type: indirect
dependency-group: npm_and_yarn
...

Signed-off-by: dependabot[bot] &lt;support@github.com&gt;

-
build(deps): bump @vitest/mocker ([93e0577](https://github.com/juspay/svelte-ui-components/commit/93e057712a9361b6d3afc4c25597858fdac52848))
-
fix(package): enable barrel tree-shaking ([f3fc8f6](https://github.com/juspay/svelte-ui-components/commit/f3fc8f616cf5cc3d1664e023a53da744a7f087b6))

## [4.29.0](https://github.com/juspay/svelte-ui-components/compare/4.29.0..4.28.1) - 15 September 2026

The 85 commits of the Bits UI parity programme, rebased onto release after
4.28.0. Collapsed to one commit first so each of the 230 conflicting files was
resolved once rather than up to 85 times.

## Why 230 files conflict between two trees that agree

Nearly all of this branch's library content already reached release through
PR 598, which folded and squashed it. Git cannot match a squashed
re-expression to its own source, so the same content reads as a conflict on
both sides. Release won all 230, and that was measured per file rather than
assumed: where the two differ, release holds the LATER text. AreaChart's
`handleMarkFocus` calls `activate()` here and `activateFocus()` on release,
because release split the function and documented that blur clears only the
focus half. `scripts/wc2-unreachable.mjs` states every exemption reason on
release too, reworded into prose, correctly minus the reference to
`parity-ledger.mjs`, which release does not have.

What survives is 8 files: the parity ledger, the `.parity` records, the
session hooks, and the Bits UI comparison documents. None shipped with 598.

## The failure the conflict count cannot see

An earlier attempt at this rebase used `-X ours` and exited 0 with a tree that
declared `handleMarkFocus` twice and registered the same dispatch tests under
two names. A file that exists on only one side cannot conflict, so twelve
files were added cleanly, with no marker and no error. The conflict count is
structurally blind to duplicate-by-addition, which makes it the wrong
instrument to tune a merge strategy against.

The six dispatch tests named by batch order are dropped in favour of release's
six named by coverage. That is measured, not inferred: extracting every `sui-*`
element each set touches gives 18 on each side, none unique to either.
Identical coverage, different partitioning.

## CW-5 could not fail

The probe hardcoded five chart names, so it read "5 of 5" whatever the library
did and could never become six. It now derives the set from
docs/CHART_INPUT_POLICY.md's treatment table -- which names every chart bound
by the non-finite contract, in two rows because the treatment is forced by
whether the chart is positional or share-of-whole, with BarChart in both. It
reads 7 of 7, and a negative control replacing one name with a chart that has
no wrapper moves it to PARTIAL 6 of 7 rather than leaving it green.

lint, check and 2177 unit tests pass, and the ledger runs clean against this
tree: 46 items, 44 closed, 0 actionable.

## [4.28.1](https://github.com/juspay/svelte-ui-components/compare/4.28.1..4.28.0) - 14 September 2026

`Release and Publish` on ea00e985 FAILED -- `verify` died after Type-check on
scripts/migrate/legacy-palette.test.ts, so 4.27.7 never published. Reproduced
on a clean worktree of ea00e985 with nothing else applied: 2 failed | 39
passed.

Its two history cases read `origin/release:&lt;path&gt;` as the "before" side and
assert the detector flags a difference against the working tree. That
self-invalidates on merge: while the fix sat on a branch the ref was the
unfixed tree and a restore existed; once merged, `origin/release` IS the merged
tree, previous === current, and both fail permanently for everyone who has
fetched.

`skipIf` made it worse rather than safer -- with no such ref (a shallow clone)
the cases SKIP instead of failing, so the same code was green in one job and
red in another purely by clone depth.

Pinned to 8533bbc6 (4.27.6), the last release commit before the fix landed,
verified to hold the pre-fix form of both files. 41 passed, was 2 failed.

Measured on a CLEAN checkout of ea00e985 with none of this branch applied, so
the attribution does not depend on anything here:

theme-switcher.png   1006 px, maxDelta 204.8  (14.5% of budget)
status.png          14990 px, maxDelta 931.2  (66.1% of budget)

Both regenerate deterministically -- two independent captures produced
byte-identical files, and the same two numbers came back on this branch and on
clean release. 8ff28c10 added `transition: none` to the harness and regenerated
some baselines but not these two, so they still encode the pre-transition
rendering. Sub-threshold, so the suite could never see it.

The `status` figures also reproduce a separate session's independent probe
exactly -- same md5 9c52bb6d, same 14990 pixels.

The visual suite navigated with `waitUntil: 'networkidle'` and never waited for
the app to be interactive, while the rest of the suite gates on `data-hydrated`
via tests/support/hydrated.ts, whose comment describes that exact race.

It was added as a candidate fix for `hitl` and it fixed nothing -- `hitl` still
varies by exactly 1314.3. It is kept because closing a real race in the one
place that left it open is correct on its own, and the comment says so.

An earlier revision added a second `transition: none !important` to the later
style tag before noticing release already injects one at :416-419, placed
earlier and deliberately -- before anything measures the page. Removed on
review; the comment now records that it was a duplicate.

That also withdraws this branch's earlier claim to have fixed `theme-switcher`:
the 520.2 -&gt; 0.1 measurement was taken before 8ff28c10 landed, and the fix is
8ff28c10's. What remains true is that its baseline was never regenerated.

`hitl` is not fixed and was misdiagnosed as a transition; the source comment
records that rather than dropping it. Its diffPx lands on a ladder
(212/412/612/1012/1212/1612) -- one interval tick per step -- but WHY the tick
count varies, with a manual clock and a fixed `runFor`, is not established.

Verified: lint/check 0, 140 test files, 2133 tests, 98 visual passed. An md5
diff across all 98 baselines confirms only the two named above moved.

Refs #622

-
fix(visual): refresh two baselines stale on release, gate hydration, unblock the publish ([9867972](https://github.com/juspay/svelte-ui-components/commit/9867972f42b02018f78300edca045cff9344d45c))

## [4.28.0](https://github.com/juspay/svelte-ui-components/compare/4.28.0..4.27.6) - 14 September 2026

4.28.0 never published. `Release and Publish` on ea00e985 died at verify with
2 of 2133, skipping the publish entirely, and both failures were mine.

## The two tests could not pass on release by construction

`legacy-palette.test.ts` read its "before" side with `git show origin/release`.
On the PR branch that was the old tree and a restore existed; the moment the PR
merged, `origin/release` BECAME the new tree, previous === current, the
detector correctly found nothing, and the assertion failed. A test that can
only be green before the change it describes lands, while CI only runs it
after.

Pinning to an immutable tag fixed that and left the other half standing:
`it.skipIf(!hasRelease)` turns a missing ref into a SKIP, and CI checks out
shallow and tagless, so those tests would have quietly skipped there instead.
One guard producing both directions — a false positive where the ref is present
and stale, a false negative where it is absent — with the outcome decided by
clone depth rather than by the code under test.

They now read committed fixtures: no ref to resolve, nothing to skip, identical
everywhere. `current` still comes from the working tree, so they stay connected
to the real components rather than comparing two fixtures. The git reader and
its guard are deleted rather than left unused.

## The migration tooling did not ship at all

`scripts/migrate` is not in `files`, so the audit, both generators and the
codemod were reachable only from a clone of this repo — useless to the people
who need them. Three defects stood in the way, none visible from the repo, all
three passing check:codemod and check:migrate green:

- `build:codemod` failed outright (TS5011): `migrate-audit.ts` imports the
detectors from `../migrate` rather than duplicating them, so the program
spans two trees and tsc refused to infer a layout. The check scripts run
noEmit with no outDir, so no layout is computed and the error cannot fire
there. Only the build exercises it.
- the compiled audit imported a `migrate/` directory never emitted.
- `analyze.ts` imported `semver`, a devDependency: fine from a checkout,
ERR_MODULE_NOT_FOUND from a consumer's node_modules. The peer check is now
injected by the repo-side CLI, and the unset default THROWS rather than
returning true — a permissive default would make a forgotten injection look
like "every range is fine".

Verified from a packed tarball installed into a throwaway project, which is the
distinction that matters: "it works here" was already true while all three were
live.

## The build must not depend on repository history

Deriving legacy-palette.css at build time took down `build`, `checks` and
`visual` together on one unresolvable ref — CI checks out shallow and tagless,
and Playwright's webServer runs `build`. The guard that caught it was right;
needing it in a build was not. The derivation now happens once and the result
is committed and reviewable, with a drift test that re-derives and compares.
That test states its skip in its own name, because "not checked here" and
"checked and fine" are different claims.

## Review findings

An empty `wc-display.json` was accepted as valid, so the audit printed
`ok (0 component(s))` and silently ran with two detectors disabled — a clean
report that had checked less than it claimed. Now rejected, matching the rule
the writing half already applied.

The audit reported tooltip findings it had just fixed, so a second run looked
like it changed nothing when it had nothing left to change.

MIGRATION_4.28.md documented `migrate &lt;path&gt;` as the audit and `--apply` to
write. The CLI writes by default and takes `--dry-run`, and rejects `--apply`
outright — so the documented "audit" would have rewritten a consumer's files.
Both commands are now verified against the installed binary.

`assertRefExists` advised `git fetch origin release` after the default became a
tag, which does not fetch it. An error that sends you round the same loop is
worse than none.

## Also

MIGRATION_5.0.md is renamed and reframed: these ship in a minor, so a consumer
on ^4.x gets all seven from a routine update with no semver signal. The guide
is the only warning they get. `targetRange()` yields the full version, since
^4.0.0 is satisfied by 4.27.x, which has none of these changes. A literal NUL
byte in a test file is now an escape: byte-identical at runtime, greppable on
disk.

lint, check, build, 2176 unit tests, and an install from a packed tarball all
pass.

-
feat: component capability and accessibility pass, and the defects it surfaced ([8ff28c1](https://github.com/juspay/svelte-ui-components/commit/8ff28c102d209addaeee75a5965d993cca73c7e9))
-
feat(migrate): consumer migration for the seven breaking changes in this release ([d0e9462](https://github.com/juspay/svelte-ui-components/commit/d0e9462021620a43ba0547115505cd0dd2313c5c))
-
fix(migrate): unblock the release and ship the migration to consumers ([56b9f08](https://github.com/juspay/svelte-ui-components/commit/56b9f08a06bf3b96590e6745330d68c983c6f8ed))
-
fix(migrate): close the gaps an adversarial pass found in this tooling ([ea00e98](https://github.com/juspay/svelte-ui-components/commit/ea00e98502a3b52d1f0b199ae96f3ec46defc80e))
-
fix(charts): honour the non-finite input policy in the five charts that never implemented it ([c2995d0](https://github.com/juspay/svelte-ui-components/commit/c2995d065b1775d0a5b8534d76bbefed818e3f97))
-
test(visual): rebaseline the five chart pages that gained a non-finite demo ([52849db](https://github.com/juspay/svelte-ui-components/commit/52849dba174cf2f5ceb3be15a763cfb7e17a8def))

## [4.27.6](https://github.com/juspay/svelte-ui-components/compare/4.27.6..4.27.5) - 14 September 2026

`validationState` is a `$derived.by`, and `_onFocusOut` assigns to it. In Svelte
5.25+ that is a legal override, discarded the next time any dependency of the
derived changes -- which reads like a latent bug: blur forces 'Invalid', then an
unrelated prop change silently reverts it.

It does not, and these tests pin why. The derived already carries the same rule
the override applies (InProgress + non-empty + not document.activeElement =&gt;
Invalid), so a recompute re-derives 'Invalid' rather than reverting. The
assignment is not redundant either: document.activeElement is not reactive, so
it pushes the one recomputation the derived cannot observe for itself.

Verified red-green -- removing the derived's activeElement rule fails the
recompute test and nothing else.

The rerender calls re-pass `value` deliberately. Testing-library replays the
props object, so omitting it pushes the original '' back down and resets the
field, recomputing the derived for a reason unrelated to the override. Without
that, the test measures the harness.

-
test(input): pin why assigning to a $derived on focus out is not a defect ([0523f87](https://github.com/juspay/svelte-ui-components/commit/0523f87c668f8ca6e4391454e9b9012b239df9ba))

## [4.27.5](https://github.com/juspay/svelte-ui-components/compare/4.27.5..4.27.4) - 14 September 2026

`maxDiffPixelRatio: 0` reads as an exact match, and the comment beside it said
so. It is not. `threshold` is the per-pixel tolerance -- a pixel is not counted
as different until its pixelmatch YIQ delta exceeds 35215*threshold^2 -- and
Playwright defaults it to 0.2, or 1408.6, which this suite never set.

0.2 is now set explicitly, at the same value, with the measurement that
justifies it. Across six captures of an unchanged tree in the pinned container,
`hitl` differs from itself by up to 1314.3 and `theme-switcher` by 520.2, so
the suite's own capture noise reaches 93% of the budget. Lowering to 0.1 puts
16 hitl pixels over the line on unchanged code; 0.05 puts 394 over. The number
is a decision now rather than an inherited default, and the reason it cannot be
tightened is beside it.

The cost is stated rather than hidden: this suite cannot see a colour-only
change under ~1409 per pixel. A WCAG contrast fix (#637c95 -&gt; #4d6174, delta
354.6) passed 94/94 and left baselines asserting the failure it fixed. The
control proving the instrument still works is an injected #ff0000 at 10175.9,
which fails with 3381 pixels.

`hitl`'s instability is diagnosed rather than absorbed. Its max delta is always
exactly 1314.3 while the pixel count steps 212/412/612/1012/1212/1612 -- a
constant magnitude with a quantised count, which is one edge landing on
discrete positions, not a continuous tail. The edge is the auto-confirm
countdown's progress fill; `startCountdown` ticks a `setInterval(...,100)` and
the bar carries `width 0.1s linear`. The injected stylesheet kills `animation`
but not `transition`, and `animations:'disabled'` fast-forwards a transition at
capture time on the real compositor clock, which the manual clock does not
drive. So the tick count is pinned and the transition is not. Fixing that route
is the route to a tighter threshold; masking the button is not, for the reason
the voice-orb mask entry already records.

Two instruments left one gap between them: `a11y-contrast.test.ts` asserted a
floor, so a default changing to a *different passing* colour was invisible to
it, and invisible to the screenshot suite too. That is how two branches drifted
these three defaults apart independently. The literal is now pinned in its own
test, separate from the ratio ones because "the value moved, confirm it was
meant to" and "the value is not accessible" are different failures. Red-green
verified with #475569, which clears AA at 7.58:1 and still fails the pin.

Also documents that `--update-snapshots` cannot repair a sub-threshold stale
baseline -- it applies the same threshold, writes nothing, and reports success.
Delete the PNG instead.

Verified: check, lint, build exit 0; vitest 1280 passed; visual 94/94, unchanged
because 0.2 is the value it was already running.

-
test(visual): state the per-pixel threshold, and pin the colours it cannot see ([3c8112c](https://github.com/juspay/svelte-ui-components/commit/3c8112c85b606e383c7e396c604b28ce97c4e78e))

## [4.27.4](https://github.com/juspay/svelte-ui-components/compare/4.27.4..4.27.3) - 14 September 2026

#619 changed the default label and banner colour from #637c95 to #4d6174, and
the visual suite passed 94/94 without rewriting anything. It was not wrong to:
the per-pixel YIQ delta is 354.6, and `toHaveScreenshot`'s `threshold` defaults
to 0.2, which admits 1408.6 before a pixel counts as different at all.
`maxDiffPixelRatio: 0` bounds how many pixels may exceed that, not whether a
pixel differs.

The consequence is that release carried baselines asserting the WCAG failure
#619 fixed -- banner.png held 292 pixels of #637c95 over 8,228 differing
pixels, input.png 186 over 8,351 -- with a green gate.

`--update-snapshots` does not repair this. Verified non-vacuously: five tests
executed and passed against input.png's known 354.6 drift and wrote nothing,
because the update path applies the same threshold as the assertion. Deleting
the PNG does work, since a missing baseline is not a comparison.

Only colour moved. At exact-match tolerance input goes 186 px of the old colour
to 186 of the new, banner 292 to 289, and both keep their dimensions -- so the
regeneration carried no geometry change with it.

Not fixing the threshold here. Measured across two full container captures, the
suite's own capture noise reaches 1314.3 on `hitl` against a limit of 1408.6, so
0.2 is very nearly calibrated to this renderer's non-determinism and tightening
it would trade colour detection for a flaky suite. That trade-off, and the fact
that colour belongs in unit assertions rather than screenshots, is issue #622.

Verified: scripts/visual-test.sh 94/94 passed on the regenerated baselines.

-
test(visual): refresh the two baselines that still assert the pre-AA colour ([9480135](https://github.com/juspay/svelte-ui-components/commit/9480135ebc92476e657fefbbfbf5c09a37d3b1c7))

## [4.27.3](https://github.com/juspay/svelte-ui-components/compare/4.27.3..4.27.2) - 14 September 2026

Two accessibility defects found while auditing the session's own closure, both
verified against the merged tree rather than taken from a review comment.

#637c95 was the default for Input's label, InputButton's label and Banner's
text. It measures 4.33:1 on white and 3.92:1 on Banner's own #f0f4f8
background -- below the 4.5:1 AA needs for normal text, in the configuration a
consumer who sets no token actually gets. It is now #4d6174: same hue and
saturation, darkened to 6.41:1 on white and 5.80:1 on the banner tint, which
matches the headroom the earlier error-colour fix took (#c5120a, 6.06:1)
rather than stopping at the first value that clears the line.

`a11y-contrast.test.ts` pins all three, reading the literal out of the
`var(--token, #hex)` fallback so it measures what ships, not a palette
constant. It carries a negative control asserting the old value still fails,
so a broken ratio calculation cannot make the suite vacuously green.

VoiceOrb's canvas is `aria-hidden`, which is right -- pointer repulsion pushes
particles aside and accomplishes nothing, so there is no functionality a
keyboard user is locked out of and a focus stop would lead nowhere. What was
genuinely unreachable is the variant: the orb says a microphone is open and
nothing announced it. `statusLabels` is the caller's words for each variant,
rendering a visually hidden polite live region on the Carousel's pattern.
Opt-in and with no default, because the same animation means "listening" on
one surface and "recording" on another, and a component that guessed would
announce the wrong thing confidently.

Verified: check, lint, build all exit 0; vitest 1279 passed across 68 files
(up 9). The visual suite passes 94/94 unchanged -- and that is not the
instrument agreeing with itself: injecting a bright red banner colour fails it
with 3381 differing pixels, while this change measures a YIQ delta of 354.6
against Playwright's default per-pixel threshold of 1408.6, so no baseline
moves. That per-pixel tolerance is worth knowing about separately; the
harness comment calls itself an exact match and it is not.

-
fix(a11y): bring default label and banner text to AA, and announce the orb's state ([4d9f83f](https://github.com/juspay/svelte-ui-components/commit/4d9f83f59d8232d24b6b2909474795df28f3c813))

## [4.27.2](https://github.com/juspay/svelte-ui-components/compare/4.27.2..4.27.1) - 14 September 2026

`docs/Select.md` said a portaled panel flips up "when they cannot fit below"
and "when there's no room below". The implementation requires both that and
more space above than below:

const flippedUp =
vertical === 'auto' ? !fitsBelow && spaceAbove &gt; spaceBelow : ...

As written, the docs described a panel that would flip into a space too small
to hold it. It does not; a panel that fits nowhere stays below. Both rows --
`placement` and `usePortal` -- now say so.

Raised in review on #617 and left unresolved at merge.

-
docs(select): state both halves of the automatic flip condition ([7d8318f](https://github.com/juspay/svelte-ui-components/commit/7d8318f83afc8ea612c17cdf56e2b471ea59b979))

## [4.27.1](https://github.com/juspay/svelte-ui-components/compare/4.27.1..4.27.0) - 13 September 2026

toHaveScreenshot rounds a fractional element box when it captures, and
which way it rounds depends on the element's sub-pixel offset. main.content
lays out to a fractional height on a fifth of the demo routes -- bar-chart
at 7947.40625, select at 5374.09375, dual-axis-bar-chart at 4243.03125 --
so those routes could emit a bitmap a pixel taller or shorter than their
baseline on an otherwise identical run. A single run could report both
directions for one slug: expected 5412 received 5413, then expected 5413
received 5412.

fitViewportToContent cannot prevent it. It settles on scrollHeight, which is
already rounded, so it never constrains the element's own height. A pixel
tolerance cannot absorb it either: toHaveScreenshot rejects a size mismatch
before it compares any pixels, so the run never reaches maxDiffPixels.

The remainder is added to the existing bottom padding, so the element stays
auto-height, and the viewport is then refitted to the padded content. Three
things here are load-bearing:

- Padding, not height. Assigning an explicit height stopped the block
growing for its descendants' trailing margins, moving pages by up to
11px in both directions (accordion 1613 -&gt; 1602, tool-call-log 969 -&gt;
975) -- a change to what the screenshot contains, not how it rounds.
Setting box-sizing:border-box so the measured box could be assigned
directly was worse: it reinterpreted .content's max-width:900px against
the border box, narrowing every capture from 980px to 900px.
- Refit after padding. The viewport is sized from scrollHeight before the
padding exists, so the padded element ends up a pixel taller than it.
Playwright scrolls a target taller than the viewport and stitches the
capture, which is the scroll-dependent screenshot this file already
documents as the original flake. Without the refit the capture is
silently clipped back to the viewport instead.
- Converge or throw. Padding and viewport disturb each other, so only a
pass that changes neither proves they agree, and that is the only way
out of the loop. Exhausting the budget throws: giving up quietly would
be indistinguishable from convergence while leaving the route in the
stitching state this exists to prevent, and every baseline regenerated
for it would look settled and not be. fitViewportToContent throws on
the same kind of non-convergence.

fitViewportToContent now reports which branch it exited on, and the pin is
skipped for viewport-relative routes (brand-loader, status). Those take the
escape path that deliberately pins them to a viewport smaller than their
content; growing the viewport to match would capture them at a different
size than their neighbours, and their height is a function of the viewport,
so pinning then resizing would feed itself.

15 baselines are regenerated to the size that is now unambiguous.

Verified by three consecutive full-suite runs at 94/94 with no route failing
to converge, and the throw exercised by forcing non-convergence. Before the
change the same suite failed 4.

-
fix(visual): stop a fractional capture box flipping the baseline by a pixel ([4a92b3e](https://github.com/juspay/svelte-ui-components/commit/4a92b3eec98dc4e3a7b1c1d5222499835c995a3e))

## [4.27.0](https://github.com/juspay/svelte-ui-components/compare/4.27.0..4.26.0) - 13 September 2026

dropdownAlign only ever described the horizontal axis, and the vertical
flip lived inside computeSelectDropdownPosition, which portalStyle gates
behind usePortal. An in-flow Select therefore had no way to open upward
at all -- a Select above a sticky action bar could only open into it.

placement mirrors MenuPlacement exactly, so the two components that open
a panel from a trigger are configured the same way. It is implemented on
both halves: the CSS class that positions the in-flow panel, and the
geometry the portaled one uses. 'auto' measures in a hidden one-tick pass
that reads the element rects directly, so it resolves in-flow too rather
than silently falling back to bottom.

The resolved corner is published as data-placement, which finally gives
SelectDropdownPlacement.flippedUp a consumer -- it was returned and read
by nothing outside its own test.

Pinning a side is new, and only a pinned side can ask for a position the
panel does not fit in. A negative top is unrecoverable for a fixed panel,
so the top edge is clamped; overflow past the bottom is left alone, since
the panel's own max-height keeps its contents reachable and pulling it up
would park it over the trigger it was pinned below.

dropdownAlign is kept and marked @deprecated for 5.0.0. Unset placement
reproduces the previous behaviour exactly, on both paths.

-
feat(select): anchor the dropdown to a corner, so it can open upward ([0102628](https://github.com/juspay/svelte-ui-components/commit/0102628c0dab4e1a38081e8964271a8125f69481))

## [4.26.0](https://github.com/juspay/svelte-ui-components/compare/4.26.0..4.25.0) - 13 September 2026

Ported from the Lighthouse `AutomaticOrb` offered by the agentic-dashboard
session: a thousand seeded points on a rotating sphere, drawn to a canvas, with
a `listening` state that breathes.

Pass an `AnalyserNode` and `listening` is driven by the sound itself -- amplitude
moves both rotation speed and the size of the sphere. Without one it breathes on
a timer and is purely decorative.

The orb never opens a microphone. It does not call `getUserMedia`, does not
create an `AudioContext` and never closes one: permission prompts, context
lifecycle and the choice of source need application context a component does not
have, and one that grabbed a microphone because it was mounted would be a worse
component. The caller owns the node; the orb reads it. Any source works -- a
microphone, a media element, a synthesised tone.

The envelope is RMS over byte time-domain data, smoothed with a fast attack
(60ms) and a slower release (320ms). Speech is a burst followed by a gap, and
symmetric smoothing either chatters through every syllable or lags the onset
that makes the orb feel connected to the voice. Silence draws at 0.82 scale and
full level at 1.0, never above, so a shout cannot clip the sphere against the
canvas edge. `speedMultiplier` still applies on top, so `0` freezes an
audio-driven orb like any other.

`onlevel` hands the same smoothed envelope back to the caller, so a caption or
a meter stays in step with the sphere instead of measuring the analyser a second
time and drifting. It is rate-limited by change rather than by time -- it fires
when the level moves by at least 0.01, so silence is silent instead of sixty
calls a second, and it fires once more on the way back to zero when the audio
stops so a meter cannot stick at the last value it saw.

Degradation is deliberate and tested. No analyser means `listening` falls back
to the sine wave, so a consumer without an `AudioContext` keeps the animation.
Closing the context under a mounted orb is guarded: an exception thrown inside
the rAF callback would kill the loop permanently and leave a frozen sphere.

Particles draw in the inherited text colour. That is the whole theming contract:
legible on whatever ground a consumer puts it on, correct in both themes, no
configuration. `--sui-orb-particle-color` overrides it and accepts any CSS colour
-- `oklch()`, `color(display-p3 ...)`, named -- because the value is normalised
by assigning it to a canvas `fillStyle` and reading it back rather than parsed
here. It is resolved per frame against a string cache, so switching themes
recolours an orb that is already running.

Three app couplings had to go, not the one that was reported:

- `session.store`, read for an RNG seed, becomes a `seed` prop taking a string
or a number. A string is hashed with FNV-1a, so the same session id yields
the same orb across navigations, which was the point of the coupling
- `hexToRgb` from the app's utils is replaced by `parseCssColor`, which reads
the two shapes a browser actually returns rather than hex alone
- `$app/environment`'s `browser` is dropped. The library imports it nowhere,
and `onMount` is client-only, so the guard was redundant here

`localStorage` is the substantive change. The original wrote `orb_rotationX`,
`orb_rotationY` and `orb_listeningTime` unconditionally under fixed global keys.
In a package 56 projects install that is not acceptable: two orbs on one page
would overwrite each other, and writing to a consumer's storage uninvited is not
a component's decision. It is now opt-in behind `persistKey`, namespaced under
it, and every read and write is guarded.

The geometry, seeding, envelopes and colour parsing live in `orbMath.ts` rather
than the component. This repo's vitest suite has no canvas -- `getContext` is
unimplemented in jsdom -- so anything left inside the component is unreachable
by a test. Same split as `Pill/pillTone.ts`.

A `speedMultiplier={0}` orb is on the demo page under "Held still". It is a real
state a consumer wants, and it is also the one arrangement whose pixels are
identical on every frame, which is what lets the visual suite baseline actual
orb pixels instead of masking the whole route.

Addresses three findings from adversarial review, each with its own test
written first and mutation-tested against the described defect:

- No `prefers-reduced-motion` support. `draw` never consulted it, unlike nine
other components in this library, and being canvas-drawn no CSS media query
can reach it. Idle rotation and the no-analyser sine breathing are
decorative and now freeze under the preference; a real `analyser` driving
`listening` is left alone, because it reports what the microphone is doing
right now rather than decorating the page. `resolveMotionSpeed` and
`resolveMotionScale` in orbMath.ts now take the resolved preference
explicitly, checked once per frame in `draw`. Covered end to end by three
Playwright tests (tests/voice-orb-reduced-motion.test.ts) using
`page.emulateMedia`, including a control proving the audio-driven path is
untouched.

- Geometry never regenerated. `generateOrbParticles` ran once inside
`onMount`, so changing `particleCount`, `radius` or `seed` after mount
silently kept the original sphere. `particles` is now a `$derived.by` keyed
on those three inputs. An unseeded orb still only re-rolls its randomness
on an actual remount, not on every unrelated prop change, via a random seed
resolved once per instance rather than inside the derivation. Pinned by
four new component tests (VoiceOrb.svelte.test.ts) that fake a canvas
context and hand-step `requestAnimationFrame` to observe exactly when
`generateOrbParticles` runs.

- `seed` disagreed between the web component and the Svelte prop. The custom
element can only ever declare it as a string attribute -- HTML has no
numeric attribute type -- while the Svelte prop accepts `string | number`,
and seed resolution branched on `typeof`, so `seed={42}` and `seed="42"`
painted two different orbs for what a caller reasonably expects to be the
same seed. `resolveExplicitSeed` now parses a numeric-looking string to the
same unsigned integer the equivalent number would give; the web
component's declared attribute type is untouched, and any other string is
still hashed as text exactly as before. Pinned in orbMath.test.ts.

docs/VoiceOrb.md and properties.ts document the reduced-motion split and the
seed numeric-string parity.

Verified on this amend: check 0 errors, lint 0 (prettier + eslint +
event-casing), build 0 errors. vitest: 1094/1094 (the plain `vitest run`
command is intermittently 5 short of that on this shared, heavily loaded
machine -- always in scripts/migrate/*.test.ts's hardcoded 5s per-test
timeout, never in anything touched here; a --testTimeout=20000 override, no
source change, goes 1094/1094, pinning it as host load, not a regression).
Playwright: the full suite completed once end to end -- 727 passed, 1
skipped, 2 failed, neither failure in a file this change touches
(tests/snippet-copy-options.test.ts and
tests/typewriter-text-reduced-motion.test.ts, both timing-window assertions
plausibly caught by the same host load); all 14 VoiceOrb tests
(voice-orb.test.ts + voice-orb-reduced-motion.test.ts) passed in that run and
in two further VoiceOrb-scoped-only runs.

## [4.25.0](https://github.com/juspay/svelte-ui-components/compare/4.25.0..4.24.0) - 13 September 2026

Symmetric counterpart to SpeechToTextController, wrapping the browser
speechSynthesis API: voice enumeration with the voiceschanged dance,
speak()/stop() with rate/pitch/volume/voice, toggle-to-stop
orchestration, and a self-hiding error toast. All state is per-instance
(no module-level singletons, unlike the clientSpeech.ts reference this
promotes), voice selection is a caller-supplied hook instead of a
hardcoded name list, and the dead cloud-TTS stub was dropped since
there is no cloud path.

Fixes found in review:

- createBrowserEngine() wired voiceschanged via the single-slot
`synth.onvoiceschanged =` property on the page-wide speechSynthesis
singleton, so a second controller's registration silently clobbered
a first controller's. Switched to addEventListener/removeEventListener,
which is additive; destroy() now removes exactly its own listener.
The injected-engine contract (SpeechSynthesisEngineLike.onvoiceschanged)
is unchanged. Added a regression suite covering two controllers
sharing one browser-like engine.
- The caller-supplied selectVoice hook ran unguarded inside speak(), so
a throwing hook propagated out and stranded the utterance. Guarded it
the same way getSynthesisEngine already is: report via onDiagnostic
and fall back to the built-in default selection.
- Voice-language matching sliced the first 2 characters of `lang`
instead of the primary subtag before the first '-', so 3-letter
subtags (fil, haw, yue) never matched. Now extracts the full primary
subtag and compares case-insensitively; an empty subtag still matches
nothing, as before.
- docs/SpeechSynthesis.md documented the error callback as `onerror`
while the option was named `onError`. scripts/migrate/rename-doc-usages.ts
forces the lowercase spelling in docs regardless of component, so the
option was renamed to `onerror` to match rather than fighting the
migrate script.
- rate, pitch, volume, and errorTimeoutMs came from caller options
unvalidated. Added clampSpeechNumber/clampErrorTimeoutMs -- pure,
exported helpers -- to clamp rate/pitch/volume to the Web Speech spec
ranges (0.1-10 / 0-2 / 0-1) and floor errorTimeoutMs at 0, falling
back to the numeric default for non-finite input.

Docs and tests updated to match; each fix has a dedicated regression
test and was mutation-tested by reverting it and confirming the test
that should catch it fails for the right reason.

-
feat(speech): add SpeechSynthesisController ([2feb881](https://github.com/juspay/svelte-ui-components/commit/2feb881309ed7770a3d1c47efbea3f769754ed57))
-
feat(markdown-text): render raw HTML through a sanitizer the caller supplies ([3997114](https://github.com/juspay/svelte-ui-components/commit/3997114e08112d1e0291f5d35abc78176d7a342a))

## [4.24.0](https://github.com/juspay/svelte-ui-components/compare/4.24.0..4.23.0) - 13 September 2026

A model asked for markdown routinely returns the whole answer wrapped in
```markdown ... ```, which renders as a code block showing source rather than
as a document. `unwrapFence` opts into removing exactly that wrapper.

Opt-in and narrowly anchored, both deliberately. An unanchored implementation
unwraps a message that *quotes* a fenced sample while explaining markdown,
turning the sample into live markup -- a peer measured that on their own live
regex, which is why this one matches only a fence that is the entire value.

Left untouched: a fence with prose before or after it, an unlabelled fence
(which may be code the author meant to show), a fence labelled as another
language, and a body that still contains a fence delimiter, where the outer
pair may not be the wrapper at all.

Tilde fences unwrap too, the info string matches `markdown` or `md`
case-insensitively, and surrounding whitespace is tolerated.

Unwrapping happens before parsing, so sanitization is unaffected: raw HTML in
an unwrapped body is escaped or stripped exactly as it is anywhere else.

-
feat(checkbox,toggle,select): participate in native form submission ([6c6dbec](https://github.com/juspay/svelte-ui-components/commit/6c6dbece7b8168d07216cc0f6cb81648aca04e62))
-
feat(markdown-text): optionally unwrap a whole-body markdown fence ([2588d8f](https://github.com/juspay/svelte-ui-components/commit/2588d8fa4729da3100e6dc494bb89009554af564))

## [4.23.0](https://github.com/juspay/svelte-ui-components/compare/4.23.0..4.22.0) - 12 September 2026

`.table-container` was hard-coded `overflow: hidden`. That default is load
bearing -- it is what clips the first and last cells to the container's
`border-radius`, and without it they square off over the rounded border -- but
it was also the only option, so a consumer wanting a wide table to scroll
sideways in the container had to reach past the component and restyle
`.table-container` from their own stylesheet.

The vertical axis already had a seam: `isTableScrollable` adds `overflow-y:
auto` with `--table-container-height`. The horizontal one had none. This adds
`--table-container-overflow`, defaulting to `hidden`, so every existing table
renders exactly as before and `auto` is now expressible without reaching in.

Found while auditing a consumer's stylesheet against this library's actual API.
That app carries 68 CSS references into 21 Select and Table internals, and this
is the only one of them that turned out to be a real gap -- `.select-dropdown`'s
`z-index`/`width`/`min-width`/`margin-top` all already have documented custom
properties on that exact selector, sticky headers are already a `stickyHeader`
prop, and the header-bar spacing that app was chasing is already
`--table-toolbar-gap`/`-padding`/`-margin-bottom`. The rest of that audit is a
documentation problem, not a missing-API one, and is not in this PR.

One interaction is worth knowing and is in the comment rather than left to be
discovered: the scrollable variant sets `overflow-y`, and per the CSS overflow
spec `visible` on one axis computes to `auto` when the other axis is not
visible. So `visible` does not survive on a scrollable table. `hidden` and
`auto` behave as written.

Verified red-green rather than by the suite going green: with the property
still hard-coded, the opt-in case fails and the default case passes; after the
change both pass. That ordering matters here, because a test that only asserted
the default would have passed against the bug.

Gate on this commit: prettier clean, eslint 0, event-casing 0, svelte-check 0
errors across both tsconfigs, and the new spec 2/2 under Playwright.

-
feat(table): let a consumer choose the container's overflow ([c8e4084](https://github.com/juspay/svelte-ui-components/commit/c8e40844350ac5fcc0da124f0960f39007b6b591))

## [4.22.0](https://github.com/juspay/svelte-ui-components/compare/4.22.0..4.21.0) - 12 September 2026

Five tests parse the entire repository to assert it has nothing left for its
generator to rewrite -- every component for the internal rename, every doc for
the doc rename, every wrapper for the wc aliasing, and so on. They are the
guards that stop the library shipping a spelling it deprecates.

They also take 1.0s to 3.0s each on an idle machine, against vitest's 5000ms
default. Measured, serially, on this tree:

alias-wc-props          2976ms
rename-internal-usages  2140ms
rename-doc-usages       1634ms
remove-event-aliases    1429ms
lowercase-event-props   1338ms

The slowest has under 2x headroom, which a busy machine erases:
`rename-internal-usages` was observed failing as `Test timed out in 5000ms` at
5538ms while the host sat at a load average of ~180. Nothing was wrong with it.
The scan had simply been descheduled, and the run reported a code failure.

That is the worst shape a CI failure can take. It names a real guard, it points
at a real file, and it is noise -- so the cost is not the red build, it is that
the next genuine failure in one of these five reads as "that flaky timeout
again".

A timeout here is a hang detector, not a performance budget: these tests assert
nothing about how long they take, so the bound only has to be far enough out
that a real hang still fails the run. 60s is roughly 20x the slowest measured
time and still fails a genuine hang inside one test's runtime.

Raising vitest's global `testTimeout` instead would buy the same headroom for
these five and quietly weaken it for the ~1000 tests that genuinely should
finish in milliseconds, so the constant is applied per test and lives in one
place with the reasoning attached.

Verified by inversion rather than by the change passing: with the constant set
to 100ms, exactly these five fail with `Test timed out in 100ms` and no others
do, which shows the argument is wired to the timeout and that the set is the
one intended. At 60_000 the migrate suite is 76 passing in 8 files.

Gate on this commit: prettier clean, eslint 0, event-casing 0, svelte-check 0
errors across both tsconfigs, check:migrate 0, 1054 unit tests passing.

Prompted by review of #610, which fixed this same class of load-sensitivity in
two Playwright specs. These five are the unit-suite equivalent.

-
feat(charts): show optional per-series aggregates in legends ([1b23707](https://github.com/juspay/svelte-ui-components/commit/1b237070dda70ae00194b12267dcdfbb0777c030))
-
fix(migrate): bound the whole-repo scan tests on their own timeout, not vitest's default ([e0fa556](https://github.com/juspay/svelte-ui-components/commit/e0fa556506f457302fcc50eb2d9de703e5b16801))

## [4.21.0](https://github.com/juspay/svelte-ui-components/compare/4.21.0..4.20.0) - 12 September 2026

`LineChart`, `BarChart` and `PieChart` have handed back a `ChartHighlightAPI`
from `onChartReady` since #465, described there as being "for imperative point
highlighting from external orchestrators (e.g. voice narration sync,
step-through animations)". The socket shipped; the plug did not, so the obvious
consumer -- an assistant speaking over a chart -- was written per app.

This is that orchestrator. `processText(transcriptSoFar)` highlights the
category the narration names, at most once per turn, clearing after a pause.

Ported from a Lighthouse implementation offered by the agentic-dashboard
session, at roughly a fifth the size, because most of what it carried the
library had already solved:

- the 207-line chart registry is gone. `getCategories()` is the label list it
duplicated and `highlight(null)` is the clear path it wrapped, so this holds
one `ChartHighlightAPI` and nothing else
- with it goes `getMostRecent()`, and the `chartId: 'current'` placeholder
that stood in for a chart the orchestrator never actually identified
- and the upsert branch, which existed only to tolerate `onChartReady` firing
before a chart was registered -- a window that does not exist when the
caller hands over the object it was just given
- the telemetry, and with it an `@opentelemetry/api-logs` dependency. A
consumer wanting instrumentation can wrap `processText`

Shaped as a factory returning a closure rather than a class with private mutable
fields, following `createCopyState` (#590): the same "behaviour without the
presentation" split, and the same convention of reading options at call time.

THE MATCHING RULE is the part worth review. The original matched
`text.includes(category) || text.includes(content)`, and the source it serves
reads categories straight off a model's tool output, so labels cannot be assumed
distinctive -- `Other` and `None` already appear in its fixtures. A substring
rule fires `Other` on `otherwise`, and because a category fires once per turn
that wrong slice then stays lit for the rest of the answer.

The default here matches whole words only, preferring the longest label when
several match, so `Q1 Europe` wins over `Q1`. Substring behaviour remains
available through `match`.

Whole-word narrows the collision surface; it does not close it, and the tests
pin that rather than implying otherwise. In "on the other hand", `other` is
genuinely a standalone word, so the label matches and no lexical rule could
decide differently without reading the sentence. That case is asserted as a
known limit, with the guidance -- pass a stricter `match`, and `reset()` between
turns -- in both the type and the docs.

Matching is a scan rather than a `RegExp`: a label is caller data that would
need escaping, and `\b` is defined over ASCII so it mismatches labels like
`Café` or an East Asian one. Lookbehind would fix that but is not available
everywhere this library runs.

A demo section on the LineChart page drives it from a scripted transcript fed a
word at a time, so the behaviour is visible rather than only asserted, and three
Playwright cases drive that demo through a mounted chart. The unit suite proves
the orchestrator against a recording stub; those prove the two ends are
connected -- that a category index it picks actually moves a chart. The
line-chart visual baseline is regenerated for the added section, in the pinned
container; the other 92 are untouched and the suite is 93/93.

Verified on this commit: check 0, lint 0, unit 0, integration 0, visual 0. 1042 unit tests, 21 of them
new, covering matching, once-per-turn, auto-clear and teardown, plus hostile
input from an untyped caller: `getCategories` throwing, returning a non-array,
and a non-string transcript. 718 integration cases.

The negative control was required by the offering session and earned its place.
A highlighter that never fires is indistinguishable from one whose categories
never matched, so both directions were mutation-tested: forcing the matcher to
never match fails 15 of 21, and swapping the default to substring matching fails
the case that exists to catch it.

That second mutation initially passed, which is why it is worth recording. The
test then had `Retail` alongside `Other` and asserted `Retail` won -- true under
substring matching too, because longest-match-wins picks the six-character label
over the five-character one. It was asserting the tie-break, not the matcher.
Isolating the category fixed it.

Refs #465

The demo page now clears its narration interval on destroy. Navigating away
mid-narration otherwise left it running and calling processText on a destroyed
component.

-
feat(charts): add createNarrationHighlighter for the onChartReady hook ([ef41824](https://github.com/juspay/svelte-ui-components/commit/ef418243aaf7e6dabde0b90e72fd0727b1d10055))
-
fix(tests): make two timing-dependent specs independent of machine load ([fa85a5f](https://github.com/juspay/svelte-ui-components/commit/fa85a5f82382b5e4c346df8875bff76479301933))
-
feat(table): let callers name the controls Table generates itself ([af55682](https://github.com/juspay/svelte-ui-components/commit/af556823ecea557cc1a9a4c874c3358e5bb22e6f))
-
feat(markdown-text): let a consumer add a class to the table wrapper ([5a2b18f](https://github.com/juspay/svelte-ui-components/commit/5a2b18f7c0d477564d4c3c9b0179e61d7c4c98d8))
-
fix(chat-message): scroll a wide table in the wrapper, not the table itself ([ae68890](https://github.com/juspay/svelte-ui-components/commit/ae6889013569f91756f6de6fe30e4517ac9878b4))
-
fix(wc): stop sui-checkbox shadowing Element.attributes, which broke every instance ([f652776](https://github.com/juspay/svelte-ui-components/commit/f6527768488c5e993927d8d214ed307b58833465))
-
fix(migrate): stop the doc rename treating a controller option as a component prop ([103bfa3](https://github.com/juspay/svelte-ui-components/commit/103bfa362a5a0f05c50cfaca8724949c09b40fbe))

## [4.20.0](https://github.com/juspay/svelte-ui-components/compare/4.20.0..4.19.1) - 10 September 2026

4.19.0 deprecated the `attrs` keys Card and Pill overwrite, which turns the
silent discard into a strikethrough for anyone reading TypeScript in an editor
— and does nothing at all for anyone else. A plain-JS consumer has no types, and
`&lt;sui-card&gt;`/`&lt;sui-pill&gt;` callers driving the web components have none either.
Those are exactly the callers the spread order was always protecting, so they
were the ones still getting silence.

Dev builds now log, once per mounted instance, which managed key was found in
`attrs` and what owns it:

[svelte-ui-components] Card: the "class" entry in `attrs` is discarded,
because Card writes its own "class" after spreading `attrs` — use the
`classes` prop.

`src/lib/attrs-discard.ts` holds the two key→guidance maps and a pure
`discardedAttrWarnings`; the components decide whether to report. The maps
repeat what the `@deprecated` tags say, so the test pins each one against its
`*StrictAttrs` type — indexing the strict type by the runtime map's keys is
undefined-only exactly when every key is really managed, so a key that drifted
out of the type fails `pnpm check`. Verified by mutation: adding an unmanaged
key to the Card map does fail it.

Three repo rules shaped the implementation rather than the other way round:

- `$effect` is banned, so the check runs once at component init. That is also
the right frequency: one warning per call site is what a consumer acts on, and
re-warning on every reactive update would bury it.
- The built-in `Set` is banned in favour of `SvelteSet`. Warning at init removed
the need to dedupe at all, so neither is used.
- The `undefined` keyword is banned, so `attrs` is the optional trailing
parameter and an absent one is simply not passed.

Only own properties count: an object built on a prototype that happens to carry
`class` never asked for that attribute to be spread, and warning about it would
be noise a consumer cannot act on.

Guarded on `import.meta.env?.DEV === true`, read defensively because bundlers
that do not define `import.meta.env` should stay quiet rather than throw. It
compiles out of production builds, so nothing ships to end users.

Nothing about the rendered output changes; #576 is still open for the major that
makes `attrs` itself reject these keys.

Verified on this commit: check 0, lint 0, unit 0. 1021 unit tests, of which 14
are new, and 25 Card/Pill integration cases. The render tests assert the DOM
alongside the warning — a test that only checked the message could pass while
`attrs` had started winning instead — and were mutation-checked by stripping the
warning from Card, which fails them.

The full integration suite shows 3 failures locally on this branch and 3 on
`origin/release` with none of this applied, in different tests each run:
pre-existing flakiness in tooltip/menu placement and table cells, masked in CI
by `retries: process.env.CI ? 2 : 0`. Not introduced here, and not touched here.

Refs #576

-
feat(card,pill): warn in dev when an attrs entry is discarded ([dd01fe2](https://github.com/juspay/svelte-ui-components/commit/dd01fe2f3bdbfdd035136827b8ae9fa22855cbe9))

## [4.19.1](https://github.com/juspay/svelte-ui-components/compare/4.19.1..4.19.0) - 10 September 2026

The functional suite failed intermittently: a full local run at the default
worker count failed 8 of 713, a run of the same commit at `--workers=2` failed 0
of 713, and the failing tests moved from run to run. CI never showed it because
`retries: process.env.CI ? 2 : 0` re-ran them.

Root cause, confirmed rather than inferred. Every demo page is server-rendered,
so a control is present, visible, stable and enabled — passing every
actionability check Playwright makes — before hydration has attached its
handler. Playwright has no check for "a listener exists", so a click arriving in
that window is delivered to inert markup and silently does nothing; the
assertion after it then fails as a timeout naming the missing element, which
says nothing about the real cause. Recording `video` and `trace` on all 713
tests makes the window wide enough to hit whenever workers compete.

The confirmation was a probe that delays the module scripts, making the race
deterministic: the trigger passes `toBeVisible`, the click lands, and the
dropdown never appears. That probe is kept as
`tests/hydration-race.spec.ts`, alongside its inverse — the same delayed page
driven through the new helper, where the click works. Together they fail if
either half of this regresses.

`src/routes/+layout.svelte` now sets `document.documentElement.dataset.hydrated`
in `onMount`; a parent's `onMount` runs after its children have mounted, so the
root layout is the app as a whole reporting it is ready. `gotoHydrated` in
`tests/support/hydrated.ts` navigates and waits for it, and replaces
`page.goto` at 579 call sites across 149 spec files. The three remaining raw
`goto` calls are deliberate: the race probe needs an unhydrated page, the helper
itself, and the visual suite's templated navigation.

Separately, `typewriter-text-reduced-motion.test.ts` sampled its mutation count
from the test process on either side of an `emulateMedia` CDP round-trip, so
every character typed while that call was in flight counted against a bound of
6. The count is now recorded inside the page, when the media query actually
flips, which takes the round-trip out of the measured window and lets the bound
tighten to 2. Writing that exposed a second defect in my own first attempt:
`readTiming` projects a narrower shape, so the new field never reached the
assertion, and a `not.toBeNull()` guard passed on `undefined` while the test
measured the whole reveal. The guard now asserts a real number, which is what
catches a dropped projection.

Verified on this commit: check 0, lint 0, unit 0, integration 0. The full suite
at the default worker count that was failing 8 now passes 715 of 715.

The same test also sampled `textContent` from the test process to find the
moment typing had started. The whole string reveals in roughly 450ms and every
`expect.poll` iteration costs a round-trip, so on a loaded machine those spent
most of the window and the flip landed after typing had finished -- failing the
test's own `remaining &gt; 12` guard, which exists to prove it caught the reveal
mid-stream. That wait now happens in the page via `waitForFunction`, so it ends
on the first revealed character and the only round-trip left in the critical
path is the `emulateMedia` call. The guard reads the in-page count at the flip
too, rather than a sample taken a round-trip earlier.

The marker means the app hydrated and nothing more. It is strictly earlier than
custom-element readiness, which was raised in review and then measured: on `/`,
`data-hydrated` was set at ~755ms while `customElements.get('sui-status')` was
still undefined and no element had upgraded. That costs nothing here, because
`dist-wc` is a bundle rather than a route -- a spec injects it with
`addScriptTag` after navigating, so nothing could be defined at marker time --
and all 14 custom-element specs already gate on `customElements.get` or
`whenDefined` themselves. The limit is written into `gotoHydrated`'s
documentation so the next such spec does not read the marker as covering it.

Fixing it in the demo app was tried first and abandoned: the site is
prerendered, so a query parameter cannot reach the server-rendered output, and
slowing the shared fixture outright would break the pacing assertions in
`typewriter-text-pacing-progress-render.test.ts` and change the visual baseline.

Verified on this commit: check 0, lint 0, unit 0, integration 0. The full suite
at the default worker count that was failing 8 now passes 715 of 715, and the
reduced-motion file passes 48 of 48 at `--repeat-each=16 --workers=14`, a load
at which it previously failed repeatedly.

-
fix(tests): wait for hydration before driving demo pages ([b1a6ca6](https://github.com/juspay/svelte-ui-components/commit/b1a6ca6f350fb8b29ea6956aa39ccec0879b93b9))

## [4.19.0](https://github.com/juspay/svelte-ui-components/compare/4.19.0..4.18.0) - 10 September 2026

`attrs` is `Record&lt;string, string&gt;` on both Card and Pill. Both spread it FIRST
and their own managed attributes after, so `attrs={{ class: 'mine' }}` is
accepted, spread, and then overwritten. The runtime behaviour is right; the type
is the thing that says nothing.

#576 asks for the type to reject those keys, and specifies a major to do it in,
because rejecting `class` stops existing code from compiling. This change does
not take that break. `attrs` keeps its exact accepted set — every managed key,
every arbitrary attribute name, string values — and each component instead names
its managed keys as `@deprecated` members carrying whatever owns them:

Card  class → classes, style → cssVars, data-pw/testID → testId,
href/target/rel/onclick → the named props, and role/tabindex/onkeydown,
which Card derives from onclick/href and has no prop for
Pill  class → classes, title/onclick → the named props,
data-pw/testID → testId, aria-disabled/aria-expanded/aria-pressed
derived from disabled/ariaExpanded/ariaPressed, and type/role/tabindex/
onkeydown, which Pill derives and has no prop for

An editor strikes a deprecated entry through and shows the replacement, so the
discard is visible where it is written rather than silent.

The rejecting type ships alongside as `CardStrictAttrs` / `PillStrictAttrs`,
built on `AttrsEscapeHatch` in src/lib/types.ts, so a consumer who wants the
compile error today annotates the object and gets it. Optional `never` members
are what make it reject managed keys reached through a predeclared object rather
than only an inline literal, and what override the `data-*` index signature a
bare `Omit` leaves in place.

The two managed lists deliberately differ. Card writes no aria state, so
`aria-pressed` stays usable on Card; Pill writes no `style`, so styling stays
usable on Pill. Forbidding a key a component never touches would be a fake
restriction.

#576 stays open: it asks for `attrs` itself to reject these keys, which remains
a major.

The non-breaking claim is asserted directly, as mutual assignability between
`attrs` and the `Record&lt;string, string&gt;` it replaces, written as assignments the
compiler enforces. `expectTypeOf().toMatchTypeOf()` was tried first and is not
fit for it: it is a loose structural match that stays green even when pointed at
`CardStrictAttrs`, so it would have passed through the exact regression the case
exists to catch. Both it and the per-key `toEqualTypeOf&lt;undefined&gt;()` assertions
were checked by mutation — narrowing the wide side, and naming an unmanaged key
on the strict side — and both fail as they should. The per-key assertions use
`toBeUndefined()` rather than `toEqualTypeOf&lt;undefined&gt;()`: `?: never` makes the
property type undefined-only either way, but the repo's `no-restricted-syntax`
rule bans the `undefined` type keyword, and `null` would make the assertion
false rather than merely differently spelled.

Verified on this commit, rebased onto 4.18.0: lint 0, check 0, unit 0,
integration 0. 1007 unit tests,
and the type-contract cases compiled by `pnpm check`, since `@ts-expect-error`
and `expectTypeOf` are what assert them. 9 Playwright cases in
tests/card-attrs-and-as.test.ts and tests/pill-attrs.spec.ts prove the runtime
spread order still discards a managed key, which is what makes deprecating rather
than rejecting the correct call. The demo collision fixtures are the pre-#576
literals again, uncast — that they still compile unchanged is the non-breaking
claim stated in consumer code.

Refs #576

-
feat(card,pill): deprecate the attrs keys each component overwrites ([cfaa899](https://github.com/juspay/svelte-ui-components/commit/cfaa899c934ff1d963b802563bafcbbc9b2a7990))

## [4.18.0](https://github.com/juspay/svelte-ui-components/compare/4.18.0..4.17.0) - 10 September 2026

The DS dropdown sheet's keyboard guidelines put the search box INSIDE the open
menu, reached by Tab after opening. Select's `searchable` puts the filter input
in the trigger and focuses it automatically. That difference is not cosmetic:
with the input in the trigger there is no way to open the menu while keeping
focus on the combobox.

searchPosition="menu"

Defaults to `'trigger'`, so every existing searchable Select is untouched --
asserted by a test that the default variant still renders its input in the
trigger.

A listbox may only contain options, so the panel carries no role in this
variant: the search input is a SIBLING of an inner `.select-menu-list` that
owns `role="listbox"`, and `aria-controls` points at that list rather than the
panel.

Five defects the acceptance tests found, each reproduced before it was fixed:

- Tab always closed the menu, so the search box could never be reached -- the
entire contract this variant exists to satisfy.
- A portaled panel is appended to &lt;body&gt;, so it is not the trigger's DOM-order
successor: native Tab skipped the whole widget and Shift+Tab from the search
landed outside it. Both directions now move focus explicitly, so the in-flow
and portaled variants answer Tab identically.
- Pinned `bottomContent` actions rendered INSIDE the listbox, where they are
invalid children and announce as options -- and were unreachable anyway,
because forward Tab from the search closed the menu. They now render outside
the list, and Tab leaves the menu only once there is nothing left to reach.
- The scrollable option list was its own tab stop in Chromium, swallowing the
Tab that should reach those actions. It is `tabindex="-1"`; options are
navigated from the search box via aria-activedescendant, so the list never
needs focus.
- Selecting an option left focus on `&lt;body&gt;`, because the search box holding
focus was removed with the menu. Focus returns to the trigger.

The panel's key handler is attached imperatively rather than in the template:
a keydown handler written there would demand an ARIA role that a wrapper around
a search box and a listbox must not claim.

Stacked on #593 rather than release, since both change Select.svelte; this
commit is the in-menu delta alone.

Closes #415

Verified on this commit: lint 0, check 0, unit 0, build 0, integration 0.
18 Playwright cases for this variant plus the 22 inherited from the parent
branch, run together. They cover opening from the keyboard, Tab in and
Shift+Tab back without closing, filtering, arrow navigation, Enter selection
and focus return, Escape, the portaled tab cycle in both directions, pinned
clear-all/apply actions, filtered select-all preserving values outside the
filter, no-results recovery and query reset on reopen.

The `select.png` visual baseline is regenerated because this adds two demo
sections. The before/after pair was reviewed, and the committed baseline then
passed a second comparison run without --update-snapshots.

-
feat(select): add an in-menu search placement ([e6236d0](https://github.com/juspay/svelte-ui-components/commit/e6236d0a4eefb60fc7de5cb8113283ac06d2db45))

## [4.17.0](https://github.com/juspay/svelte-ui-components/compare/4.17.0..4.16.0) - 10 September 2026

Closes items 2-4 of the Breeze DS dropdown parity list. Item 1 (sizes) was
closed separately as a documented class recipe, since the trigger variables
were already themeable.

error / errorMessage   red border that outranks hover and focus, plus
aria-invalid and a role="alert" hint
clearable / onclear    a clear control that resets the value WITHOUT
opening the menu
pressed feedback       #ededed tint on the trigger and on options

All opt-in except the pressed tint, which is a `:active` rule on the existing
elements. Four tests assert an unconfigured Select is unchanged.

The error border deliberately outranks both the hover and the focus/open border
colours, at equal-or-higher specificity rather than with !important. A field
that stops looking invalid the moment the user enters it is invalid exactly
when nobody can see it.

Five defects the acceptance tests found, each reproduced before it was fixed:

- Enter and Space on the clear button reached the combobox's own key handler,
which opened the menu or selected an option instead of clearing. The button
now stops propagation of those keys without stopping their default, so native
activation still works.
- The clear button was a focusable descendant of `role="combobox"`, which
expects a single focusable control. It is now a SIBLING of the trigger inside
a positioned wrapper, placed over the trigger's reserved right padding, so
the control looks identical and the combobox is single-focus again. Asserted
with `el.closest('[role="combobox"]') === null`.
- Clearing dropped focus. The button unmounts the moment the value empties, so
focus fell to `&lt;body&gt;`. It now returns to the trigger, or to the search input
in a searchable Select, without opening the menu.
- A whitespace-only `errorMessage` rendered an empty alert region and pointed
`aria-describedby` at it, so a screen reader announced nothing. The check
trims, and clearing `error` now removes `aria-invalid` and the description
reference together rather than leaving a stale pointer.
- A searchable Select carried the error semantics on the trigger while focus
was in the input. `aria-invalid`/`aria-describedby` are now on whichever
control actually takes focus, in both single and multi mode.

The clear button also gains a themeable `--select-clear-focus-outline`, and the
listbox id comes from `$props.id()` rather than Math.random(), so it is stable
across SSR hydration and two instances on one page cannot collide.

Closes #414

Verified on this commit: lint 0, check 0, unit 0, build 0, integration 0.
926 unit tests including 7 new DOM cases for the error and clear contracts, and
22 Playwright cases for this feature. Pointer tests use hover() rather than a
raw mouse move to a bounding box, and assert `:active` matched before reading a
colour -- a press that missed and a colour that is wrong are different bugs.

The `select.png` visual baseline is regenerated because the clear control moved
out of the trigger into the wrapper. The before/after pair was reviewed, and
the committed baseline then passed a second comparison run without
--update-snapshots.

-
feat(select): add error state, trigger clear button and pressed feedback ([50835c2](https://github.com/juspay/svelte-ui-components/commit/50835c2e48843fe7764ab82de7449e94fe9e2576))

## [4.16.0](https://github.com/juspay/svelte-ui-components/compare/4.16.0..4.15.0) - 10 September 2026

docs/PieChart.md documented `&lt;sui-pie-chart&gt;` with kebab-case attributes and
JS-assigned function props for several releases, but no wrapper was ever built:
there was no PieChart.wc.svelte and no customElements.define call, so the
element never upgraded and the documented markup rendered nothing at all.

This adds the real wrapper, so the documentation and the bundle agree.

- Declares all 30 props. scripts/wc-parity requires a wrapper to cover every
prop its component accepts, so this is enforced rather than asserted --
dropping one fails `PieChart.wc.svelte declares every prop`.
- Scalars map to kebab-case attributes with declared types, so
legend-max-items="3" arrives as the number 3. Arrays, functions and snippets
stay JS properties: they cannot cross the attribute boundary.
- `center` and `empty` are wired to named slots, since a plain-HTML consumer
cannot construct a Svelte snippet. They are passed only when content is
actually slotted: PieChart gates its own defaults on
`typeof snippet === 'function'`, so defining them unconditionally would
replace the built-in empty state with a blank box.
- `tooltipSnippet` gets no slot. It is called with (slice, index), and a slot
cannot receive those arguments.

The snippets are declared inside &lt;PieChart&gt; rather than at the top level of the
template. A top-level {#snippet} is hoisted to module scope, while the &lt;slot&gt;
inside it compiles to `$.slot(node, $$props, ...)` -- and $$props exists only
inside the component function. The hoisted form threw `$$props is not defined`
at render time and surfaced as a silently empty shadow root, not a build error.

-
feat(pie-chart): register sui-pie-chart as a web component ([8e2bbc4](https://github.com/juspay/svelte-ui-components/commit/8e2bbc4390e946dca9bfc55313519757dfce8a2d))

## [4.15.0](https://github.com/juspay/svelte-ui-components/compare/4.15.0..4.14.0) - 10 September 2026

The DS pie sheet shows the donut legend as a right-side column that truncates
at five items with an in-card "+2 more" expander. PieChart had
`legendShowValues` -- a below-chart list -- but no right placement, no item cap
and no expander, so Lighthouse's analytics page hand-rolls a bespoke legend
`&lt;ul&gt;` plus a view-more modal: the third parallel legend implementation in that
codebase.

legendPosition="right"   places the values legend beside the chart
legendMaxItems={5}       caps the visible rows
onlegendmore             hands the overflow action to the consumer

All three are opt-in. Without them the legend renders exactly where and how it
did, which four of the tests assert. Only the values legend moves; the simple
top legend is mutually exclusive with it and is untouched.

Three defects the regression tests found, each reproduced before it was fixed:

- A fractional cap rendered `+1.2999999999999998 more`. The cap is now floored
and clamped to at least one row.
- Expansion state survived a data change: expand, shrink the data below the
cap, restore it, and the legend stayed expanded. It now resets when the data
length or the cap changes.
- The expander had no themeable focus ring. It is not that a native button had
none -- it had the user-agent default -- but that it could not be themed with
the rest of the library. `--piechart-legend-more-focus-outline` now drives it,
and the test sets 3px and asserts the computed width, so it fails against the
browser default rather than passing on it.

`aria-expanded` is present only on the built-in expander, which actually
controls expansion. When `onlegendmore` is supplied the component expands
nothing and cannot know what the consumer's handler does -- Lighthouse opens a
modal, another caller might navigate -- so claiming `aria-expanded="false"` or
`aria-haspopup="dialog"` would be an assertion about someone else's UI. The
callback variant is a plain action button and the docs say the ARIA state is
the consumer's to own.

The docs claimed these props were settable as `sui-pie-chart` attributes. There
is no PieChart web-component wrapper at all, so that example promised an API
that does not exist; it is removed and the Svelte-only availability stated.
Building a first wrapper is a separate change, not something to slip into a
legend feature.

Two review findings taken: the built-in expander now carries `aria-controls`
pointing at the list it expands (omitted in callback mode, which controls
nothing here), and the beside-chart row layout no longer applies to the empty
state, where it turned the empty message into a flex item.

Closes #417

Verified on this commit: lint 0, check 0, unit 0, build 0, integration 0.
931 unit tests and 642 functional tests with 1 pre-existing skip. 12 Playwright
cases and 12 DOM cases cover placement, the cap, the computed
hidden count, expand/collapse, callback override, keyboard activation, the
focus token, and the boundaries: 0, -1, NaN, Infinity, 0.5 and 5.7 caps, a cap
at or above the item count, empty data, and 57-character labels in a 280px card
staying inside the chart's own box.

-
feat(pie-chart): add a right-side value legend with a capped +N more expander ([5c9f40b](https://github.com/juspay/svelte-ui-components/commit/5c9f40ba3291df4239a4e5da3a11e0f89ef3f7d0))

## [4.14.0](https://github.com/juspay/svelte-ui-components/compare/4.14.0..4.13.0) - 10 September 2026

Sheet's `top` and `bottom` sides had no width-capping mechanism. `left` and
`right` expose `--sheet-width`; top and bottom were always full-viewport-width
with a border only on the entering edge. That made the shape most mobile-first
action sheets actually use above phone widths -- a centred, width-capped, fully
bordered card entering from the bottom -- impossible without faking it through
hand-computed `--sheet-left`/`--sheet-right` calc() offsets plus a global border
override, which relocates the consumer's centring maths into a stylesheet
rather than adopting the component.

--sheet-band-width       caps the panel and centres it between the insets
--sheet-band-max-width   caps responsively without fixing the width
--sheet-band-border      draws all four edges, which a floating card needs
--sheet-band-box-sizing  opt into border-box so borders fit inside the cap

Deliberately NOT --sheet-width/--sheet-max-width, even though the issue
proposed those names. Those already mean "the width of a left/right panel", so
a consumer who themes them for their side sheets would find their bottom sheets
silently reshaped by an upgrade. `side="center"` avoids the same collision the
same way, with its own --sheet-center-* tokens. A regression test sets
--sheet-width on a bottom sheet and asserts it stays edge-to-edge.

Two defects the acceptance tests found, both fixed here:

The documented recipe overflowed a phone. A 560px cap plus 1px borders measures
562px on a 320px-wide viewport, because the panel is content-box like
`side="center"` is. Changing that rule outright would shift every existing
top/bottom sheet that sets --sheet-border by a pixel, so box-sizing became an
opt-in token and the documented recipe uses `min(560px, 100vw)` with
`border-box` -- verified at 320px, where the panel fits exactly.

Escape did not return focus to the trigger. The scroll-lock action moved focus
into the panel on open but restored nothing on close, so dismissing a sheet
from the keyboard dropped focus to `&lt;body&gt;`. It now restores the previously
focused element, and only when focus is still inside the sheet or on `&lt;body&gt;`
-- so a consumer who deliberately moves focus elsewhere while closing is not
overridden.

Both additive: a consumer setting neither token keeps today's full-bleed
rendering exactly, which four of the tests assert.

The top-sheet test selects its trigger by test id rather than the demo page's
button copy, which is prose and free to change without the test being wrong.

Closes #572

Verified on this commit: lint 0, check 0, unit 0, build 0, integration 0.
11 Playwright cases covering the cap, real centring (equal AND non-zero side
gaps, since equal alone passes on a full-bleed panel), bottom-edge anchoring,
all four borders, the 320px fit, asymmetric top insets with a responsive
max-width, focus trap, body scroll lock, Escape focus restoration and
outside-click dismissal. Transitions are awaited through the Web Animations API
rather than a fixed sleep.

-
feat(sheet): let top/bottom panels be width-capped and centred ([21f3975](https://github.com/juspay/svelte-ui-components/commit/21f397587c36a46d08089d9dc829212e55a10367))

## [4.13.0](https://github.com/juspay/svelte-ui-components/compare/4.13.0..4.12.0) - 9 September 2026

Snippet coupled two separable things: the copy-and-flash behaviour (clipboard
call, `copied` flag, reset timer, unmount cleanup) and the presentation (a
`&lt;code&gt;` box with a `$`-style prompt). A consumer who wanted "copy this value"
beside arbitrary content -- a hostname in a settings row, a token, a URL --
could not take the first without the second, so the logic got hand-rolled
outside the library. That is exactly how #530's timer-safety work fails to
reach the surfaces that need it most.

const copy = createCopyState({ copyResetMs: 1500 });
onDestroy(copy.destroy);

Option 2 from the issue rather than a `bare`/`showBox` prop: extraction
composes with any presentation, where a flag only removes one. Snippet now runs
on the same state machine it exports, so the two cannot drift.

Options are read at copy time rather than captured at creation, so reactive
callers pass getters -- which is how Snippet forwards its own props.

Seven defects found by writing the tests against the implementation rather
than around it, each reproduced before it was fixed:

- A clipboard promise that settles after destroy set state on a torn-down
owner, fired `oncopy` and armed a timer that outlived the component.
- `copy()` after destroy still wrote to the clipboard.
- A throwing `oncopy` rejected the returned promise and skipped the feedback
reset, so the control stuck on "Copied!" forever.
- Overlapping writes needed a defined contract: they are acknowledged in
completion order, each successful completion restarts the single timer, and a
failed write neither starts nor extends feedback an earlier success is still
showing.
- A non-numeric `copyResetMs` reached setTimeout. The type says `number`, but
plain-JS and web-component callers are not bound by it, and `?? DEFAULT` only
substitutes for null/undefined -- so NaN arrived as NaN, which setTimeout
coerces to 0 and fires immediately, making the feedback vanish before it was
seen. Anything that is not a finite number &gt;= 0 now falls back to the default.
- A throwing `copyResetMs` getter left `copied` stuck true forever: the throw
escaped after the flag was set but before the timer was armed. The delay is
resolved first, so there is no window where one exists without the other.
- Snippet's live region was inside the button and conditionally rendered. A
live region only announces when it is already in the DOM and its TEXT
changes; inserting element and text together is what most screen-reader and
browser pairs miss. A persistent, visually hidden `role="status"` sibling now
carries the announcement while the visible label still swaps in the button.

The demo had a real accessibility bug, caught in review: `ariaLabel="Copy host"`
overrode the visible label, so a screen-reader user heard "Copy host" while the
button read "Copied!" (WCAG 2.5.3), and the state change announced nothing. The
example now lets the visible text be the accessible name, and the docs name the
caveat that a live region inside a button is not announced reliably by every
screen-reader/browser pair, with the sibling `role="status"` fallback spelled
out. createCopyState still injects no DOM: a state machine that quietly added a
live region would reintroduce the coupling this removes.

docs/Snippet.md also records the entry-point contract raised in review -- the
`./wc` entry registers custom elements and exports no utilities, so this is
imported from the main entry, as `renderMarkdown` already is.

Two further accessibility defects, both found in review:

- Snippet's Button always carried `ariaLabel="Copy to clipboard"`, so once the
visible label swapped to "Copied!" the accessible name still said "Copy to
clipboard" -- WCAG 2.5.3, Label in Name. The label is now supplied only while
the button is icon-only and has no visible text of its own.
- The demo modelled the live-region pattern the docs warn against, with
aria-live inside the button. It now uses the persistent sibling region the
docs recommend and Snippet itself uses.

Closes #574

Verified on this commit: lint 0, check 0, unit 0, build 0, integration 0.
25 copy-state cases and 6 Playwright cases; the browser tests assert the
accessible name changes from "Copy" to "Copied!" rather than that a class
toggled.

-
feat(snippet): extract the copy affordance as createCopyState ([756408b](https://github.com/juspay/svelte-ui-components/commit/756408bf5bc5d24d268de00f919add59e42aaf14))

## [4.12.0](https://github.com/juspay/svelte-ui-components/compare/4.12.0..4.11.5) - 9 September 2026

`sanitize` could narrow which markdown-GENERATED tags render, but had no effect
at all on raw HTML typed literally into the source: `html()` returned
`escapeHtml(token.text)` with no gate, so `allowedTags: []` behaved identically
with and without it and a literal `&lt;script&gt;alert(1)&lt;/script&gt;` still rendered as
visible escaped tag text.

Escaping is the right safety default and stays the default. The gap is that
"escape it" and "drop it" are different products and only one was expressible,
so a surface that wanted raw HTML removed had to pre-mangle the source with its
own regex before it ever reached the component -- which is what TARA does, and
why it cannot retire that workaround in favour of `sanitize`.

sanitize={{ rawHtml: 'strip' }}

Strip removes tags, attributes, declarations and comments while KEEPING their
text, which is what #573 asked for:

a &lt;b&gt;bold&lt;/b&gt; word                    -&gt; a bold word
&lt;div&gt;hello &lt;em&gt;world&lt;/em&gt;&lt;/div&gt;       -&gt; hello world
&lt;div title="a &gt; b"&gt;visible&lt;/div&gt;      -&gt; visible
&lt;div&gt;before&lt;!-- hidden --&gt;after&lt;/div&gt; -&gt; beforeafter
&lt;div&gt;fish &amp; chips &#60;3&lt;/div&gt;    -&gt; fish &amp; chips &lt;3
&lt;script&gt;alert(1)&lt;/script&gt;             -&gt; alert(1), as text

An earlier revision of this branch dropped block-level tokens whole, because
marked hands the renderer the entire raw block as one string. That was my
decision rather than the issue's, and it was the wrong one to make silently:
`&lt;div&gt;hello&lt;/div&gt;` losing the word "hello" is data loss a consumer cannot see
happening. Each raw token is now parsed with parse5 -- an inert, DOM-free
parser, so SSR and browser render identically -- and its text nodes are kept.

Quoted `&gt;` inside an attribute, entity references, unclosed tags and raw-text
elements are exactly the cases a regex gets wrong, which is why this is a real
parser rather than a substitution. Every retained text node is escaped on the
way out, so encoded markup cannot re-enter as markup: a test asserts
`&lt;div&gt;&lt;img src=x onerror=alert(1)&gt;&lt;/div&gt;` yields `&lt;img` and no `&lt;img`.
Script and style contents survive as visible text and are never executed.

Purely additive: without the option, output is byte-for-byte what it was. Four
of the new tests assert exactly that and pass on the pre-change code. Fenced
code is untouched (a code block is not a raw-HTML token) and prose containing
bare angle brackets still escapes to a visible `&lt;` -- a strip that reached it
would silently eat arithmetic out of a sentence.

`renderMarkdown` caches a Marked instance per resolved option set, so the mode
joins that cache key; without it the first render through a given source would
have decided disposal for every later one. An unrecognised runtime value
degrades to escaping rather than throwing, matching how `narrow` and
`resolveTagAllowList` already treat input from plain-JS and web-component
callers.

Every doc claim this makes false is corrected rather than left standing: the
overview's "no way to opt out", the `allowedTags` note, the security-model
bullet, the `markdown` prop description and the `rawHtml` docstring.

parse5 becomes a runtime dependency of the pipeline. The web component needs no
change: it already declares `sanitize` as an Object and passes it through whole.

A &lt;template&gt;'s children live in a separate `content` fragment rather than in
childNodes, so walking childNodes alone lost their text. Handled explicitly,
with tests for a lone template and one nested in a div.

parse5 is `^8.0.1` rather than a pinned 8.0.0: the lockfile already carried
8.0.1 transitively, so pinning the older patch installed two copies of the
same parser for no benefit.

Closes #573

Verified on this commit: lint 0, check 0, unit 0, build 0, integration 0.
940 unit tests (45 over the markdown pipeline, 10 of them new for these cases)
and 635 functional tests with 1 pre-existing skip, including 5 recorded
Playwright cases for this feature reviewed frame-by-frame rather than assumed.

-
feat(markdown-text): let sanitize strip raw HTML instead of escaping it ([c242972](https://github.com/juspay/svelte-ui-components/commit/c2429727b55e0e4fc9777d488ad952c9f2f053d7))

## [4.11.5](https://github.com/juspay/svelte-ui-components/compare/4.11.5..4.11.4) - 8 September 2026

Dependabot's kit 2.63.1 -&gt; 2.70 bump (#584) fails `check` with 28 errors that
name no cause:

Cannot find name 'node:fs'.
Cannot find name 'process'.
Property 'dirname' does not exist on type 'ImportMeta'.

@types/node is declared, locked and installed throughout. It simply stops
resolving, on a bump that touches no source file.

The cause is a one-line difference in a file nobody wrote. tsconfig.json
extends ./.svelte-kit/tsconfig.json, which SvelteKit GENERATES, and kit 2.63
emitted `types: ["node"]` into it while 2.70 does not:

"target": "esnext",
-"types": ["node"]

The root config was the only place in the repo relying on that injection. The
four tsconfigs under scripts/ already declare `types` explicitly and were
unaffected; tsconfig.wc.json sets its own. So the fix is not a workaround for
the bump -- it brings the one outlier in line with the convention the rest of
the repo already follows, and makes type resolution here independent of what a
generated file happens to contain.

Verified as a controlled experiment rather than inferred: at kit 2.70.3 with
the line absent, svelte-check reports 28 errors; with the line present and
nothing else changed, 0. Bumped to 2.70.3 rather than Dependabot's 2.70.2,
since it is the current patch and carries the same advisory fix.

A regression test comes with it. The line looks redundant beside a generated
config that used to supply it, which is exactly what makes it easy to delete,
and deleting it costs an investigation: this one cost two, once here when kit
was excluded from #582 and once on Dependabot's own PR. The test turns that
deletion into a failure that names the cause instead of a wall of
unresolved-global errors that names nothing.

Not in scope: svelte-check also warns that `moduleResolution: "Node"` (node10)
is deprecated and stops working in TypeScript 7. That is pre-existing, is not
caused by this bump, and bundling it would blur what this commit proves.

Closes #584

Verified: lint 0, check 0, unit 0, build 0, integration 0.

-
fix(deps): declare node types so SvelteKit 2.70 can be adopted ([14ff602](https://github.com/juspay/svelte-ui-components/commit/14ff6027efab55bcc9f479267536b2ab5dcb3138))

## [4.11.4](https://github.com/juspay/svelte-ui-components/compare/4.11.4..4.11.3) - 8 September 2026

#414 item 1 asks for sm/md/lg trigger sizes. Lighthouse hand-rolled a
light-theme-only `36px !important` in shopify.css rather than do it, which is the
evidence the gap is real.

But the gap is not capability. `--select-trigger-min-height`,
`--select-trigger-padding` and `--select-font-size` are already themeable, so
sizing works on the shipped library with no code at all -- a consumer just has to
know the three variables move together. That is a documentation gap, and it is
fixed here with documentation.

.select-sm { --select-trigger-min-height: 32px; ... }
&lt;Select {items} classes="select-sm" /&gt;

Measured against the unmodified component rather than asserted:

.select-sm   32px min-height   4px 10px padding   13px font
default      40px              8px 12px           14px
.select-lg   48px             12px 14px           15px

A first attempt at this shipped a typed `size` prop instead (PR #585, closed
unmerged). It cost a SelectSize type, a selectSize.ts resolver, a unit-test file, a
reflected web-component attribute, a prop-parity entry and an internal
`--_select-size-*` CSS layer -- to deliver three numbers a consumer can already
set, and to version-lock a scale that ought to belong to the application. Closing
it was the right call.

The counter-argument deserves recording, because this repo's own history supports
it: docs/Pill.md documents "Theming with Classes", and #520 later promoted exactly
that pattern to a `tone` prop, because a hand-rolled class per call site was worse.
The distinction taken here is that `tone` is semantic and design-system-governed,
while trigger geometry is not -- a consumer who wants a 36px trigger should not
need us to ship a `size` value for it.

The docs make the actual trap explicit, since it is what produced the `!important`
in the first place: setting `min-height` alone leaves the padding and label at
their default scale, so the control looks wrong and the next move is to fight the
computed property. Set all three, or none.

No component, demo, test or visual baseline is touched. #414 items 2-4 (error
state, trigger clear button, pressed state) and #415 remain open and are
unaffected -- those are real behaviour rather than token bundles, and will need
actual props.

Verified: lint 0, check 0, build 0, 919 unit. The documented values were confirmed
by applying the recipe to the shipped component and reading the computed trigger
geometry back (32/40/48px min-height, rendering at 42/58/74px), then removing the
probe -- the numbers in the table are measurements, not intentions.

-
docs(select): document the trigger sizing recipe ([24f3981](https://github.com/juspay/svelte-ui-components/commit/24f3981c35856e8e3ba70318d2dc4e15d262521f))

## [4.11.3](https://github.com/juspay/svelte-ui-components/compare/4.11.3..4.11.2) - 8 September 2026

The descendant sanitizer stripped every href-like attribute not starting
with '#'. Brand marks encode their art as a pattern fill whose &lt;image
xlink:href&gt; carries a data:image/* payload — the payload IS the artwork,
so those logo icons rendered as valid but invisible SVGs (lighthouse
BZ-6079/6080: Modal header logos, marketing-channel table icons).

A data:image/* value cannot fetch (it carries its bytes), so allow it —
but only on image-rendering elements (&lt;image&gt;, &lt;feImage&gt;), where the
payload is rasterized with no script context. Everywhere else (&lt;use&gt;,
&lt;a&gt;, …) stays fragment-only, and javascript:/remote URLs stay stripped
on all elements. Media-type matching is case-insensitive, as MIME types
are. Addresses CodeRabbit's element-scoping and case-sensitivity findings.

Covered by the new spec (pattern art + use-fragment survive; data: on
&lt;use&gt;/&lt;a&gt;, remote, and javascript: hrefs stripped) plus the existing
allowlist/descendant suites — all green; the new spec fails against the
pre-fix predicate.

## [4.11.2](https://github.com/juspay/svelte-ui-components/compare/4.11.2..4.11.1) - 8 September 2026

Two things #466 asked for, plus a correction to the issue's own premise.

## The AI / Chat primitives section

The library ships a full chat surface -- Chat, ChatController, ChatMessage,
ChatMessageList, ChatComposer, ChatHeader, ChatSuggestions, ChatToolStatus,
ChatBubble, HITL, ThinkingIndicator, ToolCallLog, TaskList, TypewriterText,
AttachmentChipRow, MarkdownText, SoundKit -- and the roadmap had no AI or chat
section at all, so the next layer of answer-rendering primitives was invisible to
anyone reading it.

Added as a section of five: Sources, InlineCitation, Context, Checkpoint, Queue.
Each is marked explicitly as a proposal rather than a spec, needing its own issue
before implementation, so nobody reads the table as a commitment.

Recorded a naming collision while it is cheap to notice: the proposed `Context`
(context-window / token usage) is unrelated to the shipped `ContextMenu`
(right-click menu). If both ever ship, one needs renaming.

## The duplicate entry

Row 36 `Drawer` -- "Panel that slides in from a screen edge" -- was marked as not
built, while row 38 `Sheet` -- "Side panel sliding from left or right screen edge"
-- sat two rows below it marked shipped. They are the same component listed twice.
docs/Sheet.md opens "A panel component that slides in from any edge of the screen
(left, right, top, or bottom)", which is row 36's description verbatim.

Marked shipped and annotated "(ships as `Sheet`)" rather than deleted, so the
numbering that the rest of the file and the Summary depend on stays stable.

## Correcting the issue's premise

#466 lists Checkbox, Radio, Avatar, Combobox, Pagination, Menu, Sheet, Tabs,
Calendar and EmptyState as wrongly marked `:x:`. None of those carries an `:x:`
today -- they were corrected at some point after the issue was filed. The ten
entries still marked unbuilt are a different set (Feedback, Code Block,
Description, Entity, Error, Drawer, Show More, Material, Project Banner, Context
Card), and of those only Drawer is demonstrably already shipped.

I checked each of the ten against `src/lib/` rather than trusting the list. Two
others are arguable -- `Material` ("elevated surface with shadow and blur") is
close to `Card`, and `Project Banner` is close to `Banner` -- but neither is the
verbatim match Drawer/Sheet is, so both are left alone rather than resolved by my
own reading of a one-line description.

Summary counts are recomputed from the tables themselves, not adjusted by hand:
45 available, 14 to build, 59 total.

Closes #466.

Verified: lint 0, build 0, 919 unit. Documentation only; no component, demo or
test file is touched.

-
docs(roadmap): add the AI/chat primitives section and correct a duplicate entry ([eccaf0b](https://github.com/juspay/svelte-ui-components/commit/eccaf0b3663c415a7988b333d071520f71ec1544))

## [4.11.1](https://github.com/juspay/svelte-ui-components/compare/4.11.1..4.11.0) - 8 September 2026

Thirteen dependabot alerts were open. This clears eleven of them, including all
ten highs, by refreshing transitive resolutions inside their existing ranges. No
manifest change -- the lockfile alone moves.

fast-uri                 3.1.2  -&gt; 3.1.7   6 high
js-yaml                  4.2.0  -&gt; 4.3.2   2 high
postcss                  8.5.15 -&gt; 8.5.28  1 high + 1 medium
brace-expansion          5.0.6  -&gt; 5.0.9   1 high
postcss-selector-parser  7.1.1  -&gt; 7.1.6   1 low

(nanoid 3.3.12 -&gt; 3.3.18 comes along as a postcss transitive.)

Worth stating plainly, because it changes how urgent this was: every one of the
thirteen is `development` scope. The published package declares NO runtime
dependencies at all -- only peers (lottie-web, marked, svelte, type-decoder,
typescript), none of which appear in any advisory. So nothing vulnerable has ever
reached a consumer's node_modules. This is build-toolchain exposure, not shipped
exposure. Still worth fixing; not worth alarm.

## The two left open, and why

`cookie` (low, CVE-2024-47764) is pinned by SvelteKit, not by us. @sveltejs/kit
2.70.3 is the current latest and STILL declares `cookie: ^0.6.0`, so there is no
version to upgrade to. Forcing a pnpm override against kit's own declared range,
to clear one low-severity dev-only advisory in a project that ships no server and
reads no cookies, is a worse trade than the advisory. Left deliberately; it
resolves when upstream moves.

`@sveltejs/kit` (medium, needs 2.69.1) is deliberately NOT bundled here, because
2.70.3 breaks `pnpm check` with 28 errors -- `Cannot find name 'node:fs'`,
`'process'`, and friends across tests/ and scripts/. The cause is structural
rather than incidental: `tsconfig.json` extends `.svelte-kit/tsconfig.json`, which
kit GENERATES, so the upgrade changes type resolution underneath the repo's own
config.

That was isolated rather than assumed. With kit pinned back to 2.63.1 and all six
transitive bumps kept, `check` returns 0 -- so the bumps are provably not the
cause, and this change is safe to land on its own. The kit upgrade needs its own
PR that actually fixes the type resolution, and folding a broken `check` into a
security fix to make one number go down would be the wrong trade.

Verified: lint 0, check 0, build 0, 919 unit, 629 Playwright functional, 93 visual
with 1 skipped. The visual run is not ceremony here -- postcss processes every
stylesheet in the library, and a CSS-processor bump is exactly the kind of change
that moves rendering by a pixel without touching a line of source.

## [4.11.0](https://github.com/juspay/svelte-ui-components/compare/4.11.0..4.10.5) - 8 September 2026

Pill's root is a non-interactive `&lt;div&gt;`, with a synthetic `role="button"` /
`tabindex="0"` / keydown shim bolted on when `onclick` is supplied. That covers a
plain click target, but it cannot express a chip that is a real control -- a
disclosure chip owning `aria-expanded`, or a toggle chip owning `aria-pressed`.
This is why ToolCallLog kept bespoke `&lt;button&gt;` chips instead of composing Pill,
recorded in its own docs as a deliberate deviation.

`as="button"` renders a real `&lt;button type="button"&gt;` root, so focus, activation
and announcement come from the platform. `ariaExpanded` and `ariaPressed` are
forwarded, and applied only when the pill actually is a control -- a button root,
or a div with `onclick` -- since both attributes are meaningless on a label.

With a button root Pill deliberately emits NO `role` and NO `tabindex`, and
registers no keydown handler. Adding them on top of native semantics would
duplicate the platform's own activation: Enter would fire the handler twice.

`as` defaults to `'div'`, so every existing consumer renders byte-for-byte as
before. Naming follows `Card`, which already types its root override as
`as?: 'div' | 'a' | 'figure'`.

Three things this surfaced that are worth stating rather than burying.

**A button may not contain another button.** A dismissible pill is inherently two
controls, so `as="button"` with `dismissible` cannot be honoured. Rather than emit
invalid markup it degrades to the div root -- the same graceful-degradation rule
Card applies to `as="a"` with no `href`. Asserted, including that the resulting
subtree contains exactly one button.

**`disabled` stays `aria-disabled`, not the native attribute.** A natively
disabled button leaves the tab order entirely, so a keyboard user never reaches it
and never learns it is disabled. Keeping `aria-disabled` matches the div root and
keeps the chip discoverable while the handlers stay inert.

**Opting into better semantics must not restyle the chip**, and my first attempt
did. A native button arrives with user-agent styling a div never had, so I
neutralised it with `font: inherit` -- which is a shorthand that also resets
`line-height`, and `button.pill` outranks `.pill` on specificity. The result was a
button chip 30px tall against the identical div's 25px. The visual-parity test
caught it; the rule now touches only `margin`, `font-family` and `appearance`, and
carries a comment saying why `font: inherit` must not come back.

The web-component layer renames the two new props to `pillAriaExpanded` /
`pillAriaPressed`, exactly as it already renames `title` to `pillTitle`: ARIAMixin
reflects `ariaExpanded` and `ariaPressed` as accessors on every Element, so
declaring them would replace the platform's own. The prop-parity guard caught this
before it shipped, which is what it is for. The attributes are unchanged --
`&lt;sui-pill as="button" aria-expanded="true"&gt;` works as written.

The review caught a real defect that this change itself introduced, and it is
worth recording rather than folding in quietly.

`aria-disabled` was gated on `interactive` -- i.e. on an `onclick` being supplied
-- while `aria-expanded` and `aria-pressed` were correctly gated on
`exposesControlState`. A button root is a real, focusable control whether or not a
handler was passed, so `&lt;Pill as="button" disabled text="X" /&gt;` rendered a
focusable native `&lt;button&gt;` carrying neither `disabled` nor `aria-disabled`: a
keyboard user could land on it with nothing announcing it was inert.

This PR is what created that. Before it, the same props rendered a non-focusable
`&lt;div&gt;` nobody could tab to, so the missing attribute cost nothing.

The tests here missed it because every `as="button"` fixture had an `onclick`.
The one shape that breaks is the one that was never rendered. Fixed by gating on
`exposesControlState`, with a demo fixture that carries no handler and a test that
fails without the fix (`Expected "true", Received ""`). The `exposesControlState`
declaration now says why it must not be re-tightened onto `onclick`.

The docs are corrected by the same change rather than merely clarified: a button
root emits `aria-disabled` regardless of `onclick`, a div root only once an
`onclick` makes it a control.

Closes #469.

The `pill.png` visual baseline is regenerated, because the demo page gained a
section for these fixtures. The baseline was NOT updated blind: the failing
comparison was inspected first (980x1219 -&gt; 980x1406, 3011 differing pixels), and
the diff image confirms every pixel above the new section is unchanged, so the
update records the addition rather than blessing a regression.

Verified: lint 0, check 0, build 0, 919 unit (including the wc prop-parity guard),
31 Playwright across the full Pill surface -- new interactive-root tests plus the
pre-existing attrs, dismiss-colour, line-height and EmptyState-pill specs -- 605
full functional, and 93 visual with 1 skipped.
Red-green confirmed by disabling the button root and watching the root-element
assertion fail while the rest held.

-
feat(pill): render a real button root for interactive chips ([a581f1e](https://github.com/juspay/svelte-ui-components/commit/a581f1e5a2b0ddeb2340ca24318d695049e4c58e))

## [4.10.5](https://github.com/juspay/svelte-ui-components/compare/4.10.5..4.10.4) - 8 September 2026

Two components in this library reveal text progressively, and only one of them
answered the reader's motion preference.

`ChatController` bypasses its drain loop entirely when `prefers-reduced-motion:
reduce` is set. `TypewriterText` -- which exists to do the same job, and whose own
tagline is "reveals text one character at a time, the way a streaming model answer
reads" -- had no such handling at all. So the same OS setting silenced the reveal
in a chat bubble and left it running in a message body rendered inside that very
bubble, which is a supported composition: `Chat`'s `messageBody` snippet.

Typing IS the animation here, so honouring the setting means suppressing the
reveal itself rather than a transition around it. Under `reduce`, text is now
disclosed as it arrives; `speed`, `variableDelay` and `resolveDelay` are not
consulted. `onprogress` still fires, once per disclosure instead of once per
character -- the same contract the existing `isStreaming: false` bulk path
already had.

The predicate moves to `src/lib/utils.ts` and both implementations import it,
rather than a second hand-written copy. That is the point: a duplicated
reduced-motion check is exactly how the two reveals drifted apart in the first
place. `lockBodyScroll` set the precedent for a shared browser-level concern.
It is not exported from the public index -- this is a fix, not new API.

`revealRemainingText()` is extracted from the `isStreaming: false` effect, which
already did precisely this, so the reduced-motion path and the end-of-stream path
are now one implementation rather than two that must be kept in agreement.

Verified with a real red-green cycle, not a test written after the fact:

guard disabled -&gt; reduce test FAILS (38 mutations, one per character)
control test PASSES
guard enabled  -&gt; both PASS

The control is deliberate. Without it, `mutations === 1` would also pass if the
reveal were broken outright or the observer never attached, so it proves the
measurement distinguishes the two states rather than always reporting "instant".

One trap worth recording, since it cost a wrong diagnosis: the idiomatic
`test.use({ reducedMotion: 'reduce' })` does NOT reach the page under this
config -- `matchMedia(...).matches` stays false, so the test renders an
un-emulated page and fails for a reason unrelated to the component. The test
uses `page.emulateMedia()` and asserts the emulation actually landed before
asserting anything about the reveal.

Docs: both pages now warn against the double-reveal that combining
`typewriter: true` with a `TypewriterText` `messageBody` produces -- the
controller is already growing `msg.content` character by character, so
`TypewriterText` re-types each increment on its own cadence. Cross-links use
plain backticked names, not relative `.md` links: those resolve to
`/components/&lt;name&gt;.md` and fail the prerender build outright.

## Review follow-ups

Three findings, all addressed; one of them turned out not to be a defect.

The review flagged as MAJOR that the reduced-motion check is "not reactive to
media-query changes" -- that a reveal already in flight would keep typing until
the text changed or completed, and that a `matchMedia` subscription was needed.

That is not what happens, and the review's own second suggestion is what proves
it. `typeNextCharacter()` re-enters through its own `setTimeout` chain and
re-reads the preference at the top of every call, so a mid-stream switch is
picked up on the very next character -- one `speed` interval, 20ms on the test
fixture. The suggested mid-stream test is now written, and it discriminates
exactly this:

per-call check (shipped)   3 mutations after the toggle
mount-only check           27 mutations -- typing continues

The other two tests pass under both, so this new one covers precisely the gap the
review was worried about. A subscription would buy nothing here and would add a
listener to unregister.

The MINOR finding was correct and is fixed: the growth `$effect` cleared
`timeoutId` without resetting it to `null`, which is inconsistent with
`revealRemainingText()` and `onDestroy()` and can mislead a reader about whether a
timer is live.

The mid-stream test needed two revisions to be trustworthy rather than merely
green. A first bound of `&lt;= 2` was pinned to an observed number and failed at 3.
A scaled bound then failed its own meaningfulness guard, because the default poll
cadence let 57 of 74 characters type before it first reported. The bound is now
absolute, because the two behaviours differ in kind -- disclosing costs one
mutation plus the CDP round-trip regardless of how much text remains, whereas
typing costs one per character -- and the poll uses a 10ms interval so the toggle
lands early. Stable across 6 repeats.

Closes #465 (partly -- the ~114 LOC of duplicated reveal logic remains; this
closes the behavioural divergence and the documented failure mode).

Verified: lint 0, check 0, 919 unit, and all 18 Playwright tests across
typewriter pacing, resolveDelay, reduced motion and ChatMessage typewriter.

-
fix(typewriter): honour prefers-reduced-motion, matching ChatController ([c34b93f](https://github.com/juspay/svelte-ui-components/commit/c34b93f2c32fff159e9a225aa1b93b7b1062fe38))
-
docs(pill): document the dark-theme recipe, and stop the demo silently killing tone ([1587358](https://github.com/juspay/svelte-ui-components/commit/1587358f03a2df10eedc43d0eb5c339eb310d9d7))
-
fix(release): abort a release whose build is already stale, and clear the MCP advisories ([a3dcc92](https://github.com/juspay/svelte-ui-components/commit/a3dcc920415f856ade3481f90d7bf3877efe15dc))
-
fix(mcp): declare the repository so provenance can be verified ([7b65816](https://github.com/juspay/svelte-ui-components/commit/7b65816606d83a3dad728b24f0e37cec7d7fa2bd))

## [4.10.4](https://github.com/juspay/svelte-ui-components/compare/4.10.4..4.10.3) - 7 September 2026

role and aria-label set on &lt;sui-modal&gt; land on the custom-element host --
the ARIAMixin accessors every element already has -- not on
.modal-content, the panel two levels inside the shadow tree that
actually carries aria-modal and the accessible name. The host wraps the
whole full-screen overlay, so the attribute looks wired and isn't:
assistive tech finds an unnamed, unroled panel.

Add modalAriaLabel/modalRole (attributes modal-aria-label/modal-role),
the same prefixed-alias pattern Toggle.wc.svelte already uses for
inputAriaLabel, forwarded to the inner Modal's ariaLabel/role. Purely
additive: a consumer setting neither alias sees the panel exactly as
before, and the host's own role/aria-label are untouched.

Separate from other work on this branch because it's an unrelated
web-component wrapper fix, not part of the same change.

The props table now points at the two wc-only aliases, which a reader
scanning it would otherwise miss, and a fourth spec pins the additive
guarantee directly: role/aria-label set on the host stay on the host and
still do not reach the panel. That is the trap the aliases exist for, and
asserting it makes the no-op claim testable rather than stated.

-
fix(sheet): name the dismissible overlay and restore the panel's focus ring ([6162f5f](https://github.com/juspay/svelte-ui-components/commit/6162f5f1fa661be1b08e4baf294f56bc2f5cf86f))
-
fix(accordion): expanded panel keeps zero height inside a grid parent ([4ba6957](https://github.com/juspay/svelte-ui-components/commit/4ba6957ad2691c2ff7d8d66ad07ae9adc0d2ee60))
-
feat(modal): forward aria-label and role to sui-modal's content panel ([754694c](https://github.com/juspay/svelte-ui-components/commit/754694cf563aee87eedc68be7b3403b69386a710))
-
feat(pill): let a consumer put arbitrary attributes on the root ([d4c8a91](https://github.com/juspay/svelte-ui-components/commit/d4c8a914ca04cf88570bf239a8097bb429413336))
-
docs(card): stop documenting figcaption inside as="figure" as valid ([c6f0382](https://github.com/juspay/svelte-ui-components/commit/c6f0382bba13856d66441a7d97fb63706f1280ba))

## [4.10.3](https://github.com/juspay/svelte-ui-components/compare/4.10.3..4.10.2) - 7 September 2026

#565 built `HOST_EVENT_HANDLER_PROPS` by walking `HTMLElement.prototype`'s chain
in Chromium and recording every `on*` name it found: 110. Four are missing from
that number, because `ontouchstart`, `ontouchend`, `ontouchmove` and
`ontouchcancel` are only defined when the browser reports touch support, and the
context it was enumerated in did not:

without touch -&gt; []
with touch    -&gt; ontouchstart, ontouchend, ontouchmove, ontouchcancel

So the guard shipped in 4.10.2 with a hole in exactly the shape it was written
to close, and the hole was already occupied: `Button.wc.svelte` declares
`ontouchstart` and `ontouchend`, both real host accessors on every touch-capable
browser, and neither was recorded. Widening the set to 114 surfaces them
immediately, and they join the recorded list at 93.

The lesson is the one the enumeration was supposed to embody. Asking the browser
beats reasoning about the spec only if the browser is configured like the ones
consumers use; a headless desktop context is not. Playwright's `hasTouch: true`
is the difference, and the comment now says so, because the next person to
re-enumerate will otherwise reproduce the same 110.

Nothing is renamed. This is still a recorded debt that a major has to clear, and
the two touch declarations are recorded rather than fixed for the same reason as
the other 91.

Verified: adding `ontouchmove` to a wrapper that did not have it now fails by
name, where before the widening it would have passed silently — that is the
specific hole this closes. lint 0, `pnpm check` 0 errors over both configs, 915
unit.

-
fix(release): publish the MCP package before writing its release landmark ([1811375](https://github.com/juspay/svelte-ui-components/commit/1811375479a639afa072ee475a49e2b9b0ef0ec8))
-
build(deps): bump body-parser ([5a42c2c](https://github.com/juspay/svelte-ui-components/commit/5a42c2c91889a20feeffa7acc4e8508c669387ac))
-
fix(wc): enumerate host event handlers with touch support, catching four it missed ([69958f7](https://github.com/juspay/svelte-ui-components/commit/69958f7d4da0b739211ff0d483a327eefa6609a3))

## [4.10.2](https://github.com/juspay/svelte-ui-components/compare/4.10.2..4.10.1) - 7 September 2026

Follow-up to a review finding on #560, which flagged `onclick` on
SplitButton.wc.svelte as a host-accessor collision. Declining it there was
right — that PR added one line to the file and `onclick` was pre-existing — but
the finding itself was sound, and larger than the one prop it named.

The reserved set is the platform's whole list of event-handler accessors: every
`on*` own-property name reachable by walking `HTMLElement.prototype`'s chain in
Chromium, 110 of them through Element, Node and EventTarget. Enumerated rather
than curated, which is the same "ask the browser" method the ARIAMixin list was
built with, and why `onselect` is included (a genuine host accessor) while
`onopen`, `ondismiss`, `onretry` and the library's other 80-odd bespoke handler
names are not: they collide with nothing.

The first version of this listed only the 25 names some wrapper currently
declares. That reads as thorough and is not — a guard built from present usage
cannot fail on a name nobody has used yet, so a wrapper adding `oncontextmenu`
tomorrow would have walked straight past the check whose entire job is catching
that. Caught in review before merge.

Of those 110, 25 are declared somewhere, accounting for 91 declarations across
the 86 wrappers. Each one replaces the host's own accessor, so
`element.onclick = fn` sets the component prop instead of registering a DOM
handler. On `sui-checkbox` and `sui-toggle`
that is not merely a shadowed accessor but a changed signature: their `onclick`
is typed `(checked: boolean) =&gt; void`, so the assignment is called with a
boolean where every other element in the document hands back a MouseEvent.

Two things are unaffected, and the note in the README says so rather than
overstating the problem: the inline attribute never used this accessor, so
`&lt;sui-button onclick="..."&gt;` is unchanged, and `addEventListener` is untouched.

Nothing is renamed here. Renaming is a breaking change to every element's
JavaScript API and the set has to move at once, at a major — the same reasoning
that held the `aria*` collisions until 4.0.0. What this does is stop the debt
growing: the 91 are recorded, a wrapper that declares a ninety-second fails, and
one that gets fixed has to be deleted from the list rather than quietly
re-added.

Deliberately a separate list from HOST_RESERVED_PROPS rather than an addition to
it. That set is *excluded* from the parity requirement, so folding these in
would have stopped a wrapper that simply forgot to declare `onclick` from being
reported missing — masking the exact class of gap this suite exists to catch.
Confirmed rather than assumed: removing `onclick` from Avatar.wc.svelte fails
both the new "delete from KNOWN_HOST_EVENT_HANDLER_DECLARATIONS" assertion and
the original "Avatar.wc.svelte is missing: onclick", so parity is intact.

Adding `onblur` to a wrapper that did not have it fails the new guard by name,
and so does `oncontextmenu` — one of the names the first version would have
missed, which is the specific hole the widened set closes.

Verified: lint 0, `pnpm check` 0 errors over both configs, 915 unit. No runtime
code is touched — the change is the parity script, its tests, and the README.

-
test(wc): record the 91 wrapper props that shadow native event handlers ([3d16f17](https://github.com/juspay/svelte-ui-components/commit/3d16f17839f8a6403b5d8db81f9991c1302d51b9))

## [4.10.1](https://github.com/juspay/svelte-ui-components/compare/4.10.1..4.10.0) - 7 September 2026

An accessibility-tree sweep over 87 Lighthouse routes — Chrome's own AX tree, the tree a
screen reader consumes — reported control-has-no-accessible-name against three shapes in
this library. All three are fixed here, along with two further instances of the same
defect that the sweep could not reach.

Checkbox set aria-label on its role="checkbox" box only when `text` was empty, so a
checkbox showing a visible label exposed an unnamed node. The visible text is a sibling
span, and the wrapping label does not name the box either — label/for names form
controls, not an element that merely carries a role. The box now takes the visible text
when there is any, an explicit ariaLabel only when there is none, and stays unnamed only
when there is neither.

That precedence is the point, and the first version of this fix had it backwards: it let
ariaLabel win over visible text, which WCAG 2.5.3 forbids. A control reading "Accept
terms" must carry that text in its accessible name, or a speech-input user is left saying
a name they cannot see. properties.ts had documented exactly this all along — "Ignored
when `text` is non-empty: a visible label must stay part of the accessible name (WCAG
2.5.3)" — so the implementation contradicted its own contract, and a test and a demo had
been written to assert the contradiction. All three now agree.

A blank ariaLabel is treated as absent rather than as an empty name, in Checkbox and in
SplitButton's triggerAriaLabel: `??` rejects only null and undefined, so an empty string
was passed through as aria-label="" and left the control unnamed, which is the bug both
of these exist to fix.

Table rendered a real, correctly named Button inside Menu's inert-trigger branch at three
call sites: the action-group row menu, the popup row menu, and the column header filter.
That branch wraps the snippet in a focusable role="button" whose aria-label resolves to
null, so each contributed two tab stops for one control and left the outer one nameless.
All three now set interactiveTrigger and spread the wiring Menu hands the snippet onto
the Button, which is the shape the docs pages already use. The header filter is a third
site the sweep never reached, since no audited route renders a filterable column.

SplitButton is the opposite case and needs the opposite fix. Its trigger snippet holds no
control — only a chevron — so Menu's inert branch is correct there; what was missing is
that Menu names that wrapper from triggerAriaLabel and SplitButton never passed one. The
trigger was therefore a focusable role="button" with no accessible name and no text to
fall back on. It gains an optional triggerAriaLabel, defaulting to `More &lt;text&gt; options`
so it stays distinct from the primary button beside it, and the custom element exposes it
as trigger-aria-label.

Tests assert the computed accessible name rather than the label text, because the old
behaviour passes any test that reads the visible text, and count focusable descendants
rather than looking for the Button, because the old shape passes any test that only looks
for the Button. Negative controls, run with the tests kept and each fix reverted in turn:
8 of 9 fail for Checkbox and Table, 3 of 4 for SplitButton. In both cases the test that
still passes is the behaviour the old code already had right — the no-visible-text
checkbox, and the menu still opening — which is what makes the failing ones meaningful.

The page-wide sweep asserts the computed accessible name rather than the presence of
aria-label or aria-labelledby. An aria-labelledby pointing at an id that does not exist
is a non-null attribute and an unnamed control, so the attribute check would have
reported the page clean in precisely the case the sweep exists to catch.

Docs: SplitButton.md gains triggerAriaLabel and its default naming behaviour, and
Menu.md's props table gains interactiveTrigger and usePortal, which were reachable props
with no row.

The checkbox and split-button visual baselines are regenerated, in the pinned container,
because both demo pages gained sections. The diffs are additive only — every control that
existed before is byte-identical.

Closes #553
Closes #554

-
fix(a11y): name every control that Menu and Checkbox left anonymous ([f576063](https://github.com/juspay/svelte-ui-components/commit/f576063211ea9eed14a22c3ec09f3bee1824dfb7))

## [4.10.0](https://github.com/juspay/svelte-ui-components/compare/4.10.0..4.9.2) - 7 September 2026

Eight Playwright specs covering the keyboard and ARIA contracts of
Accordion, Choicebox, CommandMenu, ContextMenu, Pagination, Radio, Slider
and Stepper — written against the WAI-ARIA pattern each component claims
to implement, rather than against its markup.

Defects the specs found, fixed here:

- ContextMenu never restored focus. Closing by Escape or by selecting an
item left focus on &lt;body&gt;, so a keyboard user lost their place. It now
captures what had focus when the menu opened and returns focus there —
but only when nothing else has claimed it. Closing by clicking a
focusable element outside means the browser has already moved focus
there, and pulling it back would fight the user.
- Slider had no way to carry an accessible name: reachable by Tab and
announced as nothing. `962f218` reached the same conclusion from the
MediaPlayer side and landed `ariaLabel` first, independently choosing
the same `sliderAriaLabel` rename on the custom element for the same
host-collision reason. This adds `ariaLabelledby` alongside it, for the
case where the name is already on screen — the pairing Toggle already
has.
- CommandMenu's ARIA references were not instance-scoped, so two menus
mounted at once pointed at each other's listbox. Ids derive from
`$props.id()`.
- Stepper built `aria-labelledby` from the step index alone, so two
Steppers on one page collided and a step could be named after a
different Stepper's label. Also per-instance now.

Review findings from the first revision, each addressed:

- CommandMenu's Tab handler pinned focus to the input. The input is the
only tab stop today, so pinning and cycling are equivalent — but it
would break silently the moment the dialog gained a second one. It now
cycles the actually-tabbable set. Writing that surfaced a bug of its
own, caught by the existing test: the options are real &lt;button&gt;s held
out of the tab order with tabindex="-1", so a `button:not([disabled])`
selector matched them anyway.
- `role="application"` sat on the container permanently. It tells a
screen reader to pass every keystroke through, which is right while a
menu owns the keyboard and wrong for the arbitrary consumer content
this wraps the rest of the time. Now scoped to while the menu is open.
- CommandMenu's `aria-expanded` was hard-coded true; it now tracks
whether the listbox has options.
- The ContextMenu demo target was a bare `tabindex="0"` div: a tab stop
that announced nothing and did nothing on Enter. It has a role, a
haspopup hint and keyboard activation.
- The Choicebox radio demo had no grouping, so three radios announced as
unrelated. Wrapped in a named `role="radiogroup"`. Roving focus across
siblings is still absent — Choicebox has no concept of a group — and
that remains the documented `test.fixme`.
- `openerElement` is `$state` for consistency with the surrounding
declarations.
- Slider's props were absent from the custom element. Added — as
`sliderAriaLabel` and `sliderAriaLabelledby`, because ARIAMixin defines
`ariaLabel` on every HTMLElement and declaring it would replace the
platform accessor. The repo's own parity guard caught that on the first
attempt: `new host-accessor overrides: Slider.wc.svelte:ariaLabel`.
The attributes are unchanged.
- docs/Slider.md documents both props and the element's renamed
properties.

One finding is declined on the evidence. `ariaLabel` was reported as
inconsistent with library convention; it is the convention — Badge,
Breadcrumb, Button, Checkbox, ChipInput, Combobox, Gauge, Progress,
Toggle and five others already use it, and Toggle already pairs it with
`ariaLabelledby`.

One gap is recorded rather than fixed. Choicebox in `mode="radio"` gives
each instance `role="radio"` but nothing groups siblings, so the APG's
single-tab-stop-plus-roving-selection pattern does not hold. Fixing it
needs a grouping concept the component does not have, which is a feature
rather than a keyboard-handler fix. Left visible as `test.fixme` with the
reason inline.

Controls, since passing is not evidence a test can fail:

- Removing ContextMenu's focus restoration fails exactly the two
restoration tests. Removing only the "has anything else claimed focus"
guard fails the click-outside test while the Escape test still passes,
which is the discrimination that matters.
- Removing Slider's aria-label fails four tests — the name assertion and
the three that locate the control by its accessible name.
- Every sabotage was reverted and the tree confirmed clean before the
final measurement.

Verified: lint 0, `pnpm check` 0 errors over both configs (876 files and
432 files), 845 unit, 541 Playwright with the one documented fixme
skipped, 93 visual. One baseline moved — context-menu, because the demo
gained a second focusable control — regenerated alone in the pinned
container and the whole suite re-run against it.

Second review round:

- `aria-labelledby` on `&lt;sui-slider&gt;` could never have worked. The element
is `shadow: 'open'`, and ARIA id references do not cross a shadow root,
so forwarding the caller's id left the slider with no accessible name
at all — the declared-but-inert failure the parity guard exists to
catch, in the very prop added to fix naming. The element now resolves
the reference against the host's own root and forwards the text as
`aria-label`, which is a string and crosses fine. Written as a failing
test first. The name is copied when it resolves rather than bound;
docs/Slider.md says so, and `ariaLabelledby` stays forwarded as an
inert fallback that Slider.svelte drops whenever aria-label is set.
- ContextMenu swallowed a quick Escape and then did the opposite of what
it asked for. Escape was handled only on the menu element, but for one
frame after the right-click the menu is open and focus has not moved
into it yet: the keystroke reached nothing, the menu stayed open, and
the pending frame then pulled focus into it. Escape is handled on the
document too now, and the opening frame is cancelled on close, so the
menu closes and focus stays where it was. Found by writing the test
below rather than by review.
- A new ContextMenu spec pins the case the others cannot see: focus
starts elsewhere, then the target is right-clicked. Review asked for
`event.target` over `document.activeElement` here; the browser focuses
a focusable right-click target itself, so the two are the same element
and the test passes as written.
- The Slider spec was named "Tab reaches the slider" and called
`focus()`, which succeeds on a control removed from the tab order — it
would have passed on the exact regression it is named for. It uses Tab
now: focus the slider, Shift+Tab away, Tab back. The first attempt
walked the tab order from the top of the document with a bound of 40
presses, which passed on macOS and failed on Linux — the demo sits
behind ~90 nav links, of 99 focusable elements on the page, so the
bound could not reach it there. Stepping back and forward asks the same
question without depending on how much site chrome renders.
- The Choicebox radios were located by test id, so the spec passed with
`role="radiogroup"` removed. Scoped through the named group.

Verification ran on Linux in the pinned Playwright image as well as
locally, because the first Tab test passed here and failed on CI: lint 0,
`pnpm check` 0 errors over both configs, 912 unit, the full functional
suite with the one documented fixme skipped, 93 visual. No baseline moved.

Both component fixes were checked against a control rather than assumed:
reverting the tab-order fix fails that spec and only that spec, and the
residual flakiness in the ContextMenu spec reproduces on the unmodified
component too, so it is the container's timing rather than anything here.

-
feat(a11y): keyboard and ARIA coverage for eight components, and the gaps it found ([93d22cb](https://github.com/juspay/svelte-ui-components/commit/93d22cb4c84217f0cc7c42a95af160eae99f54c9))

## [4.9.2](https://github.com/juspay/svelte-ui-components/compare/4.9.2..4.9.1) - 7 September 2026

A duplicated key is last-wins in JavaScript, so the object stays
structurally valid, every existing parity check still sees a complete
map, and the only symptom is that the earlier declaration's `attribute`
quietly does not exist at runtime. Nothing was looking for it.

Not hypothetical. Resolving a rebase where two branches had each added
`sliderAriaLabel` to `Slider.wc.svelte`, git's auto-merge kept both — two
entries for one prop whose `attribute` differed, one `aria-label` and one
`aria-labelledby`. It was caught by reading the merged file, which is not
a control, and a rebase is exactly where nobody reads the parts that
merged cleanly.

The check is over `WrapperParity.declared`, which is the raw array from
the parser. Everything downstream funnels it through `new Set(props)` for
lookups, and that is where the duplicate disappears.

Controls:

- Planting the real duplicate back into Slider.wc.svelte fails the new
test with `declared more than once: Slider.wc.svelte:sliderAriaLabel`,
and the other 90 assertions in the file still pass — which is the gap
stated as a measurement rather than an argument.
- Restored, all 91 pass.

Verified: lint 0, `check:wc-parity` clean, 874 unit tests.

-
test(wc): catch a prop declared twice in a customElement props map ([419b921](https://github.com/juspay/svelte-ui-components/commit/419b921ec235b12ddc6e2434a5f4fb0b1ace8ae8))

## [4.9.1](https://github.com/juspay/svelte-ui-components/compare/4.9.1..4.9.0) - 7 September 2026

Both configs used a constant port — 43199 functional, 43200 visual —
together with `reuseExistingServer`. That is safe with one checkout and
wrong with several: the second run finds a server already listening,
reuses it, and asserts against the other checkout's build.

It fails silently in both directions. Two sessions hit it here on the
same day: one had a committed fix reported as absent because another
worktree's build answered, and a full-suite run went from 539 passing to
538 passing and one failure purely by moving to a private port.

The port now comes from a hash of the checkout path, and two things make
that a fix rather than a smaller version of the same gamble.

The residual is loud. A collision only causes the original bug while
`reuseExistingServer` is on, because that is what turns a clash into
"asserted against the wrong build". Reuse is now limited to a port
someone named deliberately; on a derived port vite's `--strictPort`
refuses to start instead.

And the range avoids the kernel. The ceiling is set by the ephemeral
range, where the two platforms disagree: macOS starts at 49152 but
Linux's `net.ipv4.ip_local_port_range` defaults to 32768, and CI runs on
Linux. An earlier revision of this change reached 47999 and cited the
macOS floor, which would have handed out ports the kernel may already
have assigned to an outbound socket — EADDRINUSE for reasons unrelated to
any checkout. The range is 10000-32000, below the lower of the two.

That costs width, and width is what keeps collisions rare: 11000 slots
puts 34 worktrees near 5% rather than the 4% a wider range gave. Worth
it, because a rare loud failure beats a rarer silent one. For scale, the
first revision used 950 slots — about 45% across the worktrees on this
machine, a coin flip on whether the fix worked at all.

`PW_PORT` is validated. It previously went through `Number()` unchecked,
so `PW_PORT=foo` became NaN and surfaced later as an opaque "server never
came up". A non-blank value that is not a whole number in range now fails
immediately, naming it, and the message quotes the bound actually
enforced for that offset — VISUAL sits at +1, so its highest usable
override is one below MAX_PORT.

The tests pin their inputs rather than reading the environment. Both
`override` and `ci` are explicit, because leaving either implicit makes
the assertions depend on the machine: verified by running the suite with
`PW_PORT=45000`, which failed 5 of 13, and earlier by `CI=true`, which
failed 1 and broke the build after this had passed locally.

The container is unaffected. `scripts/visual-test.sh` passes no `-p`, so
the preview server and the tests share the container's own network
namespace; every checkout mounts at /work and derives the same port
there, which is correct because nothing outside can reach it.

Verified: this checkout derives 24756/24757, `fix/close-audit-gaps`
18420, the container 18282 — all below 32768. 12 unit tests, passing
identically with a clean environment, with `PW_PORT=45000`, and with
`CI=true`. Lint 0, `pnpm check` exit 0 over both configs, 885 unit, 521
Playwright, 93 visual with no baselines moved.

-
fix(test): derive Playwright's port from the checkout instead of fixing it ([72adbbd](https://github.com/juspay/svelte-ui-components/commit/72adbbdf2db2686c88e54ec819ff195a577d4eb9))

## [4.9.0](https://github.com/juspay/svelte-ui-components/compare/4.9.0..4.8.0) - 7 September 2026

Follow-up to #524, which shipped in 4.x before these two defects were
caught. Both are reachable only from a plain-JS or web-component
consumer, where nothing enforces the TypeScript shape of `sanitize`.

`narrow()` and `resolveTagAllowList()` assumed `allowedProtocols` and
`allowedTags` were arrays of strings. A consumer passing a string, an
object, or null — which the type system cannot stop across the custom
element boundary — reached `.map()` on a non-array and threw an
uncaught TypeError out of the render, taking the whole component with
it. Both now check with `Array.isArray` and a `typeof` filter and fall
back to today's defaults, which is what every other option in this
prop already does when omitted.

`allowedTags` was also compared case-sensitively while
`allowedProtocols` was already lower-cased on the way in. So
`allowedTags: ['STRONG']` silently dropped every `&lt;strong&gt;` instead of
allowing it — the one outcome a caller writing that could not have
intended. It is now normalised the same way its sibling is.

The spec covers both: a non-array and a wrong-typed member for each
option, and an upper-case tag surviving. `docs/MarkdownText.md` gains
the matching note that the list is case-insensitive.

No behaviour changes for a caller passing well-formed lower-case
options, which is every caller the types allow.

-
feat(chatcomposer): support async boolean onsubmit and per-control disable ([6806370](https://github.com/juspay/svelte-ui-components/commit/6806370e43c61568e58981ae3e5f65796b8f0011))
-
feat(modal): accessible name, ARIA dialog semantics, a real focus trap and a unified ondismiss ([ee69c9d](https://github.com/juspay/svelte-ui-components/commit/ee69c9dbf3bdd34ffd14e9ed55270f42dd10df08))
-
feat(card): add attribute passthrough and a root-tag override ([9fdaff1](https://github.com/juspay/svelte-ui-components/commit/9fdaff1b2a4fdd594d2871eb9c04554682c40346))
-
feat(sheet): add a centered dialog variant and a real heading option ([481ecd4](https://github.com/juspay/svelte-ui-components/commit/481ecd4424eb443be86bee152d297533626a7f9e))
-
feat(toolbar): add backHref to render the back control as a real link ([17d3bac](https://github.com/juspay/svelte-ui-components/commit/17d3bac78e317f5d02da586a5471e40cd968afeb))
-
fix(markdowntext): guard malformed sanitize options and lower-case the tag allow-list ([3cf493f](https://github.com/juspay/svelte-ui-components/commit/3cf493fbbfce734037595e4c05888473a0ae6937))

## [4.8.0](https://github.com/juspay/svelte-ui-components/compare/4.8.0..4.7.0) - 7 September 2026

Adds two optional props to Snippet's built-in copy affordance:
`copiedLabel` (text shown in place of the icon after a copy, default
`'Copied!'`) and `copyResetMs` (delay before it reverts, default
`2000`). Neither prop changes anything for an existing consumer that
passes neither -- the defaults reproduce today's hardcoded text and
timing exactly.

The reset timer itself moves into `copyResetTimer.ts`, a small
Svelte-free module (`copyResetTimer.test.ts` unit-tests it directly,
the way `Tooltip/tooltip-action.ts` keeps its DOM timing outside the
component). It guarantees only one timer is ever pending -- a second
copy before the first one's flash reverted used to leave two timers
racing over `copied` -- and Snippet now clears it from `onDestroy`, so
navigating away mid-flash no longer fires against a destroyed
component.

The consumer that hit this is TARA's ShareSheet.svelte, which renders a
share URL through Snippet and wanted its own copied label and a shorter
flash than the hardcoded 2s. (TARA also has a CopyButton.svelte with
the same affordance hand-rolled over Button, including a 1.5s timer
with effect cleanup -- that one is not Snippet-based and these props do
not replace it, but they do remove the reason a future Snippet-based
consumer would hand-roll it again.)

The `.snippet-copied` span now carries `aria-live="polite"`, matching
the convention already used for transient feedback text elsewhere in
the library (Toast, ChatToolStatus, Gallery's lightbox counter). The
now-configurable `copiedLabel` made the gap more visible, though the
fixed `ariaLabel="Copy to clipboard"` alongside it and the previously
un-announced text both predate this change.

docs/Snippet.md, docs/_index.json, the wc wrapper and its parity, and
the component demo page are updated to match; docs/CHANGELOG.md is
release-generated and untouched here. tests/visual/__screenshots__/
snippet.png is regenerated in the pinned Playwright container for the
new demo section and re-verified by eye.

Closes #530

-
feat(snippet): configurable copy feedback and unmount-safe reset timer ([23b4900](https://github.com/juspay/svelte-ui-components/commit/23b4900593b4b33a5a74aa6759ee52bbe9215672))

## [4.7.0](https://github.com/juspay/svelte-ui-components/compare/4.7.0..4.6.0) - 7 September 2026

HITL supported exactly one decision (confirm/cancel), so a third
disposition (e.g. "deny with instructions") or any free-text/multi-select
control had nowhere to live. Consumers hand-rolled a separate Card next to
(or instead of) HITL to add one — see TARA's ApprovalCard.svelte, which
renders its own extra button plus an entirely separate composing-mode Card
purely because "HITL's own footer is exactly two buttons with no slot for
a third path."

Adds two optional, additive props:

- `actions?: HITLExtraAction[]` — extra buttons rendered between cancel and
confirm. Selecting one never settles the card (no completion state, no
`onconfirm`); it only pauses the countdown like any other interaction and
calls the action's own `onSelect`. Each entry is
`{ label, onSelect, testId?, classes?, ariaLabel? }`.
- `children?: Snippet` — arbitrary extra controls (free-text input,
multi-select chips) rendered in the body above the action row, only
while the card is pending.

With neither passed, the card renders exactly as before: two buttons and
no extra content block. `children` is intentionally not forwarded through
the `sui-hitl` web-component wrapper (it's a reserved custom-element prop
name); `actions` is.

selectExtraAction() now also guards on `decisionPending`, not just
isProcessing/isCompleted: decide() latches decisionPending synchronously
but only sets isProcessing (inside settle()) after awaiting
restoreMicState(), so an extra action click landing in that await window
used to slip past the guard and fire onSelect while a confirm/cancel/auto
decision was still settling.

HITLExtraAction gains an optional `ariaLabel?: string`, forwarded to the
extra-action Button, matching the accessible-name override Button already
supports elsewhere in the library.

Adds tests/hitl-extra-actions.test.ts (Playwright, this repo's convention
for tests/) covering: an extra action firing onSelect without settling the
card, confirm still settling normally with an extra action present, and
the unchanged two-button default. Updates docs/HITL.md and the component
demo page accordingly, and regenerates tests/visual/__screenshots__/hitl.png
for the demo page's new "Extra actions + children" section.

Rebased onto release at 7b44a5a (previously e96ec81), picking up #533's
`onConfirm`/`onMicToggle` -&gt; `onconfirm`/`onmictoggle` lowercase rename,
the follow-up 4.0.0-scoped removal of the camelCase aliases, `marker` on
ChatMessage, and the type-coverage fix that renamed HITL's wrapper prop
`title` -&gt; `hITLTitle` and typed it as `Omit&lt;HITLProperties, 'title'&gt; &
{ hITLTitle: HITLProperties['title'] }`. Every file rebased cleanly: this
PR's `actions`-in-the-props-object and children-not-forwarded comment sit
on lines untouched by that typed-destructuring change, so both land in
`sui-hitl`'s wrapper together with no manual resolution needed. No file
required a second look for a reintroduced legacy spelling.

`pnpm check` passes 0 errors on both tsconfig.json (868 files) and
tsconfig.wc.json (432 files, check:wc-parity's gate), confirming the
`actions` addition satisfies the type coverage the host-reserved rename
restored. The `hitl` Playwright visual baseline (regenerated against
e96ec81) still matches byte-for-byte against 7b44a5a — the demo page it
covers isn't touched by any commit between the two tips — so it did not
need regenerating again; `git status` after the full check/lint/build/
visual run confirms nothing else moved.

Closes #528

-
feat(hitl): add extra actions and a children snippet for multi-action approval ([ab8ab96](https://github.com/juspay/svelte-ui-components/commit/ab8ab96b3736e302db361a859e89f70ef8211892))

## [4.6.0](https://github.com/juspay/svelte-ui-components/compare/4.6.0..4.5.0) - 7 September 2026

KeyboardInput unconditionally maps recognised key names through KEY_SYMBOLS
('space' -&gt; ␣, 'tab' -&gt; ⇥, 'cmd' -&gt; ⌘, ...). A consumer whose caption needs
the word itself — e.g. "Hold SPACE" — had no way to opt out: the substituted
glyph reads as a blank pill mid-sentence, so TARA (migrating onto this
library) hand-rolled a plain &lt;kbd&gt;/&lt;span&gt; instead of using the component at
all in ConversationLog.svelte and TalkBar.svelte.

Add an optional `literal?: boolean` prop (default `false`). When true,
getSymbol() returns each key exactly as given and the KEY_SYMBOLS lookup is
bypassed entirely; when omitted, behaviour is byte-for-byte unchanged from
today. Mirrored onto the web-component wrapper
(`literal: { type: 'Boolean', reflect: true }`) to keep prop parity, and
documented in docs/KeyboardInput.md (props table, Key Symbols section, type
reference). A demo fixture and tests/keyboardinput-literal.spec.ts cover both
the unchanged default (substituted) and the new literal rendering.

Regenerated the keyboard-input visual baseline
(tests/visual/__screenshots__/keyboard-input.png) via `pnpm run
test:visual:update` inside the pinned Playwright container, to reflect the new
"literal" demo section added to
src/routes/components/keyboard-input/+page.svelte.

Closes #527

-
feat(keyboardinput): add a literal opt-out from KEY_SYMBOLS substitution ([61836d4](https://github.com/juspay/svelte-ui-components/commit/61836d4735f3a035c91f9af1d44969cd846fe902))

## [4.5.0](https://github.com/juspay/svelte-ui-components/compare/4.5.0..4.4.0) - 7 September 2026

Closes #524.

TARA's chat UI (apps/web/src/lib/components/ApprovalCard.svelte,
DecisionBubble.svelte, Transcript.svelte) could not use MarkdownText's
`markdown` prop directly: the component's sanitizer had no way to drop
markdown-generated elements it didn't want (images in particular), so
the app pre-mangled the raw source through DOMPurify's `sanitiseMarkdownSource`
before ever handing it to MarkdownText, and kept a second, unused,
hand-rolled `renderMarkdown`/DOMPurify pipeline around as a fallback.

MarkdownText gains an optional `sanitize` object (type
`MarkdownSanitizeOptions`) with three narrowing options, all of them new
in this commit and all off by default:

- `allowedProtocols?: string[]` -- restricts which URL protocols survive
on rendered links and images, intersected with the library's own
defaults for each surface (`http:`/`https:`/`mailto:`/`tel:` for links,
`http:`/`https:` for images). Because it intersects, it can only narrow
what already renders, never widen it: listing `javascript:` cannot
resurrect it. An empty array drops every link and image, keeping their
text.
- `allowedTags?: string[]` -- restricts which markdown-generated tags
render as themselves (`a`, `img`, `strong`, `em`, `del`, `code`,
`pre`, `blockquote`, `ul`, `ol`, `table`, `hr`, `h1`-`h6`). There is
no preset default to intersect with here, unlike `allowedProtocols`:
omitting it keeps every tag rendering exactly as it does today.
A disallowed tag keeps its parsed inner content as plain text instead
of the element -- the same "keep the text, drop the element" contract
the protocol allow-list uses for an unsafe link or image.
Raw HTML is still escaped unconditionally regardless of this list;
there is still no opt-out from that guarantee.
- `disableTaskLists?: boolean` -- renders GFM task-list items
(`- [ ] done`) as plain list text instead of a checkbox. The checkbox
already renders `disabled` by default, so this is a presentation
choice, not a safety one. Defaults to `false`.

All three are additive and off by default, so `renderMarkdown`/`MarkdownText`
without a `sanitize` prop (or without these keys inside it) behave
byte-for-byte as before. Implemented as per-token `RendererObject`
overrides in a `Marked` instance cached by a key that folds in the
resolved protocol sets, tag set and task-list toggle, so a
differently-configured `sanitize` never shares a renderer with another.

Also documents the options in docs/MarkdownText.md and docs/_index.json.

-
feat(markdowntext): add a sanitize prop with protocol and tag allow-lists ([17f0f4d](https://github.com/juspay/svelte-ui-components/commit/17f0f4dbc6d89ebfd1e1ec93f38748b777ddbe3d))

## [4.4.0](https://github.com/juspay/svelte-ui-components/compare/4.4.0..4.3.0) - 7 September 2026

Closes #523. TARA's own EmptyState wrapper (apps/web/src/lib/components/
EmptyState.svelte) and its override sheet (packages/ui/src/styles/
components.css) hand-rolled two things the library had no hook for:

1. A page-vs-panel density concept, expressed as .tara-ui-empty-page /
.tara-ui-empty-panel classes reaching in through the `classes` prop to
override --empty-state-padding, --empty-state-gap and friends per
context (a full route vs. a popover/rail panel).
2. Left alignment, set as a bare `align-items: flex-start` on
.tara-ui-activity-rail-empty because the root element's align-items was
hardcoded 'center' with no CSS variable reaching it (only the unrelated
--empty-state-actions-align-items existed, scoped to the actions child).

This adds:

- `density?: 'page' | 'panel'` (properties.ts), reflected onto the root as
`data-density`. Omitting it (the default) reproduces today's exact
padding/gap. `density="page"` and `density="panel"` each supply their
own padding/gap fallback via an attribute-selector rule scoped under
`.empty-state[data-density='...']` — more specific than the base rule,
so it only ever applies when `data-density` is actually set. Either
density can still be overridden per-instance with the existing
`--empty-state-padding` / `--empty-state-gap` variables, which are read
first in both rules and so always win.
- `--empty-state-align-items` CSS variable, replacing the hardcoded
`align-items: center` with `var(--empty-state-align-items, center)` —
same default, now reachable without a wrapper class.

Both are additive: default markup and computed styles are byte-for-byte
unchanged when `density` is omitted and no `--empty-state-align-items`
override is set (verified via the new Playwright spec, which fails on 3
of its 4 cases against the pre-change component). The `sui-empty-state`
web-component wrapper gets `density` added to its `props` map to keep
wc-parity; docs/EmptyState.md documents both under Props, CSS Variables
and a new Density / Left-Aligned usage section, Svelte and web-component
alike.

The two new demo sections added to the empty-state route (Density,
Left-aligned via --empty-state-align-items) grew the demo's rendered
height from 1640px to 2239px, which the committed visual baseline had not
caught up to. Regenerated tests/visual/__screenshots__/empty-state.png
via `pnpm run test:visual:update` against the pinned Playwright container
so the `visual` CI job compares against the current demo markup.

-
feat(emptystate): add density variant and --empty-state-align-items ([d88bceb](https://github.com/juspay/svelte-ui-components/commit/d88bceb15b86ad1ecf536d28670c00c9d496a16e))

## [4.3.0](https://github.com/juspay/svelte-ui-components/compare/4.3.0..4.2.0) - 7 September 2026

Pill had no way to express a semantic status (accent/ok/warn/danger/muted)
without a consumer hand-rolling its own tone-* class per call site and
repeating the same background/color pair everywhere a status chip was
needed. TARA's own web app does exactly this today: apps/web's
TalkStatusPill.svelte and every Pill status badge in the settings page pass
classes="tara-ui-pill-status-badge tara-ui-pill-status-badge-{accent,ok,warn,
danger,muted}", and packages/ui/src/styles/components.css spells out, in its
own comment, "Pill has no tone prop and ... no letter-spacing or
text-transform variable" as the reason those five classes and their
uppercase/tracking rules exist. This closes that gap at the source. Filed as
#520.

## `tone` prop

`tone?: 'accent' | 'ok' | 'warn' | 'danger' | 'muted'` (`PillTone`, exported
from `src/lib/Pill/properties.ts`). Unset by default — no class added, no CSS
variable read, rendering byte-for-byte unchanged from before this prop
existed. The mapping from tone to CSS class is a pure, unit-tested function
(`pillToneClass` in `src/lib/Pill/pillTone.ts`, covered by
`src/lib/Pill/pill-tone.test.ts`) rather than five inline `class:` directives,
since this repo's vitest suite runs no browser and cannot assert on rendered
DOM.

Each tone sets an internal `--_pill-tone-background` / `--_pill-tone-color`
pair through `--pill-tone-{tone}-background` / `--pill-tone-{tone}-color`
(each with a built-in default, documented in `docs/Pill.md`), read by
`--pill-background` / `--pill-color` as a fallback layer — the same
intermediate-variable precedence Button's `variant` already uses relative to
`--button-color`. An explicit `--pill-background` / `--pill-color`, set
directly or via `classes`, always wins over the tone default, so a one-off
recolor never has to fork the tone.

## `--pill-cursor` no longer implies clickability

The issue named this directly: `--pill-cursor` defaulted to `pointer`
unconditionally, so a purely informational pill (no `onclick`) looked
clickable. The default is now `default`, with `pointer` restored only once
the pill is actually interactive (`role="button"`, set exactly when `onclick`
is supplied). An explicit `--pill-cursor` still wins in both cases.

This changes the rendered cursor for an already-shipped, non-interactive Pill
that relied on the old implicit `pointer` default without setting
`--pill-cursor` itself. It is deliberately released as a minor rather than a
major: the effect is a cursor affordance on pills that never had a working
click handler, and a consumer that wants the old look sets
`--pill-cursor: pointer`. docs/Pill.md documents the change and that
one-line opt-back-in.

## `--pill-letter-spacing` / `--pill-text-transform`

Two new CSS variables (`normal` / `none` defaults, matching every other
already-`normal`/`none`-defaulted Pill property) so a status-chip theme can
set `text-transform: uppercase` without a bespoke class — the exact rule
`.tara-ui-pill-status-badge` above has to apply itself today.

## Also

- `src/wc/components/Pill.wc.svelte`: `tone` added to the custom element's
declared props (`check:wc-parity`).
- `docs/Pill.md`: new prop row, CSS variable rows, a "Theming with tone"
section alongside the existing classes-based theming section, and a
breaking-change callout for the `--pill-cursor` default.
- `src/routes/components/pill/+page.svelte`: a `pill-tone-fixtures` demo
section exercising every tone, the tone/override precedence, the cursor
default, and letter-spacing/text-transform.
- `tests/visual/__screenshots__/pill.png`: regenerated for the added demo
section (980x1092, up from 980x800).

data-attribute passthrough, also named in the issue's "Need" section, is not
part of the "Proposal" this issue actually asked for and is left for a
separate issue.

Closes #520

-
feat(pill): add a semantic tone prop, and stop assuming every pill is clickable ([d1f3178](https://github.com/juspay/svelte-ui-components/commit/d1f317840f2981c0c5220b425b26e908d3f3e9ba))

## [4.2.0](https://github.com/juspay/svelte-ui-components/compare/4.2.0..4.1.2) - 7 September 2026

MediaPlayer could play, pause and mute, and nothing more, so any consumer wanting a
scrubber, a running time or a fullscreen button had to hand-roll a player around the
library's Button and Slider instead of using this one. Lighthouse has exactly that:
a 393-line VideoPlayer composing three library components, which its component-reuse
audit could not close because the gap was here rather than there.

Three controls, each opt-in and off by default, so a player showing only play and
mute keeps showing only play and mute:

seekBar          a Slider bound to position; dragging scrubs, playback moves it
timeDisplay      m:ss, widening to h:mm:ss only past an hour
fullscreenButton enters and exits, with its own icons overridable by snippet

currentTime and duration are bindable, so a host can restore a saved position or
drive its own scrubber, and three events report what happened: onseek for a
deliberate scrub, ontimeupdate for playback advancing, onfullscreenchange for the
state it is now in. All lowercase, per the 4.0.0 rule.

Two decisions worth stating because the obvious alternative is wrong. Fullscreen is
requested on the player's container, not on the video element: a fullscreen video
paints over everything and would take the overlay's play, mute and seek controls off
screen with it. And turning any control on also sets preload="metadata", because a
seek bar and a clock are unusable until the length is known and a paused player is
not otherwise obliged to fetch it.

The metadata handling needed a second path, found by measurement rather than
reasoning: loadedmetadata is one-shot, and a cached or fast-loading file reaches
HAVE_METADATA before hydration attaches the handler. The element reported readyState
4 and duration 4 while the component still held 0, and nothing fires it again, so a
clock that only listened stayed dead for exactly the media that loaded well. The
component now also adopts what the element already knows when it binds.

Five new integration tests: the controls are absent by default, present when asked
for, duration binds out and formats, seeking moves the element and reports through
onseek, and fullscreen asks the container rather than the video. Sixteen pass in the
file. check (including check:wc), lint, event-casing and the 828 unit tests are clean,
and the wrapper declares every new prop, so wc prop-parity still passes.

The media-player visual baseline is regenerated: the demo route gains a transport
player, so main.content grows from 1684px to 2225px and the committed image no longer
matches. It was regenerated inside the pinned playwright:v1.60.0-noble container that
visual.yml runs in, not on the host, and the whole suite then passes 93/1 skipped
against it. Both the transport player and its readout sit inside .demo-row, which
MASKS['media-player'] already paints over, so the clock and the decoded frame stay out
of the comparison and the new baseline is height-only.

Review follow-up. currentTime was documented as bindable both ways but only ever
reported outward: a host writing it changed the number and never moved the media, so
restoring a saved position silently did nothing. It now seeks, clamped to duration,
guarded by a plain (non-reactive) syncedTime so an outward update is not read back as an
inward one and re-seeked into a feedback loop. An inward write deliberately does not fire
onseek, which means "the user scrubbed"; a restore is not a scrub.

The seek bar had no accessible name, announcing only its numeric value. Slider gains an
optional ariaLabel, following the ariaLabel pattern the rest of the library already uses,
forwarded through the web-component wrapper as sliderAriaLabel with the aria-label
attribute because the platform defines ariaLabel on every HTMLElement. MediaPlayer passes
"Seek", matching the hardcoded English labels its play and mute controls already carry.

Fullscreen state was resolved through document.fullscreenElement, which retargets to the
shadow host in the web-component build and so never equals the container: the icon would
stay stuck and onfullscreenchange stay silent for every sui-media-player consumer. Both
the toggle and the fullscreenchange listener now resolve through the container's own root.

labelFormatter was passed to the seek Slider but showValue was not, so it was dead. Gone.
docs/MediaPlayer.md gains the seven props, three events and nine CSS variables, and
docs/Slider.md the new prop.

Three tests added, each watched failing first: an external write seeks, an external write
is not echoed as onseek, and the seek bar carries its name. Nineteen pass in the file,
828 unit tests pass, and the media-player baseline is regenerated again for the demo
button the first of those tests needs.

Second review round. An inward write arriving before HAVE_METADATA is now held rather
than assigned: with no timeline the value cannot be clamped, assigning currentTime is
specified to set a default start position rather than seek, and some engines throw. It is
applied, clamped, when metadata arrives, which is when a restored position first means
anything. A keyboard-reachability test is added for the transport row: focus the video,
Tab twice, and the seek bar is focused and visible with no hover involved.

-
feat(media-player): add a seek bar, an elapsed/total clock and a fullscreen toggle ([962f218](https://github.com/juspay/svelte-ui-components/commit/962f2181da60ca1e8858066d510526f6b0e42ae1))

## [4.1.2](https://github.com/juspay/svelte-ui-components/compare/4.1.2..4.1.1) - 7 September 2026

Follow-up to a9f2e1c, closing the review findings raised on #558 after it
merged. All three are in the version-bump logic that release now depends
on, so they are worth landing before the next release rather than after.

`readLog` capped history at 200 commits. If more than 200 landed since
the last release, the boundary commit was not in the window,
`unreleasedCommits` fell back to returning the whole range, and commits
from already-released versions could be counted again — inflating the
bump. That silently undermines the exact property the module exists to
guarantee.

"No boundary found" has two causes that were being conflated:

- the whole history was read and holds no release commit, which is a
fresh repository and genuinely all-unreleased;
- the window ran out first, where the boundary exists but was not read.

`readLog` now reports whether it truncated, and the second case throws.
A release that stops is recoverable; a release that silently picks the
wrong number is the failure this module was written to prevent. The cap
moves to 5000, far past this repository's whole history (677 commits,
360 KB with bodies), so it is a backstop against an unbounded read
rather than a limit anything meets, and `maxBuffer` is raised because
the 1 MB default is already only about three times the full log.

The CLI guard compared `process.argv[1]` to `import.meta.filename`
directly. Those are the path as invoked and the resolved module path, so
a symlink or a differently-normalised invocation would skip `main()` and
emit no version at all — silently, since the step would still exit 0.
Both sides are now resolved with `realpathSync`.

`release.yml`'s concurrency comment still described the race in terms of
`git log -1`, which a9f2e1c replaced. The race is real and unchanged,
but its mechanism is not what the comment said: each run now reads the
full unreleased range from its own checkout, which is pinned to the SHA
that triggered it, so two quick merges can still compute the same next
version and the queued run fails at `npm publish` rather than racing.

Verified: 20 unit tests, with the truncation case written first and
watched failing (`expected [Function] to throw an error`). Both CLI
modes run against the real repository — root reports PATCH with nothing
since `chore(release): 4.1.1`, `--mcp` reports PATCH with nothing since
`chore(release): mcp 4.0.2`. Lint 0, `pnpm check` exit 0 over both
configs, 848 unit tests, release.yml still parses.

-
fix(release): stop a truncated history window inflating the version bump ([21509ac](https://github.com/juspay/svelte-ui-components/commit/21509acb22bd1030b838bc7ecddcf29d9f4e0f28))

## [4.1.1](https://github.com/juspay/svelte-ui-components/compare/4.1.1..4.1.0) - 6 September 2026

`Determine version bump type` read `git log -1`. That published 3.5.1: the
range since 3.5.0 held `feat(events)!: remove the 3.x legacy spellings and
host-reserved element props`, but `fix(wc): restore the type coverage...`
sat on top, so the workflow computed `patch`. A breaking removal went to
npm under a patch number, `^3.5.0` resolved to it on a routine install,
and because Svelte drops an unknown prop without erroring, consumers'
handlers stopped running with no build failure and no runtime error.

The bump is now the strongest one any commit since the last release asks
for. Classification of a single commit is unchanged -- the regexes are
carried over verbatim, including the asymmetry where the type is matched
case-insensitively and the `!` is not, because widening what counts as
breaking is a different change from not missing what already counts.

Both jobs are fixed, and doing the second surfaced a trap in the first.
Two packages release from this branch and each writes its own landmark:
the root job commits `chore(release): 4.0.0`, the MCP job commits
`chore(release): mcp 4.0.2`. Both are on this history -- 30b7746 and
d2fd26e. A boundary matching `^chore(release):` loosely would let an MCP
release end the root package's range and hide everything below it, which
is the same failure as reading only the newest commit, one level up. The
boundaries are now distinct: `chore(release): &lt;digit&gt;` for the root,
`chore(release): mcp` for MCP. Neither drives a bump.

MCP additionally counts only commits that touched `mcp/`, which is what
already gates the job running at all.

The boundary is a release commit rather than a tag. The release job pushes
the commit before the tag, and this workflow's own comments describe the
window where the publish succeeds and the tag push does not -- so a tag
can be absent for a version already on the registry, while the release
commit cannot.

The logic moves out of inline YAML into `scripts/release/version-bump.js`
so it can be tested at all; it was previously unreachable from any test,
which is why a rule this load-bearing had none.

Controls, because a gate nobody has seen fail proves nothing:

- Replayed against the real history. At `d6066e9`, the commit that
actually published 3.5.1, the new rule reads all five unreleased
commits, finds the `feat(events)!` and returns `major` -- it would have
cut 4.0.0. At `3013d88` it still returns `major`, so the correct case is
unchanged.
- Both CLI modes run against this repository. Root reports MINOR from
`fix(release)` plus `feat(Table)`; `--mcp` reports PATCH with no commits
since `chore(release): mcp 4.0.2`.
- The two cross-package boundary tests were watched failing first, and
failed for the right reason: `expected 'patch' to be 'major'`, the MCP
landmark truncating the root range.
- 17 unit tests, including that five-commit range, a BREAKING CHANGE
footer appearing mid-sentence in prose (must stay `patch`), an empty
range, and the Jira-prefixed subjects the workflow has always accepted.
- `check:release` is new and wired into `check`. Verified it fails:
returning a bump outside the union gives
`error TS2322: Type '"PATCH_TYPO"' is not assignable to type 'Bump'`,
then restored byte-identically. That mirrors the reason this incident
reached a release at all -- a directory no configured check was reading.

Not touched: two release runs in flight at once still each choose their
own version and each push a commit and a tag. That race is real and this
does not address it.

Verified: lint 0, `pnpm check` exit 0 over both configs (867 files and 432
files, 0 errors each) with `check:release` in the chain, 845 unit tests
pass.

-
**BREAKING:** fix(release): derive both packages' versions from every unreleased commit ([a9f2e1c](https://github.com/juspay/svelte-ui-components/commit/a9f2e1c106d4989dc0f7c277fe926e89f552ca2b))

## [4.1.0](https://github.com/juspay/svelte-ui-components/compare/4.1.0..4.0.0) - 6 September 2026

Table hand-rolled its selection control: a role="checkbox" span with its own tri-state,
keyboard handling and forty lines of CSS that Checkbox already provides. Two implementations
of one control drift, so the table now consumes the component it ships beside.

Checkbox gains two additive props. `controlled` makes a click report the requested value
through onClick without flipping anything locally, so a parent that declines the change (a
table selection driven from a consumer-owned selectedIds set) keeps the box, the native
input and aria-checked agreeing with the value it passed. `attributes` spreads a record onto
the role="checkbox" box itself, spread last, so a row id for aria-controls or a consumer's
own test attribute lands where the old markup put it.

Table renders the header tri-state and every row with &lt;Checkbox controlled&gt;. Test ids, row
ids and the getRowAttributes escape hatch are unchanged; the cell swallows click and keydown
so a clickable row does not also fire. Every --table-checkbox-* token stays the public API
and is bridged onto the --checkbox-* variables inside the column. Two tokens are added,
--table-checkbox-checked-border and --table-checkbox-indeterminate-border, for consumers
whose unchecked border is not 2px wide.

The custom-element wrapper, docs/Checkbox.md, docs/Table.md and the docs-accuracy test move
with it. A new Playwright test covers controlled mode (parent adopts, parent declines, via
mouse and keyboard) and the attributes spread; reversing its first expectation fails at the
line naming it, and the file was restored byte-identical.

lint 0, check 0, unit 413/413, Playwright 30/30 across the checkbox and table suites, and
the container-pinned visual suite reports the table demo pixel-identical; the checkbox demo
is re-baselined for its two new example rows.

-
feat(Table): render row selection with the library Checkbox ([a2d2a70](https://github.com/juspay/svelte-ui-components/commit/a2d2a70efe8e260f3bbc55b8adc68a5e1bb2849d))

## [4.0.0](https://github.com/juspay/svelte-ui-components/compare/4.0.0..3.5.1) - 6 September 2026

3.5.1 published the breaking removal under a patch bump. `release.yml`
derives the version from `git log -1` alone, so it read `d6066e9`
(`fix(wc): ...`, no breaking footer) and never saw `190800b`
(`feat(events)!: remove the 3.x legacy spellings...`) two commits below.
`pnpm version patch` from 3.5.0 gave 3.5.1, and that is what went to npm
on 2026-09-06T18:39:40Z.

Verified against the published tarballs rather than the branch:
`dist/Toast/properties.d.ts` declares `onToastHide` in 3.5.0 and
`ontoasthide` in 3.5.1, and camelCase event-prop names across all
`dist/*/properties.d.ts` fall from 134 to 14. The removal is live, and a
`^3.5.0` range resolves to it.

The consequence for a consumer is silence. Svelte drops an unknown prop
without erroring, so a caret upgrade that looks like a patch stops
handlers firing with no build failure and no runtime error. Only a
TypeScript consumer gets a signal.

The documentation said the opposite, which is what this commit fixes.
README announced the `children` removal as "Coming in 4.0.0" under the
words "**Nothing below has happened yet** — the current 3.x line still
accepts everything it always did"; that sentence now tells a reader on
3.5.1 they are safe when they are not. `DESIGN_PRINCIPLES.md` §3 still
had the aliases "remain accepted". `EVENT_CASING_MIGRATION.md` was
titled "completing in 4.0.0" and told consumers that through 3.x
"nothing immediately". `MIGRATION_4.0.md` described the whole change as
4.0.0's, with `element.title` commented `3.x:` and `4.0.0:`.

All four now name the release the change actually landed in, and
`MIGRATION_4.0.md` leads with how to tell whether you already have it
(`npm ls @juspay/svelte-ui-components`) and that 3.5.0 is the last
release accepting the old spellings. It recommends migrating over
pinning to 3.5.0, and says what pinning costs: TypewriterText,
ChatMessage's `marker`, and the fix that made `MenuTriggerProps`
reachable through `&lt;sui-menu&gt;`.

No library code changes. 4.0.0 ships the same components 3.5.1 does,
under the version number the change should have carried. 3.5.1 stays
published and undeprecated.

The `!` and the footer below are load-bearing for exactly the reason
this commit exists: without one of them `git log -1` reads a `docs:`
subject and cuts 4.0.1.

Verified: lint 0 (prettier, eslint, 0 event-casing violations across 94
properties.ts files), `pnpm check` exit 0 over both configs — 867 files
and 432 files, 0 errors each — and 828 unit tests pass. The README edit
was caught first by `rename-doc-usages`'s repository-wide guard, which
flagged a legacy spelling I had named in prose; the prose was reworded
rather than the guard widened.

BREAKING CHANGE: 4.0.0 carries the removal already present in 3.5.1 —
every camelCase and mixed-case event prop deprecated in 3.x is gone,
`Table.oncellchange` is deleted, `children` is no longer declared on
`sui-chat-bubble`, `sui-draggable` and `sui-resizable`, and 24
custom-element properties that collided with names the platform defines
are renamed. See docs/MIGRATION_4.0.md.

-
**BREAKING:** docs(release)!: record that the 3.x removal shipped in 3.5.1, and cut it as 4.0.0 ([3013d88](https://github.com/juspay/svelte-ui-components/commit/3013d8858ae7a07fa96b6dea172f60f7b2fddb81))

## [3.5.1](https://github.com/juspay/svelte-ui-components/compare/3.5.1..3.5.0) - 6 September 2026

`Release and Publish` has failed on every commit since 9814b53 — four runs,
including two that carried merged features — at `Type-check web components`,
with 15 errors. npm `latest` is still 3.5.0, so `typewriter` and `marker` are
both merged and neither is installable. The workflow's own status never said
so; only the registry does.

Two unrelated causes, neither a runtime bug.

`190800b` renamed the props whose names the platform already defines on every
element (`title` -&gt; `pillTitle`, `role` -&gt; `bannerRole`). Doing that changed
nine wrappers from `let props = $props()` to `let { pillTitle, ...props } =
$props()`. Untyped `$props()` is `any`, and spreading `any` satisfies
anything — destructuring it takes that away, so svelte-check began checking
the attribute object properly and found the mandatory prop (`text`, `src`,
`value`, `items`, `messages`, `confirmationId`) not provably present. The
rename did not break these wrappers; it removed an `any` that had been hiding
what they never declared. Combobox is the same thing seen from the other
side: it does annotate `$props()`, and the annotation simply was not updated
for its own renamed prop.

So each wrapper now states the contract that was implicit:

let { pillTitle, ...props }: Omit&lt;PillProperties, 'title'&gt; & {
pillTitle?: PillProperties['title'];
} = $props();

The renamed property keeps the component's own optionality, which is why
HITL's is required rather than optional — `title` is mandatory on HITL, and
that is the same claim `Omit&lt;HITLProperties, 'title'&gt;` already makes about
`confirmationId`.

Restoring the check surfaced two defects it had been hiding, both fixed here
rather than annotated around:

- Menu's wrapper rendered `props.trigger()` with no argument, and its own
`{#snippet trigger()}` declared no parameter to forward. `trigger` is
`Snippet&lt;[MenuTriggerProps]&gt;` and Menu hands it the interaction wiring
precisely so a consumer whose trigger is itself interactive can spread it
and set `interactiveTrigger`. Through the custom element that argument was
always `undefined`, making the feature unreachable.
- HITL's renamed `title` was being passed where a required `string` is
expected.

The second cause is unrelated and predates the first by four hours.
`docs-index.test.ts` arrived in 9814b53; `tsconfig.wc.json` includes
`src/lib/**/*.ts` while overriding `types` to `["vite/client"]`, so a vitest
test that legitimately imports `node:fs` was being type-checked without node
types — six errors, in a web-component pass that has no business reading it.
Test files are now out of that scope (516 files checked -&gt; 432).

`check:wc` moves into `check`, which CI and pre-commit already run. That is
the whole reason this reached `release` four times: `check` ran
`check:wc-parity`, a `tsc` pass over the parity script, and the similarly
named `check:wc` ran only in the release workflow. A PR could be entirely
green and still fail the release.

Controls:

- negative — removing one wrapper's annotation fails the gate, and the run
shows the gap directly: the first pass (866 files, tsconfig.json) reports
0 errors, the second (432 files, tsconfig.wc.json) reports 1. The first is
what PR CI was already running.
- runtime — the five specs that mount these custom elements were run before
any edit and after: 40 passed both times. The change is types only.
- visual — 93 passed with zero baselines moved.

Gates: lint 0, check 0 errors over both configs, 828 unit, 497 Playwright,
93 visual.

-
**BREAKING:** feat(events)!: remove the 3.x legacy spellings and host-reserved element props ([190800b](https://github.com/juspay/svelte-ui-components/commit/190800b1e485af878b7af5639752c0d48e4edaef))
-
feat(events): make every event prop lowercase, keeping the old spellings as aliases ([9814b53](https://github.com/juspay/svelte-ui-components/commit/9814b532e8489a5d969ca0ddb44e7bf14d0627c2))
-
feat(ChatMessage): reveal a streamed message progressively via TypewriterText ([e96ec81](https://github.com/juspay/svelte-ui-components/commit/e96ec8122dd3769bc807d1f1990b0ca30a95b805))
-
feat(ChatMessage): mark a turn with a leading accent bar via `marker` ([713ec88](https://github.com/juspay/svelte-ui-components/commit/713ec8849bec8aabca940ac793e983dfba7b9135))
-
fix(wc): restore the type coverage the host-reserved rename removed, and gate it ([d6066e9](https://github.com/juspay/svelte-ui-components/commit/d6066e9ef3ddc6eabce7b1e5713493f89c42fb50))

## [3.5.0](https://github.com/juspay/svelte-ui-components/compare/3.5.0..3.4.0) - 6 September 2026

Consumers were rebuilding this on top of the `body` snippet. Lighthouse's
`UserMessage` wrapper existed almost entirely for it: a `role="button"` div, a
tabindex, an Enter/Space handler, a `data-clipped` attribute and a
`-webkit-line-clamp` block, wrapped around a `ChatMessage` that was already
rendering the chrome. Every consumer that wants a collapsed message re-derives
the same keyboard handling and the same clamp CSS, and gets to make its own
mistakes in both.

`clampLines={n}` collapses the rendered body to n lines and makes the bubble its
own control -- click, or focus and press Enter or Space. `0` or omitted leaves
the message alone and adds no interactive role, so nothing changes for existing
callers.

The clamp is on the rendered body, not the source, so `content` still carries the
whole message and the copy action still copies all of it.

## Line count

The prop is published as a private custom property and read behind the public
`--chat-message-clamp-lines`, so a consumer theme sheet setting that token wins
over the prop -- which is what the prop's own documentation promises. Publishing
the public token inline instead looked simpler and matched `KeyValue`, but an
inline style outranks any ancestor rule, which would have made the documented
theme override silently inert.

## The control is a Button

The first version made the whole bubble `role="button"`. That was wrong, and
review is what surfaced it: a button has presentational children, so it flattens
the semantics of everything inside it -- and a message body routinely renders
paragraphs and lists from `markdown`, `html` or a `body` snippet. Every clamped
message would have cost a screen-reader user that structure.

So the disclosure control is this library's own `Button`, rendered below the
clamped body, carrying `ariaExpanded`, `ariaControls`, the focus order, native
keyboard activation and the accessible name. `ChatMessage` was already importing
`Button` for its copy/retry/feedback actions, so this is the same primitive.

A middle revision also let a click anywhere on the bubble toggle, as a pointer
convenience. Review was right that this is worse than it looks: a click target
that is not focusable is a control a keyboard user cannot reach, and it needed a
nested-activation guard purely so the Button's own click did not toggle twice.
Both are gone. The Button is the only control, for every input method, and the
bubble is inert markup.

The name comes from `expandLabel` / `collapseLabel` props rather than hardcoded
English, matching `copyLabel` and `retryLabel`.

`Button` gains an `ariaControls` prop alongside the `ariaLabel` / `ariaExpanded`
it already had, so a disclosure button can name the region it governs. The id is
generated per instance with `$props.id()`, as `Accordion` and `Input` do.

Turning clamping off resets the expansion, so a parent that withdraws
`clampLines` and later restores it gets the clamped default rather than an
already-open message.

## Tests

`tests/chat-message-clamp.test.ts`, against demo cases on
`/components/chat-message`. The assertions are measured height, computed style
and exposed state rather than the class names that produce them, because the risk
in moving this into the library is that the clamp stops actually hiding anything:

collapsed height  &lt;  expanded height
clampLines={4} computes -webkit-line-clamp: 4 and is taller than clampLines={2}
a consumer token set on an ancestor outranks the prop
the bubble is NOT role=button, and clicking it does nothing
a link inside a clamped message works and toggles nothing
the Button is role=button, named, and reports aria-expanded
aria-controls resolves to the clamped body
Enter and Space on the Button expand and collapse
withdrawing clampLines removes the control entirely, and restoring it re-clamps
a message without clampLines gets no control at all

Every assertion is negative-controlled -- the fix is reverted, the test is
confirmed to fail naming its own locator, and the tree is restored
byte-identically:

clamp neutralised to 99 lines  -&gt;  Expected: &gt; 108, Received: 108
prop no longer reaches the CSS -&gt;  [data-pw="clamp-demo-four"] .body
token precedence reverted      -&gt;  [data-pw="clamp-demo-four"] .body
reset removed                  -&gt;  [data-pw="clamp-demo-toggle"] .bubble
role="button" put back on bubble  -&gt;  Expected not "button", Received "button"
aria-controls removed             -&gt;  Received null

`docs/ChatMessage.md` gains the two props, the CSS variables and an Accessibility
section explaining why the bubble is not the control; `docs/Button.md` gains
`ariaControls`. The custom-element wrappers declare every new prop -- the
prop-parity suite catches that omission, and did.

The visual baseline is regenerated in the pinned Playwright container; exactly
one screenshot changed, which is the demo page this adds cases to.

lint 0 - check 0 errors - 413 unit - 486 functional - 93 visual

-
feat(ChatMessage): collapse a long message to a clamped, expandable bubble ([5c8f209](https://github.com/juspay/svelte-ui-components/commit/5c8f2097636e915136efc1f8230f5deb88e0bc4b))
-
fix(release): gate the publish on tests, and stop two releases racing ([6d90a10](https://github.com/juspay/svelte-ui-components/commit/6d90a10117a9acbea81600a20db07e82723ecb88))
-
test(wc): pin the onclick/onClick attribute collision, and correct the encapsulation claim ([91a53d0](https://github.com/juspay/svelte-ui-components/commit/91a53d0b8fc37dac8eba29bf0cb6d9836dc411a6))
-
fix(release): push the MCP release before publishing it ([9734c32](https://github.com/juspay/svelte-ui-components/commit/9734c3272ec70919826439ff74dc0bf6a1c0eaaf))

## [3.4.0](https://github.com/juspay/svelte-ui-components/compare/3.4.0..3.3.2) - 5 September 2026

Preserve Pill dismiss contrast and keyboard activation across interaction states,
with a configurable dismiss label for localised products. Name Toggle inputs with
blank-safe IDs and semantic labels. Keep native web-component host accessors
untouched by exposing input-scoped id, aria-label and aria-labelledby aliases for
the shadow checkbox, and document the mapping between the two distributions.

Include source controls, accessibility checks and actual runtime before/after proof.
Full functional and unit suites pass locally. The Pill and Toggle visual baselines
are regenerated in the pinned Playwright container for the added demo sections and
re-verified with a clean compare run in the same image.

-
feat(components): keep Pill dismissal legible and label Toggle inputs ([5b453b7](https://github.com/juspay/svelte-ui-components/commit/5b453b70ec41e8f39d96fb898567d725117cf7fa))

## [3.3.2](https://github.com/juspay/svelte-ui-components/compare/3.3.2..3.3.1) - 5 September 2026

3.2.0 shipped with no `## [3.2.0]` heading -- its content sat under
`## [Unreleased]` -- and no mention of #506 at all. The immediate cause was a
release race: #505 and #506 merged fourteen seconds apart, both runs computed
3.2.0, and the one that generated the changelog was building from 0f53508,
which contains #505 and not #506.

Regenerating fixes the heading. It does not fix the omission, and chasing that
turned up something larger: docs/templates/changelog.hbs iterated
`{{#each sections}}`, which is not a field auto-changelog provides. The commit
loop nested inside it had the right field names and had simply never executed,
so no released version in this changelog has ever listed a commit. Every
section from 1.0.0 onward was empty. The `{{#if summary}}` above it worked,
which is why the file never looked obviously broken -- the pending release's
prose showed under Unreleased and was overwritten by the next one.

Removing the dead wrapper is the fix; the inner loop is unchanged. Two further
rendering faults in the same template are corrected: `- ` and the subject sat
on separate source lines, which Markdown reads as an empty list item followed
by a paragraph, and the H1 had the intro paragraph glued to it.

`chore(release)` commits are filtered, which matters for more than one bullet:
`releaseSummary` takes its prose from the newest commit in a release, and that
is always the bodiless `chore(release)` commit, so every section rendered
without a summary. Dropping them restores the writeups. The flag has to be
passed as `--ignore-commit-pattern` on the command line; auto-changelog reads
it from argv only and accepts the same key in .auto-changelog silently without
ever applying it. Both camelCase and kebab-case were tried before the flag
moved.

An earlier version of this change ran `prettier --write` on the generated file,
because its output stops being prettier-clean once sections carry prose.
Measured before shipping it: prettier does not merely reformat this file, it
corrupts it. Prose containing `DESIGN_PRINCIPLES` and `corrects _to_` on nearby
lines is read as markdown emphasis spanning both, and rewritten to
`DESIGN*PRINCIPLES` and `corrects \_to*`. It is not idempotent either, so a
release would have mangled a little more each time -- and the mangling lands in
commit prose nobody would think to re-read.

docs/CHANGELOG.md goes in .prettierignore instead, which is where a generated
file belongs. The release step now says explicitly that it is not formatted,
so the next person to notice the file is unformatted does not re-add the step.

Rebased onto 3.3.0; the conflict was the generated file itself and was resolved
by regenerating rather than merging lines. 265+ sections now carry the commits
and summaries they should always have had, including 3.2.1, 3.2.2 and 3.2.3.

lint 0 errors.

-
fix(changelog): render every release's commits and summary, starting with 3.2.0 ([41b1330](https://github.com/juspay/svelte-ui-components/commit/41b1330be1ad771f5bbf47ee36ef0e906af1bc3a))

## [3.3.1](https://github.com/juspay/svelte-ui-components/compare/3.3.1..3.3.0) - 4 September 2026

`table` carried `display: block` and `overflow-x: auto` but no intrinsic
width, so the block box was exactly its container's width and there was
nothing to overflow with. A six-column reply compressed to fit instead of
scrolling: measured at a 480px container, scrollWidth 480 against
clientWidth 480.

The scroll container is a wrapper rather than the table itself, because
`display: block` is what makes `overflow-x` apply to a `&lt;table&gt;` and it
also strips the element's table semantics -- assistive technology loses
row and column navigation on exactly the content that most needs it.
Table.svelte reaches the same shape with `.table-scroll`. Each table is
now wrapped in `.markdown-table-wrapper`, which scrolls and is bounded by
`max-width: 100%`, while the table keeps `display: table` and takes
`width: max-content` with `min-width: 100%` to overflow it.

`tabindex="0"` on the wrapper is the other half. A box with
`overflow-x: auto` cannot be scrolled with arrow keys unless it can hold
focus, so without it the new scrolling was mouse-only. BarChart and Book
both pair a scrollable region with a tabindex.

Width alone does not fix the compression, which is the part worth
recording. The container sets `overflow-wrap: anywhere` so an unbroken
string in a model reply cannot force the message wide. Inside a table
that makes every character a break opportunity, so `max-content` resolves
to `min-content` and the table collapses exactly as before. Cells opt back
out with `overflow-wrap: normal`. Either half alone measures 480 against
480.

`tableLabel` names the region. Supplying it adds `role="region"` and
`aria-label`; without it the wrapper stays keyboard-scrollable and
announces no landmark, since a region the user cannot identify is worse
than no region. Declared on the custom element as `table-label`.

Cells keep `white-space: normal`, so a table that does fit still wraps
inside its cells rather than being forced onto one line.

A tab stop with no visible ring is a keyboard user's dead end, so the
wrapper draws a `:focus-visible` outline, themed by
`--markdown-text-focus-outline-color` with the same default Table uses
for its focusable rows.

Five demo-page tests, on two new demo sections since the existing
two-column table cannot overflow anything: the wrapper overflows while
the table keeps `display: table`; the wrapper is focusable and ArrowRight
really scrolls it; the focused wrapper shows an outline; every body row
shares the header's column edges, not just the first; and the region is
named only when a label is passed. Six unit tests pin the string the
post-processor emits: one wrapper per table, role and label only when
labelled, an escaped label, several tables, inline mode, and no table.

-
fix(MarkdownText): scroll a wide table in a focusable wrapper, not the table ([5cb4df4](https://github.com/juspay/svelte-ui-components/commit/5cb4df477ae1600b2cfe8a9dd77ad6d507b90a17))

## [3.3.0](https://github.com/juspay/svelte-ui-components/compare/3.3.0..3.2.3) - 4 September 2026

Phase 2 of docs/EVENT_CASING_MIGRATION.md. Phase 1 gave every grandfathered
event prop its correct spelling alongside the old one; this tells a consumer
which of the two they are using, once, and what to run to move.

Dev-only, because a production warning is noise a consumer cannot act on
mid-incident and 142 of them would bury real output. `import.meta.env.DEV` is
the guard specifically because the bundler statically replaces it, so the call
is removed from a production build rather than merely skipped at runtime.

Once per component-and-prop rather than per render: a deprecated prop on a list
row would otherwise warn a thousand times, and the key includes the component
because `onclick` is deprecated on many of them -- deduplicating on the prop
alone would report the first and silently hide the rest.

Rebased onto 3.2.0. Review responses follow.

## The removal version is a constant, and it is a commitment

`DEPRECATION_REMOVAL_VERSION` replaces the literal in the message. The reviewer
called this cosmetic; it had stopped being cosmetic. The string was written
while #506 was expected to cut 4.0.0. #506 shipped inside 3.2.0 as a minor, so
this warning was briefly promising consumers a removal version that nothing was
committed to. 4.0.0 is now the agreed target, one place names it, and a test
pins the value so moving it is a deliberate edit visible in a diff rather than
a silent one.

## Not exporting it from src/lib/index.ts is the mark of an internal module

The review reads the absence as an oversight, on the grounds that a
library-wide helper consumers cannot import is either internal or a mistake.
It is internal, and this codebase already says so this way: src/lib/utils.ts
exports ten functions and the barrel re-exports three, leaving getStorageItem,
hexToRgb, rgbToHsv and four more reachable only from inside src/lib. Selective
re-export is the existing convention for exactly this, not an accident.

Components call warnDeprecatedProp themselves when handed a deprecated
spelling; a consumer has no call for it. Exporting it would add public API that
4.0.0 then has to carry. The module now states this rather than leaving the
reader to infer it, which is the ambiguity the finding actually named.

## The env stub can no longer leak

vi.unstubAllEnvs() moves into afterEach. It sat after the assertion in the
production-silence case, so a failure there would throw before the cleanup ran
and leave DEV=false set for every later case in the same worker -- silencing
the warnings they assert and surfacing the failure somewhere it did not happen.

7 unit tests here, all passing. The suite reports 49 failures in
scripts/wc-parity/prop-parity.test.ts; those are inherited from the release tip
this is rebased onto and are fixed by #512, not by anything in this branch --
prop-parity is the only failing file. lint 0 errors.

-
feat(events): warn once, in dev only, when a deprecated prop spelling is used ([5107b4b](https://github.com/juspay/svelte-ui-components/commit/5107b4bfcda2d2638c5ac4ad5ab459d973b01cf6))

## [3.2.3](https://github.com/juspay/svelte-ui-components/compare/3.2.3..3.2.2) - 4 September 2026

Phase 1 of the event-casing migration (#505) gave 56 components a second
spelling for each grandfathered event prop, both wired to the same handler.
It stopped at the Svelte layer. A custom element only forwards what
`customElement.props` declares, so not one corrected spelling was reachable
through a web component: `&lt;sui-toggle onClick={fn}&gt;` set an expando the
component never read.

That is the MAJOR Yama raised on #505 an hour before it merged. It is correct,
and it shipped in 3.2.0 -- verified against the published tarball rather than
the source, where sui-toggle registers `onclick` and nothing else.

126 declarations were missing across 49 wrappers: 119 camelCase synthesized
events and 7 native ones on sui-input. Both directions are real targets.
DESIGN_PRINCIPLES keeps Svelte's lowercase spelling for a native DOM event
forwarded as-is, so Input's `onFocus(event: FocusEvent)` corrects *to*
`onfocus`, while Toggle's `onclick(checked: boolean)` corrects to `onClick`.
The generator discriminates on the signature and had both right.

Generated by scripts/migrate/alias-wc-props.ts, committed rather than run once
and discarded, for the reason its sibling gives: 126 declarations across 49
files is not a diff anyone reviews by eye, and the transform is the only honest
description of what was done to them. Re-running it is a no-op, and a test
pins that.

`isEventProp` deliberately does not match a bare /^on[A-Za-z]/. That would also
take a prop named `once` and declare it a callback. No such prop exists today,
which is exactly why the guard belongs here rather than after one appears.
NATIVE_EVENTS is exported from casing.ts so the rule is stated once.

The risk worth recording: no wrapper had ever declared both spellings of the
same event before this, and Svelte derives an observed attribute by lowercasing
the prop name, so `onclick` and `onClick` both resolve to the `onclick`
attribute and `$$g_p` returns whichever key comes first. Reasoning says that is
harmless because a function cannot arrive through an attribute anyway. The last
time this library reasoned about a custom-element prop instead of measuring it
-- `children` -- the reasoning was wrong, so tests/wc-event-casing-parity.spec.ts
measures it in a browser: both spellings are real accessors, each one reaches
the component, the legacy one still fires, and the corrected one wins when both
are set, matching the component's own `$derived(onClick ?? onclickLegacy)`.

Unit 400 passed (was 343 passed / 49 failed on release) - integration 437
passed - lint 0 errors - check 832 files 0 errors.

-
fix(wc): declare the corrected event spellings on every custom-element wrapper ([f952bfe](https://github.com/juspay/svelte-ui-components/commit/f952bfe7e28734c7495a62c76004df1023bb1b6d))

## [3.2.2](https://github.com/juspay/svelte-ui-components/compare/3.2.2..3.2.1) - 4 September 2026

Principle 1 says every visual decision is a custom property with a fallback.
It does not say what happens when there is no declaration at all, and that
turns out to be the one gap in the theming contract a consumer cannot work
around: the cascade can override a rule, but it cannot invent one.

Found by 515. `.toggle-button` had a :hover rule and no :active rule, so
--theme-switcher-bg-pressed had nowhere to land and no arrangement of the
consumer's stylesheet could have produced a pressed state. The component read
as fully tokenised the whole time, because every rule it did have was.

The measurement is what makes it worth stating rather than asserting: across
42 routes and 573 elements in five interaction states on an embedded Shopify
Admin surface, every divergence from the host closed by feeding tokens from
the consumer's side except two, and both were a state no rule painted.

No change to behaviour, tests or the public API.

-
docs(principles): a token can only reach a state the component paints ([c5770bd](https://github.com/juspay/svelte-ui-components/commit/c5770bd3d1e2d5a8cd88a79758dd3e997c521eaf))

## [3.2.1](https://github.com/juspay/svelte-ui-components/compare/3.2.1..3.2.0) - 4 September 2026

The toggle button had a :hover rule and no :active rule at all, so pressing
it was visually identical to hovering it and the control gave no confirmation
that the press had registered. Found by measuring every interactive control in
five interaction states on a Shopify-embedded surface: this was the last one
with no pressed state, and it was unreachable from the consumer side because a
token cannot feed a state the component never paints.

--theme-switcher-bg-pressed follows the existing bg / bg-hover naming and ships
a literal fallback like every other token in this file, so consumers that set
nothing keep a working default. It is deliberately not called -bg-active: here
"active" already means the SELECTED segment (--theme-switcher-icon-color-active,
--theme-switcher-segment-active-bg), so that spelling would be ambiguous.

.segment-button is left alone. It paints selection through a sliding indicator
behind a transparent button, so a pressed background there is a separate design
question rather than the same one-line fix.

Verified by the new spec, which asserts all three states resolve to distinct
colours — a pressed state equal to hover is the same defect wearing a new
token. Negative control: with the rule removed the spec fails reporting the
hover colour where the pressed colour was expected.

-
fix(ThemeSwitcher): add a pressed state to the toggle button ([0b331e2](https://github.com/juspay/svelte-ui-components/commit/0b331e27520982e6117758957833ed549c6ad987))

## [3.2.0](https://github.com/juspay/svelte-ui-components/compare/3.2.0..3.1.6) - 4 September 2026

Adding a prop to a Svelte component and forgetting its custom-element wrapper
has shipped repeatedly, and it is invisible from the Svelte side: every Svelte
test still passes, because an undeclared prop simply gets no accessor and no
observed attribute. A web-component consumer sets it and silently gets nothing.

This closes the class rather than the three reported instances.

- 185 props declared across the wrappers, taken from the components they wrap.
- Three wrappers existed on disk that src/wc/index.ts never imported, so
customElements.define never ran and sui-hitl, sui-attachment-chip-row and
sui-typewriter-text did not exist for any consumer. Nothing referenced those
files, which is why no build error ever pointed at it.
- scripts/wc-parity/ compares each wrapper against its component and fails the
build on a gap, so the next one cannot ship the same way.

Four defects found by measuring rather than reading, each verified in a browser:

- `aria-haspopup="menu"` never reached sui-button. Svelte derives the observed
attribute by lowercasing, so it was listening for `ariahaspopup`.
- `spellcheck="false"` arrived as `true`. Svelte's boolean conversion is
presence-based, and the prop is a tri-state a presence check cannot express.
- LottiePlayer's `oncomplete`/`onerror` were assignable but never called: the
wrapper's own handlers sit after {...props} and did not forward.
- A slot-backed snippet declared in the component body also sits after
{...props} and wins, so `element.icon = fn` was declared but unreachable —
the same defect one layer up. The branch now lives inside the snippet,
because hoisting a &lt;slot&gt; out of the component body compiles it against a
`$$props` binding that is not in scope and renders nothing at all.

`children` is now host-reserved. Declaring it does not merely shadow
`Element.children`, it leaves `element.children` returning undefined, so
`el.children.length` throws. Thirteen declarations added on this branch and
never published are removed. The three that DID ship — sui-chat-bubble,
sui-draggable, sui-resizable — keep theirs, because removing a published
property is breaking; they are recorded in the ratchet and wait for 4.0.0.
sui-status gains default-slot forwarding, which is additive and closes the
review finding on #503 without spending a major.

Pages concurrency moves from the workflow to the build job. At workflow scope
cancel-in-progress cancels the whole run including deploy, so a second push to
the same ref could kill a deployment mid-flight — the half-published site the
deploy group exists to prevent.

Consumers get advance notice of the 4.0.0 `children` removal: a codemod rule
that reports `.children =` assignments without rewriting them, the codemod
published so `npx sui-codemod --dry-run ./src` works without a checkout, a
README section, and a dev-only install notice. Nothing in this release breaks.

423 integration tests, 387 unit, check:wc 0 errors, lint clean.

-
feat(wc): expose every component prop on its custom element, and register three ([97576f4](https://github.com/juspay/svelte-ui-components/commit/97576f4260b4ce3d976482b6d22b04c99ec2e73a))
-
feat(events): accept the corrected spelling for every event prop ([0f53508](https://github.com/juspay/svelte-ui-components/commit/0f535083ad74c0e71da4f2d1318c04bc058d38b2))

## [3.1.6](https://github.com/juspay/svelte-ui-components/compare/3.1.6..3.1.5) - 3 September 2026

Closing the last two open review threads from the chat-primitive PRs (#458
to #461), found by a transcript audit: 23 threads there were never answered,
and 21 are already fixed in code on release.

speech-to-text demo: `bind:value` wrote the user's keystrokes into a
$derived override that is discarded as soon as `committed` or `listening`
changes. Nothing was actually lost, because the `oninput` handler already
puts the text into `committed`, but that made a two-way binding whose
correctness depended entirely on a sibling handler. The binding is now
one-way for both composers, so the derived is display state and `oninput` is
the only write path, which is what it was already doing.

ChatBubble: `--button-content-gap: 0px` had no explanation. Button uses that
gap to space an icon from its label; the launcher renders an icon alone in a
circle, where the gap pushes the glyph off-centre. The reset belongs here
rather than in Button, whose default is right for a labelled button, and
docs/ChatBubble.md already records it as a pill-launcher caveat.

svelte-check exit 0; prettier and eslint clean on both files; chat-bubble and
speech-to-text visual baselines pass unchanged.

-
fix(demo,ChatBubble): stop binding to a derived, and say why the gap is reset ([2051f11](https://github.com/juspay/svelte-ui-components/commit/2051f11db0e9f089069ab9ad93d2600c11f78348))

## [3.1.5](https://github.com/juspay/svelte-ui-components/compare/3.1.5..3.1.4) - 3 September 2026

`statusIcon` defaults to `icons/order-success-icon.svg`. That is a relative URL
resolved against whatever page renders the component, and the library ships no
such file, so it pointed at something real only for an app serving that exact
path at its own root, and resolved to `&lt;route&gt;/icons/order-success-icon.svg`
anywhere deeper -- on the demo, at /components/status, it requested
/components/icons/order-success-icon.svg and 404ed. Every card relying on the
default rendered a broken image, which is how this surfaced: it was visible in
the regenerated visual baseline.

The default itself is unchanged, so this is not a breaking change. An app that
does host that path keeps getting its own file. A built-in inlined SVG stands
in only when the fetch fails.

The fallback is scoped to the untouched default and is deliberately not applied
to an icon the caller supplied: answering a failed failure-icon with a success
checkmark would be worse than showing nothing.

The built-in icon carries no `role` or `aria-label` of its own. Both are in
`Img`'s root allowlist, so an icon declaring them has them copied onto the live
host, where they outrank the label `Img` derives from `alt` -- pinning every
default icon's accessible name to "Success", including on a failure screen. An
earlier version of this change had exactly that bug.

Also adds `statusIconAlt`, additive and defaulting to the previous hardcoded
`'status'`. The generic name is deliberate, since the same icon shape serves
success and failure screens, but a caller can now say what the screen means or
pass `''` to mark the icon decorative when `statusText` already carries it.

Cost worth naming: a page rendering the default still makes one failing request
per Status before falling back. Removing that means changing the default, which
is the breaking change this avoids.

Verified: 3 specs cover the fallback painting a real icon, the caller's icon
being fetched and not replaced, and the accessible name coming from
`statusIconAlt`. 405/405 functional, 286/286 unit, lint and check clean, and
the status visual baseline matches without regeneration.

Review follow-ups:

- docs/Status.md still advertised the built-in icon as the prop default. That
was true of the first version of this change and stopped being true when the
default was left alone, so the table documented a contract the component no
longer had. The Default column reads `'icons/order-success-icon.svg'` again,
with the fallback explained in the description.
- The caller-icon test never forced the caller's URL to fail, which is the only
state where the scoping matters -- and it asserted the icon was visible, which
the built-in fallback would also satisfy, since both render as an &lt;svg&gt;. It
now aborts the request and asserts the absence of an inlined &lt;svg&gt;: a failed
caller icon stays a plain &lt;img&gt;. Checked against a negative control: making
the fallback unconditional fails exactly this test.
- statusIconAlt was only asserted at its default, so the prop could have stopped
being forwarded without the test noticing. Two demo cases now pass a
distinctive name and an empty string, with specs for each.

Second review round:

- statusIconAlt was added to Status.svelte but omitted from the `sui-status`
wrapper, so web-component consumers had no accessor or observed attribute.
This is the same recurring wrapper-parity gap documented by the existing
choicebox show-indicator spec. Added `status-icon-alt` as a reflected String
prop and a bundle-level test covering both a named and decorative icon.
Verified with a negative control: removing the wrapper declaration fails both
tests.
- The new custom-element test queried the shadow root in a bare evaluate right
after appending and flaked under a combined run. Uses Playwright locators now,
which pierce open shadow roots and auto-wait for the first render.

-
fix(status): stand in for the default icon when its file is absent ([d96be5a](https://github.com/juspay/svelte-ui-components/commit/d96be5acd0fed1c0d499b33d77dad47b6807e921))
-
fix(visual): allow 12 pixels on task-list only, for one unstable arc edge ([3233a9b](https://github.com/juspay/svelte-ui-components/commit/3233a9b86b99c34f08c35e54e28f591db0b9548c))

## [3.1.4](https://github.com/juspay/svelte-ui-components/compare/3.1.4..3.1.3) - 3 September 2026

Both routes were excluded as "unstable under suite load", which was true when
written but was never re-tested after the viewport work. Retested by emptying
EXCLUDED, generating baselines for both, and running the full suite repeatedly.

task-list is stable and is now baselined. Its stated reason -- "one of the
tallest demos with staged reveals" -- was the fitting problem: the demo grew
past the viewport, the old loop ran out of attempts, and the capture stitched
mid-scroll. That was fixed when growth that tracks the viewport started being
detected, and this route has simply been excluded ever since on a reason that
no longer applies. Two consecutive full-suite runs: 93 passed, 1 skipped, 0
failed, with task-list green in both at ~800ms.

thinking-indicator stays out, now with the measurement instead of an
impression. Within a single test's own retries the captured height walks
2029 -&gt; 2035 -&gt; 2121 -&gt; 2150 -&gt; 2059px. The animated dots are pinned by the
stylesheet; the per-second elapsed counter is not, because it retimes the
layout on a real timer the manual clock does not drive. Its reason in EXCLUDED
now says that, so the next person deciding whether to re-test it can tell what
would have to change first.

Baselined coverage goes from 92 routes to 93.

-
chore(visual): baseline task-list, and measure why the other stays out ([9aa8526](https://github.com/juspay/svelte-ui-components/commit/9aa8526487d2510547ccc8e5353b1dddd885ec59))

## [3.1.3](https://github.com/juspay/svelte-ui-components/compare/3.1.3..3.1.2) - 2 September 2026

The 2 September sweep of review threads on the merged component-reuse PRs
answered all 107 unresolved threads against release 3.1.0; fifteen were
genuinely open. This lands all of them.

Accessibility: Carousel marks the active dot aria-current; ListItem drops
aria-selected together with role/tabindex under suppressRoleAndTabindex;
Input gates aria-invalid on !actionInput exactly as the visible error state
already is; Accordion gives the trigger an id and makes the panel a region
labelled by it.

Behaviour: Status applies its weight/colour defaults only to the plain div
so a heading statusTextTag takes the application's typography;
TypewriterText resyncs revealedWordCount after a bulk reveal;
lockBodyScroll/unlockBodyScroll restore the host's prior inline overflow
instead of clearing it.

Web components: sui-status exposes status-text-tag; sui-chip-input exposes
editable (attribute) and onedit (property).

Docs: browser-resolvable bundle URL in the ChipInput and DateRangePicker
pages; the 2.136.0 ChipInput test-id rename recorded as a migration note;
Combobox notes that aria-label names the listbox, shows inputProperties.label
for the input, and lists allow-create; the Pill spec comment describes the
regression guard it actually is.

Every behavioural change is pinned by a demo-route Playwright test; two demo
pages gained a case for that purpose. check:wc stays red on four untouched
files (pre-existing, not run by CI).

The /components/input visual baseline is regenerated in the pinned Playwright
container for the new demo section (980x4362 -&gt; 980x4561; only that page changed).

Review follow-ups: the actionInput demo field is named through ariaLabel so it
keeps an accessible name with its label hidden, and the Carousel test asserts
exactly one aria-current dot across the strip after navigation.

Yama's review of 959c3ca3e: the Accordion trigger id is derived from the
per-instance uid rather than effectivePanelId, so a panelId assigned after
mount moves the panel's id without renaming the trigger (pinned by a
demo-route test that assigns panelId late and asserts the trigger id and
aria-labelledby hold); Carousel's dot expressions use strict equality;
docs/Accordion.md records the region/aria-labelledby wiring and that an
icon-only trigger snippet needs text or an aria-label on the icon for its
accessible name. The /components/accordion visual baseline is regenerated in
the pinned container for the new demo section (980x800 -&gt; 980x1029).

-
fix(a11y): close the fifteen open review findings from the component-reuse PRs ([69c035e](https://github.com/juspay/svelte-ui-components/commit/69c035e9e4d600f69f5f63357490bc9b649f0985))

## [3.1.2](https://github.com/juspay/svelte-ui-components/compare/3.1.2..3.1.1) - 2 September 2026

`lint` ran `prettier --check src && eslint src`, so `scripts/` and `tests/`
were never checked at all. That gap was reported on #495 and is the reason a
banned `undefined` reached review on #500 instead of failing locally. Extending
the script to `src scripts tests` surfaced 31 real violations of rules this
repo already enforces everywhere else.

Lint coverage:

- analyze.ts asserted `value as UnknownRecord`, which `consistent-type-assertions`
bans outside test files. Type predicates are banned too, so there is no way to
tell the compiler a narrowed `object` is keyed by string. `asRecord` now copies
the own enumerable keys instead. The copy is shallow, so nested nodes keep
their identity and the AST walk is unchanged -- verified against lighthouse
below.
- `undefined` is banned repo-wide; signatures.ts returned `string | undefined`,
casing.ts took `string | undefined`, and map.test.ts (added last change) used
it in four places. readSignature returns `string | null`; forwardsDomEvent and
deriveEventName take `unknown`, which is what their bodies already narrowed.
- check-event-casing.js was missing `curly` braces in four places and was not
Prettier-formatted.
- tests/ had six unformatted files, six more `undefined` comparisons, an
unnecessary escape, and an unused locator.

Three findings from #495, all still open:

- transformModuleSpecifiers matched with a context-anchored regex, reasoning
that a specifier only follows `from`, `import`, `import(` or `require(`. True,
but those words appear just as readily in a comment or inside a quoted string,
and the regex rewrote those too: a fixture with the package named in a line
comment, a block comment, a string literal and one real import rewrote all
four. It now parses with TypeScript, which is already a devDependency and
already type-checks this directory, and replaces only the literal's interior
so the quote style survives. Static, re-export, dynamic, `require` and
`import()`-in-type-position are all covered by tests.
- cli.test.ts kept `dir` and `lines` as module-level mutable state. Each test
now builds its own project, cleaned up through `onTestFinished` so removal
happens whether the test passes or throws. (The reported reason -- that
afterEach would not run on a throw -- is not accurate; vitest runs it either
way. The shared mutable state was worth removing on its own.)
- Both script tsconfigs included `./*.ts`, so a nested file would have escaped
`check:codemod` / `check:migrate`. Now `./**/*.ts`.

Verified: 288/288 unit, 136/136 across scripts/ (was 133), lint and check clean
under the widened scope. The migrate CLI re-run against lighthouse reports 385
.svelte files, 0 blockers, 0 findings -- identical to before the asRecord
rewrite. Checked against a control, since a zero from a broken detector looks
the same: a fixture with `showBackButton={false}`, `showBackButton="{false}"`,
a bound guard and a bare Toolbar flags exactly the last two.

---

Review on this PR found four more, including a regression this PR introduced.

- `import X = require('x')` stopped being rewritten. Its specifier hangs off an
ExternalModuleReference rather than a call expression, and the regex being
replaced had matched it by accident through the bare `require(` context. The
parser walk did not look for it, so switching to a parser silently dropped
syntax that used to work. Handled now, with a test.

- asRecord could be fed dependencies through `__proto__`. `JSON.parse` makes it
an ordinary own key, and assigning it re-points the copy's prototype instead
of adding a field, so a manifest declaring neither svelte nor the library
still answered for `dependencies` through the chain -- reported as satisfying
the peer when nothing was declared. Copied with `defineProperty` now, which
creates an own data property instead of invoking the setter.

- readSignature interpolated the prop name into a regex unescaped, the same
hole already fixed in map.test.ts. Escaped.

- Documented why `Reflect.get` and `defineProperty` are used rather than plain
indexing and assignment, and that only string keys are copied.

Verified after: 290/290 unit, 138/138 across scripts/, lint and check clean.
lighthouse unchanged at 385 files / 0 findings, and the four-case control still
flags exactly the bound and bare Toolbars.

-
fix(codemod): lint scripts and tests, and parse module specifiers ([96f8e9f](https://github.com/juspay/svelte-ui-components/commit/96f8e9fc401b32fa845e8f82775415ac17e81105))

## [3.1.1](https://github.com/juspay/svelte-ui-components/compare/3.1.1..3.1.0) - 2 September 2026

Review comments that arrived on #494-#499 after I reported each PR done, and
were never addressed before merge. All verified against the merged code before
anything was changed; three turned out not to hold and are left alone.

Fixed:

1. The codemod rewrote Stepper consumers onto a deprecated prop (#495, MAJOR).
`StepperProperties` marks `onhandleStepClick` "@deprecated Use onstepclick
instead", and the map targeted it. The cause is in the map's derivation
rule: pairs were accepted when lower(sui) === lower(poly), which is
deprecation-blind, so an alias whose lowercase spelling matches the fork's
outranks the canonical prop and wins the pair. A consumer running the
codemod landed on the one spelling of that event scheduled for removal.
Stepper is the only affected pair of the 28. The target is now `onstepclick`,
with `onhandleStepClick` still recognised as a source in the to-poly
direction so a SUI consumer on either spelling converts.

map.ts had no test at all, which is how this got through. map.test.ts now
asserts no target is @deprecated, every target is really declared, and a
pair may only differ by more than case in order to step over a deprecated
alias. It fails on the old map.

2. Two visual-suite stabilisers gave up silently (#496, MAJOR). This one found
a real bug underneath it:

- fitViewportToContent returned after 4 attempts whether or not the height
had settled. Two demos never settle, because the shell is min-height:100vh
and they add their own full-height element -- every pixel the viewport
gains comes back as content. Measured: `table` is 36388px at every
viewport, `brand-loader` grows 1x the viewport gain, `status` grows 3x.
The loop was running out of attempts and capturing at whatever size the
budget left, which is why brand-loader kept flaking. status was the
clearest symptom: its baseline had inflated to 60209px, ~92% stretched
empty space. Growth that tracks the viewport is now detected and the page
pinned to the default viewport. Anything moving for a third reason throws
instead of being captured mid-scroll.

Both baselines are regenerated. status drops to 2609px, 84% smaller, with
all seven demo variants still in frame (checked by eye, not by size).

- waitForImages snapshotted document.images once, so an image appended while
the first batch settled was never awaited. It rescans each round.

3. docs/Img.md claimed child elements are "inlined as-is" (#498). True before
that PR, false after it -- sanitizeInlinedSubtree was added precisely
because the root allowlist alone was bypassable, and the sentence describing
the old behaviour was left behind. Documentation understating a security
boundary is worth more than the minor it was filed as: a reader deciding
whether to inline a third-party SVG would have concluded it is not safe. Now
states what is actually stripped.

4. The ci.yml comment still asserted the "11 consecutive green runs" figure
(#494). That was withdrawn during review of #494 itself, when the first run
with the gate enabled caught a failing spec -- but only the PR body was
corrected, and the workflow is the copy that outlives the PR. The field was
backwards too: continue-on-error rewrites the step's `conclusion` to
success, so `outcome` is what survives it.

5. scripts/visual-test.sh documented `--update` in its own usage block (#496).
`playwright test --update` exits with "unknown option". package.json already
used --update-snapshots, so only the path through the script's header was
broken.

6. Nothing enforced the container/package lockstep in CI (#496). visual.yml
only asked for it in a comment. It now checks that the image ships the
browser Playwright expects and names the three files to update. Deliberately
a check and not `playwright install`, which was the suggested fix: installing
inside the container shadows the image's pinned browser, so CI would
silently rasterise differently from every laptop -- the exact drift these
pinned baselines exist to catch.

Not changed, having checked:

- The image tag version parse handles the tag shape it was reported to break
on: %%-* strips from the first hyphen, so v1.60.0-jammy-amd64 yields 1.60.0.
- Route discovery was reported to miss demos against a 97-directory tree with a
SKIP_SLUGS filter. There are 94 directories and no such constant; the filter
is EXCLUDED, which emits visible skipped tests. 92 baselined + 2 excluded
accounts for all 94. Deriving the list from _nav.ts instead would weaken the
guarantee, since a demo on disk but missing from the nav would go
unscreenshotted.
- A workflow-level env for the pnpm version is per-workflow, so it cannot
deduplicate a version pinned in both ci.yml and visual.yml, and would make
visual.yml diverge from ci.yml. The fix that would collapse both is a
packageManager field, which changes local resolution for everyone and is not
a review-sweep edit.

Also carries the five findings from #499 that opened this PR: semver range
intersection for the peer check, AST-literal detection for showBackButton
(JSON.stringify matched "computed":false on any MemberExpression, so a bound
guard read as disabled and its affected usage went unreported), the CSS
selector line offset, JSON.stringify on --target, and file-URL entrypoint
detection for Windows.

Verified: 97/97 in scripts/codemod (was 96, and map.ts had no test file),
36/36 in scripts/migrate, 285/285 unit, lint and check clean. Visual suite run
in the pinned container twice end to end.

---

Second round: seven review comments on this PR itself, all verified.

7. isFalseLiteral read only the bare ExpressionTag shape (MAJOR). Svelte types
an attribute value as `true | ExpressionTag | Array&lt;Text | ExpressionTag&gt;`,
and quoting a single expression -- showBackButton="{false}" -- produces the
one-element array. So a Toolbar whose control genuinely never renders was
reported as affected. This one errs the safe way, unlike the false negative
it replaced: it over-reports rather than under-reports. Test written first
and watched fail.

8. The viewport-relative heuristic could misclassify legitimate growth, on code
added earlier in this same PR. `height - previousHeight &gt;= viewportGain - 1`
treats any growth past the viewport gain as viewport-relative, so a page
that reveals a large section when given room would be pinned to the default
viewport and lose everything below the fold.

The suggested fix was an allowlist of the two known routes. Not taken: that
hardcodes the answer, so a future viewport-relative demo regresses silently
to the old behaviour. The classification is now confirmed rather than
inferred -- shrink the viewport and check the content follows it down.
Content sized against the viewport shrinks with it; content that was merely
revealed does not. Pinned routes are logged, which was the good half of the
suggestion.

Verified: the full suite pins exactly 2 routes and leaves the other 90
alone. A single delta could not have told those apart.

9. The entrypoint guard used `undefined`, which the repo's ESLint config bans.
It only escaped because `lint` covers `src` alone -- the same gap reported
on #495 and still open.

10. The --target injection test asserted the manifest was uncorrupted but never
that the apply happened, so a refusal would have satisfied every assertion
in it. Now asserts exitCode and applied.

11. waitForImages re-added listeners to an image still pending on the next
round. Watches are memoised in a WeakMap.

12. docBlockFor interpolated a prop name into a regex unescaped. Every current
name is a plain identifier, and the first test in the file asserts each one
resolves, so a miss would already fail loudly -- escaped anyway.

Kept, with evidence: `intersects(..., { loose: true })` was reported as
possibly accepting prereleases unexpectedly. Measured across 18 ranges, loose
changes the answer for exactly one -- ^05.41.2, where strict parsing throws and
would report a blocker that does not exist. Both prerelease examples named in
the review resolve identically either way. The mode is safer, not looser; now
documented and pinned by a test.

Final: 286/286 unit, 134/134 across scripts/, lint and check clean, visual 92
passed / 2 skipped / 0 failed in the pinned container.

-
fix(review): resolve the findings left open on merged PRs ([78883b5](https://github.com/juspay/svelte-ui-components/commit/78883b54367b7db047226fe6674f1c2089809db8))

## [3.1.0](https://github.com/juspay/svelte-ui-components/compare/3.1.0..3.0.0) - 2 September 2026

Three related pieces of the same job: getting a consumer from where it is onto
the next major without hand-editing.

CONSUMER MIGRATION SCRIPT (scripts/migrate)

Audits a project against 3.x, reports what blocks the upgrade, and applies the
dependency bump when nothing does. Reports by default; nothing is written
without --apply.

3.0.0's breaking surface is one thing: with no backIcon, Toolbar's default back
control moved from &lt;div role="button"&gt;&lt;img&gt;&lt;/div&gt; to &lt;button aria-label&gt;&lt;svg&gt;.
Usages passing showBackButton={false} or their own backIcon are unaffected. Only
a literal false counts as disabling -- a bound expression could be either, and a
spread hides the props -- so both are surfaced for review rather than assumed.

Reads the manifest, never node_modules: an installed tree can be stale relative
to what a project declares. A checkout here reported svelte 4.2.8 and library
1.34.0 while its own package.json asked for svelte ^5.55.9 and 2.19.2, and
trusting the former would have produced a confident, wrong answer about which
framework the project is on. Refuses to --apply while a blocker stands, since
bumping past an unsatisfied peer produces a tree that cannot install.

Verified against lighthouse: 385 .svelte files, no blockers, no affected usage
-- its one Toolbar passes showBackButton={false}. Checked against a negative
control: removing that guard from the same real file flags it at the exact
Toolbar line, so the zero is a real absence, not a detector that finds nothing.

EVENT-CASING CHECKER FIX

The checker decided a prop forwards a native DOM event by matching its NAME.
That is wrong for props whose names collide with a DOM event but which hand
back domain data: TypewriterText's onProgress passes a TypewriterProgress,
Table's onToggle passes (rowIndex, checked, originalIndex), ThinkingIndicator's
onToggle takes nothing. Six such props were baselined as violations, and
lowercasing them would have renamed correct props into wrong ones.

Classification now reads the declared type. Verified no prop declares its DOM
event type on a line other than its own, so the line-based test is sound.

The stricter rule also removes an unintended excuse: a prop whose name matched
a DOM event was previously never checked at all. That surfaced 48 real
violations the old checker never reported -- Accordion.ontoggle,
Checkbox.onclick, Img.onerror, Slider.oninput and so on. The baseline goes
100 -&gt; 142: six false positives out, 48 previously-invisible violations in.
No prop is renamed and the check still reports 0 new.

RENAME MAP FOR 4.0.0 (scripts/migrate/casing.ts, docs/EVENT_CASING_MIGRATION.md)

All 142 have a mechanically derivable target; none needs a human to pick a
name. The hard-looking group is the synthetic events written entirely in
lowercase, where the word boundaries are no longer in the name -- but
segmenting against a closed domain vocabulary resolves every one of them
exactly one way: onbarclick -&gt; onBarClick, onopenrichfile -&gt; onOpenRichFile,
onafterclose -&gt; onAfterClose. Where a body ever segments two ways, every
candidate is reported rather than one being silently chosen.

casing.test.ts asserts this against the real baseline: 142 resolved, 0
unresolved, and no derived target collides with an existing prop on its
component. That test is the guard -- a future violation whose name cannot be
derived fails it, which is what keeps the eventual rename mechanical.

The plan sequences the rest: additive aliases for all 142 (a 3.x minor), a
dev-only deprecation warning, then removal in 4.0.0 once the aliases have
shipped. Consumers migrate through the existing scripts/codemod transform,
whose rename map is data.

vitest 29/29 in scripts/migrate, full unit suite green, lint and check clean.

-
feat(migrate): add consumer migration script for the 3.x upgrade ([a453ea7](https://github.com/juspay/svelte-ui-components/commit/a453ea770cebffc06b6d31b7239df3745a36f095))
-
feat(migrate): consumer migration script, casing rename map, and checker fix ([48281df](https://github.com/juspay/svelte-ui-components/commit/48281df1fa5908a6dbf4dfc80908d9d827b5f294))

## [3.0.0](https://github.com/juspay/svelte-ui-components/compare/3.0.0..2.136.12) - 2 September 2026

Toolbar was the only component in the library whose default rendering made a
network request: `backIcon` defaulted to
`https://sdk.breeze.in/gallery/icons/back.svg`. A default that fetches will
hang or 404 offline, cannot follow `currentColor`, and pins a first-party
component to a CDN path nobody in this repo controls. Twelve other components
already inline their SVGs; this brings Toolbar in line.

The control itself was a `&lt;div role="button" tabindex="0"&gt;`, so Enter and
Space did nothing unless the consumer wired `onkeydown` themselves, and the
only accessible name was the image's alt text. It is now a native `&lt;button&gt;`
with `aria-label` from the new `backLabel` prop (default 'Back'; an empty or
whitespace-only value falls back to the default so the name is never
stripped). Keyboard activation and the name come for free; the icon is
decorative. `box-sizing: content-box` keeps the outer box identical to the
div it replaces regardless of the UA button stylesheet.

What does NOT change:
- `backIcon={null}` (or '') still renders no back control at all — a contract
the existing test pins and consumers rely on.
- A consumer-supplied `backIcon` URL still renders as an `&lt;img&gt;`.
- Every existing token keeps its value.
- The title's typography tokens are untouched: `--toolbar-text-font-size` /
`-weight` with their 18px/normal defaults are the correct library pattern
and overridable per consumer.

New: `backLabel` prop (also `back-label` on the web component),
`--toolbar-back-icon-color` (default inherit), and a keyboard-only focus ring
via `--toolbar-back-button-focus-outline` / `-offset`. `playwright-report/`
and `playwright-report-visual/` are now gitignored beside `test-results/`.

Tests: the "unconfigured toolbar" test now asserts a `&lt;button&gt;` carrying an
inline `svg` with `stroke="currentColor"`, no `img`, and `aria-label="Back"`;
new tests cover a consumer-supplied image, Enter/Space activation, the
empty-label fallback and the 48x60 box. Negative control: restoring the old
`&lt;div&gt;` markup fails exactly the tag and activation assertions and nothing
else. The container-pinned visual baseline for the toolbar demo route is
regenerated (1,577 px: the chevron glyphs and the two new demo instances;
91 other baselines unchanged, 92/92 after).

BREAKING CHANGE: with no `backIcon`, Toolbar renders
`&lt;button aria-label="Back"&gt;&lt;svg/&gt;&lt;/button&gt;` instead of
`&lt;div role="button"&gt;&lt;img src="https://sdk.breeze.in/..."/&gt;&lt;/div&gt;`. Consumers
that selected `.back img`, asserted the old `src`, or themed the image must
size the icon with the unchanged `--toolbar-back-image-height`/`-width`
tokens (they now apply to the `svg` too), colour it with
`--toolbar-back-icon-color`, or pass their own `backIcon` URL to keep an
image. `backIcon={null}` still renders no control. See docs/Toolbar.md.

-
**BREAKING:** feat(toolbar)!: render the default back control as a button with an inline icon ([83c406d](https://github.com/juspay/svelte-ui-components/commit/83c406d81dd20432927b1cf728eed4fb2a7fe88c))
-
test(visual): add container-pinned visual regression suite for the demo routes ([6e28399](https://github.com/juspay/svelte-ui-components/commit/6e2839941280ebd91c07cb753424c6033908223a))

## [2.136.12](https://github.com/juspay/svelte-ui-components/compare/2.136.12..2.136.11) - 2 September 2026

Mechanical migration path for consumers moving between
polymorph-ui-components and @juspay/svelte-ui-components:

- scripts/codemod/map.ts: 28 casing-only event-prop pairs across 9
components (Gallery 4, Input 8, ListItem 5, MediaUpload 1, Modal 5,
Stepper 1, Table 2, Toast 1, Toolbar 1), derived by parsing the
$props() destructure of every component exported by both libraries
and cross-checked against properties.ts/.d.ts on each side.
- scripts/codemod/transform.ts: svelte/compiler (modern AST) based
rewrite of prop names on library components only — resolves import
aliases, namespace imports and &lt;svelte:component this={X}&gt;; expands
shorthand attributes; rewrites import/export/dynamic-import
specifiers incl. subpaths. Spreads, unresolvable tags, default
imports and already-present target names are warned about with
file:line:column instead of being rewritten.
- scripts/codemod/cli.ts: recursive runner with --dry-run diff,
--reverse direction and a summary report; npm run codemod.
- vitest coverage for every pair, both directions, alias/namespace
resolution, negative cases, round-trip idempotency, spread warnings
and the CLI; wired into npm run test:unit. Strict typecheck wired
into npm run check via check:codemod.

-
feat(codemod): add polymorph consumer migration codemod ([a9939e6](https://github.com/juspay/svelte-ui-components/commit/a9939e6244051f85c3649cd0e7232ae27c8401fa))
-
ci: make the Playwright suite an actual merge gate ([e8ca5fb](https://github.com/juspay/svelte-ui-components/commit/e8ca5fbbb3ef0f79ab8688bd8d573158ee80ab76))

## [2.136.11](https://github.com/juspay/svelte-ui-components/compare/2.136.11..2.136.10) - 2 September 2026

Img's inlineSvg path fetches remote markup and adopts it into the live
document. Two ways that let a fetched file run script in the host page.

Root attributes were copied wholesale, so a payload could plant onload/onclick,
clobber the data-pw test hook, set an id (DOM clobbering) or override sizing
via inline style. Root attributes now face an allowlist -- geometry, paint,
and a11y metadata, the set real icon pipelines actually emit and that this
repo's own assets carry.

Descendants were adopted wholesale too, which left the same vector open one
element deeper: an event-handler content attribute becomes a live handler the
moment its element is adopted, so &lt;image onerror&gt; inside the payload runs
exactly like onerror on the root would. Guarding only the root would have
looked like a fix while the hole stayed open -- verified by a test that fires
a child handler for real rather than only asserting an attribute is absent.
Descendants are now stripped of scripting elements, on* handlers, and
javascript: URLs before adoption. A denylist there rather than an allowlist,
because descendants legitimately carry the whole SVG geometry and paint
vocabulary and enumerating it would break real artwork.

transformSvg's contract is preserved: when a transform is present the raw
payload is parsed separately, and root attribute names absent from it were
added by the caller's hook and pass through. Fetched names always face the
allowlist, so an attacker's onload can never ride a transform. If the raw
payload does not parse alone, nothing is attributable to the caller and the
allowlist applies to everything.

Separately: showIndicator shipped on Choicebox in #428 but never reached
&lt;sui-choicebox&gt;, so web-component consumers could not use it. Added following
the wrapper pattern used by the file's other booleans.

Verified: tests fail for the right reasons before the fix (onload/onclick/
data-pw landing on the host; child onerror surviving), 17 passed after across
the new specs plus the existing Img/Choicebox/icon-slot suites. lint and check
both exit 0.

-
fix(Img): sanitize fetched SVG before adoption; expose show-indicator on sui-choicebox ([0d2f92d](https://github.com/juspay/svelte-ui-components/commit/0d2f92d9930a5bb2b50c22583100062bebeea6ff))

## [2.136.10](https://github.com/juspay/svelte-ui-components/compare/2.136.10..2.136.9) - 2 September 2026

A library-wide audit of docs/*.md against current source found substantial
drift accumulated across many merges. File coverage was already 100%
(every component has a doc) -- the problem was accuracy, not existence.

Audited all 95 components; 44 needed corrections. Every finding was
re-derived directly from source rather than trusted from the audit script,
which had several false-positive classes (see below).

Real defects fixed -- docs that actively misinformed:

- Card, Checkbox: both documented a border-radius default that did not
match the code (8px and 3px documented; both actually resolve to 4px via
var(--x-border-radius, var(--radius, 4px))). Corrected, and the shared
--radius fallback token is now documented on both.
- Tabs: `items` was typed `string[]` in the docs. It is actually
`string[] | TabItem[]` -- an entire vertical-nav mode with per-item
icons, status dots, section labels and key-based selection existed in
source and was absent from the docs. Added the TabItem type, the
`activeKey`/`orientation` props, the `onkeychange` event, 3 missing
fields on the `tab` snippet signature, and 17 CSS variables.
- InputButton: the `inputProperties` row inlined a stale snapshot of
OptionalInputProperties missing ~15 props Input has since grown.
Replaced with a pointer to Input's own docs so it cannot drift again.
- DateRangePicker: documented --drp-trigger-hover-border-color; source has
--drp-trigger-hover-border. Corrected.
- FunnelChart: properties.ts documented `maxHeight` as defaulting to
Infinity, but FunnelChart.svelte destructures DEFAULT_CHART_MAX_HEIGHT
(420), matching LineChart, DualAxisBarChart and SankeyChart. Fixed the
stale JSDoc.

Largest gaps closed:

- Table: 11 undocumented top-level props (columns, rows, sortMode,
pagination, toolbarSlot, rowNumberColumn, rowNumberLabel,
summaryRowIndex, headerTooltipIcon, headerTooltipPosition, usePortal --
the last not mentioned anywhere), their supporting types (including the
TableCellValue / TableColumnType / TableBuiltinCellTestIdSuffixes /
TableColumnFilterConfig aliases the declarations build on), and ~58 CSS
variables across new Built-in Cells / Row Numbers / Bulk Toolbar /
Inline Search sections.
- MediaUpload and Gallery: both had a prose CSS Variables section ("see
the .svelte file's style block") instead of the table every other
component doc uses. Replaced with real tables -- 70 and 67 rows
respectively, every variable and default read from source.
- HITL: 4 undocumented testId-override props plus ~29 --hitl-* variables.
- Modal: 8 rows covering a complete disabled-state footer-button theming
surface that existed in code and was entirely undocumented.
- Select: showSelectAll, selectAllLabel, usePortal (all undocumented),
an incomplete optionIndicator snippet signature, and 5 CSS variables.
- Sheet: dismissOnOutsideClick, plus the 4 anchor-position variables that
enable its floating-panel mode.
- Menu: selectedValue, which the new --menu-item-selected-* rows describe
but which had no Props row of its own.
- Smaller prop/variable additions across Accordion, AreaChart,
AttachmentChipRow, Banner, BarChart, BrandLoader, Button, Calendar,
ChatComposer, ChatMessage, ChatMessageList, ChatSuggestions, Choicebox,
CommandMenu, DeltaIndicator, DualAxisBarChart, FileDropzoneTrigger,
FunnelChart, Gauge, GridItem, Icon, IconStack, Input, LineChart, Loader,
PieChart, Pill, SankeyChart, Toast, Toolbar and Tooltip.

51 components were verified clean and deliberately left untouched.
Notable false positives caught before editing anything -- the audit's
aggregate counts were unreliable and each was checked against source:
StatCard's 9 and ToolCallLog's 6 "stale props" (both docs match source
exactly), Stepper's 28 "stale vars" (defined in its sibling Step.svelte),
ThinkingIndicator's 5 "stale props" and 17 "undocumented vars" (this
repo's combined-cell table convention, already documented), props
documented under `## Snippets` rather than the Props table, nested-type
fields mistaken for top-level props, and shared design tokens (--radius,
--chart-*) that are cross-cutting rather than per-component.

Coverage: tests/docs-accuracy-batch{1..7}.test.ts, 33 tests asserting the
newly-documented behaviors are real rather than merely described --
Table's usePortal/rowNumberColumn/toolbarSlot, Tabs' TabItem mode,
Input's readonly/spellcheck, Select's showSelectAll/usePortal, Sheet's
dismissOnOutsideClick, Accordion's disabled trigger, and the themeability
of MediaUpload's, Gallery's, Choicebox's, Modal's, Menu's, PieChart's and
Pill's newly-tabulated variables. Demo instances were added where a prop
had no reachable demo to test against.

Two demo/test corrections worth calling out, both from review:

- The Button demo set ariaHaspopup="menu" on a button with no popup and no
activation handler, teaching an accessibility contract the page did not
honour. Replaced with a real Menu whose `trigger` snippet spreads the
wiring onto a Button -- the pattern docs/Button.md already recommends --
and the assertion moved there, now also covering aria-expanded.
- A SankeyChart height assertion compared Number(getAttribute('height'))
against a cap; a missing attribute yields Number(null) === 0, so it
would have passed vacuously. Added a not-null assertion first.

Verified: pnpm run check (0 errors, same pre-existing warnings), pnpm run
lint (clean, 0 new event-casing violations), and the full Playwright suite
(383 tests) passing serially. Every new test also recorded as a real video,
each decoded with ffprobe (valid VP8, real frame counts, clean ffmpeg
decode) and frame-inspected.

-
docs: correct prop and CSS-variable tables across 44 component docs ([0b80c88](https://github.com/juspay/svelte-ui-components/commit/0b80c887062e4f7e58589cd5bdfa7ed1ef0286a4))
-
fix(SplitInput): resolve overtyped digit independently of caret position ([189e161](https://github.com/juspay/svelte-ui-components/commit/189e1619d7b1256cfaa9816c1e5c96f26017c7c7))

## [2.136.9](https://github.com/juspay/svelte-ui-components/compare/2.136.9..2.136.8) - 1 September 2026

Yama's review of the documentation-accuracy PR surfaced a real,
pre-existing accessibility gap: Accordion's built-in trigger had
role="button" and aria-expanded but no aria-controls. The trigger and
collapsible panel are sibling elements, so aria-expanded announced a
state without identifying WHICH region it governed -- a screen-reader
user could hear "expanded" but had no linked destination to reach.

Added automatic trigger/panel wiring:
- Each Accordion generates a per-instance panel id via $props.id().
- The built-in trigger now has aria-controls={effectivePanelId}.
- The accordion panel itself carries id={effectivePanelId}.
- panelId lets callers supply the id if something external must reference
the panel too; otherwise the generated id avoids collisions between
multiple accordions on a page.

Web-component parity: added panel-id -&gt; panelId to Accordion.wc.svelte
and docs/Accordion.md's HTML-attribute table. The Svelte docs now explain
both the generated default and why this linkage matters for accessibility.

Added a trigger-based docs demo and tests/accordion-aria-controls.test.ts:
1. aria-controls resolves to the panel's actual id -- not merely a
present-but-dangling attribute.
2. aria-expanded tracks the panel's real .expanded state.
3. two instances generate distinct ids.
4. explicit panelId reaches both the panel and trigger reference.

Verified: pnpm run check (0 errors), pnpm run lint (clean), full serial
Playwright suite 354/354 passing. Real video proof combines all 4 tests:
valid VP8, 160 decoded frames (exact parity with all source clips), clean
ffmpeg decode, frame-extracted and visually inspected.

-
fix(Accordion): link trigger to its panel with aria-controls ([ae2d588](https://github.com/juspay/svelte-ui-components/commit/ae2d5889ff53f17ace5b54df951993145e5dcd98))
-
ci(release): publish to npm before pushing any release metadata ([fb5a124](https://github.com/juspay/svelte-ui-components/commit/fb5a124baa071377eab5a18b1b028ad3e613d903))

## [2.136.8](https://github.com/juspay/svelte-ui-components/compare/2.136.8..2.136.7) - 1 September 2026

docs/Combobox.md documented a bind:inputElement prop and built a usage
example on it. Combobox.svelte never declares that prop -- confirmed via
svelte-check against the exact documented example:

error TS2353: Object literal may only specify known properties, and
'inputElement' does not exist in type 'MandatoryComboboxProperties &
OptionalComboboxProperties & ComboboxEventProperties'.
error: Cannot use 'bind:' with this property. It is declared as
non-bindable inside the component.

A consumer who copy-pasted the documented example would get a compile
error, not a working focus-management hook.

The real, already-implemented mechanism is bind:this on the component
instance plus the exported getInputRef() method -- the same pattern
Input itself documents under a "## Methods" section. Combobox had no
such section at all. Fixed docs/Combobox.md:
- Removed the fictional inputElement prop row from the Props table.
- Added a Methods section documenting getInputRef(), matching Input.md's
established format exactly.
- Rewrote the "Accessing the Input Element" example to the real,
working pattern.

Added a demo section (testId="combobox-input-ref-demo") and
tests/combobox-input-ref.test.ts, which exercises the corrected
example verbatim: click a button wired to
comboboxRef.getInputRef()?.focus(), assert the real &lt;input&gt; receives
focus. Verified with a real Playwright video recording (VP8, 37 real
decoded frames, clean ffmpeg decode pass, frame-extracted and visually
confirmed) showing the click producing a focused input with a visible
focus ring.

-
docs(Combobox): fix inputElement docs to describe the real getInputRef() API ([f5eafb8](https://github.com/juspay/svelte-ui-components/commit/f5eafb84d8fb68a110f734d85cb009be42f29a6c))

## [2.136.7](https://github.com/juspay/svelte-ui-components/compare/2.136.7..2.136.6) - 1 September 2026

`release` has been failing `pnpm lint` since ff24661d6, which blocks the
release job at step 6 -- before the version bump, before the tag, and before
`npm publish`. No release can complete until this passes, which is why npm
is still serving 2.136.1 while the repo carries tags up to 2.136.6.

prettier wants the element on one line; it was split across seven:

&lt;Combobox {...rest} bind:value bind:inputValue bind:open bind:highlightedIndex bind:selected /&gt;

Formatting only -- `prettier --write` on the single file, no semantic change.

Verified: `pnpm lint` exits 0 on this tree and 1 on `release` (ce60499,
clean checkout), and `tests/wc-custom-elements.spec.ts` -- the spec that
covers these wrappers -- passes 5/5 on a private PW_PORT.

-
feat: add showIndicator prop and enhance indicator styling ([f6a8947](https://github.com/juspay/svelte-ui-components/commit/f6a8947b3bcb5026ad5e73772de0a3fe42170e00))
-
fix(wc): restore prettier formatting on the Combobox wrapper ([3463cb5](https://github.com/juspay/svelte-ui-components/commit/3463cb5fc8137534fc89b3f8b836c9cfeeec15c7))

## [2.136.6](https://github.com/juspay/svelte-ui-components/compare/2.136.6..2.136.5) - 1 September 2026

line-height: 1 was the only literal left in Pill's style block — every
other typographic property (--pill-font-size, --pill-font-weight,
--pill-font-family) is already hookable, which makes this an oversight
rather than a deliberate contract.

line-height: var(--pill-line-height, 1);

Backward compatible by construction: the fallback is the current
literal, so every existing consumer renders unchanged.

A consuming app that needs a non-default line-height today has no way
to reach this property short of a compound selector that outranks the
library's scoped rule by load order alone — fragile, since it silently
breaks if bundling order ever changes. A custom property has no such
dependency. This is the ninth such hook this programme has contributed.

- docs/Pill.md: added --pill-line-height to the CSS Variables table.
- src/routes/components/pill/+page.svelte: demo pair (default vs.
--pill-line-height: 1.4) with testIds for the new test.
- tests/pill-line-height.spec.ts: asserts the default (line-height: 1 at
13px font-size, used value 13px) is unchanged when unset, and that an
explicit override applies (1.4 * 13px = 18.2px).

-
feat(MarkdownText,ChatMessage): add sanitized markdown rendering ([be6fd57](https://github.com/juspay/svelte-ui-components/commit/be6fd57f60170c6d27ffe814288bbdd294a13cb4))
-
feat(wc): expose ChipInput, ColorPicker, Combobox and SplitInput as custom elements ([ff24661](https://github.com/juspay/svelte-ui-components/commit/ff24661d61290dde69f7d34399ced12e7c4d63ba))
-
fix(Input): give helper text its own color, bring error text to AA contrast ([ad30c04](https://github.com/juspay/svelte-ui-components/commit/ad30c04183b75656b4861a66d081ce44fc1263f6))
-
feat(Pill): add --pill-line-height CSS hook ([1e00cd9](https://github.com/juspay/svelte-ui-components/commit/1e00cd9335cead785c929abf4ae9ccdb8e2c5461))
-
ci(release): migrate npm publish to OIDC trusted publishing ([b982270](https://github.com/juspay/svelte-ui-components/commit/b9822705ef3f2d92bb19c49969875be8bea1fd9c))

## [2.136.5](https://github.com/juspay/svelte-ui-components/compare/2.136.5..2.136.4) - 1 September 2026

The GitHub Pages build has been red on release since 4c099e611 (#483). That
PR replaced 17 picsum.photos references with local assets under
static/demo-media, but wrote eight of the pages with root-relative paths.
Pages builds with BASE_PATH=/svelte-ui-components, and SvelteKit's prerender
crawler rejects any link that does not begin with paths.base:

Error: 404 /demo-media/placeholder-square.svg does not begin with `base`
(linked from /svelte-ui-components/components/badge)

The five pages that already imported `base` were fine; these eight were not.
Same convention as gallery and media-player: import base, interpolate it.

Verified by running the workflow's own command, not by inspection:
BASE_PATH=/svelte-ui-components pnpm build exits 1 on release and 0 here,
and the emitted build/components/badge.html now carries
src="../demo-media/placeholder-square.svg", which resolves under the base.

-
fix(Carousel): restore the properties-bag contract and announce slide changes ([996511f](https://github.com/juspay/svelte-ui-components/commit/996511f9a435472d3a0dc088c2e800393f9c02fe))
-
fix(demo): prefix demo-media asset paths with base so Pages prerenders ([031da8a](https://github.com/juspay/svelte-ui-components/commit/031da8a4c5236c116976909e03a0163f4968ce2a))

## [2.136.4](https://github.com/juspay/svelte-ui-components/compare/2.136.4..2.136.3) - 1 September 2026

Follow-up to a component-redundancy audit across the library. Most findings
were false alarms or already well-documented, but four small, independent
items were worth closing:

- fix(Carousel): Carousel.svelte rendered each slide as
&lt;view.component properties={view.properties} /&gt; -- passing the whole
properties object under a single `properties` prop key instead of
spreading it. Every real component in this library takes individual
named props (title, description, ...), not a single properties bag, so
no normal component could actually receive its properties this way;
Carousel was only usable with a purpose-built wrapper. Found while
building a demo page (Carousel had none, despite existing since before
this component set was audited): Card's title/description silently
rendered empty until this fix. Now spreads correctly.
- Carousel demo page + _nav.ts entry (both previously missing -- the
component existed and was documented in docs/Carousel.md, but was
undiscoverable on the actual docs site).
- docs: cross-reference notes on Select/Combobox and Carousel/Book -- two
pairs that solve similar-looking problems with a real but previously
undocumented distinction (browse-a-list vs type-to-search; auto-play vs
manual pagination). Every other near-pair in the library already does
this (ChipInput/SplitInput, DateRangePicker/Calendar, Resizable/Draggable)
-- these two were the gaps.
- chore(SoundKit): renamed src/lib/soundKit/soundKit.ts -&gt;
src/lib/SoundKit/SoundKit.ts to match every other module's Name/Name.ext
convention. Pure rename + import-path updates -- no public export name
changed (createSoundKit, SoundKit type are unaffected).

No test coverage existed for Carousel at all. Added tests/carousel.test.ts:
one asserting a slide's spread properties actually render (the exact
regression this PR fixes), one asserting dot navigation renders the
newly-active slide's own spread properties. Added testId/dotTestId/
dotsWrapperTestId to the demo page's two instances so the tests have
stable hooks.

Rebased onto latest release (was several releases behind -- this branch
predated ci.yml existing on release at all, which is why CI never ran a
single check on it; confirmed no runs of any kind for this branch prior to
rebasing). Resolved one real conflict in _nav.ts (both this branch and
release's intervening history added entries to the same category).

Verified: pnpm run check (0 errors, same pre-existing warnings only),
pnpm run lint (clean, 0 new event-casing violations), and both Carousel
tests pass -- confirmed via real Playwright video recordings, each decoded
with ffprobe (valid VP8, real non-zero frame counts) and visually
inspected frame by frame, including fixing a video-capture-only issue (the
dot-click test's recording ended before the slide's 0.5s CSS transition
visually settled; added a deliberate wait so the video actually shows the
navigated state, not just the passing assertion).

Yama's follow-up review raised 2 more real findings, both verified against
source before fixing:

- tests/carousel.test.ts: the dot-click test asserted the destination
slide's text via toBeVisible(), which does not account for ancestor
overflow:hidden clipping. Every slide stays mounted inside .slidesDiv
the whole time (.carousel just clips + transforms which one shows) --
confirmed empirically that 'New Arrivals' reports visible=true even
before ever clicking the dot, so the assertion could pass regardless of
whether navigation actually worked. Rewrote to assert the dot's
active-dot class instead (confirmed via the same diagnostic: it
reliably tracks activeSlideIndex, moving from dot 1 to dot 2 exactly on
click), then the content check on top of that as a secondary signal.
- docs/Carousel.md: opened by calling Carousel an "auto-playing
slideshow" that "auto-plays", but autoplay defaults to false --
misleading for anyone rendering &lt;Carousel /&gt; without enabling it.
Reworded to describe autoplay as opt-in.

Yama's second follow-up review raised one real MAJOR finding plus two MINOR
ones, all pre-existing (not introduced by this PR, but in a file it already
touches), all verified against source before fixing:

- MAJOR: dots are role="button" + tabindex="0" -- assistive tech and
keyboard users are told these are activatable buttons -- but only
onclick was wired to moveSlideToIndex; the only onkeydown was a bare
passthrough of the consumer's own prop. Enter/Space did nothing by
default, breaking the role's own promise. Now the dot's onkeydown
handles Enter/Space internally (calling moveSlideToIndex), then still
invokes the consumer's onkeydown afterward -- existing consumers who
relied on that prop firing are unaffected.
- MINOR: docs/Carousel.md claimed dots use role="none"; the actual
markup is role="button" and has been since before this PR. Corrected,
and rewrote the accessibility section now that Enter/Space genuinely
works instead of requiring a consumer workaround.
- MINOR: the four touch/mouse listeners added to carouselDiv in onMount
were never removed; onDestroy only cleared the autoplay interval.
Added the matching removeEventListener calls.

Also addressed a SUGGESTION carried over from the previous round:
tests/carousel.test.ts's navigation tests now wait on
slidesDiv.getAnimations()[...].finished (confirmed empirically that the
CSS transition is tracked) instead of a fixed waitForTimeout. Added a
third test: pressing Enter on a focused dot navigates to that slide, the
direct regression guard for the accessibility fix.

On the review's separate semver claim (spreading view.properties instead
of nesting it under a single prop is a "breaking runtime contract" needing
a major bump): this is a fix: for behavior that made Carousel unusable
with any real component in this library's own set (none accept a single
properties-bag prop), had no demo page until this PR, and has no internal
precedent of anything consuming the old shape on purpose. Fixed as a
semver-appropriate patch, not treated as a breaking change to something
that was never usable as intended.

Yama's third review pass raised 2 more real, concrete findings, verified
against source before fixing:

- MAJOR: keyboard focus on a dot had no visible indicator at all -- a
natural gap from the previous round's fix (dots became keyboard-
activatable, but nothing showed which one was focused before
activating). Added :focus-visible styling, CSS-variable-driven to match
the rest of this component's theming (--dot-focus-outline,
--dot-focus-outline-offset). Verified empirically that .focus() actually
applies it (outlineStyle: solid), then added the assertion to the
existing keyboard test rather than a new one.
- MINOR: docs/Carousel.md's Props table never listed testId,
dotsWrapperTestId, or dotTestId, despite them being real, pre-existing
props (this PR is just the first thing to actually use them, in the
demo and tests). Added rows for all three, plus the two new focus CSS
variables, plus a line in the Accessibility section.

That same review pass repeated the semver objection from the previous
round (spreading view.properties treated as a breaking change needing a
major bump) without engaging the reasoning already given twice, and added
a test-architecture suggestion (mount Carousel in isolation instead of via
the demo page) that doesn't match this repo's actual, consistent testing
convention -- every Playwright test in this codebase navigates a demo
page and selects by data-pw; there is no component-isolation testing
precedent anywhere in the project to be consistent with. Not implementing
either; both addressed with reasoning in the PR reply rather than
re-litigated indefinitely with an automated reviewer.

Verified: pnpm run check (0 errors), pnpm run lint (clean), all 3
Carousel tests pass.

-
fix(Carousel): spread slide properties, plus doc cross-references and a naming fix ([2fd59e1](https://github.com/juspay/svelte-ui-components/commit/2fd59e16bc8baa0f43ab1b03a9c7d3098cf3c314))

## [2.136.3](https://github.com/juspay/svelte-ui-components/compare/2.136.3..2.136.2) - 1 September 2026

BrandLoader's full-screen loader sizes itself from --loader-width and
--loader-height, defaulting to 100vw/100vh. The unrelated Loader
component -- a small inline spinner -- independently reads the exact
same two variable names, but defaults them to 20px. Nothing about
either component's naming suggests the collision: a consumer who sets
--loader-width in a scope that contains both a BrandLoader and a
Loader silently resizes both, and there was previously no way to
target just one of them.

The fix adds --brand-loader-width and --brand-loader-height as the
namespaced, collision-free override point, falling back to the legacy
shared name and finally to the original literal default:
var(--brand-loader-width, var(--loader-width, 100vw)). Existing
consumers who already override --loader-width keep working completely
unchanged; new or updated consumers get a name that can't collide with
Loader. Only these two variables are touched -- BrandLoader's other
~30 --loader-* variables (background color, text sizing, the bouncing
dots, backdrop blur, etc.) are unique to this component and were left
alone, since renaming them would be a much larger, unnecessarily
breaking migration with no collision to justify it. Loader.svelte
itself needs no change and was not touched; docs/Loader.md is also
left as-is since its own --loader-width/--loader-height documentation
is still accurate for that component.

The demo route gains three constrained instances alongside the
existing full-screen one, proving the legacy name still works, the
namespaced name works, and the namespaced name wins when both are set
on the same instance. Three new Playwright specs assert the rendered
pixel dimensions for each case.

-
fix(BrandLoader): namespace its CSS vars ([4ed5432](https://github.com/juspay/svelte-ui-components/commit/4ed5432ad78b1b002eaef585b7424ea63c505120))
-
docs(BarChart): document and test the already-shipped valueLabel override ([6a750a7](https://github.com/juspay/svelte-ui-components/commit/6a750a7499b7fa17e377dea01996b9ba2908762a))

## [2.136.2](https://github.com/juspay/svelte-ui-components/compare/2.136.2..2.136.1) - 1 September 2026

Checkbox&lt;-&gt;Toggle, ListItem&lt;-&gt;CheckListItem, StatCard&lt;-&gt;KeyValue,
Gauge&lt;-&gt;Progress, Loader&lt;-&gt;LoadingDots. Each pair has a real, verifiable
distinction that wasn't written down anywhere: Checkbox's indeterminate
state has no Toggle equivalent; ListItem has no selection concept vs.
CheckListItem's checkbox semantics; StatCard is metric+delta dashboard
framing vs. KeyValue's plain field grid; Progress has an indeterminate
mode Gauge lacks; LoadingDots is built to sit inline in text/buttons vs.
Loader's standalone ring shape. Same treatment as the Select/Combobox and
Carousel/Book pairs in #477.

-
docs: cross-reference the five remaining low-severity audit pairs ([79aec19](https://github.com/juspay/svelte-ui-components/commit/79aec19e9eec89c9f00af6e9ac0611ec0be4cbb5))

## [2.136.1](https://github.com/juspay/svelte-ui-components/compare/2.136.1..2.136.0) - 1 September 2026

Every demo route that showed an image pulled it from picsum.photos, so the
page's load event waited on a third-party host over the public internet. That
is not cosmetic: Playwright navigates with waitUntil: 'load', and five specs
across /components/status and /components/chat failed a full suite run at the
30s timeout with picsum as the only request still outstanding when load never
fired. The same tests take ~1.3s when picsum answers quickly and ~20s when it
is slow, so the suite's pass rate tracked a stranger's CDN.

Replaces all 17 references across eight demo routes with local assets under
static/demo-media -- two new SVG placeholders plus the avatar and photo
already vendored there. The eight specs that navigate to the two affected
routes pass 45/45 with three repeats each.

Note this does NOT make the demo pages fully offline: +layout.svelte still
loads Nunito Sans from fonts.googleapis.com, which also blocks load. That is
left alone here because vendoring a variable font is a separate change, but
it is the same failure mode and the same fix applies if it starts costing
runs. Instrumenting the observed failures showed picsum, not fonts, as the
blocking request, so this addresses what actually broke.

-
fix(demo): serve demo-page media locally instead of from picsum.photos ([4c099e6](https://github.com/juspay/svelte-ui-components/commit/4c099e611b531421989c76c3d5d75d9a50033867))

## [2.136.0](https://github.com/juspay/svelte-ui-components/compare/2.136.0..2.135.0) - 1 September 2026

An audit of 124 sites where Lighthouse hand-rolls markup this library already
provides found the adoption blocked, over and over, by small missing hooks
rather than by missing components. This adds them, plus the fixes that adopting
them surfaced.

New APIs
--------
ChipInput      editable in-place edit, onedit, per-chip test ids
Stepper/Step   muted status, per-step testId, suppressRoleAndTabindex,
suppressContainerTestId, border/label/wrap hooks, growable
separator, Step usable on its own outside a Stepper
StatCard       per-row subtitle, value variants, row sub-element ordering,
opt-in line break for additionalContent, per-row typography
Table          single-page footer suppression, count-only footer, an
independent pagination range test id, tag-array cell testId
TypewriterText variable pacing, resolveDelay, progress callback, per-character
render hook
Status         semantic heading tag and themed colour tokens
Chat           scroll policy, pin hold, jump controls and scroll-state
forwarding to its message list

Fixes found while adopting them
-------------------------------
Modal, Sheet and CommandMenu now share a reference-counted body scroll lock, so
closing a nested surface no longer releases a lock another open surface still
needs. Modal keeps honouring its public lockScroll prop: lock and unlock are
guarded symmetrically, so &lt;Modal lockScroll={false}&gt; does not lock and the count
stays balanced.

The muted Stepper status shipped illegible -- white numerals on a pale circle at
1.53:1 and a label at 2.10:1. Now 5.01:1 and 7.79:1, asserted as a contrast
RATIO so a future palette change cannot quietly undo it.

ChipInput tracked the chip being edited by slot index. An index is only a
position: if the parent reorders or removes entries mid-edit, the same index
points at a different chip and Enter lands on the wrong one. It now holds the
chip by value -- unique by construction, and already what the {#each} keys on --
and resolves the index at commit time. Disabling mid-edit is safe without an
$effect: the field stops rendering and commitEdit refuses, so nothing in flight
can write behind a disabled control.

ChatMessageList: pin-sender-turn lost the pin whenever the reply was shorter
than the frame, which is when pinning matters most. Three faults, only visible
by instrumenting. scroll-behavior: smooth makes `scrollTop = x` an ANIMATION --
the pin asked for 333px against a 357px maximum and read back 0. releasePin()
then shrank the range to 80 mid-animation and the browser clamped the
half-finished scroll to exactly that. And probing "is it safe to release?" by
clearing min-height to measure ALSO shrinks the range, so the probe destroyed
the position it was checking. The pin now scrolls instantly, keeps its
reservation until the reply can hold the offset alone, and restores the offset
around the probe. Measured: 253-265px below the top before, 12px after -- the
row's own margin, matching the pinHold demo.

Deliberately not renamed
------------------------
The event-casing check that arrived with release flags onedit, onProgress and
onscrollstate. All three ship in 2.132.0, so renaming them is a breaking change
for every consumer already on that release; they read as new only because the
baseline predates their release. They are baselined with that reasoning rather
than silenced, and Chat's onscrollstate is doubly so -- it is typed as
ChatMessageListProperties['onscrollstate'] and forwarded by shorthand, so
renaming one side desynchronises the forward. Fixing the names is a deprecation
with a release note, not a drive-by inside a migration PR.

Verification
------------
Authoritative suite 318 passed, 1 failed, on a private port with
reuseExistingServer:false and workers:1 on a fresh build of the committed tree.
The one failure, chat-scroll-policy-passthrough, is pre-existing flake: isolated
with three repeats it fails 1-of-3 both with the pin fix and with it reverted.

pnpm lint exits 0; event casing reports 100 known, 0 new. The two svelte-check
errors (node:path / node:url in tests/media-upload.test.ts) are present
identically on release and untouched here.

Proof of testing: six videos, one per API, recorded against this branch's own
build of the real demo routes, on branch proof/bz-5721-component-reuse. Each
clip asserts while it records, so a broken demo fails the recording instead of
producing a video of an empty state.

-
feat(components): the APIs Lighthouse's component-reuse audit found missing ([1786266](https://github.com/juspay/svelte-ui-components/commit/17862661ef8e36150210f4173dfbd98b9bef3e76))

## [2.135.0](https://github.com/juspay/svelte-ui-components/compare/2.135.0..2.134.1) - 1 September 2026

ChatToolStatus and ThinkingIndicator were near-duplicates: same job (a
live tool-status line), different visual treatment (solid bordered pill
vs a borderless shimmering row) and no shared code. Rather than pick one
arbitrarily, ThinkingIndicator gains a `chip` variant that reproduces
ChatToolStatus's exact pill look under its own --thinking-indicator-chip-*
tokens, with a static (non-shimmering) label by default so it's a safe
drop-in — pass `busy` to opt into shimmer.

Chat.svelte now renders &lt;ThinkingIndicator variant="chip"&gt; for its
built-in toolStatus row instead of &lt;ChatToolStatus&gt;. ChatToolStatus
itself is untouched and still exported — deprecating a public export
outright is its own breaking-change decision on a published package, so
its docs page now just points at the replacement.

Yama's review on this branch raised 3 MAJOR + 7 MINOR findings, each
verified against source before acting:

- MAJOR, real: the chip variant's root had no aria-live region. The
deprecated ChatToolStatus it replaces inside Chat had aria-live="polite",
so screen-reader users lost the "Searching the catalog..." announcement
entirely. Restored aria-live="polite" aria-atomic="true" on the chip root.
- MAJOR, false positive: the claimed loss of an icon snippet prop confuses
two different same-named declarations. ChatToolStatusProperties.icon
belongs to the deprecated standalone &lt;ChatToolStatus&gt; component; Chat's
own toolStatus prop is typed via the unrelated ChatToolStatus type in
Chat/types.ts ({ tool?, label, state? }), which has never had an icon
field — confirmed unchanged by this PR via git diff against release.
Nothing regressed; no code change made.
- MINOR: showElapsed silently no-ops on chip (no elapsedWatcher mounted)
but was only documented as a bare exception. Documented chip alongside
bare in both the JSDoc and docs/ThinkingIndicator.md, matching actual
behavior rather than adding a new UI element under review pressure.
- MINOR: .chip-label's shimmer wasn't covered by the reduced-motion query,
unlike .status-label. Added the same animation-none + static-color
treatment.
- MINOR: no test coverage existed for the chip variant at all. Added
tests/thinking-indicator-chip-variant.test.ts (static default, busy
shimmer, aria-live on both) against two newly-testId'd demo rows.
- MINOR: docs/Chat.md's CSS variable section contradicted its own table —
claimed all --chat-tool-status-* vars only apply to the deprecated
component directly, while the table lists --chat-tool-status-justify as
Chat's own tool-status row alignment. Chat.svelte's .tool-status rule
does read that var directly (verified) — documented it as the one
Chat-level exception.
- MINOR: docs/ToolCallLog.md overclaimed ThinkingIndicator as always
single-line and as itself "disappearing" when settled. Reworded to
describe specifically Chat's chip usage, which Chat clears — not a
general ThinkingIndicator behavior.

This PR's own testing claims were initially unbacked by anything checkable
on the PR itself. Pulling the actual CI job log (not trusting the local
run) surfaced two pre-existing, repo-wide CI gaps, both fixed here since
they're the only way to back the above with something real:

- ci.yml never had a `playwright install` step, so every Playwright spec
in the suite -- not just this PR's -- failed on every run with
"browserType.launch: Executable doesn't exist". The old ~130-failing
baseline comment was never a real regression count under that
condition. Added the install step.
- playwright.config.ts had no `reporter` configured, so CI's "Upload
Playwright report" step had nothing to upload -- confirmed 0 artifacts
on every past run of this PR, and playwright-report/ absent after a
full local run too. Added the html reporter alongside list, so local
console output is unchanged.

Verified: pixel-for-pixel against ChatToolStatus in the live demo site in
both light and dark theme; a full Chat send cycle with no console errors;
pnpm run check (0 errors, same 3 pre-existing warnings); pnpm run lint
(clean); pnpm run build succeeds end to end; the new chip-variant
Playwright suite (3/3) alongside the pre-existing unit suite (128/128);
and, with both CI gaps fixed, a real playwright-report/index.html now
generated locally on a full run -- the actual artifact this PR's CI run
will attach.

Rebased onto latest release (was several releases behind, including this
repo's own PR #473 which is where ci.yml first landed on release) to
resolve real merge conflicts -- worth noting since the DIRTY mergeable
state turned out to be why CI/Yama had stopped triggering on this branch
at all after ci.yml was first added here: GitHub couldn't compute a merge
preview to resolve which workflow files should run. Confirmed once
rebased: both fired immediately for the first time since that point.

Added video: 'on' so CI's report artifact carries an actual playable
recording of every test, not just a pass/fail line -- verified locally:
real, valid WebM files (confirmed via `file`), and the html reporter
copies them into playwright-report/data/ automatically, so the existing
artifact upload is self-contained.

Yama's own follow-up review then flagged a real, verified breaking-change
regression: Chat's built-in tool-status row reads a completely different
CSS variable set than the deprecated ChatToolStatus it replaced
(--thinking-indicator-chip-* vs --chat-tool-status-*, confirmed no overlap),
so a consumer's existing theming overrides would silently stop applying.
Fixed by mapping every --thinking-indicator-chip-* variable the chip uses
onto its --chat-tool-status-* equivalent, scoped to Chat's own .tool-status
wrapper only -- old overrides keep working exactly as before, defaults
match ChatToolStatus byte for byte. Added a dedicated demo instance +
Playwright test proving it (overrides the OLD variable names, asserts the
computed style picked them up).

Every test's video recording was independently verified, not just asserted
green: decoded with ffprobe (valid VP8, real non-zero frame counts), and
visually inspected via extracted frames -- including confirming the
backward-compat fix's pill actually renders with the overridden blue
background and gold border, not its own defaults.

-
feat(ThinkingIndicator): add chip variant, retire ChatToolStatus internally ([0c9a9b3](https://github.com/juspay/svelte-ui-components/commit/0c9a9b39ff0d5f3ba3cbf8b657eb0adab38a318e))

## [2.134.1](https://github.com/juspay/svelte-ui-components/compare/2.134.1..2.134.0) - 1 September 2026

Two findings from a cross-surface UI audit, both of which make a control
correct on screen and absent from the accessibility tree.

Input rendered its validation message as a plain &lt;div class="error-message"&gt;
with no id, no role, and nothing tying it to the field it described. Every
audited form surface scored zero error nodes carrying role="alert" or sitting
in an aria-live region, so a screen-reader user submitted, heard nothing, and
was left on a form that had not moved. The field now carries aria-invalid while
it is in error and points at the message through aria-describedby, and the
message is a role="alert" live region so it is spoken as it appears. Both
attributes stay absent while the field is valid -- otherwise a healthy form
announces every field as broken.

ChipInput draws no label of its own and exposed no way to supply one:
ChipInputProperties had placeholder, disabled, testId and classes, so a caption
rendered beside it could not reach the control and the draft field arrived
unnamed however the page read visually. It now accepts ariaLabel and forwards
it to the Input it wraps.

Both are verified by reverting the source and confirming the new specs fail on
the right assertions, then restoring to a byte-identical tree.

-
fix(a11y): announce Input validation errors and let ChipInput be named ([c492919](https://github.com/juspay/svelte-ui-components/commit/c4929198984e9bc4adecee699a4545aebec76683))

## [2.134.0](https://github.com/juspay/svelte-ui-components/compare/2.134.0..2.133.1) - 31 August 2026

Comparison against polymorph-ui-components (a fork of this codebase) surfaced
a gap list of components/props/infrastructure it had that SUI didn't. This
closes Phase 1 of that list.

New components (the 4 polymorph had that SUI didn't; built to SUI's own
conventions -- properties.ts split, classes/testId, CSS-variable theming,
composing existing components like Button/Img/Icon/Shimmer per
GUIDELINES.md #4/#6 -- not ported byte-for-byte):
- Draggable: pointer/keyboard-draggable wrapper (axis constraint,
handle-scoped drag start, viewport bounds clamping, arrow-key movement)
- MediaPlayer: image/video player with hover-revealed play/pause and
mute/unmute controls, bindable playing/muted, snippet-overridable icons,
native-controls fallback
- MediaUpload: drag-and-drop file picker with per-file validation (type,
size, count), lazy thumbnails via FileReader, bindable files
- Gallery: grid/list gallery with a full keyboard-accessible lightbox
(focus trap, focus restoration, arrow/Home/End/Escape navigation),
optional per-item edit/delete actions

Modal gained its last 2 Phase 0 gap-list props: lockScroll (default true,
preserves prior unconditional scroll-lock behavior) and autoDismissAfter
(fires onclose after N ms, timer cleared on unmount).

Event names deliberately diverge from polymorph in a few places per
DESIGN_PRINCIPLES.md's casing rule (native DOM events stay lowercase,
synthesized events are camelCase) -- e.g. Draggable's onMoveStart/onMove/
onMoveEnd (not onDragStart/onDrag/onDragEnd, which would collide with the
native HTML5 drag-and-drop API), Gallery's onDismiss (not onClose, which
would collide with native &lt;dialog&gt;'s close event despite no &lt;dialog&gt;
being involved).

Infrastructure:
- DESIGN_PRINCIPLES.md written down (5 principles checked against actual
codebase behavior) plus scripts/check-event-casing.js enforcing the
casing rule, wired into `npm run lint`, with a 97-violation baseline
grandfathering pre-existing prop names (renaming any is a breaking
change, not a lint fix)
- .github/workflows/ci.yml: lint/svelte-check/vitest now actually run on
pull_request (previously only Yama's AI review and the Pages build ran);
Playwright stays continue-on-error pending a real flakiness-vs-regression
triage of its current baseline; workflow-level `contents: read`
permissions added per a CodeQL finding
- The wc custom-element build (dist-wc) is now actually shipped through
npm (added to `files`, new "./wc" export with a generated
dist-wc/index.d.ts for TypeScript consumers) and documented in
README.md -- it worked and was GitHub-Pages-deployed already, but
wasn't reachable via `import '@juspay/svelte-ui-components/wc'`

Docs: ROADMAP.md regenerated against docs/_index.json (was last updated
before 27 components shipped in BZ-49010 alone; 44/54 tracked items are
now available, was 14/54) plus fixes to its component count and a
TaskList indexing note; README's web-components runtime claim reworded
for clarity (bundled into the build, not "no runtime" as it read before).

Review-fix rounds (CodeRabbit/Yama/CodeQL findings on this PR, each
verified against source before fixing, not taken at face value):
- ROADMAP's "shipped since" count corrected (37 -&gt; 36; the higher count
was matching backticked non-component tokens in the intro prose)
- FileDropzoneTrigger and KeyValue were missing their .wc.svelte wrapper
despite README claiming full custom-element coverage -- added both
- MediaPlayer: overlay controls got a :focus-within fallback (were
hover-only, so visibility:hidden removed them from the tab order for
keyboard users); role="button"/tabindex/handlers scoped to !controls so
they stop fighting native browser controls' own keyboard operability;
the playing bindable is now genuinely bidirectional (a host setting it
externally calls play()/pause(), not just video state writing back to
it); the captions &lt;track&gt; now only renders when real captionsSrc data
is supplied instead of always rendering an empty, non-functional one

Verified throughout: pnpm run check (0 errors), pnpm run lint (clean,
including the event-casing checker), and each new/changed component's
own Playwright suite passing (Draggable 4/4, MediaPlayer 11/11 after the
review-fix round, MediaUpload 5/5, Gallery 6/6, Modal's 2 new-prop cases
plus both pre-existing Modal test files unmodified); `pnpm run build`
succeeds end to end and produces a working dist-wc with types.

## [2.133.1](https://github.com/juspay/svelte-ui-components/compare/2.133.1..2.133.0) - 31 August 2026

Three components could not be given an accessible name by any caller. Found
while auditing a consuming app, where they accounted for ~84 unnamed-control and
unlabelled-field findings that no app-side change could close.

Input — &lt;label for={name}&gt;, but the field never had an id

The label was emitted as `&lt;label class="label" for={name}&gt;` while the rendered
&lt;input&gt;/&lt;textarea&gt; carried only `name={name}` and no id anywhere. `for` resolves
against an id, never a name, so the association could not complete for ANY
caller, however they called it. Every labelled field reported as unlabelled to
assistive tech and was unreachable via getByLabel.

Now an `effectiveId` is derived from `name` and applied to the label's `for` and
to both rendered field variants. Existing callers that already pass `label` +
`name` become correctly labelled with no change on their part. A new optional
`id` prop wins over the derived value, for callers whose `name` repeats across
rows or who pass no name at all. Backwards compatible. The fallback is `null`
rather than `undefined` to satisfy the repo's no-restricted-syntax rule; Svelte
treats the two identically for id/for attribute binding.

Checkbox — no way to pass a name

There was no `ariaLabel` prop and no rest-prop spread, so an icon-only or
externally-labelled checkbox simply could not be named. Adds `ariaLabel`, applied
to the `role="checkbox"` element — the tabbable control that already receives
`aria-controls`, so it follows the existing precedent rather than inventing a
placement. Not a rest spread: with three rendered elements (label, native input,
box) an arbitrary attribute has no unambiguous home.

Menu — ariaLabel named the dropdown, not the trigger

`ariaLabel` lands on the dropdown, which is `use:portalToBody` and therefore
mounted at &lt;body&gt;. The element the user tabs to is the trigger wrapper, which
carries role="button" and tabindex="0" and had no aria-label at all. Callers
passing ariaLabel got a silent no-op on the control and a name on a portaled
container.

Adds `triggerAriaLabel` on the focusable trigger. The existing `ariaLabel` and
its placement are untouched, so nothing that relies on the dropdown's name
changes. It applies only to the non-interactive branch; with
`interactiveTrigger` the snippet's own control owns its name.

Custom-element wrappers

Checkbox.wc.svelte, Input.wc.svelte and Menu.wc.svelte whitelist their
custom-element props explicitly, so all three new props would have been invisible
to &lt;sui-checkbox&gt;/&lt;sui-input&gt;/&lt;sui-menu&gt; consumers. Each wrapper now forwards its
prop, and the three property.ts files and docs/{Checkbox,Input,Menu}.md document
them. `pnpm run check:wc` still reports exactly the 3 pre-existing LottiePlayer
errors and nothing new.

Review also flagged three parity gaps that pre-date this change: Input.ariaLabel,
Menu.ariaLabel and Checkbox.ariaControls exist on the Svelte components but were
never exposed on the custom elements (origin/release exposes none of the three).
Added alongside the new props, since the convention is that every camelCase prop
gets an explicit kebab-case attribute and leaving three behind would keep the
wrappers out of lock-step for the next reader.

Verification

tests/input-label-association.test.ts asserts the field carries an id, that a
label points at that exact id, that the accessible-name path resolves, and that
clicking the label moves focus. Negative-controlled: reverting ONLY the id
emission -- keeping the prop and the derived value, so the control isolates the
exact mechanism rather than the whole change -- fails with "the field must carry
an id for a label to reference", Received: null. The file was then restored and
confirmed byte-identical.

Review round

- effectiveId no longer falls back to the raw `name`. Inputs that legitimately
share a name (radio groups, repeated rows) collided on a single id, which
pointed every later label at the first field. It now appends a per-instance
suffix from Svelte's own $props.id(), so callers need do nothing and an
explicit `id` still wins.
- A visible label now always wins the accessible name. Emitting aria-label
alongside a rendered &lt;label&gt; replaced the visible text for assistive tech,
which is a WCAG 2.5.3 (Label in Name) hazard rather than a documentation gap.
Input gates aria-label on a single `hasVisibleLabel` derived that the &lt;label&gt;
block itself renders from, so the two cannot drift; Checkbox applies ariaLabel
only when `text` is empty. Both keep working for the icon-only and
externally-labelled cases the props were added for.

Verification

svelte-check 654 files, 0 errors. prettier + eslint clean. check:wc reports 3
LottiePlayer errors and exits 1 — pristine origin/release reports the identical
3 and the identical exit, so this adds none.

Full suite run twice in ONE worktree, same invocation, swapping only the file
contents: origin/release content 15 failed / 198 passed, this branch 15 failed /
198 passed. The nine table failures are identical in both arms and pre-exist on
release. The status-* difference (4 vs 6) sits inside the run-to-run variance
measured on unchanged code — /components/status takes ~21s to load against a 30s
goto timeout because of a 404 on order-success-icon.svg that occurs 49 times on
release and 48 here, so which of those tests trips the limit is a coin flip.

The remaining difference is the point: with the fix reverted but the new spec
still present, tests/input-label-association.test.ts fails both of its cases; with
the fix, both pass. That is the negative control, and it is the only test whose
result actually tracks the change.

An earlier draft of this message credited the change with fixing
"row checkboxes expose DataGrid-parity aria-labels". That was wrong and is
withdrawn: Table.svelte does not use the library Checkbox at all — it renders its
own &lt;span role="checkbox"&gt; and imports only checkmark.svg.

-
fix(a11y): let callers actually name Input, Checkbox and Menu triggers ([55cb6d9](https://github.com/juspay/svelte-ui-components/commit/55cb6d95ae7acb9095f7de2daf89032446a1a633))

## [2.133.0](https://github.com/juspay/svelte-ui-components/compare/2.133.0..2.132.0) - 31 August 2026

Toolbar is authored as a fixed chrome bar — position:fixed, 100vw, a drop shadow,
a back arrow. Lighthouse separately hand-rolled an in-flow page title block used
by 76 call sites. Structurally they are the same component: left/centre/right
regions over an optional second row.

This adds no props. The first revision of this change added subheading,
headingLevel, subheadingLevel, headingClasses and subheadingClasses, and that was
wrong on three counts:

- Toolbar's own docs already reject it. "String props that carry presentational
structure are rejected in favour of Snippets" — a title with a subline is
centerContent, and has been all along.
- A class name is inert in the web-component build. sui-toolbar is shadow:'open',
so a class passed as heading-classes lands inside the shadow root where the
consumer's stylesheet cannot reach it, with nothing reporting the failure.
- It swapped the default back icon for an inline glyph, changing the rendering
of every existing consumer that never asked for it. Reverted; backIcon still
defaults to the same URL and still renders the same &lt;img&gt;.

What is left is CSS variables only, on the three region elements:

--toolbar-content-align-items / -min-height / -flex-wrap / -row-gap / -column-gap
--toolbar-center-flex / -min-width
--toolbar-right-display / -flex-shrink / -min-width / -max-width / -width

Every default is the value the component already rendered, so an existing consumer
is untouched — the markup, the props and the TypeScript are byte-identical to
release. The action region's INNER layout is deliberately not tokenised: that is
the consumer's own snippet markup, which it can style directly.

Also makes the Playwright port configurable (PW_PORT, default 43199). The fixed
port plus reuseExistingServer made this checkout's suite bind to a sibling
worktree's preview server and assert against the wrong build — it reported
failures naming properties that are correct here, then 45+ ERR_CONNECTION_REFUSED.

Tests: 5 new Toolbar cases covering an unconfigured toolbar (DOM, default back
image, 18px title, and every new declaration resolving to its previous value),
the tokens producing the page-header shape, and the consumer's own markup keeping
its tags and type scale. Full suite: 201 passed; the 15 failures are pre-existing
Status/Table cases failing on a missing static asset that is not in the repo.

-
feat(toolbar): expose row-layout variables so it can serve an in-flow page header ([6bb210c](https://github.com/juspay/svelte-ui-components/commit/6bb210cfc8932873b4debe0de4ea55eca4f607b2))

## [2.132.0](https://github.com/juspay/svelte-ui-components/compare/2.132.0..2.131.0) - 30 August 2026

Status could not be adopted by an inline consumer. Three separate reasons, all
found while migrating Lighthouse's own local Status -- four onboarding and
webhook screens -- onto this one. Each fix is additive and defaults to the
previous behaviour.

1. descriptionSnippet

`statusDescription` is interpolated with `{@html}`. That is right for a caller
passing its own trusted markup, and wrong for a message that arrives from an
API, a user, or anywhere the caller does not control -- and there was no other
option, so such a caller either accepted the sink or did not use the component.
One of the four call sites assigns `stepMessage = action.message` straight from
an API response. The snippet renders through ordinary Svelte interpolation,
which escapes.

2. children

`.status-description` carries the component's own horizontal padding and bottom
margin, so anything rendered through descriptionSnippet inherits a text box's
geometry. That is right for the message and wrong for a control. There was
nowhere else to put one: `buttonProperties` takes props, not content. `children`
renders below the description, outside that box, where the button already does.

3. --status-panel-background and --status-panel-backdrop-filter

Status is styled as a standalone result screen: 100vh tall, with a translucent
white frosted panel. `min-height` was already variable-backed; the panel was
not, sitting behind an @supports block on an inner element that `classes` cannot
reach. Rendered inside a page with its own heading and following content, the
height pushes siblings below the fold and the white panel does not survive a
dark theme -- and neither could be overridden from outside.

All three mirror EmptyState, which already carries a description string beside a
descriptionSnippet override and a `children` action area. The shapes are the
library's own, not new conventions.

Verified, with a negative control per behaviour:

- 9 specs across four files. The description pair hands two demo instances the
SAME string: one asserts the {@html} path still parses it as markup, the
other that the snippet path renders it as text. Either alone would pass
against a broken implementation.
- Disabling the snippet branch fails exactly the escape assertion, line 29,
and only that one.
- Reverting the panel variables to their literals fails exactly the neutralise
assertion -- rgba(255,255,255,0.6) received where rgba(0,0,0,0) was expected
-- while "defaults keep the full-screen panel exactly as it was" STAYS
GREEN. That is the backwards-compatibility proof: the defaults render
identically to the code they replaced.
- The children test asserts containment, not presence: content must be inside
.order-status and NOT inside .status-description. Asserting only that it
appears would pass with it nested in the wrong parent, which is the entire
bug being fixed.
- Both controls restored byte-identical and re-run green.
- svelte-check 651 files, 0 errors. prettier --check and eslint clean.

Measured against the real consumer, by computed style rather than screenshot --
the route transitions on a timer, and the same build captured twice differs by
1.273%, so a pixel diff cannot separate the change from the route's own noise.
After adoption: min-height 0px, panel background rgba(0,0,0,0), backdrop-filter
none, and the message colour rgb(82,82,82) -- byte-identical to what the
pre-migration markup inherited.

The web-component wrapper is unchanged: snippets do not cross the custom-element
boundary, which is why the existing `icon` snippet is absent there too.

docs/Status.md gains a Snippets section -- which also documents the pre-existing
`icon` snippet, previously undocumented -- the two new CSS variables, the
`testId` prop, and worked examples for the untrusted description, the
description-vs-action split, and inline embedding.

-
feat(status): add descriptionSnippet, children, and panel CSS variables ([7b15192](https://github.com/juspay/svelte-ui-components/commit/7b151928aebc621c392394dfa0299c3837f74ddf))

## [2.131.0](https://github.com/juspay/svelte-ui-components/compare/2.131.0..2.130.1) - 27 August 2026

One shared motion language (320ms fade-up entrances staggered 120ms batch-relative,
cubic-bezier(0.23,1,0.32,1), tokens with literal fallbacks, reduced-motion blocks,
host-driven state everywhere), composed from the library's own primitives.

- ThinkingIndicator absorbs the reasoning trace as a first-class capability (the
separate ThinkingTrace of earlier revisions is merged away — it never shipped):
optional rows/kind (steps / reasoning / search / coding), a host-driven busy
machine (auto-open, once-only onsettled, post-settle auto-collapse a user toggle
permanently overrides), search query chip (Pill) + moreLabel, selectable coding
rows with diff stats, trace body inert while collapsed. Composed from Accordion +
Button + Loader + Pill. Review alignment fixes on the released shapes too: label
fully flush left (the avatar slot only renders when an avatar is given or the
label is live), chevron hugs the label at --thinking-indicator-arrow-gap, elapsed
counter sits with the cluster instead of margin-left:auto, Button's 16px default
content gap overridden via --thinking-indicator-header-gap. Fixed a latent
elapsed-reset bug on {#if} branch swaps and added the missing reduced-motion block.
- ToolCallLog: persistent chip log of a turn's tool calls; detail popovers now
portal to document.body with Menu's positioning (they escape clipping ancestors —
a dedicated demo section proves it), spinner is the library Loader, and the docs
record why chips stay real &lt;button&gt;s (Pill's root is non-interactive).
- TaskList: per-row status machine (pending / running / failed+retry / done);
spinner is the library Loader, retry is the library Button in its compact form.
- SoundKit (module): five synthesized Web Audio recipes, opt-in + persisted,
capture-phase semantic click mapping with data-sound overrides. SSR-safe.
- In-situ examples everywhere the pieces are actually used: Chat carries a full
agent turn (trace -&gt; reply -&gt; tool log -&gt; work plan, suggestions above the
composer), ChatMessage shows the settled turn in history, ChatSuggestions and
ChatBubble gained in-context placements, chat-compositions proves the
recommendation-card (Card + Gauge) pattern; Gauge % and secondary-Button inks
fixed for dark; the HITL page audited and repaired for dark.
- Docs-site demo shell themes every new piece in both themes (demo.css dark token
sets; pages use the site's --doc-* tokens); docs/_index.json entries updated;
sui-thinking-indicator web component registered (it never was).

-
feat(chat): ship the agent-chat UX pack — trace-capable ThinkingIndicator, ToolCallLog, TaskList, SoundKit ([dc5d719](https://github.com/juspay/svelte-ui-components/commit/dc5d71947d72e0bf710f40c38fc6ca7e3794e178))

## [2.130.1](https://github.com/juspay/svelte-ui-components/compare/2.130.1..2.130.0) - 27 August 2026

v2.7.1's bundled neurolink has no litellm entry in DEFAULT_TIMEOUTS.providers,
so every litellm review died at the 30s global fallback regardless of the
configured 15m timeout; v3.0.4 carries the fix (input-compatible action
interface — v4's breaking pr/branch/config/vcs-token interface is a separate
migration).

v3.0.4 also rejects the legacy flat mcpServers config shape at startup
('Legacy mcpServers config detected'), which is exactly how both prior runs of
this PR's own review failed. Migrated yama.config.yaml accordingly:
- mcpServers.github -&gt; mcpServers.servers.github as a full definition (http
transport to the hosted GitHub MCP, Bearer ${YAMA_GITHUB_TOKEN} — the
non-reserved env name the action forwards specifically for MCP config —
roles/modes, and a blockedTools denylist of repo-mutating tools).
- Dropped mcpServers.jira: Jira support was removed end-to-end in v3.
- Pinned ai.explore.temperature: 0.1 explicitly, since v3 no longer defaults it.

-
ci(yama): bump the review action to v3.0.4 and migrate the config to its schema ([7c5d525](https://github.com/juspay/svelte-ui-components/commit/7c5d525ebc2c18ec95a5b3385f761e5d89bd30b7))

## [2.130.0](https://github.com/juspay/svelte-ui-components/compare/2.130.0..2.129.1) - 26 August 2026

Two seams that let a host app move its hand-rolled message list onto the
library without losing its rendering or its scroll behaviour:

1. body/messageBody snippet — ChatMessage gains an opt-in body snippet that
replaces the rendered text/html while keeping the whole message chrome
(role styling, avatar, header, attachments, copy/retry/feedback actions).
ChatMessageList threads it per message as messageBody(message); Chat passes
it through. The existing message snippet replaces the entire ChatMessage,
forfeiting the chrome, and messageAttachments only appends below the
bubble — neither serves rich bubble bodies.

2. pin-sender-turn scroll policy — the conversational-AI pattern: a new sender
message pins to the TOP of the viewport with headroom reserved below
(min-height on a new inner wrapper) so the reply streams in beneath the
question instead of yanking the reader to the bottom. The trigger is the
last SENDER id changing, because hosts append the question together with a
streaming reply placeholder. pinHold keeps the reservation while the host's
turn is busy (streaming, tool runs, confirmations — host semantics the
library cannot know); flipping it false collapses the headroom so short
replies leave no blank gap. scrollToBottom() is exported as an instance
method, onscrollstate reports {atBottom, scrollable} for hosts with their
own jump affordance, and jump={false} hides the built-in button. A
ResizeObserver on the inner wrapper keeps the near-bottom stick honest when
a stateful custom body grows without changing message count or content
length (review finding). Custom message snippets must render one root
element per message for row↔message mapping.

Docs rows for all touched components (body documented as Snippet | null per
review), wc wrappers expose the new props, and the demo gains two live
sections: a metric card inside a responder bubble with working feedback, and a
pin-sender-turn conversation with a streamed reply.

-
feat: messageBody snippet and a pin-sender-turn scroll policy for host chat adoptions ([529f1f0](https://github.com/juspay/svelte-ui-components/commit/529f1f0af278f72dc6a8776ddd9daf7ed6fee105))

## [2.129.1](https://github.com/juspay/svelte-ui-components/compare/2.129.1..2.129.0) - 26 August 2026

Three follow-ups to the inline table search shipped in #456, none of which
change what the component does in the happy path.

- The inline Input had both `bind:value={searchTerm}` and
`onInput={updateSearch}`, so `searchTerm` had two write paths. Only
`updateSearch` performs the side effects (page reset, `onSearchChange`),
which meant a write through the binding could move the term without them.
The prop is now one-way and `onInput` is the single entry point, matching
how the toolbar variant already works.

- Collapsing the search unmounted the focused input with no focus restore,
dropping keyboard users to the document. `expandInlineSearch` already
focuses the input on the way in; `clearSearch` now mirrors it on the way
out, but only when it was actually collapsing an expanded inline search.

- Escape now closes the inline search, which is the expected exit for an
expand-in-place control. It was previously reachable only via the close
button or by blurring while already empty.

`collapseInlineSearchIfEmpty` also gains an expanded guard: collapsing can
fire blur on the unmounting input, which re-entered `clearSearch` and sent a
second `onSearchChange('')` on the server-search path.

-
fix(table): restore focus, handle Escape, and single-source the inline search value ([75b9e26](https://github.com/juspay/svelte-ui-components/commit/75b9e2646b176f800a770cf30bfbc63060459fd7))

## [2.129.0](https://github.com/juspay/svelte-ui-components/compare/2.129.0..2.128.1) - 26 August 2026

--chat-bubble-width / --chat-bubble-height now override each axis
independently, both defaulting through --chat-bubble-size so existing
consumers are byte-identical. Setting --chat-bubble-width: fit-content
lets an icon-plus-label snippet render as a pill launcher (Button's own
default width is fit-content; the launcher was pinning both axes to one
size token). Demo gains a bottom-left pill-launcher variant; docs gain
the two token rows and a pill recipe.

-
feat(ChatBubble): decouple launcher width/height tokens for pill launchers ([11de1fe](https://github.com/juspay/svelte-ui-components/commit/11de1fed2eaff0a59774ce1c7a86e8273475dc63))

## [2.128.1](https://github.com/juspay/svelte-ui-components/compare/2.128.1..2.128.0) - 26 August 2026

The demo site deploys under BASE_PATH=/svelte-ui-components; the chat demo
pages referenced their media root-relative (/demo-media/…), which the
prerender crawl rejects with '404 … does not begin with base', failing the
Deploy to GitHub Pages workflow on release since the chat-primitives merge.
Every reference now goes through {base} from $app/paths. Verified locally:
BASE_PATH=/svelte-ui-components pnpm build prerenders clean.

-
fix: prefix demo media with the Pages base path so the static build prerenders ([ad93de9](https://github.com/juspay/svelte-ui-components/commit/ad93de99cebc1331cfeffd4a41ee36a85de722a8))

## [2.128.0](https://github.com/juspay/svelte-ui-components/compare/2.128.0..2.127.0) - 25 August 2026

Ports the speech-to-text lifecycle that apps hand-roll around the non-standard
SpeechRecognition API into a reusable runes controller: support detection, a
one-shot host permission hook (native-shell mic bridges), start-with-retry
through a re-init, interim/final transcript assembly seeded from the composer
value, and a self-hiding error toast with per-error-code copy. Renders nothing;
pairs with ChatComposer voice control. The recognition constructor is
injectable, so tests and demos run the full lifecycle without a microphone.

-
feat: add SpeechToTextController — a headless speech-to-text engine for chat composers ([e34dbb4](https://github.com/juspay/svelte-ui-components/commit/e34dbb49cf4d8277ceeeb5b11a67194b9d31cfac))

## [2.127.0](https://github.com/juspay/svelte-ui-components/compare/2.127.0..2.126.0) - 25 August 2026

- ChatSuggestion items accept label/value/icon/hint objects alongside plain strings
- layout='scroll' renders through Scroller; direction='vertical' stacks full-width chips
- maxVisible, loading (shimmer chips), icon snippet, chipClasses passthrough
- Pill: --pill-width, --pill-justify-content, --pill-text-align tokens (defaults unchanged)

-
feat: add four chat primitives — ThinkingIndicator, TypewriterText, AttachmentChipRow, HITL ([aa5f30a](https://github.com/juspay/svelte-ui-components/commit/aa5f30ab8efff95bbebd73d8318f853f9455e142))
-
feat(ChatSuggestions): structured suggestions, scroll/vertical layouts, loading state, chip theming hooks ([4e2cef4](https://github.com/juspay/svelte-ui-components/commit/4e2cef4bd35ce68a8f0eddba6a2c0da4311b1a9b))

## [2.126.0](https://github.com/juspay/svelte-ui-components/compare/2.126.0..2.125.0) - 24 August 2026

## [2.125.0](https://github.com/juspay/svelte-ui-components/compare/2.125.0..2.124.0) - 21 August 2026

Two series that share a value put their markers on identical coordinates, and
SVG has no z-index — whichever is written last is the one you see. Markers were
painted inside the per-series loop, in array order, so the LAST series hid the
first. A chart passed [primary, comparison] therefore lost the primary series'
marker wherever the two periods happened to agree, most visibly at the first
bucket, and it reads as a missing data point rather than an overlap.

Consumers cannot fix this from outside: reordering the series array corrects the
markers and reverses the legend, which is derived from the same array.

Moves the marker circles out of the per-series loop into their own pass that
walks the series in reverse, after every line is drawn. Two consequences, both
intended:

- where markers coincide, the FIRST series is now on top, which is the one a
reader is looking at;
- markers now sit above every line rather than only above the lines of earlier
series, so one series' line can no longer cover another's points.

Legend order is untouched — it is derived from `series`, not from this loop.

Verified against a real two-series comparison chart with one deliberately
coinciding bucket. Before: DOM order [current, comparison] at all 7 buckets,
topmost = comparison. After: [comparison, current], topmost = current, legend
still reads Today then Yesterday.

Fixes #446

-
feat: add chat components ([a18c497](https://github.com/juspay/svelte-ui-components/commit/a18c4976aa885efd2c006dff7ca06fedd2c9f537))
-
fix(LineChart): paint point markers back-to-front so the first series wins an overlap ([207eb8e](https://github.com/juspay/svelte-ui-components/commit/207eb8ed4c101d538bc6b522cc205b63cc69ece3))

## [2.124.0](https://github.com/juspay/svelte-ui-components/compare/2.124.0..2.123.0) - 19 August 2026

Follow-up to #453. Migrating the last Lighthouse call sites onto these components
surfaced five more gaps and one defect in what #453 shipped. Each addition defaults
to the value the component already computes, so no existing consumer moves.

Input
- `maxLength` accepts null. It defaults to 1000 and was rendered as a native
maxlength unconditionally, so migrating an UNCAPPED textarea onto Input silently
truncated it at 1000 characters — a chat composer or a JSON paste box loses data
with no error. Every numeric use of the value is either tel-only normalisation or
the character counter, so those read through a resolved fallback of 1000 and are
unchanged.
- New --input-min-height and --input-max-height. A textarea that grows with its
content needs a ceiling before it can scroll, and one used as a paste target needs
a floor; neither was reachable. Both default to the CSS initial value (auto/none).
- New --input-line-height. This one was unreachable by ANY means: the UA stylesheet
sets line-height on the input/textarea itself, and a declaration on the element
beats a value inherited from a styled container, so a consumer could not restore
the type ramp of the raw textarea it was replacing. Defaulting to `normal` — what
these fields already compute today — makes it byte-identical for everyone else.

Button
- New `ariaBusy`. aria-busy was derivable only from `loading`, which also renders the
spinner and disables the control, so "my contents are still loading but I am still
clickable" was unreachable. That is exactly what a menu/filter trigger needs while
its options load.
- New `title`, the browser's own hover tooltip. Distinct from `ariaLabel`, which names
the control for assistive tech with no visible affordance; an icon-only button
generally wants both, and #453 left a consumer unable to keep its tooltip.

Menu
- Fixes a defect in #453's `interactiveTrigger`. That flag hands the snippet Menu's
keydown handler, which claims Enter and Space — but the snippet now owns a REAL
&lt;button&gt;, which already synthesises a click from both, and that click is wired to
the same toggle. The two cancel: the menu opens and immediately closes. An
interactive trigger now gets a handler that deliberately ignores Enter and Space
and adds only the arrow keys, which no native button implements. The inert-trigger
path is untouched.

Eleven new Playwright tests, five of which exist purely to prove nothing changed for
consumers that do not opt in: a field that sets neither height var still computes
min-height auto and max-height none, one that sets no line-height still computes
normal, one that leaves maxLength alone still renders maxlength="1000", and a button
that passes neither new prop emits no title and no aria-busy. Three more cover the
Enter / Space / ArrowDown behaviour of an interactive trigger directly.

Verified in the BUILT package, not just the dev server: the suite runs against Vite,
which serves src/lib, so it can pass in full while `npm pack` produces a tarball
containing none of the changes. dist/ and the tarball were checked for each addition
before the package was consumed downstream.

Nine Table tests fail in the full suite. They fail identically on unmodified
origin/release under the same conditions (21 passed / 9 failed either way), so they
are pre-existing and not introduced here.

Addresses three findings from the automated review, each verified against the code and
each with a negative control proving the new test fails without the fix:

- autoResize derived its ceiling from maxRows alone, so a field capped by
--input-max-height computed Infinity: the inline height grew past the CSS clamp and
overflowY was set to 'hidden'. The box stopped at the right size but its overflow
became unreachable instead of scrollable. It now takes the lower of the two ceilings.
- close() focused the wrapper div. Under interactiveTrigger that wrapper deliberately
carries no tabindex, so the call was a no-op and focus fell to &lt;body&gt; after Escape or
selecting an item — a keyboard user was left stranded. It now focuses the control the
snippet rendered. This is a defect in what #453 shipped, not in the additions here.
- Three new demo sections had been nested inside the paste demo's row, inheriting its
400px constraint.

-
feat(Input, Button, Menu): finish the capability gaps the first pass left open ([1aec3c4](https://github.com/juspay/svelte-ui-components/commit/1aec3c45ba6e6ecf4421639aba1db3ba588df3c9))

## [2.123.0](https://github.com/juspay/svelte-ui-components/compare/2.123.0..2.122.0) - 19 August 2026

Five consumers in the Lighthouse dashboard hand-roll a native &lt;input&gt;, &lt;textarea&gt;
or &lt;button&gt; because the library cannot express what they need. Each is a small
additive gap rather than a design disagreement, so this closes all five and lets
those call sites move onto the components.

Input
- InputDataType gains 'time', 'date', 'search' and 'url'. Input already renders
&lt;input type={dataType}&gt;, so the union was the only thing standing in the way —
a scheduling field had to hand-roll &lt;input type="time"&gt; purely to name a type
the component would have rendered anyway. validateInput() switches on dataType
with no default branch and 'number' has always fallen through it unvalidated;
these four fall through identically and keep `value` a plain string with no
parallel checked/files model. Deliberately NOT added: checkbox and radio, which
are driven by `checked`, and file, which rejects scripted value writes — those
need new props, not a wider union.
- New `spellcheck` prop, defaulting to null so the attribute is absent and every
existing field keeps the browser default. A JSON paste box wants it off.
- New `readonly` prop. Deliberately distinct from `disable`: a disabled element
cannot take focus, so it cannot carry a select-all-to-copy affordance, which is
exactly what the consumer needing this does.
- onPaste now fires for non-tel fields. It was only ever invoked from inside the
tel-specific digit-normalisation branch, so a useTextArea consumer could not
observe a paste at all — a chat composer that intercepts pasted images had no
way to migrate without silently losing that feature. The tel path is untouched.

Menu + Button
- Menu's `trigger` snippet now receives Menu's interaction wiring, and a new
`interactiveTrigger` prop stops Menu making its own wrapper interactive.
Menu wraps the trigger in a role="button" tabindex="0" div, which is right for
inert content and wrong when the snippet renders a real control: the result is
two focusable elements for one conceptual trigger, both announcing as a button,
with interactive content nested inside interactive content. A consumer with a
real Button as its trigger could not produce an accessible result at all.
Defaults to false, so every existing menu behaves exactly as before.
- Button gains `ariaHaspopup`, without which the wiring Menu hands over cannot
land on it. Found by writing the Menu test: the first version of the render-prop
passed kebab-case aria attributes, which a component destructuring named props
silently drops — the shape has to match the library's own camelCase convention.
- The trigger is written as two branches rather than conditional attributes so
role and tabindex stay statically paired; a dynamic pair trips Svelte's
a11y_no_noninteractive_tabindex check.

Verified against a baseline captured before any edit: svelte-check 0 errors and
the same 4 pre-existing warnings, prettier/eslint clean, 128 unit tests passing,
and the package builds. Eight new Playwright tests cover the additions, and three
of them exist specifically to prove nothing changed for consumers that do not opt
in — a field without the new props emits no spellcheck or readonly attribute and
stays editable, and a menu without interactiveTrigger keeps role="button"
tabindex="0" on its wrapper.

Nine Table tests fail in the full suite. They fail identically on unmodified
origin/release when run back-to-back under the same conditions, so they are
pre-existing and not introduced here.

-
feat(Input, Menu, Button): close the capability gaps forcing hand-rolled controls ([1e9e278](https://github.com/juspay/svelte-ui-components/commit/1e9e2780e8eeccbe643c0d91477fc62a7dff8aec))

## [2.122.0](https://github.com/juspay/svelte-ui-components/compare/2.122.0..2.121.0) - 17 August 2026

Card's title and description are plain strings, so a consumer whose heading
carries markup — or a test hook like data-pw / use:testAttributes that a suite
already selects on — cannot use the card's own header at all. The workaround is
to hand-roll a heading in the card body, which loses the header typography and
leaves the header row unrendered.

Mirrors the pattern EmptyState already ships. Each snippet renders inside the
same .card-title / .card-description container, so the header keeps its normal
typography and spacing, and a snippet takes priority over the matching string
prop.

One deliberate difference from EmptyState: Card's `title` is optional, so
supplying titleSnippet alone renders the header row and no placeholder title=""
is needed.

Backward compatible. The header gate only gains an OR on titleSnippet, and the
string branches are untouched, so a consumer passing no snippet renders exactly
as before — covered by a regression test. `description` alone still does not
open the header, matching today's behaviour.

Found while migrating a consumer app: 28 Card call sites could not adopt the
title prop purely because their heading carried a Playwright hook.

Tests: 3 Playwright cases (header renders from titleSnippet with no title prop;
snippet content lands inside .card-title/.card-description and keeps its hook;
string path unchanged). Full suite green — 128 unit, lint and svelte-check clean.

-
feat(Card): add titleSnippet and descriptionSnippet ([f6b2cbf](https://github.com/juspay/svelte-ui-components/commit/f6b2cbf49ac6cad1edb42b43a34c880e98abdab6))

## [2.121.0](https://github.com/juspay/svelte-ui-components/compare/2.121.0..2.120.3) - 15 August 2026

2.120.3 made these six slots inline their SVG, so a currentColor asset finally
resolves against the host document instead of painting UA black. That was
necessary but NOT sufficient, and the gap is worth stating plainly because it
blocked a consumer migration.

None of the six exposed a COLOUR hook. Each sizes its icon
(--select-left-icon-size, --file-dropzone-trigger-icon-size, ...) and gives it no
independent colour, so an inlined icon inherits the component's text colour and
lands on exactly its label's value. A muted-icon/strong-label hierarchy - which is
a deliberate, common design - became inexpressible, and any consumer migrating an
icon to currentColor had to accept the flattening. In the Lighthouse dashboard
that is 9 icons that cannot move: migrating map-pin-location would repaint the pin
from #a0a0a0 to the trigger's #333.

Each slot now reads a colour token:

--select-left-icon-color
--select-option-icon-color
--tabs-item-icon-color
--file-dropzone-trigger-icon-color      (both sizes share one, deliberately -
same icon at two scales)
--command-menu-item-icon-color          (mirrors the existing
--command-menu-search-icon-color)
--status-icon-color
--table-cell-icon-color

EVERY ONE DEFAULTS TO `inherit`

That is the whole compatibility story: a component that sets none behaves exactly
as it does today, because inheriting the text colour IS the current behaviour.
This adds a hook, it does not change a pixel. Setting the fallback to a concrete
hex would have made the exception the default, which is the trap where a
route-specific value leaks into every consumer.

TESTS

tests/icon-slot-color-token.spec.ts, three cases covering the contract:

- default: the untinted demo icon still tracks --select-color (#2563eb)
- override: with --select-color #111827 and --select-left-icon-color #9ca3af the
icon takes the grey AND the trigger keeps the near-black. Asserting only the
icon would still pass if the token had recoloured everything, which is the
failure this is for
- inlining: the element's own computed `stroke` is the token colour, not just a
wrapper's `color`. A plain &lt;img&gt; would report the right wrapper colour while
rendering UA black, so this is what distinguishes a real fix from a fake one

With inlineSvg the testId lands on the &lt;svg&gt; ITSELF rather than a wrapper, so the
assertions target the element directly - noted in the spec, because a descendant
`.locator('svg')` silently finds nothing and looks like a broken feature.

PRE-EXISTING FAILURES, NOT FROM THIS CHANGE

tests/table-builtin-cells.test.ts has 7 failures. They reproduce identically on
clean release with this branch stashed - the table demo does not render, every
assertion is "element(s) not found", and none of them concern colour. Verified by
control run rather than assumed. Left for whoever owns that demo.

Demo: the Select page gains a "Tinting the icon independently of the label"
section showing the muted-icon/dark-label pairing and naming all seven tokens.

-
feat(Select,Tabs,FileDropzoneTrigger,CommandMenu,Status,Table): per-icon colour tokens ([7e9a5fc](https://github.com/juspay/svelte-ui-components/commit/7e9a5fc0744aa5ac5d34f989ac9e2229118a39f8))

## [2.120.3](https://github.com/juspay/svelte-ui-components/compare/2.120.3..2.120.2) - 15 August 2026

Every icon slot in the library rendered through a plain &lt;Img src&gt;, which produces
an &lt;img&gt;. An &lt;img&gt; renders its source as an ISOLATED document, so currentColor
inside the SVG resolves against that document's own root rather than against the
surrounding component - it paints UA black regardless of the theme. Consumers
wanting a themed icon therefore had to ship one asset per colour, or bake a hex
and accept it being wrong in dark mode.

All of these now pass inlineSvg, matching what Toast already did:

Select                leftIcon, and the per-option icon
Tabs                  tabItem.icon
FileDropzoneTrigger   icon (both the sm and default sizes)
CommandMenu           item.icon
Status                statusIcon
Table/BuiltinCell     iconSrc, in the icon-label cell

WHERE THE LINE IS DRAWN

Icon slots inline. Image slots do not, and the four left alone are all content
images rather than glyphs:

ListItem      leftImageUrl / rightImageUrl
BuiltinCell   data.imageUrl, the image-two-line thumbnail
Avatar        src

Avatar is the clearest case: it passes onerror={handleImageError}, and the inline
branch has no equivalent, so inlining would silently drop its fallback. The others
are photographs and product thumbnails - an SVG logo in a ListItem should not
start inheriting the row's text colour.

SAFE BY CONSTRUCTION

No opt-out is needed. Img only takes the inline path when the source is actually
an SVG, and retreats if the markup will not parse:

shouldInline = (inlineSvg || typeof transformSvg === 'function')
&& isSvgSource(currentSrc)      // .svg path or data:image/svg+xml
&& failedInlineSrc !== currentSrc

A PNG or JPEG icon is untouched. Layout is unchanged too: Img's style block
targets `img, svg` identically, so --image-width/--image-height and the rest apply
either way, and both branches carry the same class and test-id attributes - so
.select-left-icon, .tabs-item-icon and the rest still land on the element.

DEMO AND TEST

The Select demo's globe icon now draws with currentColor instead of a baked #555,
and its row sets --select-color, so the page shows the icon following the trigger
colour rather than just asserting it.

tests/select-lefticon-inline-svg.test.ts checks the leading icon is an &lt;svg&gt; whose
parsed content is present, and that its stroke equals the trigger's computed
colour. Negative control run: removing inlineSvg fails it with Expected "svg",
Received "img", so it cannot pass vacuously. The other five components take the
identical one-line change, so they are not re-tested individually. The non-SVG
path is not re-tested either - isSvgSource() and the parse-failure fallback both
predate this change.

VERIFIED

Full suite: 164 passed, 9 failed. All 9 are pre-existing Table failures - the
identical 9 fail on a clean release with these changes stashed. prettier and
eslint clean; svelte-check 0 errors (4 warnings, all pre-existing, other files).

WHY NOW

Icons in the Lighthouse dashboard's currentColor migration are blocked on exactly
this: they are used at both an inline call site and a library icon prop, so
migrating the asset today would fix one and break the other. Select unblocks
map-pin-location; FileDropzoneTrigger unblocks upload-blue across 14 call sites;
Table/BuiltinCell unblocks the marketing-channel icons. Tracked in
juspay/lighthouse under BZ-5354.

## [2.120.2](https://github.com/juspay/svelte-ui-components/compare/2.120.2..2.120.1) - 12 August 2026

- Replace restricted DateRangePicker `$effect` usage with a panel-scoped Svelte action.
- Remove unused eslint-disable comments from Table cell data tests.

-
fix(DateRangePicker): flip the panel above the trigger when it does not fit below ([d3ccc90](https://github.com/juspay/svelte-ui-components/commit/d3ccc90bbb58ab89bcb8054a912c164933486720))

## [2.120.1](https://github.com/juspay/svelte-ui-components/compare/2.120.1..2.120.0) - 7 August 2026

Progress rendered as a bare div with no ARIA at all -- a screen reader
had no way to know the .container element was a progress indicator,
let alone read its current completion. This wires up the standard
WAI-ARIA progressbar pattern: role="progressbar" plus aria-valuenow,
aria-valuemin, aria-valuemax, and aria-busy on the root element, along
with an accessible name via a new ariaLabel prop.

The value attributes are expressed as a normalized 0-100 percentage
rather than the raw value/max domain, matching the convention Gauge
already ships in this repo -- assistive technology hears a plain "45%"
regardless of whether the underlying task is 45 of 100 bytes or 4.5 of
10 minutes. aria-valuenow is rounded to 2 decimal places rather than
the nearest whole number, so it stays effectively in step with the
bar's raw fractional width instead of drifting from what's visually
shown by a full percentage point on repeating-decimal values (e.g.
value=1/max=3 renders a 33.333...% bar but previously announced a
flat "33"). Full raw precision isn't used instead, because
(value / max) * 100 can land on binary floating-point noise like
55.00000000000001 -- 2-decimal rounding clears that while keeping the
announced value far closer to the true width than whole-number
rounding. The separate showLabel text keeps whole-number rounding,
since that's the right precision for a human-readable label.

Indeterminate mode (value &lt; 0) needed its own handling that Gauge
doesn't: per the WAI-ARIA progressbar spec, aria-valuenow is omitted
entirely when progress isn't currently determinable, so assistive
technology doesn't read a stale or misleading number. aria-valuetext
is set to "indeterminate" instead, and aria-busy is now set to "true"
so the busy state is exposed through the dedicated ARIA property built
for it, not just prose in aria-valuetext. aria-valuemin and
aria-valuemax are kept in both modes -- the 0-100 scale itself isn't
unknown while indeterminate, only the current position within it is.

Adds the ariaLabel prop this component previously left as a disclosed
follow-up. It mirrors Gauge's exact fallback pattern --
aria-label={ariaLabel ?? labelText} -- falling back to the same
percentage text showLabel displays, or "Loading" while indeterminate
(matching the aria-label LoadingDots already uses for its own loading
state), so assistive technology always announces a name even when the
consumer doesn't set one explicitly. Documented in docs/Progress.md
and demonstrated in the component's demo route.

Playwright specs cover: role/value/label attributes on the determinate
demo including the custom ariaLabel, aria-valuenow tracking the
visible label across value changes for whole-number percentages, the
2-decimal precision divergence on a repeating-decimal value/max pair,
the indeterminate instance's aria-valuenow omission alongside
aria-busy and the "Loading" label fallback, and all three demo
instances being discoverable via the progressbar role query.

Also fixes a CodeRabbit follow-up: value={0} max={0} made
(value / max) * 100 evaluate to NaN, and the old min/max clamps
preserved it as-is, landing "NaN" in aria-valuenow (not a valid ARIA
value), a "NaN%" bar width, and a "NaN%" visible label. percentage now
derives from a hasValidRange guard -- value and max both finite, and
max &gt; 0 -- and falls back to 0 for an invalid range, so the bar renders
as an ordinary empty 0% progress bar instead of propagating NaN. The
guard is kept independent of isIndeterminate on purpose: a negative
value (e.g. -1) still activates the indeterminate animation on its own
even paired with an invalid max, since indeterminate mode never reads
percentage in the markup. Documented the invalid-range contract on the
max/ariaLabel JSDoc in properties.ts, and corrected docs/Progress.md,
which previously claimed the normalized ARIA value held for every raw
value/max domain. Added Playwright coverage for value=0/max=0, a
negative max, a non-finite max, a non-finite value, and a negative
value paired with an invalid max (still correctly indeterminate).

-
fix(Progress): progressbar ARIA ([db0d86c](https://github.com/juspay/svelte-ui-components/commit/db0d86c26c0fddba21ef5a3b2801d8b4823a1e4f))

## [2.120.0](https://github.com/juspay/svelte-ui-components/compare/2.120.0..2.119.0) - 6 August 2026

The `classes` prop lands on `.container`, which exposed only
--input-button-container-margin. With no width token, a consumer that
needs the control to fill its parent had no choice but to reach the
element through a Svelte `:global()` escape hatch.

Defaults to `auto`, the current computed value, so no existing consumer
renders differently.

-
feat(InputButton): expose --input-button-container-width ([62242b1](https://github.com/juspay/svelte-ui-components/commit/62242b191ff98f346c9b90c015e756aa8624d51d))

## [2.119.0](https://github.com/juspay/svelte-ui-components/compare/2.119.0..2.118.1) - 6 August 2026

Card's only interactive mode was onclick, which renders a &lt;div&gt; with
a role="button"/tabindex/keydown shim. That covers action-style
clicks, but card-styled navigation links (integration tiles, "view
details" cards) are a distinct and common case -- forcing them
through onclick means giving up native anchor semantics: no
ctrl/cmd-click to open in a new tab, no "open in new tab" from the
context menu, no crawlable href, and no real focus/Enter-activation
without the synthetic shim.

href/target/rel are added mirroring Button.svelte's existing anchor
pattern exactly. When href is set, the root renders as &lt;a&gt; instead of
&lt;div&gt; via svelte:element, keeping every existing class and style
untouched. resolvedRel defaults to "noopener noreferrer" when
target="_blank" and rel is not explicitly provided, same fallback
Button already uses. The role="button"/tabindex/onkeydown shim is
now skipped when href is set, since a native &lt;a&gt; already provides
focus and Enter-activation and the shim would be redundant; onclick
still fires either way, so click tracking alongside navigation keeps
working. href is omitted by default, so existing onclick-only and
plain cards see zero behavior change.

.card had no explicit display or text-decoration, so its layout
depended entirely on each tag's browser default: block for &lt;div&gt;,
inline for &lt;a&gt;. An inline box ignores width/height/min-width/
max-width/margin outright, so --card-width/--card-height silently
stopped applying the moment a card became anchor-rendered, and the
anchor also picked up the browser's default underline. Both are now
pinned explicitly on .card (display: block; text-decoration: none;),
so the div and anchor render paths compute an identical box; .card
already had color: inherit, which was already sufficient to override
the browser's default link color since normal author-origin rules
beat normal user-agent-origin rules regardless of specificity, so no
further change was needed there. .card-stretch's own display: flex
still wins for stretch=true cards, unaffected, since it is declared
after .card in source order at equal specificity.

resolvedRel also compared target with a case-sensitive === '_blank',
but the HTML spec treats target values as ASCII case-insensitive, so
target="_BLANK" opens a new browsing context identically but was
silently skipping the noopener/noreferrer default. The comparison
now lowercases target first, preserving explicit rel overrides and
still omitting rel for any non-blank target.

A new demo section (Anchor / Div Layout Parity) and Playwright spec
(card-anchor-div-layout-parity.spec.ts) pin this down: two cards with
identical sizing overrides and identical content, one div-rendered
and one anchor-rendered, must produce pixel-identical bounding
boxes, compute display: block, and have no underline.

-
feat(Card): anchor rendering mode ([fe085a0](https://github.com/juspay/svelte-ui-components/commit/fe085a099169bca05c098e4a9ab7a8c49b23b2ad))

## [2.118.1](https://github.com/juspay/svelte-ui-components/compare/2.118.1..2.118.0) - 5 August 2026

The token passthrough added for the chip colours covered only half the problem.
ChipInput re-declares --pill-* on the pill element to expose its own
--chip-input-pill-* API, and a declaration on the element beats an inherited one
whatever the property is — so font size, weight, padding, border radius, border,
gap and dismiss size were still overriding the consuming app's Pill theme with
the library's own values.

An app whose Pill is a 14px chip with a 16px radius still got a 13px chip with a
999px radius. Restoring only the colours left exactly the same bug somewhere less
obvious, which is why it went unnoticed.

Every token carrying the chip's appearance now falls back to the surrounding
cascade, captured on the root under distinct names for the same reason as before:
reading a token in the declaration that sets it is a custom-property cycle and
computes to invalid. Precedence is unchanged — explicit --chip-input-pill-*, then
the app's own theme, then the library default.

Tokens the component owns structurally stay fixed: the draft field's inline
padding, margin and shadow keep it sitting among the chips rather than describing
how it looks, and an app that themes Input globally must not disturb that. The
demo sets deliberately hostile --input-* values so a spec asserts they are
ignored.

-
fix(ChipInput): let a consuming app's Pill size and shape reach the chips too ([14e301c](https://github.com/juspay/svelte-ui-components/commit/14e301cb2ecf7475d4ef9d6dd44a7500ec51f32e))

## [2.118.0](https://github.com/juspay/svelte-ui-components/compare/2.118.0..2.117.1) - 5 August 2026

The dot indicators had two gaps: their colors were hardcoded hex
(#c4c4c4 / #000000) with no CSS variable hook, unlike every other
visual property on this component, and they were not focusable even
though docs/Carousel.md already documented onkeydown as firing "while
a dot indicator has focus" -- a claim tabindex never actually made
true.

--carousel-dot-color and --carousel-dot-active-color replace the
hardcoded values, defaulting to the same colors so unset behavior is
unchanged. tabindex="0" makes the dots reachable by keyboard, and
role changes from "none" to "button" to match -- svelte-check flags
a nonnegative tabindex on a noninteractive role as invalid, and the
dot already behaves like one (it has an onclick). aria-label gives
each dot the accessible name role="button" now requires.

onkeydown remains a raw passthrough: the library still does not
trigger navigation on Enter/Space itself, only makes the element
reachable. Documented as a known boundary in the new Accessibility
section rather than silently expanded, since wiring default
activation would change how the existing public onkeydown prop
composes with internal behavior for any consumer already using it.

-
feat(Carousel): dot-nav theming + keyboard access ([ecb7a51](https://github.com/juspay/svelte-ui-components/commit/ecb7a516ae3f0a9a93db0dd382d3e913ace9b1cb))

## [2.117.1](https://github.com/juspay/svelte-ui-components/compare/2.117.1..2.117.0) - 5 August 2026

Selecting a tab bumps its font-weight from --tabs-item-font-weight
(400) to --tabs-active-font-weight (600). That weight jump resizes
the tab's own box, which reflows every tab after it in the bar and
makes the whole row visibly shift on each selection change -- not
just an indicator timing issue, the tabs themselves move. This is
most noticeable in the horizontal overflow layout, where a shift can
even change which tabs are clipped by the scroll fade, but it also
throws off vertical nav rails.

The fix reserves each label's active-state width up front using a
hidden ::after ghost: the label span now carries its own text via a
data-text attribute, and a ::after pseudo-element renders
attr(data-text) at the active font-weight with height:0 and
visibility:hidden. Because the parent label is display:inline-block
and shrink-to-fit, the invisible bold ghost -- wider than the
currently-visible lighter-weight text -- pre-sizes the box to the
active width. Toggling the visible text's own weight on activation
never changes the rendered box size. The ghost weight reads
var(--tabs-active-font-weight, 600) rather than a hardcoded value, so
a consumer overriding that variable keeps a self-consistent,
reflow-free reservation without any extra work.

This only touches the default (non-tab-snippet) label render path.
The tab snippet hands rendering entirely to the consumer, so the
library has no visibility into what markup or text needs its width
reserved there -- same boundary already drawn for Carousel's
keyboard handling in a prior PR.

Three new Playwright specs assert bounding-box equality across
activation for a horizontal sibling tab (proving no reflow beyond
the activated tab), the activated horizontal tab itself (proving no
self-resize), and a vertical nav item's label (proving the technique
holds in both orientations).

-
fix(Tabs): reserve active-state width ([a0483bc](https://github.com/juspay/svelte-ui-components/commit/a0483bc228bb651178aedec23487c4f2f59585af))

## [2.117.0](https://github.com/juspay/svelte-ui-components/compare/2.117.0..2.116.1) - 5 August 2026

A cross-repo audit of Harbour's marketing site found eight call sites
(gradient CTAs like BuddyButton, TalkToBuddy, EnterpriseCta,
EnterpriseHero, EnterprisePricing, UseCases, and a contact-us submit
button) that all hand-roll the same shape: a transparent chassis
(white text, no border, no background of its own) so a
--button-background gradient shows through untouched. Today that
shape requires overriding --button-color/--button-text-color/
--button-border individually on every call site.

variant="brand" packages it as a single preset, following the exact
pattern of the existing primary/secondary/ghost/destructive variants
-- it only sets the internal --_btn-* layer, which any explicit
--button-* override or classes recipe still wins over. No existing
variant's CSS block is touched, so unset behavior for every current
consumer is unchanged.

The variant's hover default is also transparent, matching its rest
state, which surfaces a pre-existing subtlety in the hover fallback
chain: --_btn-hover-color sits ahead of --button-background, so a
--button-background gradient without a matching --button-hover-color
will flatten to transparent on hover. Docs and the demo route both
show the two set together to steer consumers around it.

-
feat(Button): add brand variant ([ac9cb0f](https://github.com/juspay/svelte-ui-components/commit/ac9cb0f5ca89122ee5531124ee693b826416c825))

## [2.116.1](https://github.com/juspay/svelte-ui-components/compare/2.116.1..2.116.0) - 5 August 2026

ChipInput re-declares --pill-* and --input-* on its pill and draft-input
elements to expose its own --chip-input-* API. A declaration on the element
beats an inherited one, so that mapping swallowed any --pill-background,
--pill-color or --input-border a consuming app had set app-wide and fell through
to the library's hardcoded light-mode hexes. An app theming Pill for a dark
surface got light-grey chips with dark text, at wrong contrast, with no way to
fix it short of defining --chip-input-* overrides at every call site.

The mappings now fall back to the surrounding cascade's value instead of a raw
hex. The captures live on the ChipInput root, where --pill-*/--input-* have not
yet been re-declared: reading them in the same declaration that sets them would
be a custom-property cycle and would compute to invalid.

Precedence is unchanged for existing consumers and now has a middle rung:
explicit --chip-input-* override &gt; inherited app theme &gt; library default.

Found while migrating a consumer app onto this component: the swap moved
631,175 pixels against an 8px noise floor, and this was one of the two causes.

-
fix(ChipInput): let a consuming app's Pill and Input theme reach the chips ([ce626f7](https://github.com/juspay/svelte-ui-components/commit/ce626f74e7f69644efaedf5d58e8ff785c1c8bc2))

## [2.116.0](https://github.com/juspay/svelte-ui-components/compare/2.116.0..2.115.0) - 5 August 2026

ModalAnimation picks its entry transition purely from align (fly for
top/bottom, fade for center), with no way to get a centered dialog that
slides in like a bottom sheet. entryAnimation ('fade' | 'slide-up' |
'slide-down') overrides that per-align default, reusing the exact fly
distance/duration bottom/top alignment already use. Left unset, behavior
is unchanged.

overlayFadeIn (threaded to a new fadeIn prop on OverlayAnimation, which
previously only faded out) softens the backdrop's instant appearance to
match a slide-up entrance. Default false preserves current behavior.

-
feat(Modal): add entryAnimation and overlayFadeIn props for centered slide-up dialogs ([7a0a964](https://github.com/juspay/svelte-ui-components/commit/7a0a964b5069480c5c1de698db8ba90f79b3b05b))

## [2.115.0](https://github.com/juspay/svelte-ui-components/compare/2.115.0..2.114.1) - 5 August 2026

The .toast rule already exposed --toast-top, --toast-left, and
--toast-right as theming hooks, but no --toast-bottom — so consumers
had no way to anchor a toast to the bottom edge of its container
without resorting to !important overrides or wrapper-level CSS.

Add `bottom: var(--toast-bottom, auto)` alongside the existing
position hooks. Default is `auto`, matching the current behavior
exactly (the property was previously unset, which computes to auto),
so this is a zero-default-change addition.

This also unlocks bottom-centered placement entirely through existing
+ this one new hook: --toast-left: 0; --toast-right: 0;
--toast-width: fit-content; --toast-margin: 0 auto; --toast-top: auto;
--toast-bottom: &lt;offset&gt;. That recipe is deliberately NOT a transform
hook (e.g. --toast-transform) — the component's `fly` transition
writes an inline `transform` on the element during enter/leave, which
would fight a statically-applied transform mid-animation and snap on
completion. The left/right + fit-content + auto-margin recipe composes
cleanly with `fly` instead, so it's the one demonstrated in the new
demo section on the Toast page.

--toast-width and --toast-margin hooks already existed and needed no
changes.

-
feat(Toast): add --toast-bottom CSS hook ([2bd864b](https://github.com/juspay/svelte-ui-components/commit/2bd864b2e5036b83ded8a9840dc35ef31e3c9e42))

## [2.114.1](https://github.com/juspay/svelte-ui-components/compare/2.114.1..2.114.0) - 4 August 2026

Modal wrapped ANY non-empty header.leftImage in role="button" with tabindex="0"
and click/keydown handlers, whether or not onheaderLeftImageClick was passed.

Consumers pass a decorative brand or source logo in that slot far more often
than a back button, so assistive tech announced a focusable "button" that did
nothing when activated, and keyboard users got a dead tab stop on every such
modal. That is worse than leaving the image unannounced, because it promises an
action the control does not have.

The wrapper is now interactive only when onheaderLeftImageClick is a function.
The two branches are written out explicitly rather than computed into the
attributes so the role/tabindex pairing stays statically checkable by
svelte-check, and so no 'undefined' attribute values are needed (the repo lint
config bans them). The image markup is shared via a snippet, and the narrowed
src is captured in a {@const} because a snippet is its own scope.

Backward compatible: the only behavioural difference is for call sites that pass
leftImage WITHOUT a handler, where the control did nothing anyway. Sites that do
pass a handler are untouched -- verified by the new spec's back-button case,
which passes both before and after the change.

Adds tests/modal-left-image-interactivity.spec.ts covering both states, plus the
two demo modals it drives. Negative control performed: with the fix reverted the
decorative case fails on the role="button" assertion and the back-button case
still passes.

-
fix(Modal): only treat header.leftImage as a control when a click handler is supplied ([aadd6b6](https://github.com/juspay/svelte-ui-components/commit/aadd6b62e8cf784987b5746e959403a517c6366b))

## [2.114.0](https://github.com/juspay/svelte-ui-components/compare/2.114.0..2.113.0) - 3 August 2026

The header's left/right image wrappers render as role="button"
tabindex="0" divs with no text content, so screen readers announced
a bare "button" with no name — every consumer whose header renders
a close/back icon inherited this gap.

Add buttonAriaLabel to the header config (mirrors the existing
buttonTestId placement, applies to the right image) and a top-level
leftImageAriaLabel (mirrors the existing leftImageTestId placement,
applies to the left image). Both are optional and render as
aria-label; omitting them preserves current (nameless) behavior.

-
feat(Modal): accessible-name passthrough for header image buttons ([f9cd7dc](https://github.com/juspay/svelte-ui-components/commit/f9cd7dcebd774c4f08f1699f7b86159938d561b9))

## [2.113.0](https://github.com/juspay/svelte-ui-components/compare/2.113.0..2.112.0) - 3 August 2026

Ports lighthouse's app-side FileDropzoneTrigger (PR #6700, 9 files / 14
call sites) into the library so it is authored once and imported, not
hand-rolled per consumer. Composes with FileInput's existing trigger
snippet: onclick wires to openFilePicker. Drops the mutedCaption boolean
in favor of --file-dropzone-trigger-caption-color, a pure-appearance
concern exposed as a themeable CSS variable instead of a prop.

-
feat(FileDropzoneTrigger): add shared trigger visuals for FileInput dropzones ([9e27683](https://github.com/juspay/svelte-ui-components/commit/9e27683931b31b4c488919a9d167884b0d9ffa59))

## [2.112.0](https://github.com/juspay/svelte-ui-components/compare/2.112.0..2.111.4) - 3 August 2026

Closes the API gap flagged by Yama's review on lighthouse PR #6699: the
consumer had no way to set the iframe's credentialless attribute or send
outbound postMessage without a DOM-query escape hatch reaching past the
component's own state.

credentialless is spread onto the &lt;iframe&gt; in the same {#if src} render
statement that sets src, so it is present before the iframe's first
load — no dependency on effect-scheduling order (the MAJOR finding Yama
raised: the app-side workaround set it via a parent $effect + DOM query
AFTER the iframe already existed).

postMessage is exported from the component instance and reached via
bind:this, following FileInput's export const openFilePicker precedent
exactly. Not bridged onto the sui-iframe-viewer custom element, matching
FileInput.wc.svelte's precedent of keeping exported instance methods
Svelte-only.

-
feat(IframeViewer): add credentialless prop and postMessage accessor ([a285e01](https://github.com/juspay/svelte-ui-components/commit/a285e01c662fc8329a8b085ff136b722bf894197))

## [2.111.4](https://github.com/juspay/svelte-ui-components/compare/2.111.4..2.111.3) - 1 August 2026

WebOTP / Android-SMS autofill drops the entire code into the first field as
one input event. Input's dataType='tel' sanitizer truncated an overflowing
value to its LAST maxLength digits before onInput fired, so with single-char
fields the distribute branch never ran and a 6-digit code landed as one wrong
digit. Single-char autoAdvance fields now widen the inner Input maxLength to
the code length and SplitInput enforces one-char-per-field itself: whole codes
distribute from field 0 (digit-sanitized for tel — separators like 123-456
never land in a field), partial strings no longer clear fields beyond them,
and overtyping a filled field keeps the newest digit and advances. FieldConfig
gains testId passthrough to the inner Input (data-pw/testID per field).

New spec pins the contract; 3 of its 4 tests fail against the previous
component (negative control).

-
fix(SplitInput): distribute whole-code autofill into single-char fields ([3396b71](https://github.com/juspay/svelte-ui-components/commit/3396b711563dd9c8c6a9bd60c3192caa205c24a4))

## [2.111.3](https://github.com/juspay/svelte-ui-components/compare/2.111.3..2.111.2) - 30 July 2026

The tablist roves tabindex (active tab 0, all others -1) but the keydown
handler only covered Enter/Space, so a keyboard user who focused the active
tab could never reach any other tab. Orientation-aware ArrowRight/ArrowLeft
(ArrowDown/ArrowUp when vertical) now move selection with wrap-around and
activation-follows-focus, Home/End jump to the ends, and DOM focus follows
onto the newly active tab after the tabindex re-roves. The tablist also
exposes aria-orientation when vertical.

## [2.111.2](https://github.com/juspay/svelte-ui-components/compare/2.111.2..2.111.1) - 27 July 2026

The start/end date boxes were read-only display text. They are now real inputs:
typed text is parsed on blur and Enter, committed when the picker would accept
that date, and reverted otherwise.

Addresses three review findings:

- The live invalid-border feedback and the commit rule were separate
expressions, so a date that crossed the other boundary typed cleanly with no
invalid styling and then silently reverted on commit, with no cue as to why.
Both now share one predicate, isTypedDateAcceptable, so they cannot disagree.

- maxRangeDays was enforced only while a range was mid-selection:
rangeConstrainedDisabledDates applies its span check when draftStart is set
and draftEnd is still null. Once both boundaries exist that guard goes quiet,
so retyping either one could commit a range longer than the calendar grid
would ever have allowed. The shared predicate now checks the span itself.

- buildDateFromParts used new Date(year, ...), which maps years 0-99 onto
1900-1999, so the four-digit literal "0050-01-01" resolved to 1950. Dates are
now built with setFullYear, which has no such remapping. daysInMonth goes
through the same helper, so leap-year validation is correct for those years.

Verification: 8 Playwright cases (6 pre-existing plus one per new finding) and
7 timeUtils unit cases. Each new test was negative-controlled by disabling only
its own fix: reverting the shared predicate fails the boundary-border test,
removing just the span check fails the maxRangeDays test, and restoring
new Date(year,...) fails the year test with 'expected 1950 to be 50'.

A demo combining showDateInputs with maxRangeDays was added, since no existing
fixture exercised both together.

## [2.111.1](https://github.com/juspay/svelte-ui-components/compare/2.111.1..2.111.0) - 25 July 2026

Playwright reads data-pw; Appium resolves elements by the native accessibility
identifier and never sees data-pw. Components accepted a single testId but only
emitted data-pw, so consumers had to hand-roll a Svelte action that set both --
and swapping such an action for the library's testId prop silently dropped
native-test coverage.

All 186 emissions now render both attributes, including the imperatively built
Tooltip portal bubble and the static chart/overlay ids. A shipped module
augmentation declares the attribute on svelte/elements so it type-checks; the
key is lower case because Svelte normalises DOM attribute names, as does
setAttribute.

Declaring the attribute rather than spreading an object is deliberate: a spread
makes Svelte skip its static a11y analysis for that element, which turned six
existing svelte-ignore comments into dead code and would have silently disabled
real a11y warnings across the component set.

-
fix: emit a native testID alongside data-pw for every testId ([b543c3c](https://github.com/juspay/svelte-ui-components/commit/b543c3c7f6d89f3e7dc4e2cfa09bcf93d17918fb))

## [2.111.0](https://github.com/juspay/svelte-ui-components/compare/2.111.0..2.110.0) - 17 July 2026

-
feat(StatCard): design-system trend states and inline comparison denominator — neutral '—' glyph, change:null renders N/A, comparisonValue renders '/ &lt;value&gt;' ([b7578a9](https://github.com/juspay/svelte-ui-components/commit/b7578a903be36b3e97ca117e87602ad06ab592e1))

## [2.110.0](https://github.com/juspay/svelte-ui-components/compare/2.110.0..2.109.0) - 17 July 2026

-
feat(LineChart): per-series dash + single-point flat-line rendering (design-system contracts) ([60d2784](https://github.com/juspay/svelte-ui-components/commit/60d27842135d6efc487aea961950bdde375efd8f))

## [2.109.0](https://github.com/juspay/svelte-ui-components/compare/2.109.0..2.108.1) - 17 July 2026

-
feat(Table): summaryRowIndex — DataGrid-parity summary/period-total row highlight via --table-summary-row-background ([7575890](https://github.com/juspay/svelte-ui-components/commit/7575890ce65677999b9e932bb3ca330ad6cef31b))

## [2.108.1](https://github.com/juspay/svelte-ui-components/compare/2.108.1..2.108.0) - 17 July 2026

-
docs(LineChart): document the yIntegerTicks prop ([865d5c0](https://github.com/juspay/svelte-ui-components/commit/865d5c0e0bf6a214b31db45316198f424aadd503))

## [2.108.0](https://github.com/juspay/svelte-ui-components/compare/2.108.0..2.107.1) - 16 July 2026

Count-style series (orders, items) with small domains rendered
fractional Y ticks — a [0, 2] domain picked step 0.5, showing
0, 0.5, 1, 1.5, 2 for discrete counts. The integer-tick machinery
already exists (computeLinearTicks integer mode, Axis integerTicks)
and the X axis uses it for categories; the Y axis just never wired
it and exposed no prop. yIntegerTicks (default false, no behaviour
change for existing consumers) mirrors the X-axis pattern.
yTickFormat cannot fix this — it only changes label text, not tick
placement, so rounded labels would duplicate (0, 1, 1, 2, 2).

-
feat(LineChart): add yIntegerTicks to snap Y-axis ticks to whole numbers ([ca2b41d](https://github.com/juspay/svelte-ui-components/commit/ca2b41d2836c9d09140b7547a7eb0620c115c2c3))

## [2.107.1](https://github.com/juspay/svelte-ui-components/compare/2.107.1..2.107.0) - 16 July 2026

Link widths were sized at the source column px-per-value scale while target
nodes were laid out at their own column scale (every column stretched to fill
the full plot height). Incoming ribbon stacks therefore overran target bars by
15-27px on real payment-funnel data and painted past the deepest node row.

Node heights and link widths now share one global scale set by the tightest
column (d3-sankey ky): equal values render equally tall in every column,
columns are value-true instead of stretched, and each node is inflated to fit
its minLinkWidth-clamped stacks so no ribbon can leave its bar. Regression
tests assert per-link flush containment and cross-column height equality.

-
fix(SankeyChart): single global px-per-value scale so ribbons stay flush inside node bars ([5acac8b](https://github.com/juspay/svelte-ui-components/commit/5acac8b5380b07e6ac22f1cc871a4dcd60a69b85))

## [2.107.0](https://github.com/juspay/svelte-ui-components/compare/2.107.0..2.106.2) - 16 July 2026

- marginX: fixed horizontal inset between the svg edges and the plot,
overriding the auto layout's tick-label padding — edge-to-edge funnels
had ~28/72px of dead space beside the first/last bars.
- Grouped/single bars now round only their value end (design-system bar
spec): vertical bars round the top (bottom when negative), horizontal
bars the right (left when negative), floating range bars both ends. The
old all-corner rect rounding let a track/backdrop bar behind the value
bar peek through the notches at its baseline corners.

-
feat(BarChart): marginX inset override + value-end-only bar rounding ([f600eda](https://github.com/juspay/svelte-ui-components/commit/f600edade0d572ee8af803cd600f7ec1db7489a7))

## [2.106.2](https://github.com/juspay/svelte-ui-components/compare/2.106.2..2.106.1) - 16 July 2026

The nice-step ladder could overshoot the requested tick count (range 14 at
count 6 picks step 2 → 7 ticks), so axes rendered more ticks than the
design-system spec's "max 6". When the built ticks exceed the count, the
step now escalates until they fit: category (integer) axes step through
whole numbers — any integer stride is a valid category step, so 15 daily
categories at max 6 land on the natural every-3rd-day stride — while
numeric axes climb the 1-2-5-10 ladder so tick values stay round.

-
fix(charts): computeLinearTicks honors the requested count as a hard maximum ([6c28bef](https://github.com/juspay/svelte-ui-components/commit/6c28bef5258d44534c1125dae22d5089c867acf2))

## [2.106.1](https://github.com/juspay/svelte-ui-components/compare/2.106.1..2.106.0) - 16 July 2026

A non-finite y (NaN — a missing value in a sparse series) used to poison the
whole SVG path: the browser drops every command after the first NaN, visually
cutting the line mid-chart. linePath/areaPath now split points into finite
runs and emit one subpath per run, so the line gaps over missing points and
resumes. Gap points render no marker, halo, crosshair, data label, or tooltip
row, and are excluded from auto-computed domains.

Also caps x-axis ticks at 6 per the design-system line-chart spec ("Max no.
of tiks should be 6" — Akshay, spec sticky note); y was already capped at 6.

-
fix(LineChart): gap-resilient paths for sparse series + 6-tick x-axis cap ([4376152](https://github.com/juspay/svelte-ui-components/commit/43761522f9fa50add602b877808ad20efe38cc78))

## [2.106.0](https://github.com/juspay/svelte-ui-components/compare/2.106.0..2.105.0) - 16 July 2026

--sankey-plot-background (default transparent) fills a rect spanning exactly
the plot — first column's bars to last column's bars, header row excluded —
matching the funnel design's subtle backdrop panel. Non-breaking: transparent
default renders nothing.

-
feat(SankeyChart): tokenized plot backdrop panel ([21f67d5](https://github.com/juspay/svelte-ui-components/commit/21f67d5c6e6ec5d2447d6024e18db9ee9be75cec))

## [2.105.0](https://github.com/juspay/svelte-ui-components/compare/2.105.0..2.104.0) - 16 July 2026

- lastColumnLabelSide prop ('right' default): 'left' renders sink labels
inside the plot over the incoming ribbons (mirror of firstColumnLabelSide
'right') and frees the reserved right gutter for plot width
- marginX prop (default 40): configurable horizontal inset so funnels can run
edge-to-edge; the vertical margin stays fixed for column headers
- column headers now clamp to the svg canvas (measured at the rendered font)
so an edge header can never paint past the boundary at tight margins —
a no-op at the default margins

All defaults preserve current rendering exactly.

-
feat(SankeyChart): edge-to-edge layout — last-column label side, horizontal margin, header clamp ([ee4da01](https://github.com/juspay/svelte-ui-components/commit/ee4da01867a1fc7c91155d5292b4fb3bdf01453d))

## [2.104.0](https://github.com/juspay/svelte-ui-components/compare/2.104.0..2.103.0) - 16 July 2026

- --sankey-label-font-weight / --sankey-col-label-font-weight tokens
(default 400), wired into both the CSS and the canvas text-measurement
engine so truncation budgets and gutters stay honest at bolder weights
- --sankey-label-halo-color / --sankey-label-halo-width tokens: a
Highcharts-style paint-order stroke outline so node labels stay legible
over dense link ribbons (off by default)
- firstColumnLabelSide prop ('left' default): 'right' renders first-column
labels like every other column and frees the reserved left gutter
- label de-collision line height now derives from the tokened font size
instead of a hardcoded 16px

All defaults preserve current rendering exactly.

-
feat(SankeyChart): tokenize label typography and first-column label side ([1f8857c](https://github.com/juspay/svelte-ui-components/commit/1f8857c822b2811cdf7b72080dff263df5fece3e))

## [2.103.0](https://github.com/juspay/svelte-ui-components/compare/2.103.0..2.102.0) - 15 July 2026

Exposes CSS-variable hooks (all defaulting to the current values, so existing
consumers are unchanged) for the StatCard's layout so a theme can drive the look
from :root instead of reaching into the DOM:
- --statcard-{header,subtitle,rows,value-row}-order — reorder the card's direct
flex children (e.g. render the subtitle/caption above the value).
- --statcard-breakdown-item-flex-direction / -align-items / -flex-wrap and
--statcard-breakdown-value-line-order — value-then-label inline sub-lines.
- --statcard-breakdown-heading-text-transform — sentence-case captions vs the
uppercase grid-label default.

-
feat: StatCard layout tokens — flex-child order, breakdown item direction, heading text-transform ([221bb2f](https://github.com/juspay/svelte-ui-components/commit/221bb2f575d386399ed936e54d3e1c040fa0e6bc))

## [2.102.0](https://github.com/juspay/svelte-ui-components/compare/2.102.0..2.101.0) - 15 July 2026

`valueFormat(value)` receives only the value, so a caller can't label one bar
differently from the rest (e.g. a funnel baseline that should show its raw count
while the other steps show a percentage). Add an optional `valueLabel` to
BarChartDataPoint; when set, getDisplayValue returns it verbatim, otherwise the
existing normalized/range/valueFormat path is unchanged. Backward-compatible.

-
feat: BarChartDataPoint.valueLabel — per-bar value-label override ([633e5a3](https://github.com/juspay/svelte-ui-components/commit/633e5a3170acf76535aeb8fc8ecca26f1d3c9b28))

## [2.101.0](https://github.com/juspay/svelte-ui-components/compare/2.101.0..2.100.2) - 15 July 2026

Exposes each rendered bar's geometry (rect x/y/width/height, series/point
indices, value, category label, and the value-label anchor) on the
renderOverlay context, in inner post-margin coordinates. This lets a consumer
anchor an overlay annotation — e.g. a small icon above the first funnel step's
count — to a specific bar without re-deriving the band scale from innerWidth.

Falls back to the bar's top-centre for labelX/labelY when value labels are
hidden. Adds the BarChartBarPosition type (exported via properties).

-
feat: BarChartRenderContext.bars — per-bar geometry for overlay annotations ([01f8d32](https://github.com/juspay/svelte-ui-components/commit/01f8d326a90b2edb19d5b7d793a5be083efb8ad4))

## [2.100.2](https://github.com/juspay/svelte-ui-components/compare/2.100.2..2.100.1) - 15 July 2026

The FileInput wrapper is role="button" and opened the native picker on
keyboard (Enter/Space) and drag-drop, but not on a plain click — so a
non-button trigger (e.g. a Card drop zone) couldn't open it without the
consumer wiring openFilePicker onto an inner control. Add onclick to the
wrapper so clicking anywhere in the drop zone opens the picker.

openFilePicker is made idempotent within a single click dispatch (a
microtask-released busy flag) so a trigger that ALSO wires openFilePicker on
an inner button plus this wrapper's onclick can't double-open; a target guard
ignores the hidden input's own bubbled click to avoid re-entrancy. Verified:
card trigger and inner-button trigger each open the picker exactly once.

-
fix(fileinput): open the picker on click of the whole drop zone ([ef294a9](https://github.com/juspay/svelte-ui-components/commit/ef294a9fb6be4348fb0d554d5f5e8caf708194fb))

## [2.100.1](https://github.com/juspay/svelte-ui-components/compare/2.100.1..2.100.0) - 15 July 2026

The trend-arrow change put two &lt;path&gt; elements on one line, exceeding the print
width; the release lint step (prettier --check) failed and blocked publish.
Reflow via prettier --write. No behavioural change.

-
fix: DeltaIndicator renders the trend-line arrow, not a filled triangle ([85bcdb7](https://github.com/juspay/svelte-ui-components/commit/85bcdb79245349a5a8e38ae2613b8d23df1975bc))
-
style: wrap DeltaIndicator trend-arrow svg to satisfy prettier ([2207603](https://github.com/juspay/svelte-ui-components/commit/2207603ada136754ea4640227a6fca3d81f94608))

## [2.100.0](https://github.com/juspay/svelte-ui-components/compare/2.100.0..2.99.0) - 14 July 2026

Adds three additive, backward-compatible Tabs capabilities for vertical
nav/menu rails (the classic horizontal tab bar is unchanged):

- orientation='vertical' — column layout, leading-edge sliding indicator,
up/down scroll arrows and top/bottom fade masks.
- status='default' — neutral blue "has activity / configured" dot beside
the existing pending/error/success dots.
- TabItem.sectionLabel — optional group header rendered above an item.

orientation defaults to 'horizontal', so every existing call site is
unaffected. Demo extended with a vertical rail exercising all three.

-
feat(tabs): vertical orientation, blue default status dot, section labels ([71baf05](https://github.com/juspay/svelte-ui-components/commit/71baf05228c9e0f8092845c9b815caa2e6c3c393))

## [2.99.0](https://github.com/juspay/svelte-ui-components/compare/2.99.0..2.98.2) - 14 July 2026

The overlay backdrop reads its colour from `--background-color`, a very
generic token name that collides with app-level `--background-color`
values (frequently set to transparent), silently overriding the modal
backdrop so a showOverlay modal renders no visible dim.

Add a modal-specific `--modal-overlay-background-color` and read it first,
falling back to the legacy `--background-color`, then the `#00000066`
default. Fully backward-compatible: consumers already setting
`--background-color` are unaffected; new consumers can theme the backdrop
without the generic-token collision. Docs table updated.

-
feat(modal): add --modal-overlay-background-color overlay token ([ebe23e0](https://github.com/juspay/svelte-ui-components/commit/ebe23e0a0e6129b02f228fe6ab5a4a8b192e360d))

## [2.98.2](https://github.com/juspay/svelte-ui-components/compare/2.98.2..2.98.1) - 14 July 2026

PieChart: the centre-snippet foreignObject was innerR*1.3 (~2/3 of the inner-hole
diameter), so a currency total like "₹31.24k" was clipped on both sides and a
two-word caption ("Total Sales") wrapped. Widen the box to innerR*1.9 — every
edge stays inside the hole at the text mid-line while giving the centre label the
room it needs. Realistic abbreviated values (k / L / Cr) now render in full.

StatCard: breakdown items laid out label, value and the change indicator as three
stacked column children, so the delta rendered on its own line beneath the
number. Wrap value + delta in a flex line (.statcard-breakdown-value-line) so the
delta sits next to the value; the label stays the caption above.

-
fix: donut centre label fits the hole; StatCard breakdown delta sits inline ([d01ef4a](https://github.com/juspay/svelte-ui-components/commit/d01ef4a28d5349cf40bca360724cc5c88660be9a))

## [2.98.1](https://github.com/juspay/svelte-ui-components/compare/2.98.1..2.98.0) - 14 July 2026

BZ-4623: the built-in paginator's page-size Select sits at the very bottom of
.table-container (overflow: hidden) and opens downward, so its options were
clipped behind the footer. It is internal chrome consumers cannot reach, so give
it usePortal unconditionally (consistent with the in-cell selects) — it now
portals to document.body with fixed, collision-aware positioning and escapes the
container's clip. No consumer change required beyond consuming this version.

BZ-4620: the image-two-line-text cell rendered an empty grey box when a row had
no imageUrl. Render the first letter of text1 (uppercased), centered, in the
placeholder — so line-item tables show product-name initials like the rest of
the app, for every image-cell consumer at once.

## [2.98.0](https://github.com/juspay/svelte-ui-components/compare/2.98.0..2.97.2) - 14 July 2026

Add the capabilities that force Lighthouse (and any consumer) to hand-roll raw
&lt;button&gt;/dropdown/accordion instead of using these components:

- Accordion: `disabled` prop — suppresses toggle + Enter/Space, drops the trigger
from the tab order, emits aria-disabled, adds a `disabled` trigger class + a
not-allowed cursor. `expand` still honoured, so a locked accordion can be shown
open/closed under controlled state.
- Button: `style` prop on the outer .button-container — for per-instance dynamic
values a static class can't express (e.g. a runtime-driven CSS custom property).
- Select: per-option `icon` on SelectItem — renders an &lt;Img&gt; before each option
label (icon pickers); sized via --select-option-icon-size. Inline + vertically
centred so icon-less lists are unaffected.
- Tabs: per-tab `icon` + `status` ('none'|'pending'|'error'|'success') on TabItem —
leading icon + trailing status dot in the default layout, and both forwarded to
the `tab` snippet. Themeable via --tabs-item-{icon-size,status-*-color}.

svelte-check, lint, and build all pass.

-
feat: fill component gaps blocking Lighthouse migration ([a1c1f15](https://github.com/juspay/svelte-ui-components/commit/a1c1f15c2466ba776925a00267b418cec9e421cb))

## [2.97.2](https://github.com/juspay/svelte-ui-components/compare/2.97.2..2.97.1) - 14 July 2026

The component's own `.choicebox:not(.disabled):hover` rule (specificity 0,3,0)
outranked `.choicebox.selected` (0,2,0), so hovering a selected card repainted
it with the neutral hover border/fill until the cursor left. Exclude the
selected state from the hover rule (`:not(.selected)`) so the selected look
shows through on hover — no token juggling, correct by default for every
consumer. Adds a regression test that fails on the old rule (border drifts off
the selected blue on hover) and passes now.

-
fix(choicebox): keep the selected look while hovering a selected card ([1585c28](https://github.com/juspay/svelte-ui-components/commit/1585c28983d843541d39a505a9e5f9e0246b6428))

## [2.97.1](https://github.com/juspay/svelte-ui-components/compare/2.97.1..2.97.0) - 14 July 2026

First-column (source) labels anchor `end` into the left margin, but were
budgeted only the bare 40px margin. Any real source label ("SESSIONS",
"Source A", "START") truncated to a few characters — and once the room fell
below an ellipsis, vanished entirely — at every width, not just narrow ones.
This is what made the User-Journey funnel look distorted/squeezed.

Mirror the existing sink gutter: reserve a capped (25%) left gutter sized from
the source-node labels, shift the diagram right by it, and budget the
first-column label at gutter+margin. Adds a discriminating regression test that
fails on the old code (renders "SES…") and passes now.

-
fix(sankey): reserve a left gutter so first-column source labels render in full ([f6d3164](https://github.com/juspay/svelte-ui-components/commit/f6d31649ecee4619ac48c9d90c379ae0d4fa95a3))

## [2.97.0](https://github.com/juspay/svelte-ui-components/compare/2.97.0..2.96.2) - 14 July 2026

- Add testId prop + data-pw emission to 7 components missing it (BrandLoader,
GridItem, Icon, IconStack, InputButton, Status, Animations)
- Add data-pw to internal sub-elements across ~20 components (Table checkboxes,
BuiltinCell trends/thumbs/icons, Select indicators, BarChart bar-values,
Axis tick-labels, ChartTooltip, Legend, StatCard, Checkbox, Tooltip, etc.)
- Add data-checked/data-inside data attributes for state-based filtering
without CSS classes (Select indicators, BarChart bar-values)
- Add testId to all column definitions in table demo page
- Convert all 24 test files from .locator('.classname') to getByTestId()/
getByRole()/evaluate() — zero .locator() calls remain
- Add data-pw="page-body" to app.html body element
- Add testId?: string to TableTagArrayCellItem type

## [2.96.2](https://github.com/juspay/svelte-ui-components/compare/2.96.2..2.96.1) - 14 July 2026

Adds a usePortal prop to Table, passed through BuiltinCell to the in-cell &lt;Select&gt; (type:'select' columns) and &lt;Menu&gt; (type:'action-group' / 'popup-menu' columns). When set, those dropdowns portal to document.body and position fixed (via the Select/Menu usePortal shipped in 2.96.1), so a table's own scroll/overflow container can no longer clip them. Defaults to false (in-flow, unchanged). Demo + Playwright spec verify the in-cell dropdown escapes an overflow:hidden frame, and a control confirms the default table keeps its dropdown in-flow.

-
fix(Table): thread usePortal to in-cell Select/Menu so they escape the table's overflow ([4f8d5c3](https://github.com/juspay/svelte-ui-components/commit/4f8d5c37f0ffc2b4a07f140d600ce7ba75f15b11))

## [2.96.1](https://github.com/juspay/svelte-ui-components/compare/2.96.1..2.96.0) - 13 July 2026

Like Select, the menu panel rendered in-flow (position: absolute inside .menu-container), so any ancestor with overflow: hidden or a scroll container (e.g. a table cell) clipped it. Add an opt-in usePortal prop that relocates the panel to document.body and positions it fixed at the resolved placement corner — mirroring the chart-tooltip portal pattern — repositioning on scroll/resize. The four corner cases (and auto) are computed in JS since the CSS corner anchoring is meaningless once the node leaves .menu-container. Defaults to false, preserving in-flow behaviour, the existing pixel-exact placement tests, and any consumer CSS targeting .menu-dropdown via an ancestor selector. Placement math is a pure, unit-tested helper; a Playwright spec proves the panel escapes an overflow:hidden box.

-
fix(Select): add usePortal so the dropdown escapes overflow-clipping ancestors ([f649f2b](https://github.com/juspay/svelte-ui-components/commit/f649f2bdb71e172a7d182ede25fff4e124b01196))
-
fix(Menu): add usePortal so the dropdown escapes overflow-clipping ancestors ([af4b7a5](https://github.com/juspay/svelte-ui-components/commit/af4b7a596a9d1f729abc783faf3987686d69d0f3))

## [2.96.0](https://github.com/juspay/svelte-ui-components/compare/2.96.0..2.95.1) - 12 July 2026

The inline hex value input hardcoded a 38px height and never transformed the
hex text, so a consumer embedding the picker as a compact boxed config field
could not shrink the control or show uppercase hex to match a native-input
look. Expose two ColorPicker CSS variables with backward-compatible defaults:
--color-picker-input-height (38px) and --color-picker-value-text-transform
(none). The latter is threaded through a new --input-text-transform variable
on Input, because a bare text-transform on the field wrapper does not reach
the form-control's own text.

-
feat(ColorPicker): expose --color-picker-input-height and hex text-transform ([eeaa993](https://github.com/juspay/svelte-ui-components/commit/eeaa993d27a464cffad247371774a3e0732f3297))

## [2.95.1](https://github.com/juspay/svelte-ui-components/compare/2.95.1..2.95.0) - 12 July 2026

-
refactor(Table): keep sort chevron asset color-agnostic like every other icon — currentColor-only SVG, two-tone state painting via component CSS, one shared pair asset ([3d3e58c](https://github.com/juspay/svelte-ui-components/commit/3d3e58ccb1b83c05da0009519e676c3181fd5ca1))

## [2.95.0](https://github.com/juspay/svelte-ui-components/compare/2.95.0..2.94.0) - 12 July 2026

-
feat(Table): two-tone sort chevron states from the design system — solid pair assets + active/inactive/hover color vars ([13c6d33](https://github.com/juspay/svelte-ui-components/commit/13c6d33352a48f38bb32eea5336a771920fecadd))

## [2.94.0](https://github.com/juspay/svelte-ui-components/compare/2.94.0..2.93.0) - 11 July 2026

-
feat(Table): icon-capable button cells — TableButtonCellData.iconUrl + ariaLabel, icon-only ghost rendering ([1f4a91d](https://github.com/juspay/svelte-ui-components/commit/1f4a91d3dfdd531de3a9292989aef2cd3101eb92))

## [2.93.0](https://github.com/juspay/svelte-ui-components/compare/2.93.0..2.92.0) - 11 July 2026

-
feat(Table): JSON-safe leading icon for input cells via TableInputCellData.iconUrl ([b8e75a3](https://github.com/juspay/svelte-ui-components/commit/b8e75a3e4acb05e4b3161a55fe46b37ccf99b444))

## [2.92.0](https://github.com/juspay/svelte-ui-components/compare/2.92.0..2.91.1) - 11 July 2026

-
feat(Table): opt-in column highlight via TableColumn.highlighted ([8f023b9](https://github.com/juspay/svelte-ui-components/commit/8f023b985cfd4e0f47a88bc16635e16231d6f4c7))

## [2.91.1](https://github.com/juspay/svelte-ui-components/compare/2.91.1..2.91.0) - 11 July 2026

A toast is a transient status overlay positioned above page content, and
it frequently lands over drawer/footer CTAs. Until now its whole box was
a hit target for its entire duration, so clicks aimed at the controls
beneath it silently died — surfaced as flaky/broken e2e flows (a
save-success toast covering a drawer's 'Add products' button swallowed
the click that should have opened the product picker) and the same dead
clicks for real users.

The root now defaults to pointer-events: none via the new
--toast-pointer-events token; the close button re-enables its own hit
area (pointer-events: auto), and consumers rendering actionable
bottomContent can opt the whole toast back in with
--toast-pointer-events: auto.

Verified: 94/94 unit tests, svelte-check 0 errors; live demo probe —
the toast computes pointer-events: none and elementFromPoint at the
toast's own center resolves to the button beneath it.

-
fix(Toast): click-through by default — stop swallowing clicks meant for content beneath ([19be794](https://github.com/juspay/svelte-ui-components/commit/19be79458611201955e9e7b99f62a698b82498f1))

## [2.91.0](https://github.com/juspay/svelte-ui-components/compare/2.91.0..2.90.1) - 11 July 2026

column.align lands on the td as text-align, which flex layouts ignore —
an aligned column's builtin cells (compare, two-line-text, text-tag,
icon-label, image-two-line-text, tag-array, avatar-stack) stayed pinned
left: column-flex builtins stretch children, row-flex builtins pack to
flex-start. BuiltinCell now mirrors the column alignment as a modifier
class (builtin-align-end / builtin-align-center) that column-flex
containers translate into align-items and row-flex containers into
justify-content — the same idiom the header already uses for its
justify-content mapping.

The table body also gains a first-class horizontal scroller
(.table-scroll) inside a scrim shell (.table-scroll-shell): on narrow
viewports columns clip behind the scroll with no visual hint that more
exist. A scroll/resize-tracked action toggles scrollable-left/right
classes that fade tokened edge scrims in (--table-scroll-scrim-width,
--table-scroll-scrim-color); pointer-events: none keeps cells under the
fade clickable and z-index 2 paints above sticky headers. Scrims sit on
the shell (table-height inside a vertical scroller), so isTableScrollable
consumers keep their exact scroll behavior; the paginator footer stays
outside the shell and never gets tinted.

Verified on this base: 94/94 unit tests, svelte-check 0 errors, demo
probe — aligned compare cell reports align-items: flex-end with the
trend pill flush to the primary line (0px right gap), and the scrim
shell carries scrollable-left+scrollable-right with both edge scrims at
opacity 1 mid-scroll.

-
feat(Table): align-aware builtin cells and horizontal-scroll edge scrims ([2e402ab](https://github.com/juspay/svelte-ui-components/commit/2e402abb83080c64ca1a217a3d150378e48bf311))

## [2.90.1](https://github.com/juspay/svelte-ui-components/compare/2.90.1..2.90.0) - 10 July 2026

Tooltip action: the renderless use:tooltip bubble was centred with a bare
translate(-50%) and no edge handling — triggers near a viewport edge spilled
the bubble off-screen (or shrank it into a skinny text column against the
right edge), and there was no flip when the preferred side had no room. The
bubble is now measured after mounting, clamped to the viewport (8px margin),
flipped to the opposite side when needed, and its arrow stays anchored over
the trigger in bubble-local pixels.

PieChart: crowded pies rendered every slice label unconditionally at its
mid-angle — stacked unreadable text that ran past the chart box. Labels now
measure (canvas-backed shared helper), truncate to the room the chart has,
gate inside-labels on wedge arc length, and de-collide with larger slices
winning; dropped text stays on the tooltip and aria-label.

SankeyChart: swap the per-character width estimates for the shared
measureText helper — the estimator both over-reserved the right label gutter
(dead canvas) and under-budgeted some labels; reservations and truncation are
now exact on the client (SSR keeps the heuristic fallback).

Demos: crowded 24-slice pie, all-zero pie, edge-clamp tooltip triggers.
Specs (negative-controlled: 4 defect tests fail on the unfixed components):
pie-label-engine (3), tooltip-action-clamping (3); full suite 118/118.

-
fix(Tooltip,PieChart,SankeyChart): action viewport clamping, pie label engine, measured widths ([a513907](https://github.com/juspay/svelte-ui-components/commit/a51390772527a78768d104620ebd92edf49ce77a))

## [2.90.0](https://github.com/juspay/svelte-ui-components/compare/2.90.0..2.89.2) - 10 July 2026

The dropdown has always been hard-anchored to the trigger's bottom-left
corner; consumers whose trigger sits in a table's trailing actions column
(the row-actions pattern) had to tunnel right-anchoring in from outside,
and nothing guarded against the panel overflowing the viewport or being
opened from the last visible row.

placement adds the four fixed corners plus 'auto'. The default stays
'bottom-left' and keeps flowing through the --menu-dropdown-top /
--menu-dropdown-left consumer tokens, so existing consumers render
byte-identically. 'auto' renders the panel hidden for one tick, measures
it against the viewport, and picks the corner that fits: right-anchored
when the panel would overflow the right edge, flipped above the trigger
when there is no room below but enough above (8px viewport margin).

Covered by tests/menu-placement.test.ts against the component demo page:
default unchanged, bottom-right anchoring, corner-pinned auto flip,
auto stay-at-default with viewport room, and an omitted-placement
regression guard for existing consumers.

-
feat(Menu): add placement prop with viewport-aware auto anchoring ([c0a0ad3](https://github.com/juspay/svelte-ui-components/commit/c0a0ad3ede2453ebc5abac5c3fba06ba349a2932))

## [2.89.2](https://github.com/juspay/svelte-ui-components/compare/2.89.2..2.89.1) - 10 July 2026

SankeyChart: replace the flat 7.2px/char label estimate with per-character-class
width estimation, budget middle-column labels for dataLabelOffsetX, de-collide
labels per column (smaller-value node yields; full text stays on the hover
title), and render labels in a second pass so bars can never over-paint them.

Modal: cap .modal-content at the viewport for every size class via the new
--modal-max-height token (calc(100dvh - 32px) default) and let .slot-content
shrink (min-height: 0, tokened) so internal scroll engages — a size height var
overridden to fit-content no longer grows past the screen and pushes the
footer and bottom rounding off.

Tabs: hold the edge fade fully transparent for --tabs-fade-solid (8px default)
before ramping to opaque, so a clipped tab label cannot linger as a faint
glyph fragment beside the scroll arrows.

Each fix ships a demo section and a Playwright spec, verified as a negative
control against the unfixed components (4 defect tests fail) and green after
(6/6; full suite 112/112).

-
fix(SankeyChart,Modal,Tabs): label collision engine, modal viewport cap, fade solid zone ([c772a07](https://github.com/juspay/svelte-ui-components/commit/c772a07c8a17373323387ea2ac3cd0d55f636e33))

## [2.89.1](https://github.com/juspay/svelte-ui-components/compare/2.89.1..2.89.0) - 9 July 2026

-
feat(Table,Tooltip): opt-in header tooltip icons, row-number label, and configurable cell alignment/width ([86e0731](https://github.com/juspay/svelte-ui-components/commit/86e073189befe0f82d98437b0687e555d7777bed))
-
fix(ci): run lint on release pull requests ([dc5b89b](https://github.com/juspay/svelte-ui-components/commit/dc5b89b6ffccdfb48df96b3dc72a2a96b210e9c0))

## [2.89.0](https://github.com/juspay/svelte-ui-components/compare/2.89.0..2.88.0) - 8 July 2026

The 2.88.0 originalIndex work covered the cell callbacks (onMenuAction/
onToggle/onSelect/onInput/onButtonClick/onPrimaryAction + the cell snippet)
but not the two other row-resolving callbacks: onRowClick and the checkbox
selection getRowId. Both still handed consumers only the sorted DISPLAY
index, so a consumer indexing its own pre-sort rows array (or resolving a
row id positionally) acted on the wrong row once the table was sorted —
the same class of bug, just on the row-click and selection paths.

Append originalIndex (the row's index in the consumer-supplied rows,
pre-sort/pre-filter) as a trailing arg to both, resolved via the existing
reference-keyed originalIndexByRow map. getRowId previously received the
sorted stableIndex, which mis-addressed the consumer's array under sort;
it now also gets the true originalIndex. Backward compatible (appended
arg). The reference-preservation the map relies on is already proven by
src/lib/Table/original-index.test.ts (both new callbacks use that map).

Verified: pnpm lint clean (prettier + eslint), svelte-check 533 files 0
errors, vitest 94 passed, build and build:wc green.

-
feat(Table): pass sort-stable originalIndex to onRowClick and getRowId ([8778e12](https://github.com/juspay/svelte-ui-components/commit/8778e1286f03d2a40a20f54072c4ca20b1959671))

## [2.88.0](https://github.com/juspay/svelte-ui-components/compare/2.88.0..2.87.0) - 8 July 2026

Release run 28921069486 for 2d6899e (the originalIndex minor) failed at
'pnpm lint' — 'prettier --check src' rejected src/lib/Table/Table.svelte
because appending {originalIndex} pushed the &lt;BuiltinCell&gt; self-closing tag
past prettier's printWidth. Reflow the attributes onto separate lines. Pure
formatting, zero behavior change.

Typed feat deliberately: the release workflow derives the version bump from
the tip commit alone (release.yml: git log -1), and the unreleased content
on release is the originalIndex feature — this commit carries its minor bump
(2.87.0 -&gt; 2.88.0). A fix/chore tip would wrongly cut a patch.

Verified: pnpm lint clean (prettier + eslint), svelte-check 533 files 0
errors, vitest 94 passed, Playwright 106 passed, build and build:wc green.

-
feat(Table): pass sort-stable originalIndex to cell callbacks ([2d6899e](https://github.com/juspay/svelte-ui-components/commit/2d6899ea43994fee2d0bd4e004dc4be83281b335))
-
feat(Table): prettier-reflow BuiltinCell tag to unblock the originalIndex release ([ba947fa](https://github.com/juspay/svelte-ui-components/commit/ba947fa1dc1601e9f51a39f11861a3eb0e2aef0a))

## [2.87.0](https://github.com/juspay/svelte-ui-components/compare/2.87.0..2.86.0) - 7 July 2026

Brings BarChart, LineChart, AreaChart, FunnelChart, and DualAxisBarChart
up to Highcharts conventions for label rendering, tooltip positioning,
and interaction, while preserving current visual designs. All changes
are additive to the public API.

Shared _chart primitives:
- measure.ts: cached text measurement (measureText)
- labels.ts: Highcharts-style label placement chain (outside -&gt; inside
with contrast+outline -&gt; hidden), collision detection, truncation
- geometry.ts: computeAutoLayout for measured margins from tick-label
widths, plus stacked-value helpers
- tooltipPosition.ts: anchored tooltip positioning with flip-then-clamp
behavior at viewport/container edges
- scales.ts: integer tick mode for category axes (prevents fractional
tick steps from producing duplicate/misaligned labels)
- interactions.ts: shared pointer helpers (pointerPositionIn,
dismissOnOutsidePointerDown) used by all five charts
- Axis.svelte: auto tick rotation (-45deg) and thinning under crowding
- ChartTooltip.svelte: v2 with portal-mode support (tooltipPortal prop)
- Legend.svelte: toggleable legend items with aria-pressed

Per-chart behavior:
- BarChart: overlap-safe value labels (outside/inside flip), auto
layout, interactive legend with rescale, pointer/keyboard/touch
interactions, tooltip clamping
- LineChart: shared tooltip mode across series, hover halo, category
tick formatting via integer ticks, interactive legend (hidden series
excluded from axis domain calculation so scales rescale)
- AreaChart: auto layout, point label placement (respects
stackNormalize so labels don't show raw values next to a
percent-scaled chart), minHeight/maxHeight clamping
- FunnelChart: dynamic label-area sizing, fitted category/value labels
with a full -&gt; compact -&gt; hidden crop chain, theme-aware connector
color, cursor-follow tooltip (documented exception for extent-type
charts)
- DualAxisBarChart: sign-dependent bar rounding, shared tooltip anchor
computation across dual axes, keyboard-focusable category hit areas
with aria-labels that include series values (not just category name)

Dark/light mode: all new chart tokens resolve through CSS light-dark()
with override support; no light-dark()/var() in SVG presentation
attributes (kept to style= where required).

Deliberate improved-defaults (documented in each component's props
table): hideLegendBelow defaults to 360 (legend sheds on narrow
charts); LineChart sharedTooltip defaults on for multi-series;
AreaChart now clamps height at 420px for LineChart parity.

Also repairs three stale test/demo contracts that pre-dated this
branch: the tooltip demo page now exposes the tooltip-container test
hook its spec expects, the delayed-tooltip spec scrolls its
below-the-fold trigger into view before raw mouse moves, and the
date-range-picker toggle spec locates the trigger by stable class
instead of an accessible name that flips while open.

Testing: 92 Vitest unit tests across the shared _chart primitives
plus a Playwright functional suite (tests/chart-behaviors.spec.ts)
covering interactive legend rescale, label flip, tooltip clamping,
axis crowding/thinning, shared-tooltip hover, keyboard activation,
and touch tap/dismiss. Full suite green: 92/92 functional tests.

-
feat(charts): Highcharts-grade label, tooltip, and interaction alignment ([a5dcc0f](https://github.com/juspay/svelte-ui-components/commit/a5dcc0f9ac690dd10a5705a731555db68fa439c3))

## [2.86.0](https://github.com/juspay/svelte-ui-components/compare/2.86.0..2.85.0) - 7 July 2026

Sheet only supported an edge-to-edge slide-in panel (top/bottom always
0), a coupled overlay (no dimming meant no click-to-dismiss either, since
pointer-events:none blocks the click that would trigger it), and a naive
scroll lock that unconditionally clears document.body.style.overflow on
close — breaking if a second Sheet is still open. All three blocked a
consumer's floating account-menu panel from being expressed with Sheet
at all, forcing a hand-rolled backdrop+panel instead.

- Add --sheet-top/-right/-bottom/-left, all defaulting to the previous
hardcoded values (0/0/0/0 for left+right, 0/0 left+right for top+bottom)
so an unconfigured Sheet renders unchanged. Overriding one turns the
edge-to-edge panel into a floating anchored one (e.g. --sheet-bottom:
auto sizes the panel to its content instead of stretching to the
viewport edge).
- Add `dismissOnOutsideClick`, independent of `showOverlay`'s visual
tint, defaulting to mirror `showOverlay` (so behavior is unchanged
unless set explicitly). Set it `true` alongside `showOverlay={false}`
for a fully transparent but still click-dismissible overlay.
- Make the scroll lock reference-counted at module scope: only the
first open sets `overflow: hidden`, only the last close clears it.

-
feat(Sheet): anchor position tokens, dismissible invisible overlay, ref-counted scroll lock ([5986d04](https://github.com/juspay/svelte-ui-components/commit/5986d044952d6f7b9845a9383710788bdf050eee))

## [2.85.0](https://github.com/juspay/svelte-ui-components/compare/2.85.0..2.84.1) - 7 July 2026

statusIcon only accepted an image src, so a consumer needing an
animated status (e.g. LottiePlayer for success/failure/in-progress)
had no way to express it — the component always rendered a static
&lt;Img&gt;.

Add an optional `icon` snippet that, when provided, renders instead of
the default image. statusIcon is now optional (it already had a
runtime default; the type just hadn't caught up) since it becomes
irrelevant once `icon` is supplied.

-
feat(Status): add an icon snippet slot for custom media ([d94ff2a](https://github.com/juspay/svelte-ui-components/commit/d94ff2a23c73f212b5333fe60120a82ec7387ff7))

## [2.84.1](https://github.com/juspay/svelte-ui-components/compare/2.84.1..2.84.0) - 7 July 2026

Clicking the label fired handleClick (flipping the Svelte state) and then the
label's default activation dispatched a synthesized click that re-toggled the
hidden native input afterwards — its propagation was stopped but not its
default. The rendered box then showed checked while input.checked was false,
breaking form values, :checked-based CSS, and test-state probes.

preventDefault on the label click makes handleClick the single owner of the
state; the native input's checked property now always follows the rendered
box. Adds regression tests covering pointer and keyboard toggling.

-
fix(Checkbox): keep the native input's checked state in sync on label clicks ([ee2b616](https://github.com/juspay/svelte-ui-components/commit/ee2b61666be2643d750d9de01e5a4a4f6c579542))

## [2.84.0](https://github.com/juspay/svelte-ui-components/compare/2.84.0..2.83.0) - 7 July 2026

The .content row only exposed padding/justify-content/visibility, so a
consumer needing a fixed-height toolbar with a vertically-centered or
width-clamped content row had no way to do it short of selecting the
library's internal .content class by name from a theme sheet.

Add --toolbar-content-width/-height/-max-width/-margin, all defaulting
to the previous implicit values (auto/auto/none/0) so existing toolbars
render pixel-identical.

-
feat(Toolbar): expose content-row geometry tokens ([a990e9d](https://github.com/juspay/svelte-ui-components/commit/a990e9d753584a9273c9a628218cffa4ea580e6a))

## [2.83.0](https://github.com/juspay/svelte-ui-components/compare/2.83.0..2.82.0) - 7 July 2026

The pulse variant animated opacity only, so consumers replacing hand-rolled
breathing loaders (scale + opacity) had no token to express the size
component. --loading-dots-pulse-min-scale drives the keyframe's resting
scale; the default of 1 keeps every existing consumer pixel-identical.

-
feat(LoadingDots): add --loading-dots-pulse-min-scale token for breathing pulses ([2f81f62](https://github.com/juspay/svelte-ui-components/commit/2f81f629ca40306e382630bf428080a187caa745))

## [2.82.0](https://github.com/juspay/svelte-ui-components/compare/2.82.0..2.81.3) - 7 July 2026

OTP consumers need autocomplete="one-time-code" (WebOTP / SMS autofill) and
inputmode="numeric" (numeric keypad on mobile web) on the segmented fields.
FieldConfig's Pick excluded autoComplete and Input had no inputMode prop at
all, so exactly the use case SplitInput targets still required hand-rolled
segmented inputs.

- Input: new optional inputMode prop rendered as the native inputmode
attribute on both the input and textarea elements (no default — attribute
omitted when unset).
- SplitInput: FieldConfig gains autoComplete and inputMode; both pass through
to the per-field Input (autoComplete keeps the existing 'on' default).
- Demo: SMS-OTP example on /components/split-input; Playwright tests assert
the rendered attributes and that unconfigured fields keep prior defaults.

-
feat(SplitInput): pass autoComplete and inputMode through FieldConfig ([142a4ff](https://github.com/juspay/svelte-ui-components/commit/142a4fff56dd3955be35f2b7616d9356962412b3))

## [2.81.3](https://github.com/juspay/svelte-ui-components/compare/2.81.3..2.81.2) - 7 July 2026

In horizontal orientation the Y axis carries category text, but the left
margin was a fixed 50px — any label wider than 40px (e.g. 'Submitted
Address' at ~97px in an 11px font) bled past the SVG edge and was clipped
by the page, unreadable on mobile.

The gutter now measures every category label via an offscreen canvas in
the axis tick font (CSS-var theming honoured) and grows to fit the widest
one. It never shrinks below the legacy 50px, so charts whose labels
already fit keep their exact current layout, and it caps at 45% of the
chart width so a pathological label cannot crush the plot. SSR and
canvas-less environments keep the legacy fixed gutter. Vertical
orientation and hidden-axis (28px) paths are untouched.

-
fix(BarChart): size the horizontal category-axis gutter to the widest label ([26d2456](https://github.com/juspay/svelte-ui-components/commit/26d24563ee04e0b6098e41e61eb3a22f01823d06))

## [2.81.2](https://github.com/juspay/svelte-ui-components/compare/2.81.2..2.81.1) - 6 July 2026

## [2.81.1](https://github.com/juspay/svelte-ui-components/compare/2.81.1..2.81.0) - 5 July 2026

The legacy DataGrid select cells passed SelectProperties.itemTestId
through to the library Select, which stamps every option with
data-pw="{itemTestId}-{id}" (e.g. pp-PERCENTAGE in Lighthouse's Token
Advance grid). TableSelectCellData had no itemTestId field, so migrated
consumers silently lost per-option test ids — masked until the
downstream spec's earlier assertions were repaired.

TableSelectCellData.itemTestId -&gt; asSelectCellData pass-through -&gt;
BuiltinCell forwards to Select. Demo select cell wires
itemTestId='demo-tier-option'; regression test asserts both options
carry the prefixed data-pw. Suite: table-interactive-cells 10/10,
svelte-check 0 errors, lint clean.

-
fix(Table): forward itemTestId through select cells so options keep their data-pw contract ([8c2faa8](https://github.com/juspay/svelte-ui-components/commit/8c2faa85b710aba33a0d2358cfc6a00fa566b971))

## [2.81.0](https://github.com/juspay/svelte-ui-components/compare/2.81.0..2.80.10) - 5 July 2026

Release run 28739242928's predecessor (28739242926) for the keyed-column
train (47204c1) failed at 'pnpm lint', and the prettier failure
short-circuited two eslint errors that would fail the next run too. All
three are fixed here with no behavior change:

- table demo page: prettier-format one over-long line
- Table.svelte: selectableRowIds narrows via flatMap instead of a type
predicate ('rowId is string') and an explicit 'undefined' comparison,
both banned by no-restricted-syntax
- BuiltinCell.svelte: the input cell's dataType narrows through a new
asInputDataType helper in cellData.ts instead of an 'as' assertion
(consistent-type-assertions)

Typed feat deliberately: the release workflow derives the version bump
from the tip commit alone, and the unreleased content on release is the
keyed-column feature train — this commit carries its minor bump.

Verified: pnpm lint clean, svelte-check 518 files 0 errors, vitest 51/51,
Playwright 23/23 on the two affected table suites, build and build:wc
green.

-
feat(Table): cut the keyed-column minor release — lint fixes for the absorption train ([19a521f](https://github.com/juspay/svelte-ui-components/commit/19a521f1354a43165fcb36eea6e329d71093d02b))

## [2.80.10](https://github.com/juspay/svelte-ui-components/compare/2.80.10..2.80.9) - 4 July 2026

-
fix: prevent date picker clipping and restore month navigation ([7a42f64](https://github.com/juspay/svelte-ui-components/commit/7a42f649087c22c6a76ba2ad10ab5c217637fcee))

## [2.80.9](https://github.com/juspay/svelte-ui-components/compare/2.80.9..2.80.8) - 3 July 2026

The Release and Publish workflow fails lint on release HEAD: the clamp
added in #354 used $effect (banned by no-restricted-syntax) and a type
assertion (banned by consistent-type-assertions). Replace the $effect
with a mount action on the inline bubble and the assertion with
instanceof narrowing.

Also fix the clamp's blind spot: a left/right tooltip whose own side
overflows the viewport (e.g. a right-tooltip on a trigger near the right
screen edge) cannot be rescued by cross-axis shifting — flip it to the
opposite side instead, in both the inline and portal paths.

-
fix(tooltip): make viewport clamp lint-compliant and flip on main-axis overflow ([0eed291](https://github.com/juspay/svelte-ui-components/commit/0eed2911594f4aa9a3050305cdcecc4b78d1bbd9))

## [2.80.8](https://github.com/juspay/svelte-ui-components/compare/2.80.8..2.80.7) - 3 July 2026

## [2.80.7](https://github.com/juspay/svelte-ui-components/compare/2.80.7..2.80.6) - 3 July 2026

SankeyChart: final-column labels render to the right of their node, but the
layout spanned the full inner width, leaving only the 40px margin — real
funnel labels ("PARTIALLY_FAILED (1,234)") ran past the svg edge and
clipped. Reserve a capped right gutter sized from the sink-node labels, lay
the diagram out in the remaining width, and budget final-column truncation
against the actual gutter instead of colWidth.

Button: white-space: var(--button-white-space, nowrap) on .button-el — a
label growing from "Select" to "Select (1)" used to soft-wrap to two lines
and jitter the surrounding layout; consumers wanting multi-line buttons opt
back in via the var.

Menu: new selectedValue prop — opening focuses the selected option instead
of always parking the focus highlight on item 0 (which made the first
option look permanently selected in listbox uses), the matching item gets a
stylable menu-item-selected class (--menu-item-selected-background-color /
-color), and listbox aria-selected reflects the real selection instead of
transient focus.

-
fix(sankey,button,menu): QA-blocker fixes from the Breeze dashboard triage ([1f83c5e](https://github.com/juspay/svelte-ui-components/commit/1f83c5e70f97aea94694d595c9d238ad1c240460))

## [2.80.6](https://github.com/juspay/svelte-ui-components/compare/2.80.6..2.80.5) - 2 July 2026

-
fix(components): StatCard tooltip icon affordance + checkbox alignment, chart max-height defaults, bar chart edge margins, delta color inherit ([bb2b660](https://github.com/juspay/svelte-ui-components/commit/bb2b6605def6e4481400e3abbdae8dc787afa989))
-
fix(modal,toast): inline header/toast icon SVGs so currentColor inherits ([ab41494](https://github.com/juspay/svelte-ui-components/commit/ab4149470b304725a8dac719e07e3cb632bcdcc2))
-
fix(menu,icon): inline SVG item/URL icons so currentColor inherits text colour ([447d221](https://github.com/juspay/svelte-ui-components/commit/447d221bb43cb5d3bbb49a6d2e70d2083077f6e7))
-
style(modal): prettier formatting for inline header Img tags ([12f36d1](https://github.com/juspay/svelte-ui-components/commit/12f36d11d20402f145cbb4381dbfe5492b2fa44b))
-
fix(table): sort separator-formatted numeric strings by value, not lexicographically ([83308fb](https://github.com/juspay/svelte-ui-components/commit/83308fb225994bdeb919a5dd3a62492aebbbf6ab))

## [2.80.5](https://github.com/juspay/svelte-ui-components/compare/2.80.5..2.80.4) - 1 July 2026

- ChartTooltip: measure the tooltip and its positioned container and flip the tooltip to the left of the cursor (and clamp vertically) when it would overflow, so it is no longer clipped by an overflow:hidden edge — fixes the donut tooltip clipping on narrow/mobile widths (BZ-4294).
- BarChart: skip the horizontal value label when its sub-band is thinner than the ~11px label, so cramped multi-series charts hide labels instead of overlapping them into an unreadable cluster; consumers restore labels via more chart height / minBandWidth (BZ-4294).

## [2.80.4](https://github.com/juspay/svelte-ui-components/compare/2.80.4..2.80.3) - 1 July 2026

- Combobox.svelte: exactMatch undefined -&gt; null (repo no-restricted-syntax rule was failing the release build)
- src/routes/components/{combobox,select}/+page.svelte: prettier drift that broke prettier --check src on release
- ChartTooltip/Legend swatch: border-radius 2px -&gt; var(--chart-swatch-radius, 2px) (overridable, 2px default = no visual change)

-
feat(Combobox): add multi-select, create, action & limit (reuse, no new component) ([510d2b2](https://github.com/juspay/svelte-ui-components/commit/510d2b2a6b48e4488c7c31e9e4b2bf42e8024fbe))
-
feat(Input): add textarea ergonomics (rows, auto-resize, resize, counter) ([8dfe166](https://github.com/juspay/svelte-ui-components/commit/8dfe166abde2d28910d724f9b5d2a06e492cfe09))
-
docs(Input): demo horizontal and both resize options ([3a84a48](https://github.com/juspay/svelte-ui-components/commit/3a84a4841fe8248edd83f66771b40e2bb2f6930b))

## [2.80.3](https://github.com/juspay/svelte-ui-components/compare/2.80.3..2.80.2) - 30 June 2026

Wraps two over-length lines (an SVG path and a paragraph) flagged by 'prettier --check src'. Formatting only — no behaviour change. Restores a green 'pnpm run lint' on release.

-
feat(Button): add variant, size, icon-only, link & loading API ([f999dc3](https://github.com/juspay/svelte-ui-components/commit/f999dc3b804380c77ecc56ab7e3f6b89ba989659))
-
fix(DualAxisBarChart): add minBarHeight, margin, and tooltipPortal props ([8717450](https://github.com/juspay/svelte-ui-components/commit/87174509f5c68757dabc57a0adc57f48ebd31991))
-
fix(Button): address PR review feedback ([e9b94cc](https://github.com/juspay/svelte-ui-components/commit/e9b94cce52937e68149f61b282f0c4fcba521f19))
-
chore: prettier-format button demo page ([dc36907](https://github.com/juspay/svelte-ui-components/commit/dc36907fd4663870fd49cedb8412654d6e23a404))

## [2.80.2](https://github.com/juspay/svelte-ui-components/compare/2.80.2..2.80.1) - 29 June 2026

The Release-and-Publish workflow has failed on every release-branch push since
the KeyValue component landed, because `pnpm lint` errors on two files:
prettier formatting on KeyValue.svelte + key-value/+page.svelte, and a
no-restricted-syntax eslint error on `value === undefined` in isEmptyValue.
Apply prettier and replace the null/undefined check with the idiomatic
`value == null` (behaviourally identical). This unblocks publishing 2.80.2
(which carries the StatCard subtitle fix from #341).

-
feat(KeyValue): add read-only label/value detail grid component ([979b26d](https://github.com/juspay/svelte-ui-components/commit/979b26d9c75587dde01b591dcf0ed463753c2fb7))
-
fix(StatCard): render subtitle alongside rows ([f31cc1d](https://github.com/juspay/svelte-ui-components/commit/f31cc1da39b63753680156f5d586bb4df054dbf3))
-
fix(KeyValue): satisfy lint to unblock the release pipeline ([71c8250](https://github.com/juspay/svelte-ui-components/commit/71c82503f084afde0e4ae0b70882b1842b3632af))

## [2.80.1](https://github.com/juspay/svelte-ui-components/compare/2.80.1..2.80.0) - 29 June 2026

## [2.80.0](https://github.com/juspay/svelte-ui-components/compare/2.80.0..2.79.0) - 28 June 2026

-
feat: add rowsDirection to StatCard for horizontal section layout ([26316fb](https://github.com/juspay/svelte-ui-components/commit/26316fb9fff33264e557155a6cf9e883bef4d0b5))

## [2.79.0](https://github.com/juspay/svelte-ui-components/compare/2.79.0..2.78.0) - 28 June 2026

-
feat: extend StatCard with rows/breakdown/checkbox/slots; add ProportionBar component ([6e02b08](https://github.com/juspay/svelte-ui-components/commit/6e02b080d421eae8e77c78d64972355f5d6ac816))

## [2.78.0](https://github.com/juspay/svelte-ui-components/compare/2.78.0..2.77.0) - 28 June 2026

-
feat: add carousel test ids ([4c9ca57](https://github.com/juspay/svelte-ui-components/commit/4c9ca576daa67b7cc701c7c49ca4605859b87a28))

## [2.77.0](https://github.com/juspay/svelte-ui-components/compare/2.77.0..2.76.1) - 28 June 2026

-
feat: add showSelectAll to Select (multi-select select-all with indeterminate) ([d834f8b](https://github.com/juspay/svelte-ui-components/commit/d834f8b540a3dcd2fd30178ead52c53594282bc0))

## [2.76.1](https://github.com/juspay/svelte-ui-components/compare/2.76.1..2.76.0) - 25 June 2026

-
fix: input field width in input button component ([faeee72](https://github.com/juspay/svelte-ui-components/commit/faeee72e1ab71bc7a30a411021f44dd739f33e53))

## [2.76.0](https://github.com/juspay/svelte-ui-components/compare/2.76.0..2.75.0) - 25 June 2026

New components:
- DeltaIndicator: directional trend badge (arrow + colored %), invertColors for lower-is-better metrics, custom format, neutral threshold (clamped non-negative)
- DualAxisBarChart: two independent Y-axes sharing a categorical X-axis; per-series axis (0/1) and render type (column/line)
- FunnelChart: pure-SVG horizontal funnel with trapezoidal drop-off connectors, hover expansion, value+percentage labels

Chart extensions (all backward-compatible):
- BarChart/LineChart/PieChart: onChartReady hook + shared ChartHighlightAPI (declarative highlightedIndex + imperative highlight(index|null)), so an external orchestrator (e.g. voice-narration sync) can drive point/slice highlighting without a charting-library instance on the DOM
- BarChart: normaliseToFirstPoint, topN + overflowLabel, hideBarGraphics
- LineChart: xAxisCategories (string-category X-axis), showArea + areaGradient
- PieChart: changePercentage delta badge rendered via DeltaIndicator, changeInvertColors
- SankeyChart: minLinkWidth, dataLabelOffsetX, disableDimOnHover

Also:
- Fix GitHub Pages prerender failure: breadcrumb demo links now use the $app/paths base, so adapter-static prerender succeeds under BASE_PATH
- Address review feedback: advance Sankey node spacing by the clamped (minLinkWidth) height; guard DualAxis data/categories length mismatch in both bar and line geometry; treat all-zero FunnelChart data as empty; gate PieChart tooltip on hover (not programmatic highlight); kebab-case custom-element attributes on DeltaIndicator

Demos added under /components for each; check + lint + build clean.

-
feat: add chart-system — DeltaIndicator, DualAxisBarChart, FunnelChart + chart highlight hook ([40f5449](https://github.com/juspay/svelte-ui-components/commit/40f5449d257d81f6ccc22bb9d43f9a7a0882a923))

## [2.75.0](https://github.com/juspay/svelte-ui-components/compare/2.75.0..2.74.0) - 24 June 2026

-
feat(IframeViewer): add iframe embed with origin-allowlisted postMessage ([eb40be5](https://github.com/juspay/svelte-ui-components/commit/eb40be506ff17eace2d81de1ebb618012fb637dc))

## [2.74.0](https://github.com/juspay/svelte-ui-components/compare/2.74.0..2.73.2) - 22 June 2026

The Modal content area (.slot-content) had no padding and exposed no
variable to control it, unlike the header (--modal-header-padding) and
footer (--modal-footer-padding). Consumers had to reach into the internal
.slot-content class to inset the body.

Add padding: var(--modal-content-padding, 0) so the body padding is
controllable via a token, mirroring header/footer. Defaults to 0, so
existing modals are unaffected; consumers opt in by setting the variable.

-
feat(Modal): add --modal-content-padding token for slot-content body padding ([7e57778](https://github.com/juspay/svelte-ui-components/commit/7e57778cea78325d496b8e3414a174c7a25ec7f1))

## [2.73.2](https://github.com/juspay/svelte-ui-components/compare/2.73.2..2.73.1) - 22 June 2026

handlePreset set draftStart/draftEnd from the preset's getValue() (which
carries the correct time-of-day for intraday presets such as 'Last 30
minutes' / 'Last 12 Hours') but never updated startTimeDisplay/endTimeDisplay.
On Apply, applyTimeDisplay folds the stale display strings back onto the draft
dates, overwriting the preset's time with the previous value (often 12:00 AM),
so the committed range starts at midnight instead of the preset's window.

Reseed startTimeDisplay/endTimeDisplay from the preset's start/end when
showTimeSelection is active, mirroring openPicker's seeding logic.

-
fix(DateRangePicker): reseed time inputs when a preset is selected ([9e9eb68](https://github.com/juspay/svelte-ui-components/commit/9e9eb6885f297ef327429fae9f6e7cff38faf3e3))

## [2.73.1](https://github.com/juspay/svelte-ui-components/compare/2.73.1..2.73.0) - 21 June 2026

The inline time-selection commits landed with two prettier --check violations
(a long-line `&lt;/span&gt;` wrap in DateRangePicker.svelte and a paragraph re-wrap in
the demo page), which failed the "Release and Publish" CI lint step and blocked
the 2.74.0 release. Apply `prettier --write`; `pnpm lint` is now clean.

-
feat(DateRangePicker): add inline time-selection layout ([b68570e](https://github.com/juspay/svelte-ui-components/commit/b68570eaa7f694169989dfd866dca55248eba4f1))
-
feat(DateRangePicker): expose timeSelectionLayout on the web component + document it ([81518e7](https://github.com/juspay/svelte-ui-components/commit/81518e7f26e0a48ff69acb5663ed1d294fd16883))
-
style(DateRangePicker): fix prettier formatting to unblock release ([7bcc066](https://github.com/juspay/svelte-ui-components/commit/7bcc066726907ee331aba155a973d9ed973debd7))

## [2.73.0](https://github.com/juspay/svelte-ui-components/compare/2.73.0..2.72.0) - 18 June 2026

-
feat(StatCard): add StatCard component with delta auto-inference and CSS-var theming ([3dd8f12](https://github.com/juspay/svelte-ui-components/commit/3dd8f12a2ee214d4812d7f613d5f6e5984c4cb36))

## [2.72.0](https://github.com/juspay/svelte-ui-components/compare/2.72.0..2.71.0) - 18 June 2026

-
feat(AreaChart): gradientFill ([48ef662](https://github.com/juspay/svelte-ui-components/commit/48ef662226996696119b1b7982b62e3de3209dc6))
-
build(deps): bump hono from 4.12.23 to 4.12.25 in /mcp ([3b95bd4](https://github.com/juspay/svelte-ui-components/commit/3b95bd45ab7f4b8faf4be2f1f14720b832c07ecd))

## [2.71.0](https://github.com/juspay/svelte-ui-components/compare/2.71.0..2.70.0) - 18 June 2026

-
feat(DateRangePicker): add presetToggle to deselect the active preset ([e354bdc](https://github.com/juspay/svelte-ui-components/commit/e354bdc79966170c49240b8902a4937a8d2b141f))

## [2.70.0](https://github.com/juspay/svelte-ui-components/compare/2.70.0..2.69.3) - 18 June 2026

-
feat(LottiePlayer): add Lottie animation player component ([b0003e4](https://github.com/juspay/svelte-ui-components/commit/b0003e434934df39a7374585d2d4b092f799d330))

## [2.69.3](https://github.com/juspay/svelte-ui-components/compare/2.69.3..2.69.2) - 18 June 2026

Since the trigger button became a toggle (it now both opens and closes the
panel), its static ariaLabel "Open date picker" misled screen-reader users —
they heard "Open date picker" even when the click would close the panel.

Make the label track the open state: "Close date picker" while open, "Open
date picker" while closed. Follow-up to the accessibility review on #320.

-
fix(DateRangePicker): reflect open/closed state in the trigger aria-label ([0553ae8](https://github.com/juspay/svelte-ui-components/commit/0553ae8b116a8c00bfd543a14483a5e60470c160))

## [2.69.2](https://github.com/juspay/svelte-ui-components/compare/2.69.2..2.69.1) - 18 June 2026

The day grid used `grid-template-columns: repeat(7, 1fr)` while each cell is a
fixed 36px. Inside the 280px calendar that makes every column 40px, so the 36px
cells sat centred with a ~4px gap on each side. The range-start / in-range /
range-end backgrounds therefore never touched and the selected range rendered as
a row of disconnected boxes instead of one continuous pill (reported repeatedly,
most recently BZ-3893 / BZ-3742).

Size the columns to the cell instead and centre the grid (and the day-name header
to match) so adjacent day backgrounds are flush and the range reads as a single
continuous highlight again. Cell size stays configurable via --calendar-cell-size.

## [2.69.1](https://github.com/juspay/svelte-ui-components/compare/2.69.1..2.69.0) - 18 June 2026

The trigger's onclick only ever opened the panel, so clicking it a second time
re-ran the open path onto an already-open picker — the second click felt dead and
the only way to dismiss was to click elsewhere on the page (reported as BZ-3892).

Route the trigger through a togglePicker() that closes when already open and opens
otherwise. The outside-click handler is unaffected: on the closing click isOpen is
already false by the time it runs, so it no-ops.

## [2.69.0](https://github.com/juspay/svelte-ui-components/compare/2.69.0..2.68.0) - 18 June 2026

-
feat(DateRangePicker): built-in date inputs + time-of-day selection ([8476b71](https://github.com/juspay/svelte-ui-components/commit/8476b7143816c4e87570904537bac13c5700dcb0))

## [2.68.0](https://github.com/juspay/svelte-ui-components/compare/2.68.0..2.67.0) - 18 June 2026

Footer primary/secondary buttons previously had no disabled-state escape hatches, so a disabled footer button fell back to its own --button-color as the disabled background (e.g. a disabled primary action stayed solid blue, only faded by the Button default opacity). Wire the library Button's --disabled-background-color / --disabled-text-color / --disabled-border / --disabled-opacity on .footer-primary-button and .footer-secondary-button to new --modal-footer-{primary,secondary}-button-disabled-* tokens. Defaults preserve current behaviour (button colour bg, button text, 0.4 opacity), so this is purely additive; consumers can now theme a clear disabled state (e.g. a grey bg).

-
feat(Modal): expose disabled-state vars for footer buttons ([c2c7a09](https://github.com/juspay/svelte-ui-components/commit/c2c7a095e7fec1d618f364930fc27b69aa47bb07))

## [2.67.0](https://github.com/juspay/svelte-ui-components/compare/2.67.0..2.66.0) - 18 June 2026

The default multi-select indicator was a unicode glyph that rendered as a
tiny, unstyled square inconsistent with the design system. Replace it with a
presentational checkbox box (bordered square that fills accent-blue with a
checkmark when selected), reusing the bundled checkmark.svg and new themeable
--select-option-indicator-* CSS variables (size, border, border-radius,
background, checked-background, checked-border-color, check-size, check-color).

The box is presentational only — the option row owns selection and
aria-selected — so no focusable role=checkbox is nested inside role=option and
the click still toggles via the option. The optionIndicator snippet continues
to fully override the indicator (e.g. to restore the legacy glyph).

-
feat(Select): render multi-select option indicator as a design-system checkbox box ([ee07a2e](https://github.com/juspay/svelte-ui-components/commit/ee07a2ea9b3cb6deefc7645b6a3c6972c242a1d5))

## [2.66.0](https://github.com/juspay/svelte-ui-components/compare/2.66.0..2.65.0) - 18 June 2026

Mirrors the existing --button-max-width hook (no fallback, so unset leaves
min-width at its initial value — fully backward-compatible). Lets consumers
set a button minimum width through the documented CSS-var API instead of
piercing the rendered &lt;button&gt; with a scoped :global(button){min-width}
override.

-
feat(Button): add --button-min-width CSS variable ([d0b6ac6](https://github.com/juspay/svelte-ui-components/commit/d0b6ac68d5eee270086ea1768cd58dcbab925be3))

## [2.65.0](https://github.com/juspay/svelte-ui-components/compare/2.65.0..2.64.1) - 18 June 2026

## [2.64.1](https://github.com/juspay/svelte-ui-components/compare/2.64.1..2.64.0) - 17 June 2026

Completes the same-day fix (#310): that change made an explicit in-session click
match by label, but openPicker() still reset selectedPresetLabel to null on every
open and handleApply() cleared activePresetLabel, so re-opening the picker fell back
to isSameDay() matching and re-highlighted every preset sharing the committed day
(e.g. Today / Last 30 minutes / Last 12 Hours) at once.

Track a committedPresetLabel (seeded from initialPresetLabel, updated on each Apply,
cleared on Clear) and re-seed selectedPresetLabel from it when the picker opens. The
active highlight is now driven by label across the whole open/apply lifecycle instead
of date matching, so:
- initialPresetLabel highlights only the seeded preset on first open;
- re-opening after applying a preset re-highlights only that preset;
- a direct calendar click still clears it, reverting to date-based matching for
custom ranges (unchanged).

Adds a Playwright regression test (proven to fail on the prior behaviour) covering
both the re-open and initialPresetLabel cases.

-
fix(DateRangePicker): keep the committed preset highlighted across the open cycle ([81b2753](https://github.com/juspay/svelte-ui-components/commit/81b2753cf8b7f550bcb27b867e67af0a3071c098))

## [2.64.0](https://github.com/juspay/svelte-ui-components/compare/2.64.0..2.63.1) - 17 June 2026

Add a presetCheckmark prop (default false). When enabled, the active preset in the
sidebar shows a trailing checkmark (reusing assets/checkmark.svg, currentColor) in
addition to its highlighted background — restoring the selection affordance some
consumers had before migrating to this component. Opt-in so existing layouts are
unchanged; the tick slot and size/colour/gap are themeable via --drp-preset-check-*.
Includes a demo section and a Playwright test.

-
feat(DateRangePicker): opt-in checkmark on the active preset ([9907a55](https://github.com/juspay/svelte-ui-components/commit/9907a55380ffb9e6dee9610c701788c7e9474156))

## [2.63.1](https://github.com/juspay/svelte-ui-components/compare/2.63.1..2.63.0) - 17 June 2026

Add a same-day-presets demo (Today / Today morning / Today evening — all on the
same calendar day) and a Playwright test asserting that picking one preset
highlights exactly one. Reproduces the regression fixed in this branch: without
the label-based isPresetActive() match all three presets were aria-selected at
once (test fails with 'Received: 3'); with the fix only the chosen preset is.

-
test(DateRangePicker): regression test for same-day preset highlight ([9bff71f](https://github.com/juspay/svelte-ui-components/commit/9bff71fa978761fda88d0178523e44ef9a424d53))
-
fix(DateRangePicker): match active preset by label, not same calendar day ([c05242e](https://github.com/juspay/svelte-ui-components/commit/c05242e554e8ab81e37b2636a3caf9e9f2e0ca8f))

## [2.63.0](https://github.com/juspay/svelte-ui-components/compare/2.63.0..2.62.1) - 17 June 2026

-
feat(Tooltip): add usePortal prop and tooltip action; fix DOM leak, CSS scoping, double-show race ([a6d9153](https://github.com/juspay/svelte-ui-components/commit/a6d9153e799f175a893b4bc8df56632dd48552ee))

## [2.62.1](https://github.com/juspay/svelte-ui-components/compare/2.62.1..2.62.0) - 17 June 2026

-
fix: address unaddressed review comments across merged PRs ([c18226d](https://github.com/juspay/svelte-ui-components/commit/c18226dc4d8b66df38277bf34f3ee85f70863454))

## [2.62.0](https://github.com/juspay/svelte-ui-components/compare/2.62.0..2.61.0) - 17 June 2026

-
feat(Stepper): vertical mode + rich per-step status ([8d32c00](https://github.com/juspay/svelte-ui-components/commit/8d32c008eb41f225e4fd9d6c8a1e28fbb6da03dd))

## [2.61.0](https://github.com/juspay/svelte-ui-components/compare/2.61.0..2.60.0) - 16 June 2026

-
feat(PieChart): semiCircle + legendShowValues ([93a8c47](https://github.com/juspay/svelte-ui-components/commit/93a8c47c2ff93b29296995bdd56ab901924dc117))

## [2.60.0](https://github.com/juspay/svelte-ui-components/compare/2.60.0..2.59.0) - 16 June 2026

- Props table: add `itemTestId` (per-option data-pw fallback prefix) and `dropdownAlign`
('left'|'right' anchor for the dropdown panel) — both were already implemented in
Select.svelte/properties.ts but were absent from the docs.
- Snippets table: add `triggerSummary` (compact multi-select trigger summary snippet)
with an accompanying usage example.
- Type Reference: extend `SelectItem` to show the optional `testId` field; add
`SelectHierarchy` union type entry.
- wc wrapper: expose `itemTestId` as `item-test-id` HTML attribute so Web Component
consumers get the same per-option data-pw hook that Svelte consumers already have.
- Complements PR #263 (leftIcon/hierarchy) whose props were already present.
Enables the Lighthouse DataGrid migration to fold off its project-owned Dropdown
and use the library Select with full test-id parity.

-
feat(Select): document itemTestId/dropdownAlign/triggerSummary + expose itemTestId in wc wrapper ([9f97377](https://github.com/juspay/svelte-ui-components/commit/9f97377dd82b2731e9dde12020328d618df0e84e))

## [2.59.0](https://github.com/juspay/svelte-ui-components/compare/2.59.0..2.58.0) - 16 June 2026

-
feat(BarChart): stackNormalize + rounded stacked segments + horizontal scroll ([08dfcfe](https://github.com/juspay/svelte-ui-components/commit/08dfcfe67fbc56060244d60a7e01f231833007c3))

## [2.58.0](https://github.com/juspay/svelte-ui-components/compare/2.58.0..2.57.0) - 16 June 2026

-
feat(SankeyChart): enriched link tooltip context ([f0a0321](https://github.com/juspay/svelte-ui-components/commit/f0a03219ec88e3abcf481151f80defa9b7f9e6f7))

## [2.57.0](https://github.com/juspay/svelte-ui-components/compare/2.57.0..2.56.0) - 16 June 2026

-
feat(Input): leftIcon/rightIcon snippets + click handlers + mandatory + forceError ([931937a](https://github.com/juspay/svelte-ui-components/commit/931937a64d59f829be5f8a845abe0143b96d484e))

## [2.56.0](https://github.com/juspay/svelte-ui-components/compare/2.56.0..2.55.0) - 16 June 2026

-
feat(Select): add leftIcon prop for a leading trigger icon ([c01d2c1](https://github.com/juspay/svelte-ui-components/commit/c01d2c111a86beacb0ec19209a40c200c9fdc8dc))

## [2.55.0](https://github.com/juspay/svelte-ui-components/compare/2.55.0..2.54.0) - 16 June 2026

-
feat(Card): add cssVars prop for per-instance CSS variable injection ([f7811e4](https://github.com/juspay/svelte-ui-components/commit/f7811e4b415560853c0c91ada9e64db50a4e3e8d))

## [2.54.0](https://github.com/juspay/svelte-ui-components/compare/2.54.0..2.53.0) - 16 June 2026

-
feat(Badge): standalone count-bubble (image optional) ([73bc82b](https://github.com/juspay/svelte-ui-components/commit/73bc82b83de7e50e75c649036796065f02c8bb02))

## [2.53.0](https://github.com/juspay/svelte-ui-components/compare/2.53.0..2.52.0) - 16 June 2026

- Add mandatory?: boolean — renders red asterisk next to label; marker uses aria-label="required" for screen-reader accessibility
- Add size?: InputButtonSize ('sm'|'md'|'lg') — 36/44/54px height presets via CSS vars (--inputbutton-{sm|md|lg}-{height|padding}); all overridable
- Add error?: string — external error message prop with precedence over internal onErrorMessage; external error &gt; internal validation &gt; info
- Fix inputRef type: SvelteComponent → ReturnType&lt;typeof Input&gt;
- Fix null/undefined guards on onErrorMessage and infoMessage
- Replace invalid/valid class template with class:invalid directive
- Replace hardcoded font-weight:500 with --input-button-font-weight CSS var
- Add mandatory, size, error to InputButton.wc.svelte customElement props (web-component consumers can now set them as HTML attributes)
- Add JSDoc to InputButtonSize type and the three new props in properties.ts
- Update docs: Props table (mandatory/size/error), CSS Variables table (9 new vars), InputButtonSize type reference, external error precedence note

-
feat(InputButton): mandatory, size, external error ([c3bfb7d](https://github.com/juspay/svelte-ui-components/commit/c3bfb7df53e19dd5c807ae4491e6b699eb9055d3))

## [2.52.0](https://github.com/juspay/svelte-ui-components/compare/2.52.0..2.51.0) - 16 June 2026

-
feat(Modal): backdrop-filter var + usePortal ([d3f1086](https://github.com/juspay/svelte-ui-components/commit/d3f108654db2dde3bd5726f003bce2e784d050f1))

## [2.51.0](https://github.com/juspay/svelte-ui-components/compare/2.51.0..2.50.0) - 16 June 2026

-
feat(Button): add pointer-event props for hold-and-release interactions ([4254fcc](https://github.com/juspay/svelte-ui-components/commit/4254fcce25277e15af81d0639a679be8b30a0601))

## [2.50.0](https://github.com/juspay/svelte-ui-components/compare/2.50.0..2.49.0) - 16 June 2026

Include the missing type definition for the testId field already used in
Loader.svelte. Backward-compatible — optional prop with no default required.

-
feat(Loader): use canonical typeof string guard for data-pw testId ([f3f8042](https://github.com/juspay/svelte-ui-components/commit/f3f8042b8cc202648b2a929bdc535fa96953b232))
-
feat(Loader): add testId optional prop to LoaderProperties type ([dabc8d6](https://github.com/juspay/svelte-ui-components/commit/dabc8d64861e332a922de19a050a3935ae4e1cc4))

## [2.49.0](https://github.com/juspay/svelte-ui-components/compare/2.49.0..2.48.0) - 16 June 2026

Convert internal `function openFilePicker()` declaration to
`export const openFilePicker = (): void =&gt; { ... }` so callers can
invoke it via `bind:this` on the component instance in Svelte 5.
Logic is unchanged (guard on disabled, then inputEl?.click()).
Fully backward-compatible — no props added or removed.

-
feat(FileInput): export openFilePicker as callable imperative method ([86e9dbb](https://github.com/juspay/svelte-ui-components/commit/86e9dbb4a0242773a264a0575f1334372a903f3d))

## [2.48.0](https://github.com/juspay/svelte-ui-components/compare/2.48.0..2.47.0) - 16 June 2026

-
feat(Tabs): --tabs-item-border CSS variable ([5ebcc57](https://github.com/juspay/svelte-ui-components/commit/5ebcc572339458e86486a35ed8b9f8e27ef60a8a))

## [2.47.0](https://github.com/juspay/svelte-ui-components/compare/2.47.0..2.46.0) - 16 June 2026

Move display:flex + justify-content:center + align-items:center from .order-status to .background,
which now owns the min-height (--status-min-height, 100vh). Without height on the flex container
the centering directives had no visible effect. Backward-compatible: default 100vh preserved.

-
feat(Status): fix vertical centering by making .background the flex layout container ([30be191](https://github.com/juspay/svelte-ui-components/commit/30be19173e089194467d5875b814c48b3b3c3ff3))

## [2.46.0](https://github.com/juspay/svelte-ui-components/compare/2.46.0..2.45.1) - 16 June 2026

- Add optional `labelFormatter?: (value: number) =&gt; string` to OptionalSliderProperties; used via $derived displayValue with String(value) fallback — zero breaking change
- Add `--slider-thumb-opacity` CSS var (default 1) to both ::-webkit-slider-thumb and ::-moz-range-thumb with opacity transition alongside existing transform transition
- Add `--slider-thumb-hover-opacity` CSS var on hover pseudo-selectors with nested fallback `var(--slider-thumb-hover-opacity, var(--slider-thumb-opacity, 1))` enabling hide-until-hover thumb pattern

-
feat(Slider): add labelFormatter prop and thumb opacity CSS vars ([96153b8](https://github.com/juspay/svelte-ui-components/commit/96153b8d5b2be8f9aad5a48be283f6a4359a3032))

## [2.45.1](https://github.com/juspay/svelte-ui-components/compare/2.45.1..2.45.0) - 16 June 2026

-
fix(Select): close multi-select searchable dropdown on trigger click ([9a4ad94](https://github.com/juspay/svelte-ui-components/commit/9a4ad942036073eacf7ca041db858d03d78a54db))

## [2.45.0](https://github.com/juspay/svelte-ui-components/compare/2.45.0..2.44.0) - 16 June 2026

- Add headerRight snippet prop: renders at top-right of header row via
flex split (.card-header-split); base block flow unchanged when omitted
- Add footer snippet prop: rendered in &lt;footer class="card-footer"&gt; below
content area; element absent when omitted (semantic HTML)
- Add stretch boolean prop: card root becomes flex column with
height: var(--card-stretch-height, 100%) so content fills parent
- Add scrollable boolean prop: content area gets overflow-y:auto with
max-height: var(--card-content-max-height, 400px); card root switches
to overflow:visible to prevent clipping; content div gains
role="region", aria-label="Scrollable card content", tabindex="0"
for keyboard accessibility
- Fix: arrow function for handleKeydown (was function declaration)
- Fix: scrollbar-width hard-coded to keyword 'thin' (CSS var removed
since scrollbar-width is keyword-only; pixel values are silently
ignored by all browsers)
- Add Card.wc.svelte: reflect stretch and scrollable Boolean props in
customElement config so &lt;sui-card stretch scrollable&gt; attributes parse
- Update docs/Card.md: new prop rows, new CSS variable rows, usage
examples for headerRight+footer and stretch+scrollable patterns

-
feat(Card): headerRight, footer, stretch, scrollable ([f01e98d](https://github.com/juspay/svelte-ui-components/commit/f01e98ddf19453911b559f3c187caea072eace78))

## [2.44.0](https://github.com/juspay/svelte-ui-components/compare/2.44.0..2.43.0) - 16 June 2026

The aria-controls attribute was bound to the native &lt;input type="checkbox"&gt;
which carries aria-hidden="true". ARIA attributes on aria-hidden elements are
stripped from the accessibility tree and are never exposed to assistive
technology. Moved aria-controls to the &lt;span role="checkbox"&gt; element, which
is the actual interactive node that screen readers interact with.

-
feat(Checkbox): move aria-controls from aria-hidden input to span[role=checkbox] ([591b432](https://github.com/juspay/svelte-ui-components/commit/591b432fde23d9b23ffa3ed8851d1a82aa9e988f))

## [2.43.0](https://github.com/juspay/svelte-ui-components/compare/2.43.0..2.42.0) - 16 June 2026

Add compareTrigger snippet prop and openCompare bindable prop that together
render an independent compare-period trigger button and panel adjacent to the
main DRP trigger. The standalone panel includes a focus-trap (tab-cycle) for
a11y parity with the main dialog. When compareTrigger is provided, the
compareCalendar snippet moves into the standalone panel so the same snippet
is never rendered in two places simultaneously (Svelte 5 runtime constraint).

Tighten .drp-trigger global selector to .drp-trigger-wrapper .drp-trigger to
avoid colliding with the new .drp-compare-trigger class on the compare button.
Document the selector specificity change for consumers who override .drp-trigger.

Review fixes applied:
- docs: add compareTrigger/openCompare props, snippets, CSS vars, specificity note
- a11y: add Tab focus-trap on .drp-compare-panel (role=dialog + aria-modal)

-
feat(DateRangePicker): compare standalone trigger ([f1ee96e](https://github.com/juspay/svelte-ui-components/commit/f1ee96ed40221dbe18767b40c4a1b12c4a589eed))

## [2.42.0](https://github.com/juspay/svelte-ui-components/compare/2.42.0..2.41.0) - 16 June 2026

-
feat(Select): onOpen/onClose callbacks + ghost variant ([10da22c](https://github.com/juspay/svelte-ui-components/commit/10da22c8af3848c258a15c51b015cbd6aa7ec2d9))
-
feat(Toggle): disabled prop ([975f842](https://github.com/juspay/svelte-ui-components/commit/975f842553eedfc92fa735dac6559f2240fcef65))

## [2.41.0](https://github.com/juspay/svelte-ui-components/compare/2.41.0..2.40.0) - 16 June 2026

Adds two optional Snippet props — titleSnippet and descriptionSnippet — to
EmptyState so callers can render arbitrary markup (icons, links, emphasis)
in place of the plain string title/description props, without breaking
backward-compatibility.

- titleSnippet takes full rendering priority over title; the mandatory title
prop is preserved for BC (JSDoc notes it is still required but unused when
the snippet is provided).
- descriptionSnippet takes priority over description; JSDoc notes the mutual
exclusion so consumers are not surprised.
- Both props land in OptionalEmptyStateProperties — zero mandatory-prop demotions.
- docs/EmptyState.md updated: new rows in Props table and Snippets table,
plus a Rich-Markup usage section with two code examples.

-
feat(EmptyState): add titleSnippet and descriptionSnippet snippet props ([5f78709](https://github.com/juspay/svelte-ui-components/commit/5f78709808b7c2f6b696a68bd8a598f215d80356))

## [2.40.0](https://github.com/juspay/svelte-ui-components/compare/2.40.0..2.39.0) - 16 June 2026

-
feat(Gauge): fix NaN/Infinity on max=0, add max+labelFormatter props ([c2786ae](https://github.com/juspay/svelte-ui-components/commit/c2786ae585ed55850b7fd1aec2d5b20d7976917a))

## [2.39.0](https://github.com/juspay/svelte-ui-components/compare/2.39.0..2.38.0) - 16 June 2026

- Add `trigger` snippet prop (Snippet&lt;[{ expanded: boolean }]&gt;) that renders
a keyboard-accessible toggle header with role="button", tabindex="0",
aria-expanded={expand}, onclick and onkeydown (Enter/Space) handlers
- Remove the two svelte-ignore a11y comments; replace with proper semantics
- Add `triggerClasses?: string` — CSS class string scoped to the trigger div
- Add `ontoggle?: (expanded: boolean) =&gt; void` event prop called on toggle
- Add `testId?: string` — written to data-pw on the accordion content wrapper
- Add `--accordion-trigger-cursor` CSS var (default: pointer)
- Add `--accordion-transition` CSS var (default: 0.2s ease-out)
- Expose `triggerClasses` and `testId` in Accordion.wc.svelte customElement
props block with kebab-case HTML attribute mappings
- Update docs/Accordion.md: document all four new props, trigger snippet
parameter shape, ontoggle event, two new CSS vars, and WC attribute table
- Export AccordionProperties types from src/lib/index.ts
- Type split: AccordionProperties = OptionalAccordionProperties & AccordionEventProperties

-
feat(Accordion): trigger snippet, triggerClasses, ontoggle, testId + a11y ([ba9fd5e](https://github.com/juspay/svelte-ui-components/commit/ba9fd5e4f65b56a332c877e71e62affc7ff6ad89))

## [2.38.0](https://github.com/juspay/svelte-ui-components/compare/2.38.0..2.37.0) - 16 June 2026

Fixes all blockers/majors from gate review:

- C2-1 (blocker): single-select toggle was broken — capture wasSelected
before selectedIds.clear() so clicking an already-selected row
correctly deselects it instead of re-selecting.
- C2-1+C2-3 (major): selectableRowIds and per-row rowId resolution now
map over filteredTableData but look up originalIndex via
sortedTableData.indexOf(row), keeping positional default IDs stable
across search-filter changes (row '0' stays row '0' even when the
visible set shrinks).
- C2-2 (blocker): remove broken JSDoc recipe that showed
onCellChange?.(…) inside a Snippet body as if Table forwards it.
Svelte 5 snippets run in consumer scope — Table never calls this
callback internally. New docs clarify that consumers must close over
their own handler; onCellChange remains valid as a top-level prop
for the parent-component API channel. Renamed internal destructured
binding to _onCellChange to satisfy the unused-var lint rule.
- C2-3 (minor): add :focus-visible ring to .table-search-input to
restore keyboard focus visibility stripped by outline:none.
- C2-1 (minor): make TableCheckboxSelectionConfig.enabled optional
(defaults to true when config object is present). All internal
guards updated from checkboxSelection?.enabled to
!!checkboxSelection && checkboxSelection.enabled !== false, and
isCheckboxMode derived updated accordingly. Backward-compatible —
existing consumers passing enabled:true are unaffected.

-
feat(Table): fix single-select toggle, stable selection IDs, correct onCellChange docs, focus ring, optional enabled ([1ec8a0c](https://github.com/juspay/svelte-ui-components/commit/1ec8a0cb7197e1dd3454d958a8dd6f2237b0066b))

## [2.37.0](https://github.com/juspay/svelte-ui-components/compare/2.37.0..2.36.0) - 16 June 2026

-
feat(Toast): Fix the auto-dismiss timer to RESTART when the message/props change ([70899ab](https://github.com/juspay/svelte-ui-components/commit/70899ab8d47f5b1c2adaec1aa2de6594f53a681e))

## [2.36.0](https://github.com/juspay/svelte-ui-components/compare/2.36.0..2.35.0) - 16 June 2026

Expose --button-hover-box-shadow, --button-active-background,
--button-active-box-shadow, --button-focus-visible-box-shadow and
--button-disabled-box-shadow so consumers can theme per-state box-shadow
and the active/pressed background through the classes prop, instead of
reaching the inner &lt;button&gt; element via :global(.x button:hover) etc.

Previously only the resting --button-box-shadow was themable; the
hover/active/focus-visible/disabled states had no box-shadow hook and
:active had no background hook, so any state shadow or pressed shade
forced a descendant element selector. This completes the state coverage
the way --button-hover-color / --button-active-transform already do.

Every new variable falls back to --button-box-shadow (or --button-color
for the active background) so the resting value carries into each state
by default — rendering is unchanged unless a consumer opts in.

-
feat(Button): add state box-shadow and active-background CSS variables ([bf02b1a](https://github.com/juspay/svelte-ui-components/commit/bf02b1a37ef04c670fb67b50d9627579a83cbca6))

## [2.35.0](https://github.com/juspay/svelte-ui-components/compare/2.35.0..2.34.0) - 16 June 2026

Expose --empty-state-actions-display, -flex-direction, -align-items,
-justify-content, -gap and -margin-top so consumers can lay out the
actions area (e.g. stack buttons vertically and center them) via the
classes prop, instead of reaching the internal .empty-state-actions
class through a descendant :global() override.

The actions container previously had only a hardcoded margin-top:16px,
so any layout change (a column of centered buttons, a gap between
actions) required overriding the library-internal class. Defaults
reproduce the current rendering exactly (display:block with the flex
properties inert, margin-top:16px), so this is fully backward-compatible.

-
feat(EmptyState): add CSS variables for actions container layout ([a6cb4d9](https://github.com/juspay/svelte-ui-components/commit/a6cb4d9d1b2b38bee943a8d083ee17b7e9f9bd78))

## [2.34.0](https://github.com/juspay/svelte-ui-components/compare/2.34.0..2.33.0) - 16 June 2026

Expose --select-dropdown-left, --select-dropdown-right,
--select-dropdown-min-width, --select-dropdown-max-width and
--select-dropdown-width so consumers can theme the dropdown panel's
horizontal placement and width via the classes prop, without reaching
the internal .select-dropdown class through :global().

Every other dropdown property (gap, background, border, radius,
shadow, max-height, z-index) already had a CSS-var hook, but the
horizontal sizing was hardcoded to left:0/right:0 — pinning the panel
to the trigger width and clipping long option labels. Both alignment
branches now consume the variables: the default left-aligned rule and
the dropdownAlign="right" preset, so right-anchored menus are themable
through the public path too.

Defaults reproduce the current rendering exactly (left-aligned:
left:0; right:0; min-width:auto; max-width:none; width:auto —
right-aligned preset: right:0; min-width:100%; max-width:none;
width:max-content), so this is fully backward-compatible.

-
feat(Select): add CSS variables for dropdown horizontal sizing ([f28d021](https://github.com/juspay/svelte-ui-components/commit/f28d0216e68625bacff8f85a6bff3de82f1c8be0))

## [2.33.0](https://github.com/juspay/svelte-ui-components/compare/2.33.0..2.32.1) - 15 June 2026

Three additive, backward-compatible capabilities (existing consumers unaffected
when the new props are unset):

- clearable + onclear: in single mode, render a Clear button that resets value to
null and fires onclear (new CSS vars --drp-clear-*).
- initialPresetLabel: highlight a preset and show its label in the trigger on
mount without firing onapply (resolved once via untrack()).
- group field on DateRangePreset: render a divider (and optional group label)
between preset groups; flat arrays render unchanged (new --drp-preset-divider-*).

Updates properties.ts, the WC wrapper (clearable, initial-preset-label), the demo
page, and docs. pnpm check and pnpm build pass.

-
feat(DateRangePicker): add clearable, initialPresetLabel, and preset groups ([0142ab9](https://github.com/juspay/svelte-ui-components/commit/0142ab9ed48e9629b2bbde05619d36fbcb1497ea))

## [2.32.1](https://github.com/juspay/svelte-ui-components/compare/2.32.1..2.32.0) - 15 June 2026

Wire the @juspay/yama AI code-review GitHub Action (pinned to v2.7.1) into
this repo. On PRs targeting release it reads the diff via the hosted GitHub
MCP server and posts inline review comments plus a verdict.

- .github/workflows/yama-review.yml: provider-aware review workflow (LiteLLM
provider, private-large model). Fork PRs and runs with missing secrets are
skipped cleanly so the check never deadlocks merges.
- yama.config.yaml: review focus areas and blocking criteria.

Requires repo secrets YAMA_GITHUB_TOKEN, LITELLM_BASE_URL and LITELLM_API_KEY
(added separately); until set, the review is skipped and the check stays green.

-
ci(yama): add Yama AI PR review workflow ([9356d24](https://github.com/juspay/svelte-ui-components/commit/9356d24ea1d641b187ae5b97344d2ff7a74d351a))

## [2.32.0](https://github.com/juspay/svelte-ui-components/compare/2.32.0..2.31.0) - 15 June 2026

- AreaChart, BarChart, LineChart, PieChart, and SankeyChart components added to the library
- Each chart component includes properties for customization and is documented in the docs folder
- Updated index.ts to export the new chart components
- Updated the components navigation to include links to the new chart components
- Updated MCP documentation to include the new chart components and their properties

-
feat: expose chart components ([7a87c7d](https://github.com/juspay/svelte-ui-components/commit/7a87c7d1ba1153ec650799f53249dd8b24238da2))

## [2.31.0](https://github.com/juspay/svelte-ui-components/compare/2.31.0..2.30.0) - 15 June 2026

-
feat(Select): add triggerSummary snippet for compact multi-select trigger ([9e2ba79](https://github.com/juspay/svelte-ui-components/commit/9e2ba79f04278d38cb5f7d261c6ae14779aff9a3))

## [2.30.0](https://github.com/juspay/svelte-ui-components/compare/2.30.0..2.29.0) - 15 June 2026

Add an additive `presetLabel: string | null` field to the onapply,
onapplysingle, and onapplycompare event payloads so consumers can tell
which preset was selected (null for a custom calendar pick). Backward
compatible — existing consumers ignore the new field.

Also fix the release lint failure introduced with maxRangeDays: the
`limit === undefined` branch in rangeConstrainedDisabledDates tripped the
no-restricted-syntax `undefined` ban. maxRangeDays is typed `number | null`,
so the redundant undefined check is removed (`limit === null` suffices).

-
feat(DateRangePicker): report selected preset label in apply events ([c19fce0](https://github.com/juspay/svelte-ui-components/commit/c19fce05055e50f78707bf27b316c6f3c5c7aa39))
-
feat(Select): add dropdownAlign prop to right-anchor the dropdown panel ([f814601](https://github.com/juspay/svelte-ui-components/commit/f81460147df77572326f95279175c9cb2c6f4ac2))
-
feat(DateRangePicker): add maxRangeDays to cap selectable range span ([3ddda22](https://github.com/juspay/svelte-ui-components/commit/3ddda22a472a4f2e5cd04fa98df46cd33d0faeba))

## [2.29.0](https://github.com/juspay/svelte-ui-components/compare/2.29.0..2.28.3) - 15 June 2026

Adds SelectItem.testId and an itemTestId fallback prop so each option emits a data-pw attribute (item.testId, else itemTestId-{id}, else testId-{id}). This lets consumers target individual options in e2e tests without a downstream patch. Also removes a now-unused svelte-ignore on the option element. Incidental: re-applies prettier/eslint formatting to 3 demo pages (banner/modal/table) that had regressed and were failing the lint publish-gate.

-
feat(Select): add itemTestId prop + per-option data-pw test hook ([d08cd5d](https://github.com/juspay/svelte-ui-components/commit/d08cd5d9aed247201e5006b0b91bd6410a03db8f))

## [2.28.3](https://github.com/juspay/svelte-ui-components/compare/2.28.3..2.28.2) - 14 June 2026

-
feat(DateRangePicker): add compound date-range picker with slim snippet API ([1d4a7fe](https://github.com/juspay/svelte-ui-components/commit/1d4a7fe281840d952371b8afca0250ae32c060e0))
-
feat: add FileInput component with drag-and-drop, validation, and snippet-driven API ([b36a5ab](https://github.com/juspay/svelte-ui-components/commit/b36a5ab99bfd5b347f67c387b9e8c5094dbcd1e5))
-
feat: add Breadcrumb component with snippet-based API ([e463412](https://github.com/juspay/svelte-ui-components/commit/e463412c5e5bc7b395aef31c10bd4092bef3c2c9))
-
feat(Select): string[] normalization, optionIndicator + bottomContent snippets, bindable open ([a5cbfad](https://github.com/juspay/svelte-ui-components/commit/a5cbfadc8fd3387924f84cd87cbc40448c9f1ec1))
-
refactor(Pagination): slim to cursor/load-more primitive (hasMore + onLoadMore only) ([31866f7](https://github.com/juspay/svelte-ui-components/commit/31866f795c4c2a51d96561ccdf17b36088ee50f4))
-
feat(banner): border-radius/border vars, title snippet, role escape hatch ([f284679](https://github.com/juspay/svelte-ui-components/commit/f284679d9429e93a3e1387460e652d0c34f11b52))
-
feat(table): add paginatorSlot, getRowTestId/getCellTestId callbacks, and footer CSS vars ([75e7725](https://github.com/juspay/svelte-ui-components/commit/75e7725daf03982269c353c60b2508889a92a94a))
-
feat: animate Tabs underline indicator (slide between tabs) ([ebdd56f](https://github.com/juspay/svelte-ui-components/commit/ebdd56fb0c843cb8523035d361e3a950b441e846))
-
feat(Pill): add leadingIcon snippet slot and expose leading-icon WC slot ([f703573](https://github.com/juspay/svelte-ui-components/commit/f70357362ced528dc040a355eb4d6acf6c570358))
-
feat(EmptyState): make description optional and add testId prop ([f795025](https://github.com/juspay/svelte-ui-components/commit/f795025dcdaaec4c5a77cdccd8d41c7ea63a2f1d))
-
feat: add hasMore + prevButtonTestId + nextButtonTestId to Pagination ([328c9af](https://github.com/juspay/svelte-ui-components/commit/328c9afaae7f7bc6cfd14144a3438e384ebdcc32))
-
feat(Sheet): add onafteropen + onafterclose lifecycle callbacks ([bbe65dd](https://github.com/juspay/svelte-ui-components/commit/bbe65ddf7fabcc4942c8745fc19043d477711afa))
-
feat(modal): falsy-guard fixes, redundant-guard removal, expose --modal-header-align-items ([f1f5037](https://github.com/juspay/svelte-ui-components/commit/f1f5037c0203ec8db929d8999032acb385bce3de))
-
fix: resolve prettier/eslint lint failures blocking the release publish pipeline ([c5ddd5f](https://github.com/juspay/svelte-ui-components/commit/c5ddd5f34d7a50282f6fbbe5671f84e02bec4c2b))

## [2.28.2](https://github.com/juspay/svelte-ui-components/compare/2.28.2..2.28.1) - 13 June 2026

-
fix: Tooltip label color no longer relies on inheritance ([755dd59](https://github.com/juspay/svelte-ui-components/commit/755dd5973402c171bdf5b47b6b6a0f064800cd03))

## [2.28.1](https://github.com/juspay/svelte-ui-components/compare/2.28.1..2.28.0) - 13 June 2026

-
fix: make Table default sort icon visible at rest ([e720522](https://github.com/juspay/svelte-ui-components/commit/e720522c8fd8793bc4a7fc9fdcacd40cff4e4089))

## [2.28.0](https://github.com/juspay/svelte-ui-components/compare/2.28.0..2.27.0) - 13 June 2026

-
feat(Card): add onclick, CSS vars (width/shadow/height), and consumer recipe for custom layouts ([13306cc](https://github.com/juspay/svelte-ui-components/commit/13306cc5aebad22b3fb9825b50747661e6894cda))

## [2.27.0](https://github.com/juspay/svelte-ui-components/compare/2.27.0..2.26.0) - 13 June 2026

-
feat(Toolbar): add testId + headingTestId props ([0d9b68c](https://github.com/juspay/svelte-ui-components/commit/0d9b68cb1ce750cd1dfa733dd4509751021c3c2a))

## [2.26.0](https://github.com/juspay/svelte-ui-components/compare/2.26.0..2.25.0) - 13 June 2026

-
feat(Img): add testId prop (slim split from #218) ([afe1f7e](https://github.com/juspay/svelte-ui-components/commit/afe1f7e9f177f4d48df04afbdbc22d08784e0d24))

## [2.25.0](https://github.com/juspay/svelte-ui-components/compare/2.25.0..2.24.0) - 13 June 2026

-
feat(Tooltip): add icon and content snippets ([38adfa8](https://github.com/juspay/svelte-ui-components/commit/38adfa8a06ce61bc478235e475b6ba2cf21f5af2))

## [2.24.0](https://github.com/juspay/svelte-ui-components/compare/2.24.0..2.23.1) - 13 June 2026

-
feat: add opt-in SVG inlining and transform hook to Img ([2861b96](https://github.com/juspay/svelte-ui-components/commit/2861b96404110385609dbf16b9c0f0ca161638a5))

## [2.23.1](https://github.com/juspay/svelte-ui-components/compare/2.23.1..2.23.0) - 8 June 2026

-
fix: use effect for Validation State ([e93bf4f](https://github.com/juspay/svelte-ui-components/commit/e93bf4fc4aab691f60be2e6be9bdada614d7b82f))

## [2.23.0](https://github.com/juspay/svelte-ui-components/compare/2.23.0..2.22.1) - 8 June 2026

Add six missing themeable CSS vars that Lighthouse callsites rely on:
--card-box-shadow (none), --card-width (auto), --card-min-width (0),
--card-max-width (none), --card-max-height (none), --card-margin (0).
All have sensible fallbacks so the card looks correct with zero consumer
overrides.

The card already had onclick/a11y support (role=button, tabindex=0,
Enter/Space handlers) — this PR surfaces that in the docs and demo.

Add Card to docs/_index.json so it appears in the MCP registry
(list_components was omitting it despite the export existing in index.ts).
Update Card.md with the complete prop/event/CSS-var table including the
six new vars, testId, and onclick.

Expand the demo page at /components/card with three new sections:
sized cards (--card-width/--card-box-shadow/--card-margin), clickable
cards (onclick with tab/keyboard demo), and the existing basic section.

Unblocks Lighthouse BZ-3383 CUSTOM-mode Card migration (27 callsites).

-
refactor: upgrade all packages & drop deperecated fixes ([0f3bf58](https://github.com/juspay/svelte-ui-components/commit/0f3bf588461af9d5aaf7a41b827581a3e55d4b66))
-
refactor: bump mcp package versions & update node engine ([a1acd8b](https://github.com/juspay/svelte-ui-components/commit/a1acd8b19e40effb2c316e8cf400d19891052b03))

## [2.22.1](https://github.com/juspay/svelte-ui-components/compare/2.22.1..2.22.0) - 4 June 2026

Per @sinha-sahil review — activeIndex must not advance when items.at(index)
returns undefined. Guard now runs first, mutation only after.

-
fix(Tabs): reorder string-branch guard before activeIndex mutation ([d42ed75](https://github.com/juspay/svelte-ui-components/commit/d42ed753df173c7dad058119732fb9d18a9bdbff))

## [2.22.0](https://github.com/juspay/svelte-ui-components/compare/2.22.0..2.21.0) - 4 June 2026

Adds exactly three additive features and nothing else:
- testId prop → data-pw on the root for Playwright test selection
- onclick prop → full interactive-div pattern: role="button", tabindex=0,
Enter+Space keydown with preventDefault on Space, all interactive
attributes conditionally null when onclick is omitted (zero behaviour
change for existing consumers)
- --card-cursor, --card-focus-outline, --card-focus-outline-offset CSS
variables with sensible defaults; .card-interactive gates the cursor switch

Header layout props (headerLeading/headerAction/headerSubtext) are
intentionally excluded per GUIDELINES §9 — variants and layout stay in
consumer CSS (classes prop + CSS vars).

-
feat: add testId, onclick (interactive-div), and focus CSS vars to Card (slim follow-up to #210) ([40a9d1e](https://github.com/juspay/svelte-ui-components/commit/40a9d1eb1a480984b8f68cf7f7375152911c38c6))

## [2.21.0](https://github.com/juspay/svelte-ui-components/compare/2.21.0..2.20.2) - 3 June 2026

Exposes an optional testId that renders data-pw on the root .empty-state element,
matching the convention used by Banner, Divider, and other library components.
Lets consumers target the empty state in Playwright/automation without wrapping
it in an extra structural div.

-
feat: add testId prop to EmptyState ([0276943](https://github.com/juspay/svelte-ui-components/commit/027694391e599661815c5908be5587f5ea833faa))

## [2.20.2](https://github.com/juspay/svelte-ui-components/compare/2.20.2..2.20.1) - 3 June 2026

- svelte never runs derived if the state is not used

-
fix: resolve onstatechange input callback not triggered ([f30f72b](https://github.com/juspay/svelte-ui-components/commit/f30f72bcfb37870dd357addc1eb993be335ccf5c))

## [2.20.1](https://github.com/juspay/svelte-ui-components/compare/2.20.1..2.20.0) - 2 June 2026

- Add default background and text color for disable button state

-
fix(Button): improve default styles for disabled state ([7b04c2b](https://github.com/juspay/svelte-ui-components/commit/7b04c2b72b997439e107e523703dd1a0682b5c4d))

## [2.20.0](https://github.com/juspay/svelte-ui-components/compare/2.20.0..2.19.2) - 31 May 2026

Adds --banner-white-space, --banner-text-overflow, and --banner-text-ellipsis so
callers can opt the banner text out of the default single-line truncation
(white-space:nowrap; overflow:hidden; text-overflow:ellipsis). Defaults are
unchanged, so existing banners are unaffected; multi-line/inline banner usages
(e.g. card-context hints) can now set --banner-white-space: normal.

-
feat: expose text-wrap CSS vars on Banner ([1bd3870](https://github.com/juspay/svelte-ui-components/commit/1bd3870cc846341f2b964ea46123121fe4bda69c))

## [2.19.2](https://github.com/juspay/svelte-ui-components/compare/2.19.2..2.19.1) - 5 May 2026

- fixed jagged border rendering in badge
- default fonts now inherit
- added flex config to toolbar text

-
fix: update badge & toolbar defaults ([157331a](https://github.com/juspay/svelte-ui-components/commit/157331af72a8959dd2b9e2d579a62a86c58749e9))

## [2.19.1](https://github.com/juspay/svelte-ui-components/compare/2.19.1..2.19.0) - 4 May 2026

- fading gradient overlay on edges of scroller are removed on mobile

-
fix: preventing fading gradient on edge of scroller on mobile ([53b30f9](https://github.com/juspay/svelte-ui-components/commit/53b30f9cbb8191bfa140cb6f859b74c38d05c8ae))

## [2.19.0](https://github.com/juspay/svelte-ui-components/compare/2.19.0..2.18.2) - 1 May 2026

- exposed padding, margin, color on toolbar text

-
feat: exposed color, constraints on toolbar text ([6753485](https://github.com/juspay/svelte-ui-components/commit/6753485c39982da2647764b00bccdaac35c0c00a))

## [2.18.2](https://github.com/juspay/svelte-ui-components/compare/2.18.2..2.18.1) - 1 May 2026

- centered back icon in toolbar

-
fix: default toolbar back icon alignment ([401c2c7](https://github.com/juspay/svelte-ui-components/commit/401c2c744cfd869f9213105e0584c433d82f55f7))

## [2.18.1](https://github.com/juspay/svelte-ui-components/compare/2.18.1..2.18.0) - 1 May 2026

- by default toolbar additional display is none
- exposed css var for customising text font size

-
fix: toolbar additional content display ([34ffa11](https://github.com/juspay/svelte-ui-components/commit/34ffa11f9eb27972151f9383f93a6f6b8fdb653f))

## [2.18.0](https://github.com/juspay/svelte-ui-components/compare/2.18.0..2.17.0) - 17 April 2026

## [2.17.0](https://github.com/juspay/svelte-ui-components/compare/2.17.0..2.16.0) - 17 April 2026

- Added `--disabled-text-color`, `--disabled-font-size`, and `--disabled-font-weight` CSS variables to the Button component to allow deeper customization of the disabled state.
- Updated `Button.md` documentation to include the newly added variables.

## [2.16.0](https://github.com/juspay/svelte-ui-components/compare/2.16.0..2.15.0) - 14 April 2026

- Add ColorPicker with saturation/brightness panel, hue Slider, and HEX/RGB/HSL input modes using Button, Input, Slider,
SplitInput
- Add SplitInput for segmented inputs (OTP, RGB, IP) with auto-advance, paste, keyboard nav; validation delegated to Input via
FieldConfig (Pick&lt;OptionalInputProperties&gt;)
- Add Combobox with filtered dropdown, keyboard navigation, custom item rendering, and WAI-ARIA combobox pattern
- Add min/max props to Input, --slider-track CSS variable to Slider
- Replace inputElement bindable prop with getInputRef() method in Input and Combobox
- Replace AutoCompleteType with HTMLInputAttributes['autocomplete'], remove dead type
- Move color math (hex/rgb/hsv/hsl) to shared utils.ts and types.ts
- Fix guideline violations: falsy DOM checks, missing CSS fallbacks, undefined→null for aria props, unused svelte-ignore
- Add/update docs for ColorPicker, SplitInput, Combobox, Input, Slider, _index.json

## [2.15.0](https://github.com/juspay/svelte-ui-components/compare/2.15.0..2.14.1) - 5 April 2026

-
feat: add Card, EmptyState components and inline SVG support for Icon ([2f60cad](https://github.com/juspay/svelte-ui-components/commit/2f60cad1439255da42678e4095ad58b5d3f9dcb5))

## [2.14.1](https://github.com/juspay/svelte-ui-components/compare/2.14.1..2.14.0) - 24 March 2026

- tabs components now supports passing snippets as a property
- updated documentation for tabs & wc & example

## [2.14.0](https://github.com/juspay/svelte-ui-components/compare/2.14.0..2.13.2) - 24 March 2026

## [2.13.2](https://github.com/juspay/svelte-ui-components/compare/2.13.2..2.13.1) - 24 March 2026

Fix 34 verified documentation issues found by automated review of all 53
component docs against source code. Key fixes:

- ModalAnimation: fix 3 prop types from `unknown` to actual types, add children snippet
- OverlayAnimation: add missing children snippet documentation
- Tabs: remove false bindable claim on activeIndex (no $bindable() in source)
- Book: remove nonexistent children snippet claim, fix CSS var property mappings
- Modal: fix ButtonProperties type ref (text optional, 5 missing fields, resolve LoaderType),
fix header default, clarify onclose behavior, fill 15 empty CSS descriptions
- InputButton/Status: fix same ButtonProperties type issues, add missing type fields
- ListItem: fix 10 right-image CSS property mappings to use --image-* intermediate vars,
fix box-shadow property, clarify bottomContent requires useAccordion
- Toast: fix 4 CSS var defaults missing closing parenthesis
- Step: fix stepIndex/label as required, add 2 missing CSS vars
- GridItem/Slider/Toggle/Toast: fix Required/Optional contradictions
- Img: fix onerror description (doesn't fire when fallback exists)
- Browser: fix --browser-lock-color CSS property from fill to color
- ContextMenu: add missing --context-menu-max-height CSS var
- BrandLoader: fix usage example to include required props
- Table: remove stale columnWidths prop reference
- Accordion: add missing children snippet section

## [2.13.1](https://github.com/juspay/svelte-ui-components/compare/2.13.1..2.13.0) - 19 March 2026

Web component wrappers:
- Rewrite Select wrapper — was using old API (allItems, selectedItem, onselect) instead of current (items, value, onchange)
- Rewrite Radio wrapper — was using phantom checked/onclick, now uses name/value/selectedValue/onchange
- Rewrite Choicebox wrapper — remove ghost text/description props and icon snippet, add children snippet
- Rewrite Phone wrapper — remove 4 phantom props (color, shadow, orientation, scale)
- Fix RelativeTime wrapper — rename interval→updateInterval, showTooltip→tooltip, add format
- Fix LoadingDots wrapper — remove ghost size/duration props, add dots
- Fix Stepper wrapper — remove ghost testId/onclick, add onhandleStepClick
- Fix Gauge wrapper — remove ghost size/strokeWidth props
- Fix Menu wrapper — remove ghost position/maxHeight props
- Fix ThemeSwitcher wrapper — add missing options, mode, storageKey props
- Add missing snippet slots to 7 wrappers (Book, Browser, Calendar, Checkbox, CommandMenu, Pill, Tabs)
- Add missing props to 4 wrappers (CheckListItem, Shimmer, Img, KeyboardInput)
Docs:
- Fix 8 WC examples using phantom/invalid attributes (Radio, Phone, LoadingDots, Gauge, Menu, KeyboardInput, Modal, Avatar)
- Add missing Slots tables to 6 WC sections (Book, Calendar, Checkbox, CommandMenu, Pill, Tabs)
- Rebuild MCP server with corrected docs

## [2.13.0](https://github.com/juspay/svelte-ui-components/compare/2.13.0..2.12.0) - 19 March 2026

Web Components:
- Add 50 &lt;sui-*&gt; custom elements compiled via separate Vite build (vite.config.wc.ts)
- Each wrapper maps Svelte 5 Snippet props to Shadow DOM &lt;slot&gt; elements
- Explicit prop declarations for HTML attribute reflection on all wrappers
- CDN delivery via GitHub Pages (latest) and jsDelivr release assets (versioned)
- Separate tsconfig.wc.json and check:wc script for WC-specific type checking
Build & CI:
- Add build:wc script (not chained to main build — CI only)
- Update pages.yml to include dist-wc/index.js in GitHub Pages deployment
- Update release.yml to attach WC bundle as release asset with CDN usage in release notes
- Remove WC exports from package.json (CDN-only, not shipped via npm)
Tooling:
- Add tsconfig.wc.json with vite/client types for ?raw import support
- Exclude src/wc/ from main tsconfig and eslint (separate compilation context)
- Fix 8 pre-existing unused CSS warnings in table demo page
Docs — full audit and sync of all 50 component markdown files:
- Rewrite Select.md and ThemeSwitcher.md from scratch (APIs had completely changed)
- Fix wrong/missing props in 12 components (Choicebox, CheckListItem, Calendar, KeyboardInput, LoadingDots, Phone, Menu, Loader, Tabs, Gauge, Book, Checkbox)
- Fix wrong required flags in 7 components (Badge, BrandLoader, IconStack, Status, Stepper, Toast, Toggle)
- Fix wrong/missing CSS variable defaults across 15 components
- Remove 24 ghost CSS variables from Pagination and 17 from Choicebox
- Add 17 missing Step sub-component CSS variables to Stepper
- Add missing snippets to 7 components (CommandMenu, Pill, Browser, Book, Checkbox, Tabs, Calendar)
- Add missing events (Img onerror) and Internal Dependencies sections to 8 components
- Fix broken CSS variable defaults (missing closing parens) in Img, InputButton, ListItem, BrandLoader
- Add Web Component section to all 50 docs with tag names, HTML usage, and slot tables
- Rebuild MCP server with updated docs

## [2.12.0](https://github.com/juspay/svelte-ui-components/compare/2.12.0..2.11.0) - 16 March 2026

- modernized defaults: row separators, rounded corners, 100% width, clean header styling (replaces beige/grid borders)
- added cell snippet for custom rendering (Pills, links, badges), empty state snippet, row click (onRowClick), and sort event (onSort)
- added stickyHeader prop, sortable/sortableColumns controls, testId, and caption for accessibility
- replaced inline SVG sort icons with asset imports, raw &lt;button&gt; with Button component per guidelines
- fixed inverted sort indicators, duplicate-header keying bug, wasteful sort state, incorrect role="grid"
- removed columnWidths prop in favor of CSS nth-child pattern; removed negative margins
- updated docs, demo page, and rebuilt MCP server

## [2.11.0](https://github.com/juspay/svelte-ui-components/compare/2.11.0..2.10.0) - 2 March 2026

- added new components: Avatar, Book, Browser,
Calendar, Checkbox, Choicebox, CommandMenu,
ContextMenu, Gauge, KeyboardInput, LoadingDots,
Menu, Pagination, Phone, Pill, Progress, Radio,
RelativeTime, Scroller, Sheet, Shimmer, Slider,
Snippet, SplitButton, Tabs, ThemeSwitcher,
Tooltip
- refactored existing components with classes prop, testId support, and improved accessibility
- added interactive demo pages for all components under /components route
- added GitHub Pages workflow for automated deployment from main and release branches
- rewrote README with comprehensive component catalog, theming guide, and usage examples
- added SVG icon assets used by new components
- updated documentation for all new and existing components

## [2.10.0](https://github.com/juspay/svelte-ui-components/compare/2.10.0..2.9.0) - 17 February 2026

- added mcp to the project for seamless llm based integration
- added docs for all components
- added roadmap for future development
- added keywords and details to package.json for better discoverability

## [2.9.0](https://github.com/juspay/svelte-ui-components/compare/2.9.0..2.8.0) - 21 January 2026

## [2.8.0](https://github.com/juspay/svelte-ui-components/compare/2.8.0..2.7.0) - 7 January 2026

-
feat: Support HTML content in button text ([f4cd0b1](https://github.com/juspay/svelte-ui-components/commit/f4cd0b19ca26194fe6d9f2e9668cb94fd190ccbe))

## [2.7.0](https://github.com/juspay/svelte-ui-components/compare/2.7.0..2.6.0) - 26 December 2025

## [2.6.0](https://github.com/juspay/svelte-ui-components/compare/2.6.0..2.5.0) - 26 December 2025

## [2.5.0](https://github.com/juspay/svelte-ui-components/compare/2.5.0..2.4.0) - 23 December 2025

## [2.4.0](https://github.com/juspay/svelte-ui-components/compare/2.4.0..2.3.0) - 23 December 2025

- Added textViewTransformers in Input to let input value be transformed post validation for display transformation
- Added rightIcon support in InputButton
- Added onFocus event in Input
- Exposed css in Button and InputButton components

-
feat: add textViewTransformers in Input and rightIcon in InputButton ([284ca62](https://github.com/juspay/svelte-ui-components/commit/284ca623a565eda20ff2b0db9ea45475cd110085))

## [2.3.0](https://github.com/juspay/svelte-ui-components/compare/2.3.0..2.2.4) - 25 November 2025

-
feat: expose additional CSS variables in Toast component ([8feffab](https://github.com/juspay/svelte-ui-components/commit/8feffab164439b96fe2451e1bfe5d1564af44382))

## [2.2.4](https://github.com/juspay/svelte-ui-components/compare/2.2.4..2.2.3) - 11 November 2025

- split all props into mandatory, optioanl & event based types
- helps usage of $derived with $state based runes in props

## [2.2.3](https://github.com/juspay/svelte-ui-components/compare/2.2.3..2.2.2) - 10 November 2025

- fixed props imported for toast
- removed effect and used onMount instead
- fixed duration for toast show

## [2.2.2](https://github.com/juspay/svelte-ui-components/compare/2.2.2..2.2.1) - 10 November 2025

- removed redundant checks on props in Img

## [2.2.1](https://github.com/juspay/svelte-ui-components/compare/2.2.1..2.2.0) - 5 November 2025

- dropped generic constraints from Carousel component

## [2.2.0](https://github.com/juspay/svelte-ui-components/compare/2.2.0..2.1.0) - 5 November 2025

- updated typings for carousel component

## [2.1.0](https://github.com/juspay/svelte-ui-components/compare/2.1.0..2.0.0) - 4 November 2025

- added better error indication for Input & Input Button
- exported Optional params for Input separately
- added sample integration for Input & InputButton in base page

## [2.0.0](https://github.com/juspay/svelte-ui-components/compare/2.0.0..1.34.2) - 27 October 2025

- Performing major bump for sv5 migration
- updated workflow for gh releases & breaking change detection
- BREAKING CHANGE

## [1.34.2](https://github.com/juspay/svelte-ui-components/compare/1.34.2..1.34.1) - 27 October 2025

- migrated all components to runes (sv5) syntax
- updated props for all components
- default props are not prebuilt; no need to explictly pass default props

## [1.34.1](https://github.com/juspay/svelte-ui-components/compare/1.34.1..v1.34.1) - 6 August 2025

This workflow triggers on merges to the `release` branch and performs the following actions:
- Determines the semantic version bump (major, minor, patch) based on conventional commit messages.
- Updates the package version.
- Generates a `CHANGELOG.md` using `auto-changelog`.
- Builds the package.
- Commits changes, pushes a new git tag, and creates a GitHub Release.
- Publishes the new version to the NPM registry.

-
ci: Automate release and publishing process ([4225408](https://github.com/juspay/svelte-ui-components/commit/422540846ea55556249d10f0db46cbbfaddcd22b))

## [v1.34.1](https://github.com/juspay/svelte-ui-components/compare/v1.34.1..1.34.0) - 6 August 2025

This workflow triggers on merges to the `release` branch and performs the following actions:
- Determines the semantic version bump (major, minor, patch) based on conventional commit messages.
- Updates the package version.
- Generates a `CHANGELOG.md` using `auto-changelog`.
- Builds the package.
- Commits changes, pushes a new git tag, and creates a GitHub Release.
- Publishes the new version to the NPM registry.

-
ci: Automate release and publishing process ([ef662f3](https://github.com/juspay/svelte-ui-components/commit/ef662f327a3b51f1600a34040320c97d876a2577))
-
Build(deps-dev): bump vite from 4.5.13 to 4.5.14 ([1ee024c](https://github.com/juspay/svelte-ui-components/commit/1ee024c729db4867634498a5dc8effb047cc5bef))
-
feat: Expose CSS variables for Brand Loader ([8067db5](https://github.com/juspay/svelte-ui-components/commit/8067db5ac140434bb06d91fe9171bd51a182a45b))

## [1.34.0](https://github.com/juspay/svelte-ui-components/compare/1.34.0..1.33.0) - 22 May 2025

- published version 1.34.0

## [1.33.0](https://github.com/juspay/svelte-ui-components/compare/1.33.0..1.32.0) - 4 May 2025

- released version 1.33.0 to npm

-
Build(deps-dev): bump @sveltejs/kit from 1.30.4 to 2.20.6 ([4330b26](https://github.com/juspay/svelte-ui-components/commit/4330b26526fa1ef476cc0fc5289f2e5611c7900c))

## [1.32.0](https://github.com/juspay/svelte-ui-components/compare/1.32.0..1.31.0) - 28 April 2025

- published package to version 1.32.0

-
chore: release: 1.31.0 ([8ebb5fc](https://github.com/juspay/svelte-ui-components/commit/8ebb5fcdab45dd09e6b35f6e3bf43e2f59691655))

## [1.31.0](https://github.com/juspay/svelte-ui-components/compare/1.31.0..1.30.0) - 24 April 2025

- publishing 1.31.0

-
Build(deps-dev): bump vite from 4.5.11 to 4.5.13 ([b2ca76f](https://github.com/juspay/svelte-ui-components/commit/b2ca76f85031f3ac1d36640c615f41c50c6bf6ca))
-
chore: release: 1.31.0 ([67569fd](https://github.com/juspay/svelte-ui-components/commit/67569fd80493c08ba952437db427bbc858906e2a))
-
chore: released version 1.30.0 ([25dba34](https://github.com/juspay/svelte-ui-components/commit/25dba34e0011367dcfe8e0c779bc9310f72b1ff6))

## [1.30.0](https://github.com/juspay/svelte-ui-components/compare/1.30.0..1.29.0) - 21 April 2025

- published version 1.30.0

-
chore: released version 1.30.0 ([a63e726](https://github.com/juspay/svelte-ui-components/commit/a63e72620c9cddf952aa3aabaa467b9dc4804b39))
-
chore: released version 1.29.0 ([1150d7c](https://github.com/juspay/svelte-ui-components/commit/1150d7c260dcf249fd58443fee687246b43a8f05))

## [1.29.0](https://github.com/juspay/svelte-ui-components/compare/1.29.0..1.28.3) - 3 April 2025

- released version 1.29.0

-
Build(deps-dev): bump vite from 4.5.9 to 4.5.11 ([68dfe96](https://github.com/juspay/svelte-ui-components/commit/68dfe96d98e17ea46b6e15200f0722dced05cd3f))
-
chore: released version 1.29.0 ([e7eb834](https://github.com/juspay/svelte-ui-components/commit/e7eb83425a42f2fe97ac5c8c0abfcf8ecd627aa5))

## [1.28.3](https://github.com/juspay/svelte-ui-components/compare/1.28.3..1.27.0) - 3 April 2025

- added vars to customisation height, width, top, bottom and left
- added vars to customise BrandLoader bg & dimensions
- published changes to version 1.28.3

## [1.27.0](https://github.com/juspay/svelte-ui-components/compare/1.27.0..1.26.0) - 26 March 2025

- published version 1.27.0

-
VERSION: 1.27.0: release version 1.27.0 ([957c348](https://github.com/juspay/svelte-ui-components/commit/957c3482e7b82cdf830c9c0580ab02bc507646d5))

## [1.26.0](https://github.com/juspay/svelte-ui-components/compare/1.26.0..1.24.0) - 17 March 2025

- releasing changes on 1.26.0

-
VERSION: 1.26.0: Releasing version 1.26.0 ([d31c571](https://github.com/juspay/svelte-ui-components/commit/d31c5711a0740c571fff0f553dd9417f2d7ac75d))
-
Build(deps-dev): bump vite from 4.5.3 to 4.5.5 ([0c85503](https://github.com/juspay/svelte-ui-components/commit/0c855030abfcc45c3bf3445ea1723e1966f05c82))
-
Build(deps): bump micromatch from 4.0.5 to 4.0.8 ([41f9768](https://github.com/juspay/svelte-ui-components/commit/41f9768bd10622da1c5bf6b46971b6e88fd29515))
-
Build(deps): bump braces from 3.0.2 to 3.0.3 ([44a7a47](https://github.com/juspay/svelte-ui-components/commit/44a7a47efe584897e433b803da4834155428131c))
-
Build(deps): bump nanoid from 3.3.7 to 3.3.8 ([ce0733a](https://github.com/juspay/svelte-ui-components/commit/ce0733af58c355d418a60bf38d85c2caad17f473))
-
Build(deps): bump cross-spawn from 7.0.3 to 7.0.6 ([c68a344](https://github.com/juspay/svelte-ui-components/commit/c68a344d8fb5347465e148f9f574d642a44eb95a))
-
Build(deps): bump rollup from 3.29.4 to 3.29.5 ([64a648a](https://github.com/juspay/svelte-ui-components/commit/64a648aed89ba394a60b37bf4dfdfe4e82b5e0c5))

## [1.24.0](https://github.com/juspay/svelte-ui-components/compare/1.24.0..1.23.0) - 3 March 2025

- release 1.24.0

## [1.23.0](https://github.com/juspay/svelte-ui-components/compare/1.23.0..1.22.0) - 7 February 2025

- released version 1.23.0

-
feat: added css variables for icon and text display for button ([b7596b0](https://github.com/juspay/svelte-ui-components/commit/b7596b0ef12a005682e6eb1a5791e621ddf78e40))

## [1.22.0](https://github.com/juspay/svelte-ui-components/compare/1.22.0..1.21.0) - 26 December 2024

- published version 1.22.0

## [1.21.0](https://github.com/juspay/svelte-ui-components/compare/1.21.0..1.20.0) - 23 December 2024

- published version 1.21.0

-
VERSION: 1.21.0 ([a191afe](https://github.com/juspay/svelte-ui-components/commit/a191afe5bc664c60905613490038094f4bc23c5a))

## [1.20.0](https://github.com/juspay/svelte-ui-components/compare/1.20.0..1.17.0) - 23 December 2024

- published version 1.20.0

-
VERSION: 1.20.0 ([2b3234c](https://github.com/juspay/svelte-ui-components/commit/2b3234c62cb8462ecaa40b1b8d1cc7347553cac2))

## [1.17.0](https://github.com/juspay/svelte-ui-components/compare/1.17.0..1.12.0) - 11 October 2024

- release new version & exposed grid item

## [1.12.0](https://github.com/juspay/svelte-ui-components/compare/1.12.0..1.11.0) - 23 September 2024

- published version 1.12.0

-
- Disable button text if text is empty or null ([4e1202b](https://github.com/juspay/svelte-ui-components/commit/4e1202b7dce14139bd23108f1774f4a7fb1094db))

## [1.11.0](https://github.com/juspay/svelte-ui-components/compare/1.11.0..1.10.0) - 29 August 2024

- publishing version 1.11.0

## [1.10.0](https://github.com/juspay/svelte-ui-components/compare/1.10.0..1.9.0) - 19 June 2024

- releasing version 1.10.0
- added formatting changes

-
BZ:6027: feat: Added support in select component to choose whether to show selected item or not ([1fe8bb6](https://github.com/juspay/svelte-ui-components/commit/1fe8bb6bb3d6ad5f81745c99ebb43e26c0955b09))

## [1.9.0](https://github.com/juspay/svelte-ui-components/compare/1.9.0..1.8.0) - 3 June 2024

- Releasing version 1.9.0
- Updated publish script to force push publish script changes
- Formatted Select.svelte with formatter

## [1.8.0](https://github.com/juspay/svelte-ui-components/compare/1.8.0..1.7.0) - 28 May 2024

- releasing version 1.8.0

## [1.7.0](https://github.com/juspay/svelte-ui-components/compare/1.7.0..1.6.0) - 17 May 2024

- release version 1.7.0

-
Build(deps-dev): bump vite from 4.5.2 to 4.5.3 ([34e0404](https://github.com/juspay/svelte-ui-components/commit/34e0404c7dac3432a93ff205fc84a2621e1433aa))

## [1.6.0](https://github.com/juspay/svelte-ui-components/compare/1.6.0..1.5.0) - 8 May 2024

Bumps [vite](https://github.com/vitejs/vite/tree/HEAD/packages/vite) from 4.5.2 to 4.5.3.
- [Release notes](https://github.com/vitejs/vite/releases)
- [Changelog](https://github.com/vitejs/vite/blob/v4.5.3/packages/vite/CHANGELOG.md)
- [Commits](https://github.com/vitejs/vite/commits/v4.5.3/packages/vite)

---
updated-dependencies:
- dependency-name: vite
dependency-type: direct:development
...

Signed-off-by: dependabot[bot] &lt;support@github.com&gt;

-
Build(deps-dev): bump vite from 4.5.2 to 4.5.3 ([7576ab3](https://github.com/juspay/svelte-ui-components/commit/7576ab32d33d4179b87c51d5b802ef35151370b5))
-
Add css variable for left and right content visibility for list item component ([c084fb2](https://github.com/juspay/svelte-ui-components/commit/c084fb2fa0702a095214c7c2b609743cddde53a1))

## [1.5.0](https://github.com/juspay/svelte-ui-components/compare/1.5.0..1.4.0) - 1 March 2024

- publishing out version 1.5.0

## [1.4.0](https://github.com/juspay/svelte-ui-components/compare/1.4.0..1.3.0) - 1 March 2024

- releasing version 1.4.0 to npm

-
Build(deps-dev): bump vite from 4.5.0 to 4.5.2 ([e45d359](https://github.com/juspay/svelte-ui-components/commit/e45d359f62b979ca47113a705e5a656c16b6e0fd))

## [1.3.0](https://github.com/juspay/svelte-ui-components/compare/1.3.0..1.2.0) - 14 January 2024

- releasing version 1.3.0 with support for fallback images in list item left icon

## [1.2.0](https://github.com/juspay/svelte-ui-components/compare/1.2.0..1.1.0) - 15 December 2023

- releasing version 1.2.0

## [1.1.0](https://github.com/juspay/svelte-ui-components/compare/1.1.0..1.0.0) - 13 December 2023

- releasing version: 1.1.0

##
1.0.0 - 17 November 2023

- added publish script for building & pushing the package to npmjs
