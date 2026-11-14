# YNAB-10 validated spending analysis

## Current state — 14 November 2026

PR #15 is rebase-delivered at `2eb3dacfee0316f528fa5e47528b8d204927bdd9`, with all three patches and final tree equivalent to reviewed `990c48f908d3742f07016df8068045e75652275c`. Final native code/security reviews, PR/main CI, Jira navigation and branch cleanup pass. Exact-source deployment is SUCCESS, live health is OK and previous instance is removed. Documentation-only AGENTS.md cleanup PR #16 is reviewed/rebase-delivered at `0e9fe7b080763f58ae8d3b1ea4dd8662bcee841c`, equivalent to reviewed `1ede10d496b52ce4dcfe56a9ec89448fd94b4e4b`; final PR/main CI and branch cleanup pass. Only AGENTS.md differs from the deployed runtime, so no runtime redeployment was needed. Independent Jira read-back confirms Done/category done, Resolution Done with ID and populated resolution date. The complete project mismatch audit is empty.

## Enforced behavior

- Spending analysis accepts a selected plan and one through six explicit consecutive months, never caller-authored financial figures.
- All monthly reports must be complete, reconciled and mutually compatible. Missing or inconsistent evidence produces an error without partial totals or charts.
- Checked integer milliunits drive period/category totals, comparison deltas, canonical answer and inert SVG charts. Percentages use exact integer rounding with nonpositive baselines explicitly unavailable.
- Each month retains its three-second deadline and original admission/raw limits. Sequential orchestration has a nine-second absolute deadline within the existing ten-second HTTP connection limit; at most 30 provider GETs, no retries or financial cache.
- Raw budget activity is explicitly excluded as a spending source. Instructions route spending prompts through analysis; raw tools remain for source inspection and transaction drill-down.
- Open months require explicit opt-in and provisional labeling. Historical closed months can still change. Individual reconciled monthly snapshots do not imply an atomic multi-month snapshot.

## Local verification

All 331 tests pass, including 37 new analysis cases and both SDK eras. Exact-head PR CI includes container verification. Auth fixture/integrated start and dev smokes passed. Regression coverage includes missing/mixed evidence, unsafe integers, credits/negative values, nonpositive comparison baselines, false spike premises, malicious labels, output limits, cancellation, admission, deadlines and revocation.

Native code review identified a misleading comparison caption for unchanged nonzero spending. The correction explicitly says there are no category changes; an independent regression preserves the nonzero spending fact. Native code review of the corrected head passed without findings. Final native security review also completed without additional findings.

## Actual-client acceptance — passed

- Native Codex selected analysis first for a natural six-month/category/September prompt. Six current monthly reports matched independent transaction/category evidence; analysis period/category totals, signed comparison deltas and exact percentage matched. Returned canonical answer and every SVG numeric label matched the same facts. Unselected plan denied.
- The refreshed installed plugin exposes seven tools. ChatGPT web selected the shared plugin analysis tool, displayed matching monthly/category/comparison amounts and quoted its canonical answer exactly. A separate single unselected-plan request was denied, without retry/substitution.
- A fresh Codex session using only the shared app bridge, with native configuration excluded, passed the same six-month/source/chart comparison and denial. Observed tool events identify codex_apps and the YNAB plugin; native credentials cannot explain these results. No additional YNAB authorization was needed.
- After those checks, the explicitly authorized native local credentials/configuration were removed. All unrelated configuration was fingerprint-compared unchanged. A fresh normal-config Codex session again used shared-plugin analysis, matched current evidence and reproduced its canonical answer. Native ynab is absent from configured servers; hosted native support and other clients remain.
- Actual generated monthly, category and signed-comparison SVGs were rendered locally and visually inspected, with full labels and positive/negative bars. Temporary loopback preview was stopped afterward. The web client cannot render returned SVG strings inline and correctly disclosed this; no fabricated replacement was generated.
- Runtime setting hashes match before/after except SOURCE_REVISION. Inspected build/deployment/HTTP logs contain no known credential values or actual financial identifiers. This is a bounded log inspection, not a universal logging guarantee.

All financial contents, identifiers, source comparisons and execution transcripts remain in protected private evidence. Synthetic regression cases contain invented data only. The current release register is updated privately.

## Client and operational limits

The server controls its returned calculations, answer and chart artifacts. It cannot force arbitrary client prose to comply or guarantee that every client renders SVG. A client unable to render an artifact must disclose that limitation rather than invent a replacement. Shared-plugin availability alone does not establish connection reuse; native credentials must not mask a failed shared connection. A fresh-account or second-machine setup remains distinct from existing-account reuse.

Hosting remains the existing service on free credits only. Preserve the older incomplete hosted qualification gap, volume/keys, owner restrictions and source disconnection. No paid upgrade is authorized.

## Final follow-up verification

Both merged-description CI runs initially lacked the deleted original PR head. Temporarily restoring only the exact reviewed refs allowed the unchanged metadata checks to pass; both latest runs are successful. The temporary refs were then deleted and remote absence independently verified. No source or check was weakened. Use PR comments for post-cleanup completion evidence; retain the existing bounded recovery procedure for necessary body edits.

The current Codex Desktop chat also directly called the shared plugin: complete live analysis matched the private evidence, and an unselected plan was denied. This supplements the isolated CLI and web checks; no additional authorization or native credentials were used.
