# Hosted deployment readiness — 9 November 2026

Preparation record only. Jira owns requirements and approval; hosted AC-12–AC-14 remain pending.

## Verified this session

- Owner confirmed the generated server key bundle and separate web-client secret are saved in the existing 1Password item. Custody is owner-confirmed; independent vault restore/byte comparison was not performed. Existing protected local originals remain outside Git.
- Application main remains clean at `4167315808f77daa96b0b4bfc48f8484230dec10`, matching locally recorded origin/main. No application edits or new deployment.
- Current Jira read-back is Ready to release with empty resolution/resolved date; complete project consistency audit is clean.
- Railway service remains offline with source disconnected. One replica, unchanged port, fixed 2-vCPU/1-GB service limits, serverless off. No volume attached; default builder/restart/health settings are not yet the finalized release configuration.
- ChatGPT callback was reobserved in the held unsaved setup form. Exact value is in the protected private release record; actual client authentication remains untested.
- Installed official Railway CLI 5.71.0 in an isolated temporary directory. Its existing authorized session was sufficient for read-only account queries; no new login/access grant was needed. It made no provider mutations.
- Account API confirms active Trial status, no usage subscription, no payment method and no workspace hosting usage limit. A separate agent-tooling limit must not be mistaken for a hosting limit. Private amounts and account IDs are omitted here.

## Expiry control — owner approved

The account API distinguishes the billing-period end from the Trial days-remaining value. The near billing-period end is not evidence that Trial credits expire then. The dashboard and API agree on the Trial day count, but neither inspected surface exposes an exact Trial-expiry timestamp. Initial-credit creation corroborates the documented signup-based duration; it does not prove the exact signup timestamp.

The owner personally approved the earlier fixed cutoff and conservative minimum-days-remaining check in Jira on 9 November. The comment was independently read back; all other approved cost/stop safeguards remain. This resolves the expiry-control decision without claiming an exact provider expiration timestamp. It does not authorize provisioning, credential transfer, deployment or spending.

## Private release record and remaining work

Prepared an owner-only local release checklist outside both repositories, with exact target IDs, revision, runtime values, observed callbacks, credential references and current account evidence. It contains no secret values. The owner confirmed this additional record saved in 1Password. Contents were not independently restored; the two generated secret attachments were already owner-confirmed saved.

1. Recheck the approved expiry controls and account eligibility/usage before resource creation.
2. Use the prepared clean-source upload and full SOURCE_REVISION label only after deployment approval. A CLI upload deploys immediately; it is not a harmless staging command. Keep GitHub source disconnected.
3. Obtain separate concrete owner approval for the dedicated volume, secret transfer, exact deployment and spend envelope. Trial volume default is documented as 0.5 GB; actual allocation is unverified until approved creation/read-back. The volume dialog was inspected and cancelled without creation.
4. Verify public pages, edge behavior, volume ownership, denial checks and log canaries before separately approved live enrollment. Then qualify both actual clients and lifecycle behavior; fixtures only.

The Railway dashboard also displayed an active external-network incident. Check status before qualification; working dashboard access does not prove every client/network path works.

## Primary references checked

- [Railway volume defaults and billing](https://docs.railway.com/volumes/reference): Trial default 0.5 GB; used storage is billed, including initial filesystem metadata. No allocated volume was inferred from these docs.
- [Railway Free Trial](https://docs.railway.com/pricing/free-trial): duration/credit rules are general policy, not this account's exact expiration timestamp.
- [Railway CLI upload](https://docs.railway.com/cli/up): upload starts deployment; use explicit project/service/environment after approval.
- [Railway network incident](https://status.railway.com/incident/QBCLHG1V): access incident still displayed during this inspection.

## Concrete closed-deployment proposal — prepared, not executed

Verified the owner expiry approval and all four live issue fields against the original approved snapshot. Status remains Ready to release; complete consistency audit is clean. Current Railway API again reports no active deployment, no source and no volume, with eligible Trial status. Callback values remain privately recorded; recheck the held web-client form before applying them.

Prepared a clean git archive of delivered `4167315808f77daa96b0b4bfc48f8484230dec10` and verified all 128 tracked files against Git blob hashes. Archive SHA-256: `369ab05e2419508762a773178536fb5ec9c91d68007a0a41dfcc3a63f99aacfb`. No real credential was an input. Built the pinned Dockerfile locally for Linux amd64 using the full SOURCE_REVISION. Verified architecture/revision label; local image identifier: `sha256:2d9a527108b2e309c160519bd66035459e4591f8eb040eb4bd2709960339a112`.

Ran the reviewed container checks with `DOCKER_DEFAULT_PLATFORM=linux/amd64`: passed pinned image, unprivileged PID 1, private volume/socket, bootstrap denial, competing-process refusal, orderly restart, crash residue, bounded offline recovery, symlink refusal, image-canary exclusion and no secret logs. Only disposable synthetic credentials/local test storage were used. The build and source archive are local evidence, not a deployed Railway image. Prior delivered-main CI still supplies the complete 223-test result; that suite was not unnecessarily rerun.

Saved a concrete `closed-deployment-r1` proposal in Jira and a protected local record, separate from the already-saved preparation file. It covers exact existing targets, reviewed revision/source archive, a dedicated volume capped at 0.5 GB, private credential transfer, fresh short-lived enrollment capability, one replica/process, existing region/limits, no sleeping/autodeploy, `/healthz` with 300-second timeout, and no automatic restart for attended initial qualification. Actual volume allocation must be read back before deployment. It includes cumulative Trial usage accounting across billing-period rollover, attended checks/stop procedure and continuing storage charges; no guaranteed hard spending cap is claimed.

The planned manual Railway upload rebuilds this exact clean source with the pinned Dockerfile; record and verify remote build/deployment evidence before accepting it. It does not claim byte-identical local/remote image digests. Runtime secrets are not declared as Dockerfile arguments. No source reconnection or registry publication is needed. References: [Dockerfile detection and build arguments](https://docs.railway.com/builds/dockerfiles), [health checks](https://docs.railway.com/deployments/healthchecks).

Owner approval of the concrete resource/credential/spend/deployment proposal is pending. After it, perform only closed-mode public boundary/storage/log-canary checks, then stop compute at session end. Live YNAB consent, normal owner mode and actual-client qualification remain separately approved steps. No provider settings, credentials, resources or deployment were changed in this preparation session; application checkout remains unchanged.

## Subsequent execution — 10 November

The owner approved closed-deployment-r1 and it was executed. The service was stopped after attended checks; a hosted acceptance requirement remains unmet. See the [closed-deployment evidence](ynab6-closed-deployment.md) for current results and resume conditions. The pending-decision wording above records the earlier preparation checkpoint.
