# YNAB-6 local qualification checkpoint

Date: 9 November 2026 (Asia/Singapore). Application revision:
`e6c27e7b7ca6089ec4c4f44d1f8a5a92c2d9a9e8`.
[PR #6](https://github.com/tzehon/ynab-mcp/pull/6) contains authoritative approval
links and per-criterion evidence. Jira remains the source of requirements and
owner decisions. This report separates synthetic local qualification from authorized code delivery; it contains no hosted qualification evidence.

## Reproducible commands

An independent clean clone (not a worktree) passed:

```sh
npm ci --ignore-scripts
npm run check
npm run smoke:auth-fixtures -- --mode start
npm run smoke:auth-fixtures -- --mode dev
npm run smoke:auth-integrated -- --mode start
npm run smoke:auth-integrated -- --mode dev
npm run smoke:auth-hosted
npm run check:container
```

Strict typecheck, lint and all **221 tests** passed. Hosted tests use the production
factory behind a TLS-to-HTTP proxy and a locally trusted synthetic HTTPS provider;
no global TLS bypass or runtime mock-provider flag exists. Both SDK eras and all
five tools pass for native, client-secret-post and client-secret-basic profiles.
Real Codex/ChatGPT compatibility remains a later hosted qualification.

OrbStack supplied Docker 29.8.2 linux/arm64. The pinned image ran Node 26.13.0 and
npm 11.20.0. Container checks verified unprivileged PID 1, private state/socket,
bootstrap denial, competing-process refusal, orderly shutdown/restart, crash
residue refusal, fingerprint-bound offline recovery, symlink refusal and excluded
image/log canaries. A separate manual rehearsal built compatible image `679d7ba`
from its clean clone, stopped `e6c27e7`, started the older image on the **same current
synthetic keys/store**, stopped it, and returned to `e6c27e7`. No historical grant
snapshot was restored. Production-factory tests separately exercise persisted
active grants/replay state, key overlap/retirement and clean-store recovery that
rejects old grants and requires closed enrollment.

The exact-lockfile production advisory audit reported zero known vulnerabilities
on this date; it is not a security certification.

## Deliberate-bypass controls

Each mutation ran separately in a disposable final-head clone. It compiled,
failed its relevant behavioral test, then passed after exact source restoration.
Tests themselves were unchanged. The application working checkout was never
mutated. Source/test hashes below bind the restored evidence:

- **owner**: Remove verified-owner rejection; the production wrong-owner test must fail.
  - Source `src/oauth/hosted-interactions.ts`: `67ab9cd3d30b5df0b61a749cda31b1775d2b3a7b8618fef02408ffa1f537fc9d`
  - Test `test/hosted-acceptance.test.mjs`: `a8b8acb3076b68a0ed6e74b06f4e29f9b30eaa77dfa0a14a92736d255a6a93b5`
  - Observed: mutation detected; restored targeted tests pass.

- **replay**: Bypass family revocation; the expired consumed-member test must fail.
  - Source `src/oauth/refresh-families.ts`: `ec83532dd69a9bbdfe58e0fb29df34f225074984a2f95a63f5510795e5d7d27c`
  - Test `test/oauth-hosted-provider.test.mjs`: `21dba4c6d3633d657f7be1bd4d7f12a7a45324c8d5c2af5a8144b705ceda1f4b`
  - Observed: mutation detected; restored targeted tests pass.

- **budget**: Allow a budget path; the no-budget-dispatch assertion must fail.
  - Source `src/oauth/hosted-upstream.ts`: `3766e2de67c9e7e4012bccec3ca8ccbd77dd43c63a7f96668dbdb149e8dfff63`
  - Test `test/hosted-boundary.test.mjs`: `f98c8147b38562a5cad54b8b02d2596ba1dc61fa3637187bd2a4ee621742fa72`
  - Observed: mutation detected; restored targeted tests pass.

## Review and evidence boundaries

Initial native code review identified opaque-Origin enrollment and pending
candidate restart defects. Both were fixed in `e6c27e7` with regression tests and
resolved review threads. A separate rotation test found/fixed the provider's
private-only signing-key requirement; retiring public keys remain verification-only.
Native code and security reviews completed for this exact head with no new findings; both earlier review threads are resolved. Required CI passes. PR #6 and PROGRESS.md retain the delivery/release gates.

Manual Chrome inspection could not attach to the local self-signed fixture page.
The automated verified-TLS and Chromium navigation-header checks are the actual
browser-boundary evidence; no manual-browser success is claimed. This does not
establish platform edge behavior or real client compatibility.

No actual provider settings, credentials, grants, spending, deployment or budget
requests were used. The owner subsequently authorized the delivery recorded below.
AC-12–AC-14 still need separately approved hosted enrollment/client/lifecycle observations.

## Authorized delivery — 9 November 2026

The owner explicitly approved rebase merge, delivered Jira verification and branch
cleanup in guided chat. Pre-merge checks reconfirmed exact approved Jira fields,
personal decision revisions/authors, reviewed head, completed native reviews,
resolved threads and required checks. GitHub merged with the expected-head guard.

| Reviewed commit | Delivered commit | Patch comparison |
| --- | --- | --- |
| 4f689fc | a990a07 | equal |
| 600172b | d9b1e3a | equal |
| 7e07db3 | 81f8268 | equal |
| 6eda881 | e66b415 | equal |
| b6b772c | 6c09f29 | equal |
| 679d7ba | fd8c166 | equal |
| 2a8f829 | d354b90 | equal |
| e6c27e7 | d00de74 | equal |

`git range-diff 3435818..e6c27e7 3435818..d00de74` reports all eight
pairs equal; `git diff --quiet e6c27e7 d00de74` succeeds. Delivered revision is
`d00de747489c98b362d9ec78f035bc42ff4930bc`.
[Main CI run 42552979487](https://github.com/tzehon/ynab-mcp/actions/runs/42552979487)
passes **221 tests, zero failures**, and reports `CONTAINER_CHECK_OK`. The PR-only
metadata job is correctly skipped on main push; its final pre-merge run passed.

Native Jira Development shows PR #6 as MERGED and every delivered commit above.
Chrome navigation followed each delivered commit's associated PR #6 and its Jira
return link to the correct issue. Original and rebased commit entries both remain
in Jira history; delivered hashes, rather than only the original branch hashes,
were checked. Remote branch deletion was verified; local branch and stale remote
tracking ref were removed. Local main is synchronized and clean.

The four approved Jira fields remain exactly unchanged. Independent read-back
confirms Ready to release/category In Progress. The connector omits null resolution
fields; targeted JQL requiring empty Resolution and resolved date returns the issue,
with no further page. The complete project mismatch audit returns no issues.
AC-11 is complete; AC-12–AC-14 remain pending. No provider or deployment action was
performed, and real client/lifecycle behavior is still unverified.

### Post-merge metadata recheck

The delivery-evidence PR-body edit triggered
[run 42553395246](https://github.com/tzehon/ynab-mcp/actions/runs/42553395246).
Initial application checks passed, but the metadata job reported `Git range
unavailable`: after rebase and automatic branch deletion, its full checkout did
not include the original PR head. Temporarily restoring only reviewed `e6c27e7`
at the original issue branch allowed the unchanged validator to run. Attempt 2
passed both jobs. The temporary remote branch was deleted again, tracking refs
pruned, and absence of local/remote feature branches plus clean main verified.
No code/check was weakened. Section 2.6 documents this recovery; a permanent
workflow correction would require a separate reviewed application PR.
