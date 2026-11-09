# Registration and discovery ordering — 9 November 2026

Preparation after delivered PR #7 at `86eae2bb74db70a39bc745227fa9c092b894d210`.
This report records evidence and next choices; it grants no deployment or provider
permissions. Hosted AC-12–AC-14 remain pending.

## Dependency confirmed in the delivered code

`src/oauth/hosted-config.ts` requires real YNAB client credentials, both exact
static-client callbacks, the web-client authentication method/secret and private
runtime keys before either normal or closed-enrollment startup. The static
landing/privacy routes run behind hosted readiness. Closed enrollment therefore
is not a credential-free discovery/publication mode.

The approved hosting instructions register the YNAB application only after the
canonical landing and privacy pages are publicly accessible. ChatGPT's inspected
setup form had not yet yielded the exact callback/auth-method pair. Consequently,
starting the full runtime merely to discover these values would require inputs
that are not yet established. Do not use dummy credentials, guessed callbacks,
open dynamic registration, a tunnel to a local test mode, or synthetic signing
keys to bypass this order.

## Actual Codex callback-only probe

Ran installed Codex CLI **0.163.0** against a disposable loopback metadata server,
using command-line-only configuration overrides and `mcp login --no-browser`.
No server was added to the saved configuration. No browser, real provider, consent,
authorization code, token exchange or tool call was used. The process received
EOF instead of a callback; listeners were closed afterward. State/PKCE values
were not retained in the evidence output.

The supported static-client override is `mcp_servers.<name>.oauth.client_id`.
An initial top-level `oauth_client_id` attempt was not applied and reached a
DCR-not-supported error; that attempt does not establish a client limitation.
After checking the official config/source, the nested override used the supplied
synthetic client ID without a registration endpoint. An initial buffered-output
capture missed the printed URL; the corrected capture produced the observations
below.

| Request property | Observed |
| --- | --- |
| Static client | Supplied synthetic native client ID |
| Response type / PKCE | `code` / `S256` |
| Scope | `ynab:read offline_access` |
| Callback | Literal `http://127.0.0.1:<ephemeral-port>/callback/<callback-id>` |
| Explicit `oauth_resource` plus discovery | Two identical resource parameters |
| Discovery without `oauth_resource` override | One exact discovered MCP resource |
| Requests received | MCP challenge, protected-resource metadata, authorization-server metadata only |

The printed callback belongs to this disposable URL and configuration, not the
future hosted service. A command-overridden login has no callback persisted by
`mcp add`, so it is not evidence that a newly added hosted connection will use
the same path shape. Observe the production connection's actual callback later.
The explicit-resource duplication is a setup compatibility finding, not a reason
to relax server validation. Recheck the production request and prefer the single
discovered resource if it behaves the same there.

The reproducible [probe](codex-callback-probe.py) uses Python's standard library
and the installed `codex` executable. Run from a local terminal with loopback
access; it performs no model/API request:

```sh
python3 ynab-mcp-sdlc-guide/evidence/codex-callback-probe.py
python3 ynab-mcp-sdlc-guide/evidence/codex-callback-probe.py --explicit-resource
```

This is request-shape evidence only. It does not pass actual hosted client
acceptance, prove token authentication, or qualify refresh behavior.

## Next concrete preparation

1. Inspect whether entering the proposed HTTPS URL in ChatGPT's setup form reveals
   static settings before a reachable server is required. Do not save a connection
   or guess the resulting callback/auth method. This can remove one dependency
   without a server change.
2. Prefer a minimal, separately specified closed discovery/publication phase if
   the client genuinely requires a reachable origin. It would expose only static
   landing/privacy, health and accurate authorization/resource metadata; reject
   authorization, enrollment, tokens and MCP execution; make no provider calls;
   need no owner/grant store or real credentials; and advertise no DCR/CIMD. This
   phase does **not** exist in the delivered application. Any implementation needs
   a Jira amendment, tests, PR and separate merge decision before deployment.
3. An alternative is an approved public static policy/landing publication before
   YNAB registration, then the existing closed-enrollment runtime after client
   settings are established. A rendered GitHub page is a candidate, but acceptance
   of its URL and the change from the approved canonical `H/privacy` registration
   sequence have not been verified. Do not silently substitute it.
4. Before any hosted phase, finalize the actual available compliant hostname,
   exact artifact, port/health behavior, resource needs, observed trial expiry
   and attended credit-only stop procedure. Put exact values in 1Password and
   obtain the concrete provider/deployment decision. A metadata-only phase still
   consumes hosting resources and needs separate authorization.
5. Register YNAB only after the chosen public-policy sequence, callback and
   application form are concrete. The owner accepts the displayed agreement and
   handles credentials through the approved private workflow. Then provision the
   full reviewed runtime, run platform-log canaries and request live enrollment.

No provider/domain settings, real credentials, agreement acceptance, deployment,
spending or live YNAB budget access occurred in this preparation. No new private
1Password release record has been saved/read back.

## Primary references checked

- [YNAB application requirements](https://api.ynab.com/#oauth-requirements)
  require a published policy and compliant application/DNS naming.
- [OpenAI authentication guidance](https://developers.openai.com/plugins/build/auth#redirect-url)
  says to copy the exact management-page callback; its shape depends on issuer
  identification. This does not substitute for observing this connection.
- [Official Codex configuration source](https://github.com/openai/codex/blob/main/codex-rs/config/src/mcp_types.rs)
  and [CLI registration source](https://github.com/openai/codex/blob/main/codex-rs/cli/src/mcp_cmd.rs)
  describe the nested OAuth configuration and callback persistence. These moving
  source references informed the probe; the installed CLI observation is the
  version-specific evidence.
