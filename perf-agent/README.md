# pulse · a local performance agent

Deploy a regression in a local storefront and watch Codex investigate slow product searches. Codex follows metrics, logs and traces to the code and proposes a patch. A separate controller checks that the patch still returns the right products and measures the speedup. **You decide when to deploy the fix locally.**

[Run the demo](#quick-start) · [How validation works](#independent-validation) · [Architecture](#architecture) · [Presenter script](docs/PRESENTER.md) · [Troubleshooting](docs/TROUBLESHOOTING.md)

In [one recorded run](docs/VERIFICATION.md), a trace showed a product query followed by 24 separate inventory queries. Codex batched the inventory lookups. Both versions passed all six search checks, and **estimated p95 latency fell from 490.7 ms to 45.3 ms**. The benchmark uses a histogram of response times to estimate the 95th percentile (p95). Results vary with the patch and local load.

## Quick start

On an Apple Silicon Mac, install Git, Node.js 24–26, npm, Codex CLI 0.155.1 or newer, and the Docker CLI with Compose v2 or newer. Start [OrbStack](https://docs.orbstack.dev/install) (the tested default) or [configure Colima](#choose-a-container-runtime) first.

The demo runs locally and sends selected evidence to OpenAI for Codex inference. Use a trusted network because the storefront listens on all host interfaces. [Chrome](#investigation-modes) and [GitHub publishing](#configure-a-separate-github-application-repository) are optional.

From the repository root, enter `perf-agent/`. Run all subsequent commands from there.

```sh
cd perf-agent
npm ci
codex login
npm run demo:preflight
npm run demo
```

Leave the terminal open. The launcher prepares a separate Git repository for the bundled app, starts the services and opens the dashboard. The first launch can take a few minutes to download images.

If the dashboard doesn't appear, check the terminal.

- **If the demo is still running**, open the private launch URL printed in that terminal.
- **If the macOS `open` command fails**, the launcher stops the demo. Run `PERF_NO_OPEN=1 npm run demo` to skip automatic browser launch, then open the **new** URL.

### Run your first incident

1. **Start Traffic** on **Overview**. Wait for the p95 latency card to say **Within threshold**. The first few samples may show **Insufficient data**.
2. Click **Deploy Regression**. The blue **Regression deployed** marker shows when the code changed. With the defaults, the orange **Incident opened** marker appears after server p95 stays above 180 ms for 20 seconds with enough fresh samples.
3. Open **Investigation**. Follow the tool calls and look for repeated database queries in a request trace. Compare what you see with the diagnosis.
4. Open **Fix & Verification**. Review the patch and compare **Affected baseline** with **Candidate**. The benchmark alone takes about three minutes. If you see **Blocked**, read the error in **Investigation** before [retrying](docs/TROUBLESHOOTING.md).
5. When the status reaches **PR Ready** and the button becomes available, click **Deploy Candidate Locally**. Keep traffic running. With the defaults, server p95 must stay below 126 ms for 20 seconds. Look for **Fresh monitored measurements confirm local recovery** in **Fix & Verification**.

To repeat the demo, [save the run](#save-stop-or-reset-a-run) if you want to revisit its dashboard, then click **Reset Demo** on **Overview**. To stop, press **Ctrl+C** in the terminal.

<details>
<summary>Optional model and chart controls</summary>

Before deploying the regression, select **Model**, **Reasoning effort** and **Speed** in **Codex settings** on Overview, then click **Apply**. The local Codex app-server supplies the choices. Changing models resets effort and speed to their defaults. Fast can increase usage. Settings apply to investigation and fixing, lock during an unresolved incident and survive restarts until reset.

Hover over the chart or focus it and use the arrow keys to inspect a sample.

</details>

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

The [benchmark](src/benchmark.ts) times requests from the client, including reading the response. It combines each version's histogram buckets across rounds and [interpolates](src/metrics.ts) to estimate **client p95**. One weak round can block a patch even if the overall speedup looks good. Open **Full methodology and results** in **Fix & Verification** or read `.local/results/<incident-id>/benchmark.json` for the measurements.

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

## Setup and configuration

[Container runtime](#choose-a-container-runtime) · [Alert and recovery settings](#monitoring-semantics) · [Browser options](#investigation-modes) · [Saved runs and reset](#save-stop-or-reset-a-run) · [Draft PRs](#configure-a-separate-github-application-repository)

### Choose a container runtime

Run the commands below from `perf-agent/`.

**OrbStack (default).** [Install OrbStack](https://docs.orbstack.dev/install), open it and finish setup. Check the Docker engine and Compose plugin.

```sh
docker --context orbstack info
docker --context orbstack compose version
```

The default Docker context is `orbstack`. Once both commands succeed, continue with `npm ci` in the [quick start](#quick-start).

**Colima.** The launcher supports Colima, but only OrbStack has a [verified end-to-end run](docs/VERIFICATION.md). Follow the [installation guide](https://colima.run/docs/installation/) or use Homebrew.

```sh
brew install colima docker docker-compose
colima start --runtime docker --cpus 4 --memory 6
docker --context colima info
docker --context colima compose version
```

If Docker cannot find `compose`, follow the [Homebrew plugin configuration instructions](https://formulae.brew.sh/formula/docker-compose) to add Homebrew's CLI plugin directory to your existing `~/.docker/config.json`. Preserve any existing settings. The VM uses 4 CPUs and 6 GiB of memory. Allow extra host memory for Node and Chrome.

For Colima, create the ignored local configuration file.

```sh
cp -n config/local.example.json config/local.json
```

Edit `config/local.json` and set `"dockerContext": "colima"`. For a named Colima profile, use its exact context from `docker context ls`, such as `colima-demo`. Keep the checkout under your home directory, which Colima shares by default, or configure a Colima mount for its location. The collector uses `host.docker.internal` to scrape the native Mac app. Retain Colima's default mapping for that hostname.

Continue with `npm ci` in the [quick start](#quick-start).

**Switching engines.** The demo always uses the configured context, even if you change the global Docker context. To switch engines, run `npm run demo:stop` **before** changing `dockerContext`, then start the other engine. Images and database/telemetry volumes are separate per engine. Local investigation state and evidence remain in `.local`.

### Monitoring semantics

With the [demo profile](config/demo.json), the controller checks telemetry for the deployed storefront’s `/api/products` route every 3 seconds. Each deployment starts a new measurement window.

| Signal      | Default behavior                                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------------------------------- |
| Enough data | At least 50 estimated requests in the last 30 seconds and a heartbeat no older than 12 seconds.                      |
| Incident    | Server p95 stays strictly above 180 ms for 20 seconds. Only one incident can be open at a time.                      |
| Recovery    | After deployment, server p95 stays below 70% of the threshold (126 ms) for 20 seconds. A 60-second cooldown follows. |

**Insufficient data** or **Telemetry unavailable** resets both timers. A gap longer than 2.5 polling intervals also resets them. Threshold editing is locked during an unresolved incident.

<details>
<summary>Inspect the Prometheus query and change the monitoring window</summary>

The monitor and dashboard use [the same query](src/metrics.ts). Replace `<current>` with the active deployment ID.

```promql
histogram_quantile(0.95,
  sum by (le) (rate(storefront_request_duration_seconds_bucket{
    service="storefront", route="/api/products", deployment="<current>"
  }[30s])))
```

The query combines histogram buckets before computing p95. The dashboard uses the same filters and window for request rate, estimated request count (Prometheus `increase`) and the fraction of requests returning HTTP 5xx.

For a five-minute window and longer alert and recovery periods, stop the demo and start it with the [monitor profile](config/monitor.json).

```sh
PERF_PROFILE=monitor npm run demo
```

In Grafana, select the current deployment and the matching `window` (30s or 300s). The main dashboard uses the controller's window automatically.

</details>

### Investigation modes

Every investigation needs metrics, structured logs, a trace search and the details of a trace before the controller allows a fix. Chrome 149+ in `/Applications` can provide extra evidence. All modes use the same correctness and performance checks.

| `investigationMode` | Behavior                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `"auto"` (default)  | Uses Chrome when available. Falls back to telemetry and source code if Chrome is missing, too old or unable to open a debugging session. |
| `"telemetry-only"`  | Skips all Chrome checks and leaves browser tools out of both Codex turns.                                                                |
| `"browser"`         | Requires Chrome and a working debugging connection. A failed browser check stops preflight.                                              |

To change modes, run `cp -n config/local.example.json config/local.json`, edit `investigationMode` in `config/local.json` and restart. If an older checkout specifies `"browser"`, switch to `"auto"` to allow fallback. Keep managed browser policies in place.

Local settings override the [profile defaults](src/config.ts). Dashboard settings saved for the threshold or model take precedence until reset. Both `npm run demo:preflight` and `npm run demo` report the selected mode.

<details>
<summary>How Chrome checks and fallback work</summary>

In auto mode, **Reset Demo** checks browser availability again. If macOS reports that remote debugging is disabled, the controller skips the browser launch. Otherwise, for a compatible Chrome version it calls `list_pages` through Chrome DevTools MCP in a temporary headless profile. This checks the connection without using your personal session.

With browser evidence enabled, Codex visits the storefront and Grafana, exercises search, inspects network requests, takes a screenshot and records a performance trace. In auto mode, an observed Chrome startup or connection failure during investigation allows Codex to continue on the same thread using telemetry. Missing required evidence or requesting extra permissions still blocks the workflow. The dashboard and PR evidence show the selected mode and any fallback reason.

</details>

## Save, stop or reset a run

- **Save a rehearsal.** Once the workflow and controls finish, open **Saved runs**, enter a name and click **Save Run**. You can save blocked outcomes too. Open the snapshot in another tab to compare it with a fresh run. It retains the chart, settings, agent events, diagnosis, patch, measurements and evidence copies across resets and restarts.
- **Reopen or delete a snapshot.** Bookmark its read-only URL. The local controller must be running. After restarting, authorize your browser with the new launch link first. Live queries and deployment controls are disabled in snapshots. **Delete** on the live dashboard removes only the selected snapshot and its evidence copies after confirmation.
- **Stop.** Ctrl+C or `npm run demo:stop` stops owned processes and containers while preserving results and volumes.
- **Reset.** Use **Reset Demo** or `npm run demo:reset` to archive active state and start over. Online reset reseeds the fixture and deploys a healthy instance while retaining telemetry history. Offline reset removes this Compose project's database and telemetry volumes. The fixture returns at next launch. Both preserve worktrees, branches, PRs and `.local/results/`. Startup never resets the demo automatically.

## Configure a separate GitHub application repository

By default, the demo keeps the patch and PR body local. Configure a target only if you want the controller to **publish a draft PR automatically after validation**. The demo never merges a PR or deploys remotely.

1. Create a **dedicated empty GitHub repository** for the bundled application. Install the GitHub CLI and run `gh auth login`. The example below assumes GitHub SSH access.
2. Replace `OWNER/REPO` with that repository. From `perf-agent/`, publish the healthy and affected branches of the demo app.

   ```sh
   npm run demo:setup
   git -C .local/application remote add demo-target git@github.com:OWNER/REPO.git
   git -C .local/application push demo-target main demo-regression
   cp -n config/local.example.json config/local.json
   ```

3. Edit `config/local.json`. Set `targetRemote` to the exact URL used for `demo-target` and `targetBase` to `demo-regression`. Keep your other local settings.
4. Check `gh auth status`, then start or restart the demo with `npm run demo`.

The [publisher](src/publish.ts) verifies that the remote base matches the affected commit. It checks for an existing draft before pushing the validated commit on the incident's `codex/perf-…` branch. If publishing fails, use **Retry publishing** in **Fix & Verification**. The PR includes the diagnosis, patch summary, measurements and uncertainties. The publisher does not attach raw screenshots or traces.

## Files and security

| Location                                                                                 | Contents                                                                                       |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [demo-app/](demo-app/)                                                                   | Bundled storefront copied into its own repository during setup                                 |
| [src/](src/)                                                                             | Controller, app-server client, monitoring, telemetry MCP and benchmarks                        |
| [web/](web/)                                                                             | Svelte dashboard with local assets                                                             |
| [scenario/](scenario/), [fixtures/](fixtures/), [config/](config/), [grafana/](grafana/) | Controller-owned revisions, data and configuration                                             |
| [docs/protocol/](docs/protocol/)                                                         | Selected schemas generated from Codex CLI 0.155.1                                              |
| `.local/`                                                                                | SQLite state, Codex credentials link, browser profiles, worktrees, releases, logs and evidence |

**Keep `.local/` private.** Evidence may contain source and request data. Keep tokens out of source and configuration files.

The dashboard and Compose ports bind to loopback. The dashboard exchanges its launch token for an HttpOnly SameSite cookie. Agent browser profiles never receive that token. The storefront and both test copies listen on all host interfaces so the collector in Docker can read their metrics. The app uses disposable credentials with read-only access to the catalog. MCP processes run with host-user permissions.

### Codex boundary and lifecycle

- **Evidence.** Each incident gets one thread and one worktree. Investigation and fixing use separate schema-constrained turns. The controller checks [required evidence](#investigation-modes) before the fixing turn. The dashboard shows public events and findings only.
- **Tools.** The read-only telemetry MCP supports PromQL, LogQL and Tempo search and trace reads. Chrome DevTools MCP uses a dedicated headless profile per incident, restricts URLs to the local app, candidate and Grafana, and disables usage statistics and CrUX queries.
- **Permissions.** The app-server uses a dedicated Codex home without importing user-wide MCP or plugin settings. It links to `~/.codex/auth.json` when available. See [login troubleshooting](docs/TROUBLESHOOTING.md) for other credential stores. Shell networking and temporary write roots are disabled. The sandbox allows writes only in the incident worktree. Requests for additional permissions are declined, recorded and shown as **Blocked**.
- **Limits.** The default budget is 15 minutes and at most two workflow attempts. The controller records token usage without a token cap. Cancellation sends `turn/interrupt` and shuts down the owned app-server.
- **Restart.** Unfinished incidents return as **Blocked**. **Retry same incident** resumes the saved phase and thread within the remaining budget. If the controller cannot recover a thread ID after starting a thread, it blocks to avoid duplicate work. Reset the demo to start fresh.

## Verification

See the [verification record](docs/VERIFICATION.md) and [dependency pins](docs/SOURCES.md) for the tested setup.

```sh
npm test
npm run check
npm run build
```

- `npm run test:protocol` checks the installed Codex app-server, authentication and model list without a model turn.
- `npm run test:e2e` **resets the running demo** and uses real Codex turns. Run it in a second terminal from `perf-agent/`. It deploys the regression, waits for validation, deploys the candidate locally and writes `.local/results/e2e.json` after measured recovery. A configured GitHub target enables draft publishing during this test too.

## Connect another application

The app-server, SQLite workflow, monitoring and publishing modules are separate from the bundled app. The included tests and deployment code assume the bundled storefront. To adapt the demo, use trusted code and reproducible synthetic data. Replace the [repository and launch logic](src/system.ts), [correctness checks and load requests](src/benchmark.ts), [allowed edit paths](src/controller.ts) and [metric filters](src/metrics.ts). Supply your own deployment IDs and a separate GitHub target if publishing.

The demo supports one app, one route and one active incident. A run can block on noisy measurements, an unsuccessful patch or a permission request. There is no controller failover. After a crash, [check process ownership](docs/TROUBLESHOOTING.md) before restarting. The app-server API is experimental. Regenerate the schemas and verify the protocol and runtime when upgrading.
