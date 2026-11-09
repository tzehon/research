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

## Expiry control still needs a decision

The account API distinguishes the billing-period end from the Trial days-remaining value. The near billing-period end is not evidence that Trial credits expire then. The dashboard and API agree on the Trial day count, but neither inspected surface exposes an exact Trial-expiry timestamp. Initial-credit creation corroborates the documented signup-based duration; it does not prove the exact signup timestamp.

The approved release instructions require verified expiry. A private proposal offers an earlier fixed cutoff and a conservative minimum-days-remaining check, retaining every other cost/stop safeguard. That alternative has **not** been approved and does not authorize provisioning, credential transfer, deployment or spending. Otherwise obtain provider-confirmed expiry before deployment approval.

## Private release record and remaining work

Prepared an owner-only local release checklist outside both repositories, with exact target IDs, revision, runtime values, observed callbacks, credential references and current account evidence. It contains no secret values. Saving this additional record in 1Password is pending; do not confuse it with the two already-saved secret attachments.

1. Resolve the expiry-control decision and recheck account eligibility/usage before resource creation.
2. Finalize clean-source/image upload and the full SOURCE_REVISION label. A CLI upload deploys immediately; it is not a harmless staging command. Keep GitHub source disconnected.
3. Obtain separate concrete owner approval for the dedicated volume, secret transfer, exact deployment and spend envelope. Trial volume default is documented as 0.5 GB; actual allocation is unverified until approved creation/read-back. The volume dialog was inspected and cancelled without creation.
4. Verify public pages, edge behavior, volume ownership, denial checks and log canaries before separately approved live enrollment. Then qualify both actual clients and lifecycle behavior; fixtures only.

The Railway dashboard also displayed an active external-network incident. Check status before qualification; working dashboard access does not prove every client/network path works.

## Primary references checked

- [Railway volume defaults and billing](https://docs.railway.com/volumes/reference): Trial default 0.5 GB; used storage is billed, including initial filesystem metadata. No allocated volume was inferred from these docs.
- [Railway Free Trial](https://docs.railway.com/pricing/free-trial): duration/credit rules are general policy, not this account's exact expiration timestamp.
- [Railway CLI upload](https://docs.railway.com/cli/up): upload starts deployment; use explicit project/service/environment after approval.
- [Railway network incident](https://status.railway.com/incident/QBCLHG1V): access incident still displayed during this inspection.
