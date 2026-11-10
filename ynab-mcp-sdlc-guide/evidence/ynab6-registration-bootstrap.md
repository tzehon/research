# Registration and discovery ordering — 9 November 2026

**10 November publication update:** The owner made the research repository private during investigation-publication cleanup. The GitHub service/privacy links below are historical registration values and no longer establish anonymous availability. Preserve the approved content; republish it at an approved public location and verify/update registration links through the normal project workflow before live enrollment. No registration changes or deployment were performed by this cleanup.

Preparation after delivered PR #7 at `86eae2bb74db70a39bc745227fa9c092b894d210`.
This report records evidence and next choices; it grants no deployment or provider
permissions. Hosted AC-12–AC-14 remain pending.

## Dependency confirmed in the delivered code

`src/oauth/hosted-config.ts` requires real YNAB client credentials, both exact
static-client callbacks, the web-client authentication method/secret and private
runtime keys before either normal or closed-enrollment startup. The static
landing/privacy routes run behind hosted readiness. Closed enrollment therefore
is not a credential-free discovery/publication mode.

The approved hosting instructions register the YNAB application only after the
canonical landing and privacy pages are publicly accessible. ChatGPT's inspected
setup form had not yet yielded the exact callback/auth-method pair. Consequently,
starting the full runtime merely to discover these values would require inputs
that are not yet established. Do not use dummy credentials, guessed callbacks,
open dynamic registration, a tunnel to a local test mode, or synthetic signing
keys to bypass this order.

## Actual Codex callback-only probe

Ran installed Codex CLI **0.163.0** against a disposable loopback metadata server,
using command-line-only configuration overrides and `mcp login --no-browser`.
No server was added to the saved configuration. No browser, real provider, consent,
authorization code, token exchange or tool call was used. The process received
EOF instead of a callback; listeners were closed afterward. State/PKCE values
were not retained in the evidence output.

The supported static-client override is `mcp_servers.<name>.oauth.client_id`.
An initial top-level `oauth_client_id` attempt was not applied and reached a
DCR-not-supported error; that attempt does not establish a client limitation.
After checking the official config/source, the nested override used the supplied
synthetic client ID without a registration endpoint. An initial buffered-output
capture missed the printed URL; the corrected capture produced the observations
below.

| Request property | Observed |
| --- | --- |
| Static client | Supplied synthetic native client ID |
| Response type / PKCE | `code` / `S256` |
| Scope | `ynab:read offline_access` |
| Callback | Literal `http://127.0.0.1:<ephemeral-port>/callback/<callback-id>` |
| Explicit `oauth_resource` plus discovery | Two identical resource parameters |
| Discovery without `oauth_resource` override | One exact discovered MCP resource |
| Requests received | MCP challenge, protected-resource metadata, authorization-server metadata only |

The printed callback belongs to this disposable URL and configuration, not the
future hosted service. A command-overridden login has no callback persisted by
`mcp add`, so it is not evidence that a newly added hosted connection will use
the same path shape. Observe the production connection's actual callback later.
The explicit-resource duplication is a setup compatibility finding, not a reason
to relax server validation. Recheck the production request and prefer the single
discovered resource if it behaves the same there.

The reproducible [probe](codex-callback-probe.py) uses Python's standard library
and the installed `codex` executable. Run from a local terminal with loopback
access; it performs no model/API request:

```sh
python3 ynab-mcp-sdlc-guide/evidence/codex-callback-probe.py
python3 ynab-mcp-sdlc-guide/evidence/codex-callback-probe.py --explicit-resource
```

This is request-shape evidence only. It does not pass actual hosted client
acceptance, prove token authentication, or qualify refresh behavior.

## Resolution: publish policy first, inspect clients before startup

The owner requested public-policy publication and client discovery. The reviewed
policy and an accurate pre-deployment service page were published in research
commit `1ca1dec`. Both rendered GitHub pages and raw documents returned anonymous
HTTP 200; raw contents matched the local files exactly. The policy's substantive
text matches delivered application revision `86eae2b`; only Markdown formatting,
publication status and source/hosting notes were added.

- [Public service page](https://github.com/tzehon/research/blob/main/ynab-mcp-sdlc-guide/public-service/README.md)
- [Public privacy policy](https://github.com/tzehon/research/blob/main/ynab-mcp-sdlc-guide/public-service/PRIVACY.md)

These give the upcoming provider-registration decision concrete, accessible
website/policy candidates without starting compute or creating another hosting
service. YNAB acceptance of these exact URLs has **not** been tested. The current
approved hosting instructions name `H/` and `H/privacy`; explicitly include the
initial GitHub URLs in the later owner registration decision rather than silently
substituting them. The canonical hosted pages remain required before real
consent; recheck both copies and update the provider URLs after public verification.

### ChatGPT settings are inspectable while offline

On 9 November, Plugins → Add → Add custom MCP server initially disabled Advanced
OAuth settings. Entering the existing offline service URL enabled it. Discovery
failed as expected, but the advanced form exposed all of these controls:

| Control | Observed state |
| --- | --- |
| Registration method | User-Defined OAuth Client selected; DCR/CIMD unavailable |
| Callback URL | Generated exact `https://chatgpt.com/connector/oauth/<callback-id>` displayed |
| Client ID / secret | Editable fields |
| Token endpoint auth method | `none`, `client_secret_basic`, `client_secret_post` offered; `client_secret_post` selection verified |
| Endpoints / identity | Editable Auth URL, Token URL, Authorization server base, Resource; Registration URL may remain empty |
| PKCE / scope | S256 checkbox, default scopes and base scopes available |
| OIDC | Disabled; no identity scopes or userinfo required by our OAuth-only design |

The form was cancelled without creating a plugin, entering credentials or
accepting the warning. The observed callback was transient, used the old hostname,
and is not the final registration. Discovery failure therefore does not block
**inspection of configuration**, but this is not proof that ChatGPT will save or
connect an offline server. Keep the final form open across provisioning, and only
submit it after the separately approved deployment is ready. Re-read its callback
before submission and after creation; do not reuse a discarded form's ID.

### Codex saved callback verified

A second local run with `--saved-callback` explicitly supplied the documented
`mcp_servers.release_probe.oauth.callback_url="http://127.0.0.1/callback"` alongside
the static client ID. Installed CLI 0.163.0 printed
`http://127.0.0.1:<active-port>/callback`, one discovered resource, code/S256 and
`ynab:read offline_access`. The metadata advertised issuer identification.
No saved client configuration, real browser/consent/token or tool call was used.

```sh
python3 ynab-mcp-sdlc-guide/evidence/codex-callback-probe.py --saved-callback
```

This verifies the saved-callback behavior needed for repeatable setup. During
actual setup, record the callback printed by the real client and confirm the
server's exact path/literal-loopback match with the allowed port variation.
The application configuration currently requires a port in its native callback;
record an observed authorization-request URI for that setting, while Codex stores
the callback without a port so it can select a free listener on another machine.
Do not infer a completed production connection from this local probe.

## Concrete registration order

1. **Approve the final origin.** Inspect the existing Railway service and propose
   an available compliant hostname. Retain source disconnection and offline state.
   Bind `H`, issuer `H`, resource `H/mcp` and YNAB callback
   `H/connect/ynab/callback` in the private release record. No new resources or
   hostname changes occurred during this investigation.
2. **Prepare the two client records.** In the final ChatGPT form enter `H/mcp`;
   inspect its exact callback and select User-Defined OAuth Client with
   `client_secret_post`. Prepare Auth URL `H/auth`, Token URL `H/token`,
   authorization-server base `H`, resource `H/mcp`, S256 and the approved
   `ynab:read offline_access` scopes. Leave DCR/CIMD/OIDC off. The separately
   approved secret goes only into private stores and the intended client; never
   this guide. Keep the form open until the service is ready, or recapture its
   callback after any restart/reload. Prepare Codex's separate public client ID
   and saved callback; no native-client secret is needed.
3. **Approve and register YNAB.** Present the exact name, website/policy URLs
   above, final upstream callback and displayed agreement for the owner's
   concrete decision. If YNAB rejects GitHub-hosted publication, record the exact
   reason and prepare a reviewed static-publication alternative; do not fake a
   live policy URL. Save provider credentials through the private 1Password
   workflow. Do not submit registration or accept terms from this checklist alone.
4. **Prepare the release record and full closed-enrollment deployment.** It can
   now have actual provider credentials and observed client callbacks. Retain
   exact artifact, keys, one-process/replica/volume, health/port, credit-only
   envelope and attended stop controls. Obtain the separate deployment decision.
   No credential-free discovery runtime is presently necessary just to inspect
   client settings; none was added to the application.
5. **Verify before consent.** Check canonical public pages and metadata, denial
   behavior, platform logs and callback/auth settings. Update YNAB website/policy
   URLs to the canonical verified pages through the approved provider step.
   Complete capability-protected owner enrollment only after its separate
   authorization. Then finish the held ChatGPT form and actual Codex connection,
   rechecking saved callbacks and token authentication on real traffic. If
   discovery changes a callback, stop and align the exact private allowlist;
   never use wildcard or duplicate speculative callbacks.
6. **Qualify separately.** Actual client tool calls, token refresh/reconnect,
   upstream expiry, restart/recovery and second-machine checks remain AC-12–AC-14.
   No budget reads are enabled by this setup.

The publication and pre-deployment discovery questions are resolved at the
preparation level. Provider URL acceptance, final callback persistence and actual
client behavior remain explicit execution checks. No provider/domain mutation,
real credential creation, agreement acceptance, spending, deployment or live YNAB
API request occurred. No new private release record has been saved/read back.

## Domain preparation checkpoint — 9 November, 16:01 Asia/Singapore

Live Railway inspection confirmed no active deployment, service offline and no
connected repository or image source. The existing reserved public domain remains
saved. A neutral replacement was entered into its domain editor, with target port
3000 unchanged. The asynchronous availability check returned **Available** and
enabled Update. Update was not clicked; this is neither a reservation nor a saved
domain change. The exact old/new addresses remain in private Jira evidence and
the approval preview rather than this public guide.

The owner-approved release amendment explicitly reserves provider/domain changes
for separate approval. The next decision is therefore the prepared domain change
only. On approval, recheck availability, save that exact replacement, independently
read back the saved hostname and verify the service remains offline with its source
disconnected. Do not trigger deployment or connect a source during this step.
Railway displayed an external-network incident banner; availability validation
completed, but future connectivity checks must use fresh observations.

The complete Jira status/resolution mismatch audit returned no issues and a final
page. The hosted Task remains Ready to release. No application code, real
credentials, agreement, spending, deployment or live grant was changed.

## Domain replacement completed after separate approval

The owner explicitly approved replacing the existing public hostname with the
exact prepared neutral candidate, preserving port 3000 and offline/disconnected
state. The available candidate was saved through Update. An independent page
reload confirmed the new saved hostname and port 3000; Source still offers
Connect Repo/Connect Image. The Deployments page explicitly reports no active
deployment and shows only the prior removed attempt. No source reconnect or
deployment occurred. Exact origin and derived issuer/resource/upstream callback
are recorded in private Jira evidence; updating and reading back the 1Password
release record is still pending.

The final-origin decision in step 1 is complete. Continue with final client
records and the concrete provider registration decision in steps 2–3. No new
credentials, agreement acceptance, spending, real client grant or budget access
was performed during the domain replacement.

## Final-origin client and registration preparation

The held ChatGPT form now uses the saved final origin and displays an exact new
callback. Record that value in the private release record; it supersedes the
cancelled earlier form. Static web/native client IDs have been selected and are
distinct. Exact IDs and callbacks remain in private Jira evidence.

| Client setting | Prepared and observed |
| --- | --- |
| ChatGPT registration | User-Defined OAuth Client; client ID entered, secret empty |
| ChatGPT authentication | `client_secret_post` selected; S256 checked |
| ChatGPT endpoints | `H/auth`, `H/token`, authorization-server base `H`, resource `H/mcp` |
| ChatGPT scopes | `ynab:read` and `offline_access` in both base and default scope fields |
| ChatGPT optional discovery | Registration URL and OIDC fields empty; DCR/CIMD unavailable, OIDC disabled |
| ChatGPT save state | Warning unchecked, plugin not created; form retained across provisioning |
| Codex preparation | Command-only configuration parses final Streamable HTTP URL; saved callback target `http://127.0.0.1/callback` and separate public client ID prepared |
| Codex request evidence | CLI 0.163.0 local metadata probe with the selected native ID prints code/S256, both scopes, one local resource and `http://127.0.0.1:<active-port>/callback`; no callback/token exchange |

The Codex configuration-inspection output does not expose OAuth fields, so it
only verifies transport parsing. The separate local request probe verifies the
selected ID and saved-callback behavior. Its observed port can seed the server's
native callback record because the native profile allows loopback port variation;
it is **not** a production-origin request observation. No saved Codex configuration
was changed. Recheck actual hosted request, issuer/resource and callback before
qualifying either client. Do not add an explicit resource override that duplicates
the discovered resource. Re-read the held ChatGPT callback after any reload,
creation or discovery change.

The YNAB New Application form is filled but unsaved:

- Name: **MCP Tools for YNAB**.
- Description: personal, owner-only Codex/ChatGPT service, read-only authorization,
  pre-release fixture tools, no enabled live budget access, independent of YNAB.
- Website and privacy URL: the published GitHub pages linked above.
- Redirect URI: only `H/connect/ynab/callback`; removed the form's default local/OOB examples.
- Default plan selection: off. API terms acknowledgment: unchecked.
- Save Application: not clicked; no provider client credentials generated.

The current form has no scope selector: `read-only` belongs to the later
upstream authorization request. Registration does not grant account/budget access.
The concrete approval must explicitly include these initial GitHub URLs and the
API Terms of Service, whose link is shown beside the acknowledgment. Provider
acceptance of the URLs remains untested until an approved submission.

Re-reading the API terms found missing prescribed affiliation/trademark footer
wording on the registration pages. Research commit `a42ce31` adds it to both
public pages without changing data practices. Anonymous raw-file HTTP 200 and
exact content/footer checks pass; rendered anonymous checks returned gateway 504
on the initial attempt and focused retry. Both rendered pages loaded normally
in the signed-in browser and showed the footer. Do not misreport those browser
checks as a fresh anonymous rendered-page success.

**Before deployment:** the delivered hosted-page source also lacks that prescribed
footer. Apply the corresponding static-copy correction through an issue-keyed
application PR and the usual final-head review/owner merge gate before using the
hosted pages or switching registration URLs. This discovered copy gap does not
change the approved architecture or data handling; no application code was changed
in this preparation step.

The project status/resolution mismatch audit is complete and clean. Provider
registration, credential handling, ChatGPT creation, hosted deployment and actual
client qualification remain pending. Private 1Password record save/read-back is
still unverified. Both forms are retained for continuation.

## YNAB registration saved after explicit approval

The owner explicitly approved the displayed API terms, initial public GitHub
website/privacy URLs, sole final-origin callback and provider credential creation.
Checked the terms acknowledgment and saved the application. YNAB opened the
application detail page in Restricted Mode with generated client credentials.
An independent Edit page read-back confirms the exact prepared name, description,
website/privacy URLs and sole redirect; default plan selection remains off and
the terms acknowledgment is saved. This proves registration accepted those field
values, not a separate YNAB compliance review or functioning OAuth connection.

The owner confirmed both provider credentials saved directly into the existing
**YNAB MCP deployment** 1Password item under `YNAB_CLIENT_ID` and
`YNAB_CLIENT_SECRET`. This is owner-confirmed storage, not independent inspection
of the private item. Secret values were not printed in chat or committed. The
credential-detail tab was closed after confirmation; the prepared ChatGPT form
remains held. The saved-field proof screenshot uses the non-secret Edit form.

Do not click the provider's New Authorization link: the observed generated link
has an empty scope and does not run the service's capability-protected enrollment
flow. Later authorization must originate through the reviewed service with
`read-only`, state and PKCE after separate deployment/enrollment approval.

ChatGPT's prepared form remains open, secret empty and plugin uncreated. Codex
saved configuration is unchanged. No authorization grant, account-identity API
call, budget read or deployment occurred. Hosted-page attribution correction,
private release record/keys, release decision and hosted AC-12–AC-14 remain open.

## Follow-up during hosted-footer review — 9 November 2026

The previously retained, unsaved ChatGPT setup tab is no longer available. The
earlier form observations above are historical evidence, not a usable current
callback registration. Create a fresh final-origin setup form during release
preparation, read its exact callback, and update the private release record and
server allowlist before deployment. Do not reuse the earlier transient callback
or infer persistence from the earlier handoff mark. No plugin was created here.

The hosted footer correction is published in [PR #8](https://github.com/tzehon/ynab-mcp/pull/8).
See the [qualification record](ynab6-hosted-attribution-qualification.md) for
tested/reviewed head and remaining delivery gates.

## Fresh client form and credential preparation — after PR #8 delivery

Reopened ChatGPT Plugins → Add → Add custom MCP server on 9 November 2026.
Entered the approved final service URL/name and opened Advanced OAuth settings.
The freshly displayed callback is identical to the earlier recorded value; this
is a new observation, not an assumption of persistence. Selected the distinct
web-client ID, `client_secret_post`, S256, `ynab:read` and `offline_access` in
both default/base scopes, and the exact final-origin auth/token/base/resource
settings. Discovery still fails while the service is offline. Secret remains
empty, risk acknowledgment unchecked and plugin uncreated. Tab retained for
continuation; re-read callback after reload/create/discovery.

Next separate credential-preparation decision covers only:

| Item | Preparation and custody |
| --- | --- |
| `OAUTH_KEY_BUNDLE` | Reviewed helper generates independent encryption, lookup, cookie and RSA signing material; new 0600 file in owner-only 0700 directory outside Git |
| `OAUTH_WEB_SECRET` | Independent 32 random bytes encoded as 64 hex characters; separate new 0600 file in the same private directory |
| Existing provider ID/secret | Already owner-confirmed in 1Password; do not read or regenerate during this step |
| Enrollment capability and expiry | Defer until a separately approved attended deployment; the short validity window must not start now |

Proposed private preparation directory is under the owner's local application
data, outside both repositories. Do not overwrite an existing file or print
values. After approval, owner saves generated material in the existing 1Password
item; transfer/injection, persistent volume, deployment/spending and live consent
remain separate decisions. No actual key or web secret generated yet.

## Approved key generation and vault-save handoff — 9 November 2026

The owner separately approved generating the server key bundle and ChatGPT client
secret into protected local files, then saving them in 1Password. Used the
reviewed `scripts/prepare-hosted-keys.mjs` from delivered `4167315` to create
`OAUTH_KEY_BUNDLE.json`, and generated an independent 32-byte random secret as
64 hex characters in `OAUTH_WEB_SECRET.txt`. No existing files were overwritten.
The task-specific directory and parent are owner-only (0700); both regular files
are owner-owned 0600 with no links. Exact location is in the private chat/Jira
handoff, outside both repositories. No values were printed, committed or injected.

Validation checks JSON structure, distinct independent symmetric values, web
secret format, RSA private fields and an actual private-key import/sign/verify
round trip. Existing YNAB credentials were not read or changed. Short-lived
enrollment capability/expiry have not been generated. No deployment/live grant.

Vault-save procedure, checked against [1Password's file instructions](https://support.1password.com/files/):

1. In the desktop app, open the existing private deployment item and select Edit.
2. Select Add More → Attach a File. In the file picker use Command-Shift-G to
   open the private directory supplied in chat, then choose OAUTH_KEY_BUNDLE.json.
3. Attach OAUTH_WEB_SECRET.txt the same way, then Save.
4. Reopen the item and confirm both attachment filenames appear. Report only
   completion, not secret values. Preserve local originals until vault custody
   is confirmed; actual restore/byte comparison can be performed separately.

Current state: generated and validated locally; owner confirmed both files saved
in 1Password on 9 November. Independent restore/byte comparison remains unverified.
Protected local originals retained; no runtime injection. Attaching files preserves
the original bytes and avoids copying keys into chat or public progress notes.
See the subsequent [deployment-readiness record](ynab6-deployment-readiness.md).

## Primary references checked

- [YNAB application requirements](https://api.ynab.com/#oauth-requirements)
  require a published policy and compliant application/DNS naming.
- [OpenAI authentication guidance](https://developers.openai.com/plugins/build/auth#redirect-url)
  says to copy the exact management-page callback; its shape depends on issuer
  identification. This does not substitute for observing this connection.
- [Official Codex configuration source](https://github.com/openai/codex/blob/main/codex-rs/config/src/mcp_types.rs)
  and [CLI registration source](https://github.com/openai/codex/blob/main/codex-rs/cli/src/mcp_cmd.rs)
  describe the nested OAuth configuration and callback persistence. These moving
  source references informed the probe; the installed CLI observation is the
  version-specific evidence.
