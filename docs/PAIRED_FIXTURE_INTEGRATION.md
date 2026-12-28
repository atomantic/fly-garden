# Paired fixture HTTP integration

Issue #21 extends the [bounded fixture harness](FIXTURE_INTEGRATION.md) from one fly to two
independently admitted flies. It is an **opt-in, fixture-only** run. It creates a disposable
identity store and capacity file, starts the production Fly Garden HTTP server on an ephemeral
loopback port, and supplies two original in-process doubles: a multi-visitor host at the visitor
transport seam and a synthetic language provider. It does not contact PortOS, Eidoverse, a real
language provider or a dataset service, and does not open existing individuals. The harness and
doubles are original code under the repository MIT license; no external asset or dataset is loaded.

```sh
node scripts/run-paired-fixture-integration.js --run > ../paired-fixture-result.json
```

The equivalent npm command is `npm run verify:paired -- --run` with a banner before the JSON. An
omitted `--run` or any other argument exits 2 before a store or listener exists. Exit 0 means the
fixture checks passed; exit 1 means a check, setup or cleanup failed. No exit code establishes
integrated product acceptance. Write the result outside the checkout (as above) or the output file
itself makes the tree dirty and the run diagnostic rather than attributable.

## What the run does

Two fixtures, labelled A and B in the report (their identifiers are never published), run through
these checks in order. Every check is an assertion against the real HTTP routes, the real visitor
bridge, the real registry ownership adapter and the real language gate; only the host and the
provider are doubles.

| Check | What it establishes |
| --- | --- |
| `local-capacity-admits-two-and-refuses-a-third` | A second fixture load is refused at the default resident ceiling of one, admitted after the operator raises it to two, and a third is refused with both residents untouched. Local capacity is a separate setting from host visitor capacity. |
| `shared-pair-pauses-and-separates-before-departure` | A direct visit while coupled is refused before host contact. A complete pair advances 5 ms. A partial batch is refused, the missing input deadline pauses both at that boundary, and the old epoch is refused. Explicit separation preserves both neural snapshots. |
| `home-state-per-individual` | Interleaved controller frames, nectar reservations and checkpoints on both flies. Each fly's exported artifact names only its own individual and session; a frame for A sent to B, and a replayed frame, are refused. |
| `per-individual-language-budgets` | Different call and spend ceilings per fly against a synthetic in-process provider. Each fly spends only its own ceiling and cooldown clock; the aggregate reservation is the sum; an over-ceiling request is refused with the budget reason. |
| `late-provider-reply-keeps-its-recipient` | A request pending for A when A departs is canceled and stays attributed to A; the provider's late text is dropped and appears under neither fly. B stays armed with its budget untouched. |
| `split-location-a-visits-b-home` | A visits while B keeps full home control and steps. The away fly refuses local control and does not step. Pod labels differ per fly. The separated world refuses the old controller batch while A is visiting. |
| `both-visiting-with-distinct-epochs` | Negotiated capacity 2. A duplicate admission of an owned fly is refused. The flies have distinct leases, epochs and runtime sessions. A separate HTTP reader checks the movement traces. Each fly then independently arms an allowlisted interaction and receives an attributed settle acknowledgment. |
| `revocation-of-a-leaves-b-visiting` | A's grant is revoked on the host. A returns paused without a restore; B keeps the same epoch and keeps stepping. |
| `peer-scope-reply-for-a-cannot-command-b`, `stale-epoch-reply-for-a-cannot-command-b` | A host reply for A that carries B's scope, or a prior epoch, is refused without advancing A. B is unaffected and the host records zero requests issued outside any lease's scope. |
| `independent-return-in-both-directions` | A previous Return for A is refused even with a fresh command sequence. B returns while A keeps visiting and stepping, and A then returns from its own fresh grant. |
| `host-wide-disconnect-with-confirmed-cleanup` | Observations fail for every visitor; both return paused, ticks never rewind, sessions and checkpoints are unchanged. |
| `host-wide-unreachable-host-holds-both-paused` | Nothing is reachable, cleanup included. Both stay owned and paused, never claim to be home and refuse local control; when the host returns the retry confirms both. |
| `paired-round-trip-continuity` | An offline replay must match each returned neural trajectory exactly. The run also checks identity, session, lineage, the spent stimulus ledger, exact simulated-time cooldown decay and retained language reservations. |
| `older-host-refuses-second-visitor` | A host that publishes no capacity field is read as one visitor. The second admission is refused before any host request, with the first visit stepping on undisturbed; the second is admitted after the first returns. |
| `saved-paused-reopen-pair` | Both individuals reopen from the store with the same identity and checkpoint, fresh sessions, paused, owned by no visitor, and with no host call. |

## Neural continuity

After home capture the harness explicitly ends optional delivery and saves each paused fixture.
The spent reservation and cooldown remain in force. The double supplies a uniform 8×4 RGB
raster at level 32 for A and 160 for B. B first takes a measured number of independent home
steps. The double counts acknowledged movement and interaction steps separately for each fly.

After return the harness reads both saved heads and both current payloads from the disposable
store. The HTTP history intentionally exposes metadata only. The previous check filtered that
history for payloads and could pass on an empty list. The new check requires the saved head in
that history, verifies the unsupported fields directly in both payloads and keeps all arrays local.
An offline copy of each checkpoint receives its own home step count followed by its host inputs.
Tick, all 32 potentials, firing flags and spike histories must match the returned dynamics with
zero tolerance. This checks continuity against the same deterministic engine. It supplies no
independent biological validation. Tests change the sensory level, identity, step count and
spike history to verify that each mismatch fails.

## FR-36–40 as this run can speak to them

The report carries a `requirements` list. Each requirement is evaluated clause by clause; a clause
no check here can see is `unavailable` with its reason, never inferred. `partial` means every
clause this run can evaluate passed and at least one named clause is unavailable.

| Requirement | Outcome | Passing clauses | Unavailable clauses |
| --- | --- | --- | --- |
| FR-36 profiles | unavailable | none | Only the synthetic fixture is loaded; MaleCNS and BANC profile evidence lives in the model cards and descriptor tests. |
| FR-37 capacity | partial | Configured ceiling admits two and refuses a third without disturbing residents. | Memory headroom is not measured: the admission inputs are fixed synthetic constants. |
| FR-38 isolation | partial | Exact neural replay, identity, session, checkpoint lineage, chemical and stimulus state, late-reply and budget recipients. | RNG and learning isolation: both are unsupported nulls in the fixture checkpoint, so there is nothing to compare. |
| FR-39 coupling | partial | One shared 5 ms barrier, missing-input pause, stale epoch refusal and explicit separation before visiting. | Synthetic rasters cannot establish rendered peer perception or host coupling. |
| FR-40 visitors | partial | Two-at-home, split and two-visiting cases; one revocation or misrouted reply cannot control the other; host-wide disconnect; older-host preservation; independent language budgets. | A rendered host showing two distinct, correctly attributed flies to a second observer. |

## Limits that must travel with the result

- **The host is a double.** It publishes its own capacity and enforces its own leases. This
  validates Fly Garden's bridge, registry and HTTP surface against a two-visitor host contract; it
  says nothing about PortOS or Eidoverse publishing `maxConcurrentVisitors`, rendering a nonhumanoid
  second fly, or routing observations. Those need linked changes in their own repositories.
- **The second observer is an HTTP reader.** It uses the local read-only routes and sees structured
  state, not pixels. No browser, rendered scene or human observer was involved.
- **No browser selection is exercised here.** The server contract behind per-fly controls is that
  language and visitor commands are keyed by their envelope individual, and the server has no
  active-selection input. The browser half — keyboard selection, per-row Visit/Return controls bound
  to their own fly and session, and a provider reply that lands after a selection change staying with
  its initiating fly — is measured separately by `tests/browser/fly-roster.spec.js` with every
  visitor and language route fulfilled on loopback ([record](OBSERVATORY_ACCESSIBILITY.md)); that run
  involves no host, provider, admission or individual and is not part of this report's figures.
- **The provider is a double.** Per-individual budgets were exercised with a deterministic
  in-process provider: no model, network or generated text from a real provider. Chat requests have a
  per-fly one-second cooldown, so the run waits it out before testing the call ceiling, and the
  reported refusal is the budget reason rather than the cooldown.
- **No learning claim follows.** RNG, plasticity, refractory state, delay buffers, embodiment, plasticity gains, eligibility traces, world phase and body pose are
  unsupported nulls in the fixture checkpoint and are listed in the report as not carried. Continuity
  of identity, lineage and chemical bookkeeping is not retained learning, and the preregistered
  learning campaign remains negative ([result](BENIGN_LEARNING_RESULT.md)).
- **No natural behavior or sex-difference claim.** Both flies are the same synthetic fixture with
  engineered sensory inputs and a fixed host pose. Any difference between A's and B's traces is
  not evidence of a population, social or sex-difference effect.
- **Lease expiry is not run.** Leases last 30 seconds and the run ends well before that; time-based
  expiry is covered only by the bridge unit tests.
- **Two flies only.** Nothing here supports a larger population. ID-keyed routing is exercised for
  two, and anything larger needs its own measured evidence.

Quiet outcomes are permitted. The run uses no stimulus escalation and forces no movement to
manufacture a creative result: both artifacts contain valid empty MIDI, SVG and PNG containers and
zero creative events.

## Reading the result

`outcome` applies only to `synthetic-fixture-http-paired-integration`. `integrationAcceptance`
remains `unavailable` even when every check passes. Every result includes the source revision,
dirty-tree status, harness, host-double and dependency-lock hashes, Node version,
platform/architecture and the pinned synthetic dataset identifier. It omits hostnames, temporary
paths, credentials, controller leases, neural arrays, individual and session identifiers, and raw
exception or response text. Artifact hashes include fresh session provenance and wall time, so they
are not golden outputs. `timing.wallMs` is one run's wall time with a 50 ms server scheduler: it is
not a capacity, latency or throughput measurement.

The harness is verified against its own failure modes by `server/fixture-paired-integration.test.js`:
a host that publishes capacity 1, a host that revokes every visitor when one grant is revoked, and a
host whose admission acknowledgment throws each produce a `failed` report at the expected check,
with the affected requirement reported as failed and no exception text published. A separate unit
test feeds the continuity assertion twelve faulty visits (zeroed, re-armed or over-fast cooldowns,
a re-armed effect, a refunded reservation, a cleared ledger entry, a restored or added checkpoint, a
replaced session, rewound clocks, a still-owned fly) and requires each to be rejected. The report
never republishes server response text; refusals appear as fixed harness-owned codes.

## Recorded run

The [recorded result](../research/results/fixture-http-paired-integration.json) used clean revision
`47c4cea` on Node 26.15.1, Darwin arm64. All 16 fixture checks passed in 5.204 seconds of wall time.
The paired interval covered ticks 14–30 for A (16 host steps, 80 simulated ms) and 13–39 for B
(3 independent home steps and 23 host steps, 130 simulated ms). Both replays matched exactly.
Across this interval the double issued nine distinct epochs and counted zero requests outside a
lease's scope. Each fly made one chat request before the late-reply check. A's canceled second
request still counted against its own budget. Both artifacts had zero creative events.

Earlier diagnostic attempts under heavy load failed with HTTP 409 during frame delivery. The
harness now uses acknowledged frame states to avoid redundant reads and submits the independent
camera requests together. The 250 ms input deadline still applies. The successful run does not
establish reliability or sustained performance under load.

FR-36 remains unavailable and FR-37 through FR-40 are partial in this run. See the
[requirement evidence matrix](REQUIREMENT_EVIDENCE.md) for the broader historical inventory and
[observatory accessibility](OBSERVATORY_ACCESSIBILITY.md) for keyboard selection and request attribution.

## Second browser observer

The [paired observer spec](../tests/browser/paired-observer.spec.js) is a separate, opt-in browser
measurement. Run it after installing the locked dependencies and the pinned Chromium shell.

```sh
FLY_GARDEN_BROWSER_PAIR=1 npm run test:browser -- --project=fly-roster --project=paired-observer
```

This command explicitly advances **two disposable synthetic fixtures**. The paired spec starts
a separate loopback server with the production build, a temporary identity store and the
[in-process host double](../scripts/fixture-integration/paired-host-double.js). One page's HTTP
client sends scoped commands. A second browser context opens **Observe visitors together** by
keyboard. No managed host, external credential, provider or full graph participates.

On 2026-12-28 at clean source `4bc058dc644c56ed894f679d3260f9a94a0108e4`, Node 26.15.1,
Playwright 1.63.0 and Chrome Headless Shell 153.0.8010.12 with SwiftShader, the five roster
cases and the paired spec passed in 25.9 seconds. The paired spec took 12.9 seconds including
browser waits. This timing measures one test run and cannot establish population throughput.

| Observation | Result |
| --- | --- |
| Home and split | Opening the view caused zero host calls. A paused admission had its own panel and zero steps. No marker appeared before a frame. |
| Simultaneous visits | The second page displayed distinct IDs and epochs. To expose swaps, the double set movement acknowledgments to fixed x positions −0.25 and +0.25. The SVG markers landed at x 290 and 350 respectively. |
| Interaction | A’s allowlisted settle appeared at x 320 with its object label. B retained its movement label and showed no contact. |
| Read failure and recovery | Interrupting A’s local GET hid A’s marker alone. It reappeared after recovery. The two panels fit their container at 390 px viewport width. |
| Return and re-entry | Returning A removed its panel and left B visible under the same epoch. A’s fresh grant carried no previous marker. Both returned. Three admissions, three leaves, zero active leases and zero requests outside lease scope. |
| Authority | The observing page issued only GETs and requested no capability discovery. |

This adds **local browser** evidence to FR-40. The synthetic acknowledgment positions test
attribution only. No human observed a managed world, no peer sensing was measured and no
natural behavior, sex difference or learning can be inferred. The original HTTP report and
its unavailable managed-host result remain unchanged.

## Remaining managed-host evidence

Issue #21 still needs a supported managed host with owner-approved access for two distinct IDs
in one world. Coordinate the production broker and renderer through
[#9](https://github.com/atomantic/fly-garden/issues/9) and
[#101](https://github.com/atomantic/fly-garden/issues/101), and the baseline through
[#16](https://github.com/atomantic/fly-garden/issues/16). Record the running versions and negotiated
capacity, verify separate rendered presence, actions and returns with a second observer, and keep
credentials and neural data local. The earlier [isolated sequencer run](LIVE_VISITOR_FIXTURE_EVIDENCE.md)
confirmed concurrent presence messages only. RNG and retained learning need an eligible model and
a reviewed protocol before they can be tested. The [negative evaluation](BENIGN_LEARNING_RESULT.md)
executed zero trials.
