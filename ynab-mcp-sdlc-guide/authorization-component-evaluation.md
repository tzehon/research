# Authorization component evaluation

Decision date: **8 November 2026**. Select **oidc-provider 9.13.3** as the MCP authorization-server engine and **oauth4webapi 3.8.8** as the upstream YNAB OAuth client. Retain TypeScript/Node and jose verification. This is a component selection for the next Jira intent, supported by documentation and 14 synthetic checks. It is not a completed integration or production approval.

## Desired experience and boundaries

Codex/ChatGPT starts Connect YNAB, the owner grants client-specific consent and signs in through YNAB's own page using their existing account. The bridge retains the upstream grant and issues a separate MCP authorization code/token. A separate Google/Auth0 login and manual PAT are excluded from this direction. Consent screens may still be required; one guided flow does not imply one screen.

The authorization engine handles protocol mechanics. Our application must supply the consent interaction, secure session/account binding, durable adapters, upstream refresh coordination and operating policy. A maintained engine reduces custom protocol code; it does not remove these responsibilities.

## Options considered

| Option | Evidence and fit | Decision |
| --- | --- | --- |
| [oidc-provider](https://github.com/panva/node-oidc-provider) + [oauth4webapi](https://github.com/panva/oauth4webapi) | Maintained Node libraries, MIT licenses; customizable interactions, resource-specific JWT access tokens, PKCE and static clients. Upstream library supports OAuth code/refresh responses without requiring an ID token. Fits the existing Node/TypeScript service. Exact selected versions exercised locally. | Selected. Own the interaction and storage implementation; preserve separate tokens. |
| Auth0 custom OAuth2 connection + Token Vault | Official docs support custom OAuth2 providers, profile mapping and PKCE configuration. Token Vault supports custom social connections and upstream token exchange. However, its documentation distinguishes authentication through `/authorize` from connected-account creation through the My Account API. A single custom-connection login is not sufficient evidence that the desired stored-grant flow is complete. | Possible alternative, not disproven. Would need live proof of flow composition, custom API client, tenant feature availability and cost. No tenant changes in this evaluation. |
| [FastMCP OAuthProxy](https://gofastmcp.com/docs/servers/auth/oauth-proxy) | Purpose-built upstream OAuth proxy with documented client consent, browser binding, PKCE forwarding and configurable storage. Python framework means porting the app or operating an additional service. | Viable alternative; documentary comparison only. Not runtime-tested here. Prefer the existing Node stack. |

Auth0 references: [custom OAuth2 connection](https://auth0.com/docs/authenticate/identity-providers/social-identity-providers/oauth2), [Token Vault](https://auth0.com/docs/secure/call-apis-on-users-behalf/token-vault), [connected-account flows](https://auth0.com/docs/secure/call-apis-on-users-behalf/token-vault/connected-accounts-for-token-vault), and [custom API token exchange](https://auth0.com/docs/secure/call-apis-on-users-behalf/token-vault/access-token-exchange-with-token-vault).

## YNAB and client contracts

[YNAB's official OAuth documentation](https://api.ynab.com/#oauth-applications) describes authorization-code flow, PKCE S256, confidential client-secret exchange, refresh tokens and the `read-only` scope. PKCE does not replace its documented client secret. Use returned expiry values; do not assume undocumented refresh-token rotation behavior.

The [official OpenAPI schema](https://api.ynab.com/papi/open_api_spec.yaml) describes `GET /v1/user` and `data.user.id` as a required UUID. This is the proposed account-binding key after a server-side lookup with the upstream grant. The schema does not provide an email identity contract. Actual owner identity and the live response have not been verified. Specification must define a preconfigured owner or private enrollment procedure; the first public visitor must never become owner automatically. Schema fetched for this evaluation had SHA-256 `de784d4bf470e5e34d0ea6afb899791de9c418fcbea91fc2ffdfba634784491e`.

The [MCP authorization specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) and [security guidance](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices) require the MCP-facing authorization boundary and relevant resource/token protections. YNAB's token must remain upstream; it is not an MCP credential. Exact discovery, issuer/resource handling, consent and registration must be implemented and tested in the application.

Start with explicitly registered public-native and confidential-web client profiles. Installed Codex CLI help exposes explicit OAuth client ID/secret/resource and registration controls; [OpenAI's custom MCP guidance](https://developers.openai.com/api/docs/guides/custom-mcp-server) documents static OAuth credentials. This supports the proposed route but does not prove either actual client works. Obtain actual callback URIs and test both clients later. Open dynamic registration is outside the proposed slice.

## Observed validation

[Reproducible probe and lockfile](evidence/auth-component-probe/README.md), [source](evidence/auth-component-probe/probe.mjs), and [result](evidence/auth-component-probe/results.json) are committed with this evaluation. Runtime: Node 26.13.0, npm 11.20.0; exact direct dependencies oidc-provider 9.13.3, oauth4webapi 3.8.8 and jose 6.2.15. Scratch installation used scripts disabled; npm reported zero known vulnerabilities at evaluation time, which is not a security certification.

| Check | Observed result |
| --- | --- |
| Discovery | Exact issuer, S256 and authorization-response issuer support advertised |
| Native public client | Code + PKCE yields RS256 `at+jwt` with exact MCP audience, synthetic owner and `ynab:read` |
| Wrong JWT audience | Rejected by verifier |
| Authorization-code replay | Rejected |
| Wrong PKCE verifier | Rejected |
| Missing PKCE | Rejected |
| Unknown authorization resource | Rejected |
| Unregistered callback | Rejected without redirect |
| Resource substitution at token endpoint | Rejected |
| Confidential web client | Code + PKCE + `client_secret_post` succeeds |
| Incorrect client secret | Rejected |
| Upstream callback state mismatch | Rejected |
| YNAB-shaped code exchange | Stubbed OAuth response without ID token accepted; secret, callback and PKCE serialized |
| YNAB-shaped refresh | Request serialized and stubbed response parsed |

The probe uses literal loopback, generated keys, invented accounts and automatic synthetic consent. Upstream calls are stubbed. The engine warns about its development memory adapter and default lifetimes/error rendering; these defaults are intentionally confined to the disposable probe.

**Not validated:** actual Codex/ChatGPT connections; live YNAB behavior; real owner binding; user consent/session security; durable storage, restart and refresh concurrency; key rotation; deployment; or full MCP compliance. Negative cases above cover only the named conditions. For example, resource substitution rejection does not establish the complete missing-resource policy. The existing application's mock verifier has not been changed to trust this engine.

## Implementation and operating decisions still required

- Resolve routes, discovery and exact issuer/audience policy, both callback/state/PKCE lifecycles, consent and browser-session binding, allowed clients, token lifetime and MCP refresh policy in the specification.
- Select a concrete durable adapter with encryption, keys stored separately, transactional state/code consumption and refresh coordination, restart behavior and recovery. The library's in-memory adapter is not deployment storage. Choose a local synthetic-state implementation and an explicit future hosting path; do not provision a database implicitly.
- Define upstream disconnect/revocation behavior and reconnect. Local deletion is not proof that YNAB revoked a token. Preserve the plan allowlist and separate identity lookup from budget reads.
- Review signing-key rotation, error/log redaction, storage failure and revocation behavior. Authentication implementation requires normal PR and current-head review.
- MIT library use adds no library subscription fee. Railway compute, durable storage, backups and operation still have costs; no hosted quote or paid resource is approved by this selection.

## Delivery handoff

Updated handoff on 8 November 2026: the owner approved intent draft-r1 and spec-r1/ac-r1 for **local integrated authorization using a mocked provider and fixture tools**. Proposed plan-r1 is saved in Jira Plan review, covering encrypted local SQLite, native I/O controls, consent and token lifecycle, all 11 criteria, delivery and recovery. Scratch strict dependency resolution passed; the adapter and integrated application are not yet implemented or tested. Saved fields and the attached/downloaded plan snapshot match. Private issue/comment/attachment identifiers stay in Jira, not this public evaluation.

Owner plan approval permits implementation through an application PR; merge still requires a separate owner decision. Hosted/live-provider and actual-client qualification remain a later milestone. Continue with [O1 in the authentication guide](03b-ynab-oauth.md#o1--specify-and-approve-the-new-slice). Existing Auth0/Google resources are retained, and no application implementation or deployment occurred during planning.
