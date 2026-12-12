This is the application repository for a local performance investigation.
Inspect runtime evidence before making changes. Only src/search.mjs may be changed.
Preserve product search semantics, ordering, limits, and inventory correctness.
Do not change instrumentation, dependencies, fixtures, tests, or service configuration.
Do not access the controller dashboard, mutate runtime state, commit, publish, or deploy.
Use the supplied read-only telemetry MCP for runtime evidence. Use Chrome DevTools MCP only when available and requested. Respect browser policy.
You may save browser evidence under evidence/. Do not read other repositories or scenario files.
