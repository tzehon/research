# Synthetic authorization component probe

Recorded 8 November 2026 with Node 26.13.0 and npm 11.20.0. All **14 checks passed**; see [results.json](results.json) and [the evaluation](../../authorization-component-evaluation.md). Exact dependency resolutions and integrity values are in package-lock.json. A fresh-directory copy of these published files passed `npm ci --ignore-scripts` and `npm test`; its 14-result JSON exactly matched the recorded result.

Run from this folder, or copy it to disposable scratch:

```sh
npm ci --ignore-scripts
npm test
```

The run opens a random loopback port and generates a disposable RSA key in memory. It follows synthetic public-native and confidential-web client code flows. Upstream requests are intercepted by a fetch stub: no real YNAB request or login occurs. Public YNAB URLs in the source identify the documented endpoint shape only. All accounts, secrets, cookies and token values are invented.

**Do not deploy this probe.** Its interaction handler automatically accepts synthetic login and consent, uses the development memory adapter, and relies on default artifact lifetimes/error rendering. Library warnings about those defaults are expected. It does not implement an MCP server, owner enrollment, user-facing consent, secure durable storage, production key management or a live YNAB integration. The client names label simulated OAuth profiles, not successful Codex/ChatGPT connections.

The program prints library notices followed by its JSON result; `results.json` is the extracted result object, not an unfiltered stdout redirect. A failed assertion exits nonzero. An environment that blocks listening on loopback must allow the local probe before it can run.

The local component checks do not establish full MCP/OAuth compliance or a security certification. Scope and outstanding validation are recorded in the evaluation. No application dependencies or configuration were changed by this research.
