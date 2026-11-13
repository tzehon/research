# Live release acceptance — 13 November 2026

The owner-only service is deployed and usable through both the native Codex
client and installed ChatGPT connector. Exact provider IDs, owner identity,
configuration and protected logs remain outside Git. No financial contents or
token values are acceptance artifacts.

## Reviewed delivery

- [PR #10](https://github.com/tzehon/ynab-mcp/pull/10) delivered the live tools.
- [PR #11](https://github.com/tzehon/ynab-mcp/pull/11) corrected actual Chrome
  plan saves: the existing complete same-origin navigation check omitted the
  plan-selection route. Owner/session/CSRF checks remain required. The new
  regression failed before the fix and passed afterward.
- [PR #12](https://github.com/tzehon/ynab-mcp/pull/12) fixed validation races
  discovered in delivered-main CI: concurrent dev smoke builds rewrote shared
  output, and a burst could hit the authentication budget before the intended
  tool-budget test. Files now run serially; four tool calls still remain pending
  together, and the fifth must be denied. Runtime limits did not change.

Final reviewed head `9e8455c8257d25f288afb7049b05cb9a1aec0d12` is rebase-delivered
as `27b6d5d22841b7d8c87aaa7126631fc9b58223a5`, with equivalent patch and identical
tree. Native code/security reviews completed on that head; code review reported
no findings and no inline findings were posted. Private security findings were
not independently inspected. Final PR CI `43425428102` and delivered-main CI
`43425823566` succeeded. All 263 tests, prior start/dev smokes, six hosted
profiles and container validation pass. Existing bypass-mutation evidence is
retained. Both corrective PRs and delivered commits appear in native Jira;
GitHub commits return through their PRs to the issue. Feature branches are removed.

## Hosted and client evidence

| Criterion | Observed evidence |
|---|---|
| AC-1 configuration | Explicit live mode and verified owner; enrollment and fixture allowlist removed. Old-mode config/I/O negatives pass. |
| AC-2 selection | Owner's actual Chrome selection saves after the correction; the same choice was restored after disconnect. Synthetic session/CSRF/replay/stale-selection negatives pass. |
| AC-3 outputs | Both actual clients complete plan list, accounts, categories, month and a narrow transaction read with truthful live context; no financial results copied into evidence. |
| AC-4 lifecycle | Synthetic refresh/concurrency/cancellation/revocation controls pass. Actual disconnect blocks both clients; both reconnect and complete the reads again. |
| AC-5 public boundary | Public pages/discovery return 200; exact issuer/resource and PKCE S256 verified. Read scope is advertised in protected-resource metadata. Anonymous/invalid credentials return 401; foreign origin returns 403. |
| AC-6 delivery | Reviewed exact head, clean CI, patch/tree equivalence, delivered-main CI, native Jira links and branch cleanup verified above. |
| AC-7 deployment | Corrected deployment is SUCCESS, source disconnected, one replica. Runtime revision matches; PID 1 UID/GID 1000, private directories 0700 and lock/socket 0600. Build/deployment/HTTP logs contain no exact known credential matches. |
| AC-8 actual clients | Installed ChatGPT connector and native Codex server `ynab` each complete all five reads, deny a synthetic unselected plan, lose access on disconnect, and work after reconnect/selection restoration. |

Native Codex qualification used CLI 0.163.0, ephemeral sessions and status-only
output. An earlier nested CLI attempt used the desktop ChatGPT connector bridge;
it was excluded as native proof. Corrected events explicitly identify server
`ynab`. After disconnect, authoritative native initialization logs show revoked
OAuth refresh rejection; a model's denial summary alone was not reliable.
ChatGPT requested authentication instead of returning data. Reconnection retained
the same registered clients, scopes and intended owner.

## Operating limits and remaining qualification

The owner explicitly approved keeping the existing service online unattended
using only Railway's free credits, replacing the prior session/two-hour/date and
additional-use shutdown limits. No paid plan, payment method, subscription or
top-up is authorized. Current trial status reported about five days and $4.77
remaining. A free-plan allowance may follow if supported; continued availability
is not guaranteed. Source remains disconnected; future releases still use reviewed
PRs and explicit deployment verification.

[Railway's trial documentation](https://docs.railway.com/pricing/free-trial)
describes expiry/free-plan behavior and limited retention of trial volumes.
Keep private configuration and keys in 1Password; free hosting is not a durable
backup. Provider account state and rules must be rechecked when resuming.

Natural-expiry client refresh, long-duration upstream refresh, another physical
machine, and another ChatGPT workspace were not qualified in this attended run.
Synthetic refresh tests passed; real disconnect/reconnect recovery passed.
Network/DNS provider-log retrieval was unavailable. Exact-credential scans are
bounded checks, not proof that every possible sensitive value is absent.

The earlier hosted qualification gap remains incomplete/unverified. This release
uses its explicitly approved boundary; it does not claim provider remediation or
retroactively complete the older acceptance criteria.
