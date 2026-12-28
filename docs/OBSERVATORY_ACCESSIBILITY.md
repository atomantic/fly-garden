# Observatory accessibility follow-up

This bounded follow-up advances #3/#29. It does not certify every accessibility requirement or change neural, dataset, recording or embodiment behavior.

- Atlas camera pan now has the same native-button keyboard access as orbit, zoom and fit. Pan moves camera and target together in screen coordinates; zoom respects the existing distance bounds. Failed WebGL disables the camera controls while keeping the searchable table available.
- Group checkboxes keep the camera fixed after the initial fit. Named Whole/Brain/Nerve cord presets and **Fit visible anatomy** explicitly reframe, without interpolation, damping or automatic animation. Camera actions and filters own no simulation authority.
- **Skip spatial controls to searchable cells** moves directly to the search input without changing the application hash route. Choosing a search result or following a connection focuses the exact cell's inspector heading, so replacement of an adjacency list does not strand keyboard focus on the page body. The heading scrolls into view without smooth animation.
- Search, adjacency and checkpoint tables expose named keyboard-focusable scroll regions. Display group and selected-cell state have visible text alternatives, in addition to native control states and coloring. A high-contrast focus outline also follows system forced colors.
- The lab/atlas scope suppresses CSS animation, transitions and smooth scrolling under `prefers-reduced-motion`. The atlas itself is already rendered on demand, without automatic orbit; its optional redraw measurement remains static and explicit.

## Verification

`node --test server/atlas-camera.test.js` tests camera pan geometry, zoom bounds, orbit target preservation and unknown-command rejection with local numerical camera objects. Production build passes. No full graph or worker was loaded or advanced for this task.

`node --test server/reduced-motion.test.js` covers the preference read, its subscription on both MediaQueryList
APIs, the render policy in each state, and that each WebGL view actually consults the policy instead of holding
an unconditional loop. `node --test server/observatory-contrast.test.js` measures the palette. `node --test
server/atlas-context-loss.test.js` covers the drawing-context guard. All 420 tests in `npm test` pass, and the
production build still succeeds.

An isolated browser preview mounted the actual atlas component with two explicitly synthetic rows: one positioned and one missing coordinates. Chrome keyboard interaction followed the skip link, typed an exact ID, tabbed through the scroll region to the result, and used Enter to select it. The accessibility tree confirmed focus on the exact-ID inspector heading, and the screenshot confirmed its visible focus outline and textual selected/group/missing-position labels. The same journey passed with WebGL deliberately unavailable and a requested 390×844 viewport; the browser override was reset afterward. The temporary preview performed no neural-server requests and was removed.

## Scope beyond the atlas

The `observatory-accessible` scope is now applied at the application root in `client/src/main.jsx`, so the
Observatory, Neural map, Encounters, Language, Eidoverse and visitor panels carry the same visible keyboard
focus, forced-colors focus colour and suppression of CSS animation, transition and smooth scrolling that the
atlas and the full-connectome lab already had.

Continuous WebGL repainting is now a decision, not a default. `client/src/reduced-motion.js` reads
`(prefers-reduced-motion: reduce)` once, subscribes to later changes, and returns the single policy every
renderer follows. Under the reduce preference `client/src/Scene.jsx` and `client/src/SharedScene.jsx` hold no
`requestAnimationFrame` loop open and turn orbit damping off; they repaint on an observed state commit, on a
viewer camera interaction and on resize. `client/src/AtlasCanvas.jsx` already repainted only on demand and
keeps damping off unconditionally.

**Honest limitation of that change.** The engineered controller-camera capture in the habitat and shared views
is driven from the same repaint. Under the reduce preference it is not disabled, but it is paced by committed
state (the 500 ms client poll and each accepted frame response) instead of by display refresh. A visual-control
session therefore runs at a lower frame cadence when the viewer has asked for reduced motion. No neural step,
timer or command is started, skipped or accelerated by this; drawing has no runtime authority.

## Measured contrast

`client/src/contrast.js` computes WCAG 2.2 relative luminance and contrast ratios and reads the palette
straight out of `client/src/style.css`, so a later palette edit that regresses contrast fails a test rather
than shipping. `node --test server/observatory-contrast.test.js` asserts 4.5:1 for 47 text pairings across the
sidebar, cards, habitat overlays, tables, alerts, inputs and buttons, and 3:1 for status indicators and
interactive control boundaries.

Four tokens failed and were corrected to the nearest passing value rather than by lowering a threshold:

| Token | Before | After | Measured worst case |
| --- | --- | --- | --- |
| `button` boundary | `#3d5044` (2.16:1 on the page) | `#6a786e` | 3.28:1 on a compound tile |
| `input` boundary | `#435640` (2.18:1 on a card) | `#6a7a67` | 3.33:1 on a compound tile |
| `.language select/textarea/number` boundary | `#45594c` (2.30:1 on a card) | `#6a7a6f` | 3.36:1 on a compound tile |
| `td button[aria-pressed="true"]` | `#526a42` background, inherited `#d8e1d2` text at 4.46:1 | `#86997a` background with `#101c0d` text | 5.73:1 text; 4.83:1 against the unpressed button |

**Negative result, recorded rather than hidden.** Purely decorative separators stay below 3:1 and were not
changed, because WCAG 1.4.11 covers the information needed to identify a control or its state, not ornamental
rules: card outline `#2c4037` 1.68:1, sidebar rule `#24332c` 1.41:1, table row rule `#2c4033` 1.56:1, journal
rule `#263c2e` 1.46:1, adjacency rule `#2b3d2e` 1.49:1, statistic divider `#354937` 1.78:1, notice rules
`#344435` 1.80:1, inspector outline `#344a39` 1.80:1, travel-step rule `#334833` 1.74:1, language fieldset
`#34453c` 1.70:1, compound outline `#3b5140` 2.01:1, pill outline `#40503b` 2.16:1, empty-state and
language-path outlines `#486044` 2.50:1, habitat footer rule `#334b3c` 1.85:1. Anyone who disagrees with that
scope has the numbers here to argue from.

## Browser verification

Run with `npm run test:browser` (Playwright 1.63.0, pinned; deliberately not part of `npm test` and not added
to CI, which has no browser runner). Specs live in `tests/browser/`. The command builds the client, serves it
with `node server/index.js` on loopback port 8792 using its own empty identity directory, and makes no request
off the loopback interface. The default suite starts no simulation. The opt-in resident check
loads a paused fixture. The [paired observer check](PAIRED_FIXTURE_INTEGRATION.md#second-browser-observer)
advances two disposable fixtures on its own server only with `FLY_GARDEN_BROWSER_PAIR=1`.

Executed September 12, 2026 on the local Apple Silicon machine against revision
`eb18466927a7f81f2341004e48bc9b5a87004409` plus this branch, using Chrome Headless Shell 153.0.8010.12
(Playwright `chromium_headless_shell` v1243). 10 passed, 1 skipped by design, 0 failed. The pinned MaleCNS
v1.0 atlas under `data/atlas/` was made readable to the worktree for this run; `data/` remains gitignored.

### Two browsers, and which one produced which figure

The headless shell has **no display and no GPU**: it reports renderer
`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0) (0x0000C0DE)), SwiftShader driver)` and
throttles animation frames. Setting `FLY_GARDEN_CDP_ENDPOINT` now runs the identical specs over the DevTools
Protocol against an already running browser, in an isolated browser context of its own, so the same checks can
be recorded on real hardware. `tests/browser/cdp-browser.js` holds that fixture; unset, the suite launches the
headless shell exactly as before, and CI never sets it. Every spec prints its browser and renderer next to the
figures it records.

The real-GPU re-run was executed September 12, 2026 against Chrome 153.0.8010.36, renderer
`ANGLE (Apple, ANGLE Metal Renderer: Apple M5 Max, Unspecified Version)`,
`WebGL 2.0 (OpenGL ES 3.0 Chromium)`, on the same loopback build. **11 passed, 1 skipped by design, 0 failed**,
the same outcome as headless. Below, headless figures are kept and labelled rather than overwritten, and the
real-GPU figure is stated beside each one.

*Emulation caveat, unchanged by the hardware.* Both runs emulate `prefers-reduced-motion`, `forced-colors` and
the viewport through the browser context rather than the operating system, and both use Playwright's
`Desktop Chrome` descriptor, which overrides the user-agent string to a Windows one. The renderer string is
the real device in both cases; the user-agent is not.

**`prefers-reduced-motion: reduce` emulation.** On the Observatory both renderers reported
`data-orbit-damping="false"` and `data-motion-policy="state-commit control-interaction resize"`, and a probe
wrapping `requestAnimationFrame` before any application code counted **0 callbacks over 1.5 s (0.0/s)**. With
`no-preference` the same page reported `data-orbit-damping="true"`, `data-motion-policy="animation-frame"` and
a live loop: **46.7/s** in the final run, and 6.7/s, 17.3/s and 44.0/s in earlier runs of the same spec. A full orbit drag under the reduce
preference scheduled **0 animation-frame callbacks** and left **0.0/s** afterwards, while the canvas stayed
visible — the view repaints from the control-change event without opening a loop. Computed styles under the
reduce preference were `transition-duration: 0s`, `animation-name: none`, `scroll-behavior: auto`.

*The headless default-motion figure is not a frame-rate measurement.* The headless shell has no display and
throttles animation frames, which is why those recorded runs differ by roughly a factor of seven (6.7, 17.3,
44.0, 45.3, 46.7 and 64.0 across runs of the same spec). The assertion separates "a loop is open" from "no
loop is open"; on the headless shell it does not establish a frame rate.

**Real GPU, same spec.** On Chrome 153.0.8010.36 with the Apple M5 Max Metal renderer the reduce preference
again counted **0 callbacks over 1.5 s (0.0/s)**, and the orbit drag again scheduled **0 animation-frame
callbacks** and left **0.0/s** afterwards, with the canvas still visible — identical to headless, which is the
result that matters, because the claim is that no loop is held open. With `no-preference` the same page
reported **238.7/s, 240.0/s and 240.0/s** across three runs, against 45.3–64.0/s headless on the same day. The
real-hardware figure is stable where the headless one is not, and it is legible: the Observatory mounts **two**
`.scene` renderers, each holding its own `requestAnimationFrame` loop, on a 120 Hz display — two loops at
roughly 120 Hz each. So the real-GPU number is consistent with an unthrottled display refresh, while the
headless number was never a refresh rate at all. It is still not a rendering-performance measurement: it
counts scheduled callbacks, not drawn frames or GPU time.

**Teleport-pod phase tone under reduced motion.** The pod's phase tone is state, not motion, so
`client/src/Scene.jsx` writes the ring emissive colour and intensity on every draw and gates only the
sinusoidal vertical bob on the motion policy. The movement guard from the visitor-phase work is unchanged:
the pod moves only when `motion === true && phase === "visiting"`, never during `admission`, `departing` or
`blocked`, and under the reduce preference it does not move at all. In the recorded run both motion modes
reported the same pod disclosure — `phase: "home"`, tone class `pod-idle`, computed colour
`rgb(142, 163, 148)`, label text `◎ TELEPORT POD HOST BRIDGE NOT CONNECTED POD STILL · NO ACKNOWLEDGED BODY`
— so the phase is legible from text and tone with no animation-frame loop running. `server/reduced-motion.test.js`
additionally asserts that the emissive write is not nested inside the movement branch.

The real-GPU re-run reported byte-identical pod disclosure in both motion modes — `phase: "home"`, tone class
`pod-idle`, computed colour `rgb(142, 163, 148)`, the same label text — so the phase tone does not depend on
the rasterizer either.

*Still not verified, on either browser:* only the `home` phase was observable, because no managed visit was in
progress. Reaching `admission`, `visiting`, `returning` or a fault phase in a browser is not a display setting
that can be emulated: the bridge is off unless `FLY_GARDEN_PORTOS_URL`, `FLY_GARDEN_MANAGED_APP_ID` and a
separately provisioned `mv1_` visitor credential are all configured, and every other phase is entered only by
an explicit admission or departure command that claims an existing fixture individual. Per the agent
instructions the simulation and its lifecycle commands run only on an explicit user action, so no individual
was created and no admission was requested to obtain a more complete result. Those four colours remain
measured numerically instead (6.01:1 to 11.09:1 over the habitat surface), and their rendered tone remains
unverified in a browser.

**`forced-colors: active` emulation.** `matchMedia('(forced-colors: active)')` matched. The first Tab from the
document start landed on the brand link with a real substituted focus ring: `outline-style: solid`,
`outline-width: 3px`, `outline-color: rgba(55, 0, 110, 0.8)`. The Fixture garden, Fixture circuit, Eidoverse
and Nervous system navigation links, the habitat and fixture-circuit image alternatives, the
`DROSOPHILA · ORIGINAL PROCEDURAL MODEL` caption and the lifecycle label `○ PAUSED FIXTURE` were all still
present as text, so the lifecycle state does not depend on colour. The real-GPU re-run reproduced every one of
these values exactly, including the substituted outline colour `rgba(55, 0, 110, 0.8)`: forced-colors
substitution is a compositor and style decision, and it did not change with the rasterizer.

**390×844 viewport.** On both the Observatory and the Nervous system tab `documentElement.scrollWidth` was
**390 px against a 390 px client width**: no horizontal page scrolling. The sidebar collapsed into a
navigation strip laid out entirely above `main` rather than overlapping it. The widest element was a
navigation link ending at 789 px inside the navigation strip, which is a deliberate `overflow-x: auto` region
and does not scroll the page. The Nervous system tab loaded the pinned anatomy at that width, with the search
field visible; the spec also accepts and asserts the honest unavailable alert when `data/` is absent.

**A material difference on real hardware.** The same spec on Chrome 153.0.8010.36 reported
`scrollWidth` **375 px against a 375 px client width**, with `window.innerWidth` still 390 px. That 15 px gap
is a classic non-overlay scrollbar, which a real Chrome on this machine reserves out of the layout viewport
and the headless shell does not. The check itself is unaffected, because it compares `scrollWidth` against
`clientWidth` rather than against the requested viewport, and both browsers agree there is no horizontal page
scrolling. But it means the headless figure of "390 px against 390 px" was measuring a slightly wider layout
than a real browser gives at the same requested viewport, and any future figure quoted in absolute pixels has
to say which browser produced it.

**WebGL context loss.** Recorded in [atlas display evidence](ATLAS_DISPLAY_EVIDENCE.md).

## Panel keyboard and non-colour evidence

Recorded September 13, 2026 against this branch, in two configurations: the pinned Chrome Headless Shell 153.0.8010.12 (SwiftShader) and a real Chrome over the DevTools Protocol reporting `ANGLE (Apple, ANGLE Metal Renderer: Apple M5 Max, Unspecified Version)`, `WebGL 2.0 (OpenGL ES 3.0 Chromium)`. The CDP suite recorded **19 passed, 6 skipped, 0 failed**; the panel project recorded **8 passed** on the headless shell.

*The real browser's version string cannot be read from these logs.* Playwright's `Desktop Chrome` descriptor overrides the user agent, so both configurations report the same Windows UA and the same `Chrome/153.0.8010.12`. The renderer string is the real device in each case; the version is not, and no version is claimed here.

Each figure below comes from pressing Tab from the document start and reading `document.activeElement` and its computed style at every stop. The walk's ceiling is derived from the panel's own position in the focus order, so a panel that cannot be reached fails with a list of missed controls rather than on a timeout. Both browsers produced identical control sets, reached counts and outlines; the counts below therefore stand for both.

| Panel | Enabled controls | Reached by Tab | Preceding stops | Measured focus outline |
| --- | --- | --- | --- | --- |
| Shared fixture population | 3 | 3 of 3 | 22 of 33 in the document | `solid 3px rgb(255, 225, 156)` |
| Managed Eidoverse visitor | 0 | — | — | — |
| Optional telemetry interpreter | 1 | 1 of 1 | 12 of 17 | `solid 3px rgb(255, 225, 156)` |
| Full connectome research lab | 5 | 5 of 5 | 18 of 25 | `solid 3px rgb(255, 225, 156)` |

Every enabled control carried a non-empty accessible name: `Allow per-member rest and partial withdrawal (version 2 barrier)`, `Joint checkpoint`, `Artifact source`, `Evidence window`, `Refresh metadata`, `Exact dataset`, `Create saved, unloaded individual`, `Individual`, `Refresh recording status`.

**State as text, not colour.** Each panel's rendered text was read and asserted. The managed visitor reported `home · HOST BRIDGE NOT CONNECTED · paused` and the language interpreter `No language provider configured; no generated speech available. Provider installation and startup require separate explicit setup.`, both in live regions. The shared population and connectome lab carried no live region in this state; their condition is legible from ordinary panel text.

**A check that asserted nothing, recorded rather than dropped.** The specs also look for controls exposing `aria-pressed`, `aria-current`, `aria-expanded` or `aria-checked` inside each panel. All four panels returned an empty list in every configuration, so that assertion proved nothing here. The shared-population checkbox carries native checked state instead, which is correct, but no claim about non-colour control state follows from this check.

### With one explicitly loaded, paused individual

Per the agent instructions the simulation runs only on an explicit user action, so this run is gated behind `FLY_GARDEN_BROWSER_FIXTURE=1` and skips itself otherwise, CI included. The caretaker authorized this specific run. It issued exactly one `load` and one `unload` against the suite's own identity directory — no start, advance, probe, stimulus, checkpoint or provider call — and the individual was left unloaded afterwards, as the log records.

Individual `bf4ac733-ae7b-48af-a6cc-8d543f73304b` loaded resident and paused, then unloaded. With it resident, on the real-GPU browser:

| Panel | Enabled controls | Reached by Tab | Preceding stops |
| --- | --- | --- | --- |
| Shared fixture population | 4 | 4 of 4 | 28 |
| Managed Eidoverse visitor | 0 | — | — |
| Optional telemetry interpreter | 1 | 1 of 1 | 17 |
| Full connectome research lab | 5 | 5 of 5 | 18 |

The shared population gains exactly one control — the individual's own selection checkbox, named by its ID. The language panel's evidence window gains its session and window text (`0–0 ms · session e17e6d69-7acd-…`) but no new control.

**FR-12's small screen beyond the empty state.** At a requested 390×844 viewport with that individual resident, the Observatory reported `scrollWidth` **375 px against a 375 px client width** with `window.innerWidth` 390 — the same 15 px non-overlay scrollbar gap recorded in #77 — so there is no horizontal page scrolling. The navigation strip stayed entirely above `main`, and the lifecycle was readable as text. The previously recorded 390×844 evidence covered only the paused, no-individual state; this extends it to a resident one.

## Per-fly roster: keyboard selection and late-reply attribution

Issue #21's admin-UI criterion asks for keyboard selection, per-fly controls and provider replies that
stay attributed to their initiating fly after a selection change. `tests/browser/fly-roster.spec.js`
(Playwright project `fly-roster`, run by `npm run test:browser`) measures that in the pinned Chrome
Headless Shell (Chrome 153.0.8010.12, SwiftShader) against the production build on loopback.

**How the second fly exists.** The suite's identity directory holds one individual, and no individual
is created. The spec fulfils `/api/state`, `/api/individuals`, both `/api/individuals/:id` reads
and every `…/visitor` and `…/language` route itself: the second fly's snapshot is the server's own
runtime read with its identity, session and visitor fields rewritten, and `/api/health` is the
server's own response with only `eidoverse.configured` and `eidoverse.individuals` replaced. **No
PortOS host is contacted, no credential is read, no admission is requested, no provider is called and
the simulation stays paused.** This is evidence about the browser path alone and may not be cited as
host, transport, admission or provider evidence.

The original three specs passed in 8.1 seconds. A fourth case now holds the roster on a previous
visit while the individual read reports a replacement grant in the same runtime. The cached Return
shows an alert on the correct row, leaves the selection unchanged and sends zero commands.
On the 2026-12-28 run all four roster specs passed in the full loopback suite (37 passed, six opt-in
skips). An earlier focused attempt under load timed out waiting for the initial rows in two cases.
The suite used its existing deadlines throughout.

At `4bc058d` all five roster cases passed. The fifth interrupted the health read, checked that
the visiting row reported unavailable status and offered no action, and verified that Return
reappeared after recovery. The browser sent zero visitor commands in that case.

| Check | Result |
| --- | --- |
| Roster radios | The selected row alone has `tabindex="0"`; ArrowDown, ArrowDown (wrap), End and Home each moved focus and selection together, and the toolbar select followed every change. |
| Focus indicator on a roster radio reached by keyboard | `solid` 3 px outline, measured on the focused element after Tab / Shift+Tab. |
| Phase as text, per row | Home fly: `HOST BRIDGE NOT CONNECTED · home controller available`; visiting fly: `HOST ACKNOWLEDGED · SCOPED VISITOR BODY HELD · destination garden-world · owned by the bridge`, with the `pod-idle` / `pod-active` tone classes alongside. |
| Per-row Return while the other fly is selected | Posted `home` to the visiting fly's own route with that fly's listed session, visit generation, host epoch and next sequence. The selected fly stayed selected. The row showed `RETURN REQUESTED · REMOTE CLEANUP PENDING` from the reply, and the pod read restarted at once. |
| Per-row Visit while the other fly is selected | `Check worlds` read that row's capabilities, the world select filled with the single approved world, and `Request visit (paused)` posted `admit` with that world to that fly's own route and session; the row showed `ADMISSION REQUESTED · NOT ACKNOWLEDGED` and no arrival wording. Every recorded command's URL individual equalled its envelope individual. |
| Keyboard-only chat | The caretaker message was typed, Tab reached the submit button and Enter submitted it; one `chat` was posted for the first fly, and no other language command was ever issued. |
| Late reply after a selection change | The selection moved to the second fly while the routed provider was still held; that fly's panel named itself as recipient, showed no request and no cancellation was sent. After release, the first fly's interpretation never appeared in the second fly's panel; the roster read `interpreter reply received · kept with this fly` on the first fly's row only; after returning to the first fly by ArrowUp, its panel showed the reply under its own request ID beneath its recipient line, and its reserved call count. |

**Mutation check.** Making the ledger return a held reply for any key rather than the exact
individual/session key made the third spec fail on the second fly's panel showing the first fly's
interpretation; the change was reverted. The pure roster and ledger rules are covered in
`node --test server/fly-roster-state.test.js server/language-reply-ledger.test.js`, and the same file
guards the source contracts the spec depends on, since this suite is not in CI.

The pre-existing panel checks re-ran unchanged on the same build: shared population 4 of 4 controls
after 28 preceding stops, telemetry interpreter 1 of 1 after 15, connectome lab 5 of 5 after 18, the
managed-visitor panel still exposing no enabled control without a configured bridge, and the
Observatory at 390×844 with `scrollWidth` 390 against a 390 px client width.

## What was not verified

- The reduced-motion cadence of an actual engineered controller-camera session is still **not** measured in a
  browser. The individual in the gated run was loaded paused and never advanced, so no controller-camera
  session existed to measure.
- **The managed-visitor panel's own controls remain unmeasured against a configured host bridge.** Without
  one, every control in that panel is correctly disabled and therefore correctly unfocusable. The roster's
  per-fly Visit/Return controls and the panel's keyboard reachability were measured only against routed
  loopback replies, as recorded above; a real bridge, host or admission has not been driven from a keyboard.
- **NFR-4's "chat can be used without a pointer" clause is measured only against a routed provider.** The
  keyboard-only submission above answers the clause for the browser path; no language provider was running,
  so arming from the keyboard against real provider metadata, and a real reply, remain unmeasured.
- The panel specs run only in the default motion and colour configuration. Keyboard reachability of these four
  panels under `prefers-reduced-motion: reduce` or `forced-colors: active` was not separately measured.
- Chromium only, in two configurations: the headless shell and a real Chrome over CDP. No Firefox or WebKit
  run, and no real assistive technology: VoiceOver, NVDA and JAWS were not used, and no automated rule engine
  (axe or equivalent) was run.
- Both preferences were emulated through the browser context, not set in the operating system, in both
  configurations.
- The real-GPU run drove an already running browser over the DevTools Protocol in an isolated context of its
  own. It is one machine and one graphics device; it is not a hardware compatibility survey.
- Reflow, target size, zoom to 400 %, colour-blind simulation and prolonged keyboard-only task walkthroughs
  remain unmeasured. None of this certifies WCAG conformance; it records the specific checks that were run.
