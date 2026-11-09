# Hosted release preflight — 9 November 2026

Read-only preflight after [PR #6](https://github.com/tzehon/ynab-mcp/pull/6)
delivered `d00de747489c98b362d9ec78f035bc42ff4930bc`. This is an evidence
index, not the specification or permission to deploy. Jira holds the proposed
`release-amendment-r1`, its exact scope/acceptance/plan changes and the owner
decision. The owner subsequently approved the amendment; local corrections are
delivered through [PR #7](https://github.com/tzehon/ynab-mcp/pull/7) at 86eae2b; see the [delivery report](ynab6-release-amendment-qualification.md). The original approved fields were preserved. AC-12–AC-14 remain pending.

## Findings and limits

| Area | Observed | Consequence |
| --- | --- | --- |
| Delivery | Clean delivered application main; previous delivery evidence and approved Jira fields verified | Local delivery remains valid; it does not qualify the hosted service |
| Jira consistency | Complete mismatch audit returned no issues | Task stays Ready to release; no closure claimed |
| Railway eligibility | Account verification confirmed; Trial active | Full-trial eligibility established; actual provider egress still untested |
| Railway source/runtime | Source disconnected, no active deployment, one replica, US East | Keep offline until the exact release is approved |
| Resource controls | Disabled service CPU slider fixed at 2 vCPU; memory limit 1 GB | Conflicts with approved 1-vCPU maximum; owner selected a proposal to retain Trial with a 2-vCPU ceiling |
| Cost controls | Remaining credit/time and usage inspected; no usage-limit control visible on Trial Usage page | No configurable hard monetary cap established. Exact balance/expiry belong in the private release record; recheck before execution |
| Expiry/storage | Remaining-days banner and usage-period labels differed; service volume provisioning not verified | Resolve expiry and actual storage allocation before approval; do not infer them from generic plan documentation |
| Runtime configuration | Default builder and unset healthcheck remain; hosted settings not provisioned | Dockerfile, volume, healthcheck, port and private keys still need concrete setup and verification |
| YNAB registration | No existing OAuth application; blank form inspected but not submitted | Register only after naming, public policy and exact callback are ready |
| YNAB naming/privacy | Existing hosted UI name and reserved domain need correction; no published policy | A reviewed application correction and separately approved domain change are prerequisites |
| Codex | Installed CLI 0.163.0 exposes static OAuth client ID/resource settings | Exact callback must still be observed from the actual connection |
| ChatGPT | Add custom MCP server form offers OAuth; advanced OAuth settings disabled until a URL is supplied/discovered | No static callback/auth-method pair or successful connection established; blank form cancelled |

No application code, provider settings, credentials, agreements, billing or
deployment changed during this preflight. No live YNAB account or budget API
request was performed by this preflight. Existing authenticated account settings
were inspected. Private provider identifiers and financial balances are omitted.

## Proposed correction and remaining decisions

The owner selected **keep Trial and propose a 2-vCPU ceiling with credit-only
stop controls**. That selected the proposal; it did not authorize credit
consumption or deployment. The Jira amendment also proposes compliant public
branding, a static landing/privacy page, accurate deletion/retention instructions,
and corresponding tests and operator documentation. Local implementation was subsequently approved, reviewed and owner-authorized for rebase delivery through PR #7. Hosting and real-client evidence remain pending.

The proposed cost procedure uses attended windows, frequent usage observations,
credit/time stop thresholds and no paid fallback. Usage reporting can lag;
manual checks are not a hard cap. Stopping compute does not remove persistent
volume charges. The exact envelope is in Jira and must be confirmed against the
actual account before a separate deployment decision. Long-lived refresh checks
may span later sessions; keep them pending until observed.

The application repository name is unchanged. Paused Auth0/Google resources
remain untouched. Tools remain fixtures: real OAuth/token and account identity
operations require later approval, and live budget reads require separate work.

## Resume on another machine

1. Fast-forward the research checkout and read PROGRESS.md. Read the Jira
   amendment and the owner's personal decision; do not infer approval from a
   draft comment or this report. Recheck approved-field consistency.
2. Verify delivered PR #7 and read the [registration/bootstrap evidence](ynab6-registration-bootstrap.md). Any further application correction follows the existing Jira revision, branch, review and separate merge process.
3. Before provisioning, complete the existing 1Password release record with
   the actual compliant origin, approved image/SHA, region/volume/port/health
   settings, static clients/callbacks, secret custody, verified trial expiry,
   remaining allowance, stop operator/window and recovery steps. No new private
   record was saved or verified during this preflight.
4. Resolve callback discovery without guessed allowlists or enabling dynamic
   registration. If a closed hosted discovery phase is necessary, describe its
   exact configuration and obtain that separate deployment decision first.
5. Obtain concrete provider/domain/credential/agreement/deployment decisions;
   verify platform log handling with canaries before live consent. Follow the
   existing AC-12–AC-14 matrix for enrollment, both clients and real lifecycle
   evidence. Keep all unexecuted checks pending.

## Sources checked

- [YNAB OAuth requirements](https://api.ynab.com/#oauth-requirements): application
  and DNS names containing YNAB must use “for YNAB”; a published privacy policy
  must explain data practices, security, retention/deletion and third parties.
- [Railway Trial](https://docs.railway.com/pricing/free-trial) and
  [plans](https://docs.railway.com/pricing/plans): plan/network eligibility,
  resource limits and usage charging; recheck account state before execution.
- [Railway cost controls](https://docs.railway.com/pricing/cost-control): generic
  hard-limit/alert documentation does not prove those controls are available or
  configured on this Trial account.
- [Codex callbacks](https://learn.chatgpt.com/docs/extend/mcp#oauth-client-registration-and-callbacks):
  use the callback actually printed for the connection; issuer-aware static
  registration does not justify guessing an existing connection's callback.
- [ChatGPT custom MCP setup](https://developers.openai.com/api/docs/guides/custom-mcp-server#how-to-use):
  OAuth setup supports supplied static credentials; current account UI and actual
  protocol behavior still require qualification.

Documentation and account UI were inspected on the date above. Provider limits,
UI controls, credit availability and client behavior may change.

## Subsequent publication and discovery resolution

After PR #7 delivery, the reviewed policy and service information were published
in the research repository and independently fetched without authentication.
ChatGPT's advanced static-client fields become available after entering a URL,
even if discovery fails; a transient callback and selectable confidential auth
method were observed without saving. Codex's documented saved-callback behavior
was also observed in the local probe. See the current [registration order and
limitations](ynab6-registration-bootstrap.md#concrete-registration-order).
The earlier closed-discovery-runtime option is no longer the default preparation
route. No provider registration, actual connection or deployment is claimed.
