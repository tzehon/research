# Release amendment local qualification — 9 November 2026

[PR #7](https://github.com/tzehon/ynab-mcp/pull/7) implements the personally
approved release-amendment-r1. Jira owns the additive revision and decision;
original intent/specification/acceptance/plan fields remain unchanged. Their
consistency and the saved amendment/approval were rechecked before publication.

Tested/reviewed head: `4c2e9547a909e84fa916761504292e7e852e0531`.
Base: delivered `d00de747489c98b362d9ec78f035bc42ff4930bc`.
Two commits separate static pages/branding/tests from operator documentation.

## Behavior and verification

The hosted landing and privacy pages support exact GET/HEAD requests on the
canonical host in both closed enrollment and normal operation. They run after
existing authority, readiness and admission checks. Tests reject non-read
methods, hostile hosts/origins, forwarding-based host spoofing, healthcheck-host
reuse and query aliases. Responses retain security headers, disclose no runtime
configuration and produce no cookies, provider traffic or authorization-state
writes. MCP and connection access remain protected.

Database/WAL hashes remain unchanged across page requests. SQLite shared-memory
read marks are excluded because readiness reads may update them; this does not
exclude the database or its write-ahead log. Positive page requests use verified
local TLS. Spoofed Host tests target the actual HTTP listener behind the proxy,
so certificate-name rejection cannot masquerade as application host enforcement.

Existing enrollment, consent and authenticated connection flows verify the new
name and privacy links. Operator docs distinguish disconnect, provider revocation
and complete service-data removal, including retained owner binding, expiry
versus physical deletion, and independently controlled platform retention.

| Clean-checkout command | Result |
| --- | --- |
| `npm ci --ignore-scripts` | Passed with pinned dependencies |
| `npm run check` | Typecheck, lint, build and 223 tests passed |
| `npm run smoke:auth-fixtures -- --mode start` | Passed |
| `npm run smoke:auth-fixtures -- --mode dev` | Passed |
| `npm run smoke:auth-integrated -- --mode start` | Passed |
| `npm run smoke:auth-integrated -- --mode dev` | Passed |
| `npm run smoke:auth-hosted` | Passed |
| `npm run check:container` | Initial sandboxed Docker build failed; unchanged checkout passed the approved broader-access OrbStack retry |

The container check verifies the pinned image, unprivileged runtime, private
volume/socket, closed bootstrap, competing-process refusal, orderly restart,
crash refusal, bounded recovery, symlink rejection and image/log canaries. No
application change was needed for its retry. CI independently passed container
checks and all 223 tests in [run 42555521703](https://github.com/tzehon/ynab-mcp/actions/runs/42555521703).
Its logs were checked for the private Jira origin; the value was absent.

Native code review completed at **11:18:16 Asia/Singapore** with no findings.
Native security review completed at **11:19:44** without a finding-count value.
Both cover the exact head above; the review-thread inventory is empty. These are
the observed review signals, not a guarantee that no defect exists.

The final PR description update triggered
[run 42555936498](https://github.com/tzehon/ynab-mcp/actions/runs/42555936498).
Both required jobs completed successfully on the exact reviewed head. The
earlier superseded edited-event run was cancelled; no code changes were needed.

## Remaining gates

AC-10 local amendment evidence and the final metadata-event check are complete. The correction's AC-11 requires a separate owner rebase-merge decision,
delivered patch/tree equivalence, main CI, Jira navigation and branch cleanup.
Preserve the unmerged branch until then. Original PR #6 delivery remains valid
historical evidence.

AC-12–AC-14 remain pending: approved provider/domain/credential/agreement/cost
and deployment actions; actual policy publication and registration ordering;
exact observed static-client callbacks; owner enrollment; both real clients;
real expiry/refresh, revocation and second-machine/recovery evidence. No live
budget reads, provider changes, credentials, deletion or deployment occurred.
Private release configuration remains in the separate 1Password workflow.
