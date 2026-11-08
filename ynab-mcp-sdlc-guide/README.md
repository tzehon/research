# YNAB MCP on Railway: a resumable Codex/Jira delivery guide

Build a personal YNAB MCP server in a **separate GitHub repository**, host it on Railway, and connect it to Codex and ChatGPT. Use Jira as the authoritative record for requirements and decisions, with two-way links to implementation in GitHub.

**Status: guide and execution record.** Application code lives in the separate public repository. Local fixture transport, mocked read-only tools and mocked owner authentication have been delivered through PRs; hosted authentication and live data remain incomplete. Read [PROGRESS.md](PROGRESS.md) for current verified state. Ticket identifiers such as `YNAB-123` remain examples. Recheck changing provider interfaces when executing each phase.

**Authentication direction updated 8 November 2026:** use an integrated **Connect YNAB** experience, with YNAB OAuth for upstream access and separate MCP tokens issued by an authorization component. No manual PAT and no separate Google/Auth0 login in the desired flow. Selected oidc-provider plus oauth4webapi after [component evaluation and 14 synthetic checks](authorization-component-evaluation.md). The local mocked-provider intent, specification/AC and plan are approved. [PR #5](https://github.com/tzehon/ynab-mcp/pull/5) implements the local flow with encrypted storage and 183 passing tests; final-head code/security reviews are complete. Owner-authorized rebase merge delivered it at 3435818; all 11 ACs, main CI, Jira navigation, branch cleanup and independent Jira closure checks passed. Hosted operation, real clients and live-provider qualification remain pending. [Continue with the revised authentication plan](03b-ynab-oauth.md). Existing Auth0/Google setup is paused, not deleted.

## Start here

1. Read [guide agent instructions](AGENTS.md) and [preflight and machine setup](00-preflight.md).
2. Fill the non-secret resource register and checkboxes in [PROGRESS.md](PROGRESS.md).
3. Follow the chapters below in order. Each checkpoint needs observed evidence before it is marked complete.
4. At the end of a session, commit and push the progress update. On another machine, pull it and use [resume instructions](06-operate-and-resume.md).

| Phase | Follow this chapter | You finish with |
| --- | --- | --- |
| 0 | [Preflight](00-preflight.md) | Account/client eligibility checked; local tools ready |
| 1 | [Jira and GitHub](01-jira-and-github.md) | Jira Free space, separate repo and integration configured; link test follows the first PR in Phase 2 |
| 2 | [Codex delivery workflow](02-codex-workflow.md) | Reusable issue/approval/PR conventions and first accepted plan |
| 3 | [Build the server](03-build-server.md) | Tested local server using synthetic data |
| 3a | [Integrated authentication plan](03b-ynab-oauth.md) | Approved issuer/bridge, owner binding and token lifecycle; prior [Auth0 setup](03a-authentication.md) is paused |
| 4 | [Deploy to Railway](04-railway-deployment.md) | Stable HTTPS endpoint, initially serving fixtures |
| 5 | [Connect both clients](05-client-connections.md) | Codex and ChatGPT authenticated end-to-end; then YNAB live read smoke test |
| 6 | [Operate, resume, and extend](06-operate-and-resume.md) | Repeatable new-machine setup, rollback, maintenance and later automation |

Phases 3a–5 have one intentional loop: create the Railway domain using fixture mode, register that exact resource and the client callbacks with the selected authorization component, then complete authentication testing. Do not enable budget reads until the public endpoint rejects unauthorized access and both clients pass fixture checks. The revised integrated flow may require owner YNAB consent and a bounded identity lookup before fixture login; specify that ordering in Jira.

## Agreed repository workflow

On 7 November 2026, the owner selected **public `tzehon/ynab-mcp`**, with all changes submitted through feature branches and pull requests. **Do not push directly to `main`.** Configure Codex cloud automatic code review before the first implementation PR, and verify review of the latest revision before merging. Account-specific setup details and credentials stay in 1Password. The repository now has delivered local slices, PR-only protection and every-push Codex review; see PROGRESS.md for evidence and pending hosted work. This PR-only policy applies to ynab-mcp; research progress updates may be pushed to main.

## Recommended first release

- One owner, one allowlisted identity, one hosted service, read-only YNAB tools.
- Node.js LTS + TypeScript + the current stable official MCP TypeScript SDK, with exact versions captured in the application repository.
- Streamable HTTP at `/mcp`, a minimal `/healthz`, an MCP authorization component, and server-held YNAB OAuth grants.
- Durable protected OAuth grant and consent storage is now required; select its design and cost before provisioning. Request caches remain disposable.
- Jira intent/spec/plan approval, GitHub PRs and CI, explicit release verification. Begin with manual stage transitions.
- Use Jira's Development panel and GitHub links first. A custom traceability dashboard is a later optional ticket.

These are starting decisions, not already approved product requirements. Confirm them in your first Jira intent. Writing to YNAB, multiple users, a custom traceability UI, and autonomous incident repair are separate later scopes. A minimal consent/connection UI belongs to the proposed integrated authentication work.

```mermaid
flowchart LR
    C[Codex / ChatGPT] -->|Connect YNAB and client consent| A[MCP authorization component]
    C -->|MCP access token over HTTPS| M[Railway: YNAB MCP]
    M -->|Validate MCP issuer, audience, scope, owner| A
    A -->|YNAB OAuth login and consent| Y[YNAB]
    M -->|Separate stored YNAB access token| Y
    J[Jira: intent, spec, plan, approvals] <-->|Issue keys and links| G[GitHub: code, PRs, CI, releases]
    G -->|Approved revision| M
```

MCP and YNAB credentials are different. Your MCP server does not need an OpenAI API key to expose YNAB tools. Your normal Codex/ChatGPT access is separate; optional Codex review jobs in CI may require API credentials and billing.

## Where records belong

| Record | Authoritative home |
| --- | --- |
| This reusable guide and portable setup index | `research/ynab-mcp-sdlc-guide/` |
| Intent, specification, plan, acceptance criteria, approval | Jira issue |
| Source, tests, lockfiles, operating instructions, PR review | Existing `ynab-mcp` repository |
| Read-only copy of an approved specification used by CI | Evidence artifact referenced from Jira/PR, labelled with revision/hash |
| Tokens, passwords, client secrets | Password manager, Railway variables or appropriate client credential store |

The progress file stores links and checkpoints, not a second specification. If the research repository is public, keep sensitive resource identifiers in a private register and put only its password-manager item name in PROGRESS.md. Neither repository should contain transaction exports, real payees, balances or authentication material.

## Ask Codex to guide one session

> Read this guide's README and PROGRESS.md. Inspect the current resources before suggesting creation. Identify the first incomplete checkpoint and its prerequisites. Help me complete that phase, use the linked Jira issue as the authoritative specification, and stop at a decision that needs my input. Record only outcomes you verified. Do not recreate existing accounts/projects or mark a planned action complete.

Useful starting templates: [Jira issue](templates/issue.md), [application AGENTS.md](templates/AGENTS.md), [PR description](templates/pull_request_template.md), and [initial backlog](templates/backlog.md).

## Validation of this guide

This is an authored implementation plan, not a tested deployment. Local document links and examples are reviewed before commit. Real OAuth exchange, YNAB API access, Railway deployment and both client integrations remain acceptance work in the phases below. References are placed near the instructions they support; follow their current versions if provider interfaces change.
