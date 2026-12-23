# pulse · a local performance agent

A runnable, visual performance-agent lab. A real storefront slows down, real telemetry crosses a sustained p95 threshold, and **Codex app-server** investigates and edits an isolated application worktree. A deterministic controller—not the model—tests a separate candidate and optionally publishes a draft GitHub PR.

Everything except Codex inference and optional GitHub operations runs on your Mac. No hosted observability, daemon installation, OS scheduler, or cloud job.

## Quick start

Requirements:

- Apple Silicon Mac, **OrbStack or Colima** (Docker runtime); Docker CLI with the `docker compose` plugin (v2 or newer).
- Node.js 24–26 and npm; Git; optional Google Chrome 149+ in `/Applications` for browser evidence. The default mode works with remote debugging disabled.
- **Codex CLI 0.155.1 or newer**, authenticated with `codex login`. The checked-in protocol schemas document the baseline version used to build this project.
- Optional GitHub CLI `gh`, authenticated with `gh auth login`, and an explicitly configured application repository.
- Allow memory for the container stack plus native Node and Chrome processes; the Colima setup below allocates 6 GiB to its VM. Initial image downloads require internet.

### Choose a container runtime

**OrbStack (default)**: [Install OrbStack](https://docs.orbstack.dev/install), open it, and finish its setup. Check that its Docker engine and Compose plugin are available:

```sh
docker --context orbstack info
docker --context orbstack compose version
```

The demo defaults to `dockerContext: "orbstack"`; no local configuration is needed.

**Colima**: [Install Colima and the Docker tools](https://colima.run/docs/installation/). With Homebrew:

```sh
brew install colima docker docker-compose
colima start --runtime docker --cpus 4 --memory 6
docker --context colima info
docker --context colima compose version
```

If Docker cannot find `compose`, follow the [Homebrew plugin configuration instructions](https://formulae.brew.sh/formula/docker-compose) to add Homebrew's CLI plugin directory to your existing `~/.docker/config.json`. Preserve any existing settings. Start with 4 CPUs and 6 GiB of VM memory for this demo, leaving additional host memory for Node and Chrome.

From the checked-out project directory, create the ignored local configuration:

```sh
cd perf-agent
cp -n config/local.example.json config/local.json
```

Edit `config/local.json` and set `"dockerContext": "colima"`. For a named Colima profile, use its exact context from `docker context ls`, such as `colima-demo`. Keep the checkout under your home directory, which Colima shares by default, or configure a Colima mount for its location. The collector uses `host.docker.internal` to scrape the native Mac app; retain Colima's default mapping for that hostname.

Both runtimes work through the configured Docker context without an environment override. Every Docker command uses that explicit context; changing the global Docker context does not change the demo's selection. To switch engines, run `npm run demo:stop` **before** changing `dockerContext`, then start the other engine. Images and database/telemetry volumes are separate per engine; local investigation state and evidence remain in `.local`.

### Install and launch

From `perf-agent/`, with either runtime running:

```sh
npm ci
codex login
npm run demo:preflight
npm run demo
```

The full workflow has been verified on OrbStack. Colima is accepted by the launcher and uses the same Compose stack, but has not yet received an end-to-end verification run. The launcher still requires macOS; Linux and Windows need platform-specific changes.

The command checks prerequisites and port ownership, prepares an independent local application repository, builds the dashboard, starts the project’s Compose services and local processes, waits for readiness, and opens an authenticated dashboard URL. Leave that terminal running.

On **Overview**, choose a **Model**, **Reasoning effort**, and **Speed** under **Codex settings**, then click **Apply**. Choices come from the local Codex app-server. Changing models resets effort and speed to their defaults. Fast can increase usage. Settings apply to both investigation and fixing, lock during an unresolved incident, and survive controller restarts until you reset the demo.

1. Click **Start Traffic**. Wait for a healthy, sufficiently sampled p95.
2. Click **Deploy Regression**. The blue **Regression deployed** marker shows when code changed. The orange **Incident opened** marker shows when p95 stayed above the threshold long enough for Codex to start. Hover over the plot or focus it and use the arrow keys to inspect a sample.
3. Open **Investigation** for Codex tool events, logs, traces and any available browser captures.
4. Open **Fix & Verification** for the patch and baseline/candidate measurements.
5. After independent validation, click **Deploy Candidate Locally**. Recovery is confirmed only after fresh deployed-app measurements cross the recovery band for the configured duration.

For presentations, finish a rehearsal, open **Saved runs**, enter a name and click **Save Run**. Open the saved run in a separate tab, then reset the live demo and start a fresh run. The saved tab has its own bookmarkable URL and stays fixed while the live tab runs. Snapshots retain the displayed chart and settings, full agent/tool event history, diagnosis, patch, verification results, and copies of evidence files across resets and controller restarts. Saving is available once the workflow and controls finish, including blocked outcomes; it does not imply a successful fix. Saved views are read-only, with live telemetry queries and deployment controls disabled. The local controller must be running to reopen them; after a restart, authorize the browser with the new launch link first.

To remove a snapshot, open **Saved runs** on the live dashboard, click **Delete** beside the run, and confirm. This removes the saved run and its evidence copies. The live investigation, other snapshots, and previous database archives stay intact.

The controller never switches off traffic, loosens tests, raises thresholds, or disables telemetry to validate a fix. Threshold editing is locked while an incident is unresolved.

```sh
npm run demo:stop    # stop only owned processes/containers; retain results and volumes
npm run demo:reset   # healthy baseline; archive incident state; preserve all source edits/worktrees
```

Ctrl+C performs the same owned-process cleanup as stop. Offline reset removes **only** this Compose project's database/telemetry volumes and clears its active SQLite state after archiving it. The read-only application fixture is recreated on the next start. Online reset transactionally reseeds the owned database fixture, retains telemetry history, deploys a fresh healthy instance, clears the dashboard’s active incident state, and archives previous state. It does not remove application worktrees, local branches, PRs, or remote branches. Application evidence under `.local/results/` is preserved. Reset requires an explicit click/command; it is never performed on startup.

## Independent validation

**Codex edits one Git worktree. The controller tests two separate snapshots.** A worktree is a folder where Codex can edit the app on a branch created for this incident. The controller checks the changes, commits the patch and starts two Node processes on your Mac.

- The **baseline** runs the slow commit that triggered the incident.
- The **candidate** runs that same code with the proposed fix.

Both read the same PostgreSQL data in Docker. The monitored storefront on port 4100 keeps serving traffic while the controller tests the two copies.

```mermaid
flowchart TD
  accTitle: How the controller tests a proposed fix
  accDescr: Codex edits one worktree. The controller launches separate baseline and candidate snapshots. Both must pass search checks before the controller compares latency. A failed check blocks deployment. After a pass you can deploy locally and monitor recovery.
  A["Slow storefront commit"] -->|Create one Git worktree| W["Codex edits search.mjs<br/>in the incident worktree"]
  W -->|Controller checks the diff| P["Patched commit"]
  subgraph Test["Test copies on the Mac"]
    B["Baseline · port 4102<br/>Node · slow revision"]
    C["Candidate · port 4101<br/>Node · patched revision"]
  end
  A -->|Export original snapshot| B
  P -->|Export patched snapshot| C
  B --> Q["Run six search cases<br/>on each version"]
  C --> Q
  Q -->|Pass| R["Compare client p95 in<br/>alternating HTTP runs"]
  Q -->|Fail| X["Blocked<br/>Storefront unchanged"]
  R -->|Fail| X
  R -->|Pass| V["PR Ready<br/>Review the evidence"]
  V -->|You deploy locally| M["Check server p95 on<br/>the new deployment · 4100"]
```

### What gets isolated

The controller keeps these folders under `perf-agent/.local/` on your Mac. It limits Codex writes to the worktree.

| Folder                      | Purpose                                                                                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `application/`              | The demo app's own Git repository holds the original and patched commits.                                                                          |
| `worktrees/<incident-id>/`  | Codex edits `src/search.mjs` here. The [controller](src/controller.ts), its tests, the data and the benchmark settings stay outside this folder.   |
| `releases/<deployment-id>/` | The [launcher](src/system.ts) extracts each commit with `git archive` into its own directory. It checks each process’s deployment ID at `/health`. |

The controller accepts only a change to `src/search.mjs`. It rejects symlinks at that path and untracked files that Git does not ignore. Later edits to the worktree leave the running snapshots unchanged.

**What stays shared?** All three app processes share the Mac and a read-only catalog of 48 products. The database adds a 12 ms delay to each warehouse stock query. Other activity on the Mac can affect timings. The candidate runs with host access, so use trusted code.

### What counts as a pass

The controller checks both versions with six searches covering empty, matching, no-match, lowercase and SQL-like inputs. It then measures `/api/products` over HTTP **one version at a time**. With the [demo defaults](config/demo.json), it tests the baseline first in rounds 1 and 3 and the candidate first in round 2. Each version gets an 8-second warm-up before each 20-second measurement at 8 requests per second.

| Check       | Required result with the default settings                                                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Correctness | Both versions return HTTP 200 and exactly the expected products, order and fields for all six searches. The controller builds the expected results independently. |
| Load        | Each measurement completes at least 144 of 160 planned requests (90%), with zero errors and zero skipped requests.                                                |
| Speed       | Candidate p95 is at least 30% lower overall and **more than 15% lower in every round** compared with the baseline.                                                |

The [benchmark](src/benchmark.ts) times requests from the client, including reading the response. It calculates **client p95** from the combined latency histogram for each version. One weak round can block a patch even if the overall speedup looks good. Open **Full methodology and results** in **Fix & Verification** or read `.local/results/<incident-id>/benchmark.json` for the measurements.

**PR Ready** means the local checks passed, even if GitHub is off or publishing failed. The controller prepares `PR.md` alongside the results. You can review it under **PR evidence** before deploying.

**Recovery** requires new **server p95** measurements after you deploy. For example, a drop from 500 ms to 300 ms in every benchmark round would pass the speed check. If the deployed storefront then reports 300 ms, it is still above the default alert threshold of 180 ms. The [monitor](src/monitor.ts) needs fresh readings below 126 ms for 20 seconds to confirm recovery.

## Architecture

```mermaid
flowchart TD
  accTitle: Where the storefront, controller and supporting services run
  accDescr: On the Mac, the controller sends traffic to a deployed storefront and starts Codex to edit a separate Git worktree. Docker runs PostgreSQL and the telemetry services. The controller reads latency and Codex queries telemetry through a read-only tool.
  subgraph Mac["On your Mac"]
    UI["Dashboard · 4310"] --> C["Controller + SQLite"]
    C -->|Sends traffic| A["Storefront · 4100<br/>Deployed snapshot"]
    C -->|Starts| R["Codex app-server"]
    R -->|Edits| W["Git worktree<br/>One per incident"]
    R --> T["Read-only MCP"]
  end
  subgraph Docker["Docker"]
    DB[("PostgreSQL")]
    O["OpenTelemetry + Grafana<br/>Prometheus · Loki · Tempo"]
  end
  A -->|SQL| DB
  A ---->|Telemetry| O
  T -->|Reads| O
  C -->|Checks p95| O
```

The controller monitors the storefront and starts an investigation when latency stays high. Codex queries metrics, logs and traces through a read-only Model Context Protocol (MCP) server. With Chrome enabled, it can also inspect the storefront and Grafana (port 3001). The [validation diagram](#independent-validation) shows the two extra Node processes that the controller starts to test the patch.

### Monitoring semantics

The monitor and dashboard use `src/metrics.ts` together:

```promql
histogram_quantile(0.95,
  sum by (le) (rate(storefront_request_duration_seconds_bucket{
    service="storefront", route="/api/products", deployment="<current>"
  }[30s])))
```

This aggregates histogram buckets before computing p95. Request rate and sample count use the same route, service, deployment and window. Window sample counts use Prometheus `increase` extrapolation and are displayed as estimates. Server errors are HTTP 5xx over the same request count. Exporter wall-clock heartbeat freshness prevents old points appearing healthy. Low traffic is **insufficient**, stale/failed telemetry is **unavailable**, and both interrupt the sustained-breach timer. Equality with the threshold does not alert. New deployments get new IDs and new windows. Missing polling intervals break sustained evaluation.

The demo defaults are 180ms threshold, 30s window, 20s sustained breach, minimum 50 requests, 12s freshness, recovery below 70% of threshold for 20s, then 60s cooldown. Only one unresolved incident is allowed. Deployment uniqueness and persisted incident/thread IDs prevent duplicate investigations.

```sh
cp -n config/local.example.json config/local.json
# Edit ignored config/local.json as needed.
PERF_PROFILE=monitor npm run demo  # 5-minute window and slower sustained/cooldown settings
```

Grafana's provisioned dashboard exposes `window` (30s/300s) and deployment selectors. Its queries use the same histogram definition; select the corresponding profile window. The main dashboard always uses the active controller window. Detailed configuration is validated by `src/config.ts`.

### Investigation modes

Most Macs can use the default. Keep managed browser policies in place. All modes require successful metrics, structured logs, trace search and trace detail reads before editing. The same independent correctness and performance tests run in every mode.

| `investigationMode` | Behavior                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `"auto"` (default)  | Uses Chrome when available. Falls back to telemetry and source code if Chrome is missing, too old or unable to open a debugging session. |
| `"telemetry-only"`  | Skips every Chrome check and omits Chrome MCP from both agent turns.                                                                     |
| `"browser"`         | Requires Chrome 149+ and a working debugging connection. A browser prerequisite failure stops preflight.                                 |

**Upgrading an existing checkout** — If `config/local.json` explicitly sets `"investigationMode": "browser"`, change that value to `"auto"` or remove the property to use automatic selection. Keep the other local settings. Restart the demo after configuration changes.

`npm run demo:preflight` and `npm run demo` both report the selected mode. **Reset Demo** checks Chrome availability again in auto mode, so the next run can pick up a change without restarting the controller. If the Mac reports that remote debugging is disabled, preflight skips the browser launch. Otherwise it checks the Chrome version and calls `list_pages` through the pinned Chrome DevTools MCP in a temporary headless profile. This tests the actual connection without navigating or accessing your personal browser session.

With browser evidence enabled, the controller requires visits to the storefront and Grafana, search interaction, network inspection, a screenshot and a completed browser performance trace. In auto mode, an observed Chrome MCP startup or connection failure during investigation also allows telemetry-only diagnosis on the same incident and thread. Skipping required steps, missing telemetry or requesting extra permissions still blocks the workflow. The dashboard, incident history and generated PR evidence identify the mode and any fallback reason. Ordinary browser access to the dashboard, storefront and Grafana works without remote debugging.

### Codex boundary and lifecycle

- `initialize` is acknowledged before `initialized`; JSONL request IDs match responses. Public notifications stream into SQLite and the dashboard.
- One thread/worktree per incident. Investigation and editing are separate schema-constrained turns on that thread. No reasoning items or hidden chain-of-thought are displayed or persisted in dashboard events.
- Chrome DevTools MCP is pinned, uses a separate headless profile per incident, allows only local app/candidate/Grafana URLs, and disables usage statistics and CrUX queries. It supplies browser interaction, network inspection, screenshots and performance traces. No desktop-app computer-use tools are assumed. Coordinate-based screenshot control is an optional Chrome MCP `--experimental-vision` extension, not required by this demo.
- A separate read-only MCP provides PromQL, LogQL and Tempo search/trace reads. Telemetry tool success is always required before the editing phase; browser evidence is additionally required when the selected mode is `browser`.
- The app-server runs with a dedicated ignored Codex home. A local symlink reuses the existing `~/.codex/auth.json`; user-wide MCP/plugin settings are not imported. Model can be configured, or the authenticated app-server default is used.
- The turn sandbox permits application-worktree writes only, excludes temporary write roots, and disables shell network access. MCP services are separately configured by the controller. The application agent is instructed not to inspect other repositories/history or operate orchestration.
- The configured allowlist of local browser tools is pre-authorized; telemetry tools are annotated read-only. Requests for additional permission escalation are **declined**, recorded, and move the incident to Blocked; there is no automatic full-access approval. Unknown server requests receive an error. Cancellation uses `turn/interrupt`, then shuts down the owned app-server.
- Default limits: 15 minutes and maximum two workflow attempts. Token usage is recorded and displayed without a token budget cap. A timer interrupts investigation turns that exceed the time budget.
- Restarts preserve unfinished work and show Blocked. **Retry same incident** resumes the saved phase/thread. A thread-start intent with no recoverable ID blocks rather than risk duplicate model work. No automatic replay of uncertain side effects. Reset starts a new incident instead of silently reusing a failed one.

## Configure a separate GitHub application repository

The framework never publishes to the surrounding research/framework repository. It initializes `.local/application` as an independent Git repository containing only the bundled app, with `main` (healthy) and `demo-regression` (affected). Local workflow works without GitHub; the dashboard shows **publishing unconfigured** and saves a branch plus `.local/results/<incident>/PR.md`.

Create or choose a **dedicated empty application repository yourself**, with your preferred visibility. No repository is created automatically. Then:

```sh
npm run demo:setup
# Replace OWNER/REPO with your explicitly chosen application target.
git -C .local/application remote add demo-target git@github.com:OWNER/REPO.git
git -C .local/application push demo-target main demo-regression
cp -n config/local.example.json config/local.json
# Set targetRemote to git@github.com:OWNER/REPO.git and targetBase to demo-regression.
gh auth status
npm run demo
```

The target base must exactly match the affected revision, preventing unrelated PRs. Publishing pushes the incident's unique `codex/perf-…` branch without force, looks up any existing PR before creation, then uses `gh pr create --draft`. Retrying checks existing PR state instead of duplicating it. The PR contains symptom/revision, diagnosis, evidence references, changes, correctness checks, methodology, measurements and uncertainties. Sensitive raw screenshots/traces are retained locally, not automatically uploaded. No merging or remote deployment occurs.

## Files and security

- `demo-app/`: standalone bundled application; copied into its own Git repository at setup.
- `src/`: controller, app-server client, monitoring, telemetry MCP, benchmarks, lifecycle.
- `web/`: Svelte/TypeScript dashboard; no CDN fonts/scripts or hosted dependencies at runtime.
- `scenario/`, `fixtures/`, `config/`, `grafana/`: controller-owned, versioned inputs.
- `.local/`: ignored SQLite state, Codex credentials link, profiles, worktrees, releases, logs and evidence. Do not publish this directory.
- `docs/protocol/`: selected schema files generated from the installed Codex CLI 0.155.1.

The dashboard binds to loopback and requires a launch token, exchanged for an HttpOnly SameSite cookie. Browser-agent profiles have no dashboard token. Compose database/telemetry ports bind to loopback. The storefront listens on all host interfaces so the container collector can scrape it; use this synthetic demo on a trusted local network. PostgreSQL credentials are disposable fixture-only values; the app role has SELECT-only access. Use normal `codex login` and `gh auth login`; never put tokens in source/config or commit `.local`.

This is a local demonstration boundary, not a hardened multi-tenant sandbox: MCP processes run with host-user permissions, and candidate application code executes locally. Review changes before adapting this to untrusted repositories or real data. Artifacts may contain source or request data. Inference sends selected evidence to OpenAI.

## Verification

```sh
npm test               # alert, histogram, SQLite, transition and protocol tests
npm run check          # TypeScript + Svelte checks
npm run build
npm run test:protocol  # actual installed app-server initialization/auth/model-list, no model turn
npm run test:e2e       # while demo is running; explicitly resets demo, then real full workflow
```

The end-to-end runner produces `.local/results/e2e.json` only after healthy traffic, a sustained breach, exactly one real investigation, a validated patch and measured deployment recovery. It reports publishing status honestly. It does not fabricate agent events or a PR URL. See [verification record](docs/VERIFICATION.md) for what was actually exercised on the implementation machine.

## Presenter and troubleshooting

See [the 5-step presenter script](docs/PRESENTER.md), [troubleshooting](docs/TROUBLESHOOTING.md), and [sources / dependency pins](docs/SOURCES.md).

## Connect another application

The app-server, SQLite workflow, monitoring and publishing modules are separate from the bundled app. To supply another app, implement a trusted adapter for repository setup and immutable baseline/candidate launch (`src/system.ts`), expected correctness and load requests (`src/benchmark.ts`), editable-path policy (`src/controller.ts`), and metric filters (`src/metrics.ts`). Supply your deployment identifiers and equivalent reproducible fixtures. Configure a separate GitHub remote/base. Do not just point this demo at a production repository: its catalog tests and deployment adapter are intentionally specific to the included storefront.

Current limitations: one app, one route, one active incident; no multi-controller failover or fully automatic crash resume; short local benchmarks are noisy and can block; model diagnosis and patches are not guaranteed; a model may decline or need permission outside the narrow sandbox. Results survive clean shutdown. Abrupt host/process failure can leave child processes needing manual ownership inspection (see troubleshooting). The app-server API is experimental; upgrades require regenerated schemas and protocol/runtime verification.
