# MCP Tools for YNAB — privacy policy

Publication status: the reviewed service policy is published here before initial
registration. The hosted service is not running yet. The processing described
below applies when the owner separately enables it. No real service credentials,
grants or budget data have been collected through this publication.

[About the service](README.md)

## Privacy policy

Last updated: 9 November 2026. This policy covers this private, owner-operated service. It is not a public multi-user service.


### Purpose and information used

The service verifies its owner and authorizes Codex and ChatGPT to use synthetic fixture tools. It processes a YNAB account identifier, OAuth codes and access/refresh credentials, client permissions, short-lived setup information and browser session cookies. It does not collect your YNAB password. Although YNAB's read-only permission can allow budget reads, this version only uses YNAB authorization and account-identity operations; it does not retrieve or store budgets or transactions.


### Storage and sharing

Authorization records are encrypted on the server's persistent storage. The operator keeps encryption and signing material separately in private runtime settings and 1Password. YNAB credentials remain on the server and are not supplied to Codex or ChatGPT. Those clients receive separate service credentials and synthetic tool results.

Railway hosts the service and terminates HTTPS, so it processes network traffic and hosts runtime data. YNAB processes sign-in, consent, token and account-identity requests. OpenAI processes your client interactions under its own policies. This application includes no analytics or advertising. Application logs use bounded operational metadata rather than credentials or financial payloads; hosting and client platforms may keep their own logs. Their retention and deletion are controlled separately, and the operator must verify platform logging before enabling real sign-in.


### Retention

Authorization codes last up to one minute, interaction records up to five minutes, normal browser sessions and service access tokens up to one hour. Continued-access grants expire after seven idle days or thirty days overall. Expired records become unusable; stored expired records are reclaimed in bounded batches during later writes, not necessarily at the instant of expiry. Upstream credentials remain until disconnect or invalidation; their usability follows YNAB's expiry and revocation rules. Owner binding and enrollment records persist to prevent unauthorized re-enrollment.


### Disconnect and deletion

Use Disconnect on the authenticated connection page to invalidate both clients and remove usable locally stored grants and upstream credentials. Owner binding remains. Disconnect does not revoke the application's permission at YNAB; revoke that separately in your YNAB account settings. Logical record deletion does not promise immediate physical erasure from storage or provider logs.

For complete service-data removal, you, the owner and operator, can stop the service and prevent restarts, revoke YNAB access and remove the client connections, then delete the dedicated authorization storage and any private copies or backups you control. Remove associated runtime secrets and private register copies when retiring the service. Follow the [operator deletion procedure](https://github.com/tzehon/ynab-mcp/blob/main/docs/recovery.md#complete-service-data-removal), including provider retention limits. There is no public deletion form, and this service cannot delete conversations or platform logs for you. Reusing the service after erasure requires fresh private enrollment and consent.

---

This publication reproduces the substantive policy text delivered in
[application revision 86eae2b](https://github.com/tzehon/ynab-mcp/blob/86eae2bb74db70a39bc745227fa9c092b894d210/src/http/hosted-pages.ts).
GitHub hosts this document; visits to this page are subject to GitHub's own
privacy practices. It does not run the MCP service. Before real enrollment,
verify this notice and the deployed `/privacy` page agree. Update both through
their respective review workflows when the service's data practices change.

---

We are not affiliated, associated, or in any way officially connected with YNAB or any of its subsidiaries or affiliates. The official YNAB website can be found at [https://www.ynab.com](https://www.ynab.com).

The names YNAB and You Need A Budget, as well as related names, tradenames, marks, trademarks, emblems, and images are registered trademarks of YNAB.
