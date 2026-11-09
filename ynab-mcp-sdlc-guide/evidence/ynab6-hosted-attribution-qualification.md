# Hosted attribution correction qualification

Date: 9 November 2026. This is implementation evidence, not an editable copy of
Jira requirements or an owner merge/release approval.

## Scope and revision

- [PR #8](https://github.com/tzehon/ynab-mcp/pull/8), branch `YNAB-6-hosted-attribution`.
- Tested/reviewed head: `4ef24dc1b9b6bc195399dfde7f406531de5a1408`.
- Base: `86eae2bb74db70a39bc745227fa9c092b894d210`.
- Two files, four added lines and two removed: shared hosted layout gains the
  prescribed YNAB affiliation/trademark footer and official-site link;
  `docs/hosting.md` records the operator requirement. About, Privacy, enrollment,
  consent and connection pages share that layout.
- Existing approved fields and additive release amendment remain unchanged.
  Minor copy discovery and owner direction are recorded separately in Jira.

## Validation actually run

The working checkout and an independent clean clone both pass `npm run check`
(strict typechecking, lint, build and 223 tests). From the clean clone:

| Command | Result |
| --- | --- |
| `npm ci --ignore-scripts` | Exact locked install passes |
| `npm run smoke:auth-fixtures -- --mode start` | Pass |
| `npm run smoke:auth-fixtures -- --mode dev` | Pass |
| `npm run smoke:auth-integrated -- --mode start` | Pass |
| `npm run smoke:auth-integrated -- --mode dev` | Pass |
| `npm run smoke:auth-hosted` | 3 tests pass |
| `npm run check:container` | Pass using local OrbStack |

Container evidence includes pinned image, unprivileged PID 1, private volume and
socket, bootstrap denial, competing-process refusal, orderly restart, crash
residue and bounded offline recovery, symlink refusal, image canary exclusion and
no secret logs. Existing HTTP tests retain GET/HEAD length, host/method, cookie,
state and provider-isolation coverage. No copy-mirroring test was added.

An initial install launched with npm's prefix option from the original checkout
failed a lockfile consistency check; rerunning from the clean clone directory
passed without changing the lockfile. This was a command-context correction.

## Review and CI

[Native review summary](https://github.com/tzehon/ynab-mcp/pull/8#issuecomment-6736573735)
covers the exact head above. Code review completed at 17:24:44 Asia/Singapore with
no findings. Security review completed at 17:26:07; finding-count fields are
unavailable/null, so completion is not represented as an explicit zero count.
No findings were posted and the inline-thread list is empty.

[Initial CI](https://github.com/tzehon/ynab-mcp/actions/runs/42593095103) passes both
required jobs. [Final metadata-edit CI](https://github.com/tzehon/ynab-mcp/actions/runs/42593579763) passes both required jobs. Logs confirm 223 tests, the container success marker and metadata PASS for event=edited on the reviewed head; AC-11–AC-14 remain explicitly pending. A description edit
temporarily used the wrong metadata fence; it was restored to `ynab-metadata`
without changing code, approved fields or validators.

## Remaining gates

Jira independently reads In Review, with empty resolution and resolved date;
the complete project mismatch audit is clean. Original Description, Spec, Plan
and Acceptance criteria match the pre-implementation read and approved snapshot.

Local AC-1–AC-10 are evidenced, including final metadata-edit CI.
Correction delivery AC-11 requires separate owner rebase-merge approval, delivered
patch/tree equivalence, main CI, native Jira navigation and branch cleanup.
Hosted AC-12–AC-14 remain pending. No merge, deployment, provider/configuration
change, credential access, live authorization or budget access occurred.

The previous unsaved ChatGPT setup tab is unavailable. During later release
preparation, obtain a fresh exact callback from a final-origin form and update
the private record/allowlist before deployment. Earlier callback evidence must
not be treated as a current saved client.

## Owner-authorized delivery — 9 November 2026

The owner explicitly approved rebase merge, delivered Jira verification and
branch cleanup in chat. Rechecked personal approval authors/revisions, all four
live fields against the approved snapshot, final-head native reviews, empty
review threads and green final pre-merge CI before merging.

- Delivered commit: `4167315808f77daa96b0b4bfc48f8484230dec10`.
- One rebased commit; patch and final tree exactly match reviewed `4ef24dc`.
- [Delivered-main CI](https://github.com/tzehon/ynab-mcp/actions/runs/42594130048)
  passes 223 tests and container checks.
- Native Jira Development lists merged PR #8 and delivered `4167315`. Browser
  navigation commit → associated PR #8 → Jira succeeds, and Jira's commit link
  opens the delivered commit. The commit title itself remains plain text.
- Remote branch auto-deleted; local branch removed after equivalence verification.
  Local main is synchronized and clean. Ordinary local deletion refused because
  rebase changes ancestry; explicit deletion followed verified patch/tree equality.
- Jira independently reads Ready to release, with empty resolution/resolved date
  and a clean complete project audit. Approved fields remain unchanged. AC-11
  delivery now passes; hosted AC-12–AC-14 remain pending.

Updating the merged PR description triggered [post-merge CI](https://github.com/tzehon/ynab-mcp/actions/runs/42594385375).
Its metadata job failed because the checkout lacks the original unrebased commit
after branch deletion: `Git range unavailable`. Delivered-main CI and pre-merge
CI remain green. The same updated PR event validates locally against retained
full history: AC-1–AC-11 passed, AC-12–AC-14 pending. No validator was weakened.
Automatic approval review rejected a proposed temporary remote-branch recreation
because cleanup was explicitly requested; no branch was recreated. Future work
should record final delivery evidence in comments or separately address closed-PR
checkout handling through a reviewed change. This remains a CI workflow limitation,
not a passed post-merge cloud metadata check.
