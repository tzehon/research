# Integrated YNAB sign-in — architecture and delivery plan

**Local mocked integration delivered on 8 November 2026; hosted and live qualification pending.** This replaces the earlier personal access token (PAT) route and pauses the separate Google/Auth0 login setup. Delivered Jira approvals cover local mocked behavior. Hosted implementation, provider setup and deployment require their own staged approval. Follow the normal intent → spec/AC → plan → implementation → reviewed PR → owner-authorized rebase merge process before deployment.

## Intended experience

1. Add the MCP service in Codex or ChatGPT and begin **Connect YNAB**.
2. The service's authorization component identifies the requesting client and obtains the required consent, then opens YNAB's own authorization page. Use your existing YNAB account and its usual Google sign-in there, if prompted. A separate Google/Auth0 login is not part of the desired experience.
3. Approve read-only YNAB access. The authorization component verifies the returned grant and owner account, stores upstream tokens privately, and returns a separate authorization code to the original MCP client.
4. The MCP client exchanges that code with the component for an MCP-specific access token. The server uses its separately stored YNAB token for upstream requests. No manual PAT creation or token copying is required.

There are still two authorization boundaries, but one guided connection experience. Additional client-consent screens may appear; do not promise exactly one click or one screen. The owner and plan allowlist remain enforced. YNAB access tokens must not be returned as MCP credentials or accepted directly on `/mcp`.

## O0 — Prove the architecture before more provider setup

The [MCP authorization specification](https://modelcontextprotocol.io/specification/latest/basic/authorization) permits a colocated or separate authorization server. Its [proxy security guidance](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices) requires audience separation and per-client consent. YNAB's OAuth API is an upstream grant provider; its documented flow alone is not proof that it can directly serve all MCP authorization/discovery requirements.

**Selection recorded:** [the component evaluation](authorization-component-evaluation.md) selects oidc-provider 9.13.3 plus oauth4webapi 3.8.8 after comparing Auth0 and FastMCP. All 14 synthetic probe checks passed. The local mocked-provider intent, spec-r1/ac-r1 and plan-r1 are owner-approved. [PR #5](https://github.com/tzehon/ynab-mcp/pull/5) now implements consent and encrypted durable storage with 183 passing tests; final-head code/security reviews are complete, with all findings fixed and resolved. Owner-authorized rebase merge delivered 3435818, with all 11 ACs, main CI, Jira navigation, cleanup and independent Jira closure checks passed. Real clients, live YNAB and hosted operation remain unverified. O0 component research is complete; this does not complete hosted authentication.

When revisiting the decision, compare a maintained OAuth authorization-server/bridge component with an Auth0-brokered YNAB connection. For either candidate, prove support for YNAB code exchange plus PKCE, stable account identification, protected access/refresh-token custody, MCP discovery/resource handling, intended Codex/ChatGPT registration and consent, and the deployment/cost model. Do not assume a generic Auth0 social connection also provides the token lifecycle needed by the adapter. Do not hand-roll an authorization server merely to skip setup.

Before issuance, bind the upstream account to the permitted owner using a server-verified account identifier. Verify YNAB's documented user-identity endpoint/schema and actual returned account ID in a controlled setup; do not treat an opaque token as an identity assertion, guess a subject from email, or automatically make the first public visitor the owner. Define a private, one-time owner enrollment mechanism or preconfigured allowlist in the approved design.

Pause A5 Google credentials and A6/A7 Auth0 client creation until this comparison resolves the issuer/broker choice. Keep existing Auth0/Google resources as incomplete setup records; no deletion, billing change or migration is implied. The local mocked verifier remains unchanged and cannot be deployed as this bridge.

## O1 — Specify and approve the new slice

The hosted authorization intent, spec-r1/ac-r1 and plan-r1 are owner-approved. Local implementation and final-head review were completed in [PR #6](https://github.com/tzehon/ynab-mcp/pull/6), at e6c27e7, with 221 passing clean-clone tests, both prior modes’ start/dev smokes, hosted TLS/proxy checks, container recovery and required mutation evidence. Local AC-1–AC-10 pass. Owner-authorized rebase merge delivered d00de74 with all eight patches/final tree identical, passing delivered-main CI, verified Jira navigation and branch cleanup. AC-11 is complete and the Task is Ready to release. AC-12–AC-14 remain pending hosted qualification. Continue using the approved Jira plan and PROGRESS.md. Provider setup, credentials, spending and deployment retain separate decisions; tools remain fixtures.

Search Jira for an existing matching issue before creating one. Draft the owner-only OAuth intent, then separately obtain spec/AC and implementation-plan approval. Resolve these design choices in Jira:

- An integrated authorization/consent UI, exact upstream and downstream callback paths, and session binding across both OAuth legs. Specify approved client registration, exact redirects, PKCE, resource/audience and code replay protection. Existing API token validation alone does not implement these duties.
- A YNAB confidential application using authorization-code flow, `scope=read-only`, random one-use `state` bound to the initiating owner session, PKCE S256 and an exact registered callback.
- Durable encrypted storage for upstream access/refresh tokens and expiry, keyed to the verified owner identity, plus protected MCP client consent/session/code state. Select the storage service, encryption/key handling, access controls, backup and recovery policy, and cost before provisioning it. Keep encryption keys separate from stored ciphertext. Request caches may stay disposable; OAuth grants cannot live only in memory or an ephemeral filesystem.
- Atomic token replacement on refresh, handling any returned replacement refresh token, concurrency across requests/replicas, provider failures and a revoked grant. Do not assume undocumented rotation behavior; test it. Invalid/revoked grants require reconnecting, never fallback to a PAT or anonymous access.
- Disconnect must remove the usable local grant and explain how to revoke provider access. Verify YNAB's available revocation controls before promising automatic provider revocation; local deletion alone does not establish upstream revocation.
- A narrowly authorized plan-selection step before normal tools can read live data. Empty allowlists deny tool access. Define the exceptional owner bootstrap discovery separately from ordinary tools.

[YNAB's OAuth documentation](https://api.ynab.com/#oauth-applications) supports authorization-code flow, refresh, PKCE S256 and a `read-only` scope. Its documented token request includes the confidential client secret even with PKCE. Use expiry from responses. Keep YNAB scope `read-only` distinct from MCP scope `ynab:read`.

## O2 — Register the YNAB OAuth application

Do this only after the exact callback and deployment plan are accepted. First inspect **YNAB → Account Settings → Developer Settings → OAuth Applications** for an existing project registration; reuse it across machines.

Before registration, verify [YNAB’s current application requirements](https://api.ynab.com/#oauth-requirements): use compliant application/domain naming and publish an accurate, accessible privacy policy. The 9 November [release preflight](evidence/ynab6-release-preflight.md) found both prerequisites unfinished; the correction is owner-authorized and delivered in [PR #7](https://github.com/tzehon/ynab-mcp/pull/7) at 86eae2b. See the [registration/bootstrap sequence](evidence/ynab6-registration-bootstrap.md) before provider setup. The [public service page](public-service/README.md) and [privacy policy](public-service/PRIVACY.md) are now published and anonymously accessible. ChatGPT manual static-client settings are inspectable while offline; the local Codex saved-callback probe passes. Include the initial GitHub publication URLs explicitly in the later provider-registration decision; YNAB has not yet accepted them. Canonical hosted pages and actual client connections remain pending. Create an application with clear project identity and the exact approved HTTPS redirect URI. Review the displayed API terms/application requirements before accepting them. Keep the client ID, secret and callback in the private register; install the secret only through the approved server/broker secret mechanism. This registration is distinct from any Google OAuth client and the Codex/ChatGPT clients. Do not add YNAB secrets to the Google connection.

YNAB starts new OAuth applications in Restricted Mode; inspect the actual account's limit and approval requirements before extending beyond this owner-only project. No public multi-user launch is part of this change.

## O3 — Implement and validate with mocks

The local-only slice is delivered through PR #5. A separate hosted slice must preserve these protections while explicitly specifying and testing every new runtime and I/O permission; changing the bind address alone is insufficient.

Through a new application PR, implement the approved UI/session, start/callback routes, token exchange, secure store, refresh, disconnect and bounded upstream reads. Reuse reviewed adapter constraints and secret-safe logging. Redact authorization codes, tokens, cookies, query strings and financial payloads from logs/errors; credentials never enter MCP arguments/results.

Acceptance must cover missing/wrong owner, denied consent, expired/replayed/mismatched state, wrong callback, failed PKCE/token exchange, unavailable storage, token expiry and concurrent refresh, restart persistence, revoked access/reconnect and disconnect. Fixture tools must make no live budget requests; the explicitly approved OAuth exchange/account-identity lookup is a separate control path. Mock tests are not evidence of live provider interoperability.

## O4 — Deploy fixtures, then connect privately

Complete protected hosting and the fixture matrix in both Codex and ChatGPT before live tool reads. With integrated sign-in, the owner may need a real YNAB authorization grant to establish the initial MCP connection while tools still use fixtures. Make that ordering explicit in Jira; authorize the bounded account-identity lookup separately from budget reads. Obtain the normal deployment/provider-consent decisions. Deploy approved OAuth routes and durable storage with owner enrollment closed to strangers. Keep fixture tools isolated from YNAB budget data until live enablement.

For the current hosted authorization slice, let the owner perform the separately approved real **Connect YNAB** sign-in/consent. Verify callback completion and encrypted persisted grant without revealing tokens, then qualify both clients using only built-in fixtures. Do not select real plan IDs or switch tools to live data in this slice.

Live plan selection and budget reads require a later separately specified, approved and reviewed implementation. Only after that work is delivered and enabled may its approved setup select a nonempty allowlist, perform narrow reads from each client and compare results privately with YNAB.

## O5 — Prove refresh, disconnect and recovery

Observe an actual expiry/refresh cycle and restart persistence. Exercise reconnect after revoked/expired authorization, disconnect and negative owner/plan tests using the approved test procedure. Confirm the deployed `read-only` grant and GET-only adapter policy without attempting a write against real budget data. State separately what is verified by configuration, mocked tests and live reads.

Before rollback, check compatibility with token-store schema, current encryption keys and current grant state. Never restore a stale token database or revoked credential merely to match an old image. Changing computers reuses the hosted grant; sign in to MCP normally instead of copying tokens.

Only then complete RD-07/P5-live. Keep actual provider identifiers, token-store coordinates, credentials and financial values outside this public guide.
