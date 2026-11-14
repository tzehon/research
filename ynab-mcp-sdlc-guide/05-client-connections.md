# 05 — Connect Codex and ChatGPT, then prove both work

The current implementation uses integrated YNAB OAuth. Auth0/Google setup is a
paused alternative; do not use its client IDs, issuer or callbacks here. The owner
signs in to YNAB, while the MCP service issues separate credentials to each client.
YNAB access and refresh tokens stay encrypted on the server.

Read PROGRESS.md for actual results. This procedure does not claim all checks have
passed. Exact deployment values, owner identity and credentials belong in the
private release register/1Password. Never copy token caches between machines.

## Before connecting

1. Verify the reviewed deployment is healthy and within its hosting budget/lifetime.
   Resume a stopped trial service only within recorded limits; do not upgrade or
   attach payment details to fix a timeout.
2. Verify public service/privacy pages and the YNAB callback. Complete private
   owner enrollment once and confirm the intended account through the private
   operator socket. Enrollment discards temporary upstream tokens and does not
   establish a normal client connection.
3. Remove enrollment settings. Normal live operation requires the verified owner,
   DATA_MODE=live and LIVE_YNAB_ENABLED=true; remove the fixture allowlist. Preserve
   keys and encrypted volume. Empty owner plan selection denies budget reads.
4. Verify metadata, PKCE S256, exact issuer and /mcp resource. Missing credentials
   must be challenged or denied; closed enrollment returns 403 for normal MCP.
   A successful browser GET alone does not prove MCP works.

| Contract | Verify privately |
|---|---|
| Endpoint/transport | Exact HTTPS /mcp URL; Streamable HTTP |
| Resource/audience | Same exact /mcp URL |
| Issuer | Integrated service origin |
| Scopes | ynab:read; offline_access for continued access |
| Native client | Registered public client; token method none |
| Web client | Separate confidential client and matching secret/method |
| Owner | Verified YNAB UUID, never inferred from email |
| Data | Live after confirmation; local fixture modes remain synthetic |

## Preferred: one shared plugin in ChatGPT and Codex

Use **MCP Tools for YNAB** from the plugin picker (`@`) in both products under the
same account/workspace. The plugin entry is the connector; a similarly named
Chrome tab entry only attaches browser context.

1. If the plugin is already connected, reuse it. Do not create a duplicate custom
   server or add a separate native `ynab` server just to use Codex.
2. If setting up the shared plugin for the first time, follow **Connect ChatGPT**
   below, complete YNAB consent and choose plans once, then select that same plugin
   in Codex. Verify actual reuse before assuming another account/workspace works.
3. After a tool-changing release, use the plugin settings' **Refresh tools**, then
   start a fresh chat if the old session still has the previous catalog. Expect
   seven read-only tools, including `ynab_get_spending_analysis`.
4. Ask naturally for a bounded period, for example “Show my spending for the last
   six complete months, by category.” Verify the analysis tool was called. Its
   canonical answer, facts and SVGs come from the same reconciled dataset. If the
   client cannot render the SVG, it must disclose that rather than fabricate a
   chart. Raw budget activity is not spending.
5. Check selected-plan access and unselected-plan denial through this route. Do
   not use native MCP credentials as evidence that the shared plugin works.

On 14 November 2026, the installed web plugin and a fresh Codex session using the
shared app bridge both passed actual six-month analysis and denial without a new
YNAB authorization. Their values matched independent private transaction evidence.
The web client could not render returned SVGs inline and disclosed the limitation;
the returned SVG artifacts were separately rendered and checked privately. This
proves existing-account reuse, not an unobserved fresh-account or second-machine
onboarding flow.

After those checks, the owner-authorized duplicate native `ynab` configuration and
its local OAuth credentials were removed. A fresh normal-config Codex session
still passed shared-plugin analysis; native `ynab` was absent and unrelated Codex
settings were unchanged. Hosted native-client support and other clients/grants
were preserved. Existing chats can retain an old tool catalog until refreshed.

## Optional native Codex connection

Use this only when a separately configured native connection is explicitly wanted,
or for native-protocol qualification. It is not the owner's everyday route and is
no longer configured on the checked machine.


Observed with CLI 0.163.0 on 13 November 2026. Check installed
`codex mcp add --help` and `codex mcp login --help` on other versions.

1. Install/sign into Codex. Obtain the existing endpoint and public native client
   ID from the private register. No native secret or PAT is needed.
2. Add the server if it does not already exist:

   ```bash
   codex mcp add ynab \
     --url 'https://YOUR-SERVICE.up.railway.app/mcp' \
     --oauth-client-id 'YOUR_REGISTERED_NATIVE_CLIENT_ID'
   ```

   This can start login immediately with default scopes. If it requests openid
   instead of ynab:read, cancel that login with Ctrl-C; configuration was already
   saved. Continue with explicit supported scopes rather than relaxing the server.
3. Start login:

   ```bash
   codex mcp login ynab --scopes ynab:read,offline_access
   ```

   On the observed version, omit --oauth-resource: discovery already supplies it.
   An explicit override produced duplicate resource parameters rejected by the
   strict server. For an existing entry, remove only its redundant oauth_resource
   key; preserve all other local configuration.
4. Check the actual callback. The registered literal-loopback host/path must
   match; this provider accepts the native client's ephemeral port. Do not replace
   127.0.0.1 with localhost, use a wildcard or use ChatGPT's callback.
5. Consent to the named native client, continue to YNAB and authorize the intended
   owner. Expect the CLI to report successful login. Never paste codes/tokens here.
6. Open the service's /connection/plans in that browser session, select up to ten
   plans and save. This allowlist is separate from YNAB's broad read-only scope;
   new plans are never selected automatically.
7. Inspect `codex mcp list` and test real calls in a fresh Codex session. Existing
   desktop chats may need a new session/connection refresh. Configuration alone
   is not evidence of usable tools.

For automated qualification launched inside Codex Desktop, inspect the actual
tool event's server name. The inherited desktop tools bridge can route a nested
CLI invocation through the installed ChatGPT connector instead of the native
`ynab` server. For an isolated ephemeral CLI check, remove
`CODEX_APP_TOOLS_PIPE_PATH` only from that child process environment, disable
apps/plugins for that invocation, and retain the read-only sandbox and explicit
native OAuth configuration. Require tool events with `server: "ynab"`. Do not
change global settings or export the managed token cache. A model's summary of
available tools or denial is insufficient; inspect actual tool events/startup
errors, especially when revoked credentials prevent initialization.

## Connect ChatGPT

1. In the intended account/workspace, open Plugins → + → Add custom MCP server.
   If missing, resolve account/workspace eligibility before changing hosting.
2. Name it MCP Tools for YNAB, supply the complete /mcp URL and choose OAuth.
   Open Advanced OAuth settings; wait for discovery against the healthy server.
3. Choose User-Defined OAuth Client. Enter the registered web ID/secret privately
   and match the configured token method (client_secret_post for this deployment).
   DCR/CIMD are not enabled. Do not choose anonymous/mixed authentication.
4. Copy the callback shown **after successful discovery** to the private
   OAUTH_WEB_CALLBACK configuration. Restart the reviewed service if it changed.
   The observed form changed its callback after discovery: an offline placeholder
   was not authoritative. Do not guess it.
5. Select ynab:read and include offline_access in base scopes for continued access.
   Turn off OIDC enabled: the service uses OAuth without OpenID scopes/userinfo,
   even though discovery can select that checkbox automatically. Preserve exact
   discovered authorization/token/resource endpoints and PKCE support.
6. Review the custom-server warning, create the plugin and complete web-client/
   YNAB consent. This grants access to selected plans; perform human consent when
   the browser requires it.
7. Inspect the seven tools, select the plugin in a conversation and run the matrix
   below. A saved form or installed plugin alone does not establish usable reads.

## Acceptance evidence

Record each actual client separately in Jira: date/version, deployed/reviewed SHA,
mode, tool and pass/fail. Do not record financial contents, account/plan IDs or
credentials as evidence, in source or public PRs. Client conversations may retain
returned data; that is distinct from the server's storage/logging boundary.

| Check | Required observation |
|---|---|
| Discovery | Exactly seven intended read-only tools; no write tools |
| Selection | ynab_list_plans returns selected metadata and live context |
| Accounts | ynab_list_accounts succeeds for a selected plan |
| Categories | ynab_list_categories returns metadata only |
| Month | ynab_get_month succeeds with an explicit YYYY-MM-01 month |
| Transactions | ynab_list_transactions succeeds with since_date, until_date and a small limit |
| Spending | ynab_get_spending_analysis returns complete reconciled period facts, canonical answer and charts; failure has no partial totals |
| Source inspection | ynab_get_spending_report returns matched monthly evidence; raw activity is not spending |
| Context | data_mode live, source ynab, selected currency and retrieval time |
| Boundaries | Unselected/malformed plan and invalid window deny; no writes |
| Revocation | Disconnect invalidates both clients; reconnect and restore selection |
| Restart | Endpoint/owner state survives reviewed restart; stale grants deny |

Transaction windows are inclusive, at most 90 days, with limit at most 100.
`ynab_list_plans` returns live mode and selected plan metadata; data tools
additionally return source and retrieval-time context. Verify read scope
in protected-resource metadata; authorization-server metadata describes its
own scopes separately.
Pending items are excluded and splits remain nested. Follow transaction next_cursor
until null, restarting on STALE_CURSOR; the upstream window is still bounded, not
an unbounded-history guarantee. Do not infer spending totals from limited results.
Use the reconciled analysis and preserve exact integer milliunits.

Use synthetic tests for forged/expired tokens, races and adversarial inputs.
Label these separately from actual client observations. An SDK smoke or plausible
natural-language answer is insufficient. State unobserved long-duration refresh
behavior explicitly.

## Reconnect and recover

- Another computer: sign in to the same account/workspace and reuse the shared
  plugin first. Do not recreate resources, copy tokens or add native configuration
  by default. A second-machine test remains unverified until actually observed.
- Another ChatGPT device: use the same account/workspace and installed plugin;
  reconnect if requested. Do not widen owner access to clear an error.
- Disconnect: use /connection. This removes usable service grants and plan
  selection. Reconnect through OAuth and select plans again. Revoke upstream
  application access separately in YNAB when retiring it.
- ChatGPT reconnect: Settings → Plugins → MCP Tools for YNAB → the existing
  account's Actions → Reconnect. Preserve the same account and permissions.
- Optional native Codex reconnect (only if separately configured): repeat `codex mcp login ynab --scopes ynab:read,offline_access`.
  A revoked refresh credential can fail during MCP initialization before tools
  load. Successful login and a fresh actual tool call establish recovery.
- New release: retain issuer/resource/keys/volume, reviewed PR delivery and hosted
  checks. Refresh client metadata after tool changes.

| Symptom | First check |
|---|---|
| Timeout/502/404 | Trial stop state, healthy deployment and exact endpoint |
| Rejected Codex auth | Supported explicit scopes; exactly one resource parameter |
| Callback mismatch | Actual discovered web callback or generated native loopback path |
| invalid_client | Registered client, secret and token method |
| Login works; reads deny | Owner binding, selected plans, family/generation and scope |
| YNAB read fails | Upstream grant/refresh, response limits and safe error code |
| Missing tools | Deployed SHA and client refresh/new session |

Keep safe error codes only. Never weaken authentication, restore an old token
database or rotate credentials blindly to clear a failed check.
