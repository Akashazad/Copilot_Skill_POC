---
name: d365-webapi-review
description: >-
  Reviews Dataverse Web API (OData v4) calls — client-side Xrm.WebApi usage
  or server-side HTTP calls to the Web API endpoint — for query efficiency,
  correctness, and resilience. Use when the user asks to "review this Web
  API call", "check this OData query", "code review for Web API
  integration", or shares code hitting the /api/data/v9.x endpoint.
---

## Reference

Before reviewing, apply the shared conventions in
`../_shared/d365-coding-standards.md` (naming, error handling, logging).

## Procedure

1. **Identify call context**
   - Determine caller type: `Xrm.WebApi` (client-side), external app using
     HTTP + auth token, or server-to-server integration.
   - Note the operation: retrieve, retrieveMultiple, create, update,
     delete, or a bound/unbound Custom API/action call.

2. **Query efficiency**
   - `$select` explicitly lists only needed columns — no unfiltered
     retrieval of every attribute.
   - `$filter` used to narrow results server-side, not retrieving broad
     sets and filtering client-side in code.
   - `$expand` used judiciously — deeply nested expands or expanding
     large collections can be expensive; flag if scope seems excessive.
   - Paging handled correctly: `@odata.nextLink` followed in a loop for
     full result sets, or `$top` used intentionally when only a subset
     is needed — not silently truncating results the caller assumes
     are complete.

3. **Batch operations**
   - Multiple related create/update/delete calls use `$batch` /
     `ExecuteMultipleRequest`-style batching rather than N sequential
     individual HTTP calls (N+1 pattern).
   - Batch size stays within Dataverse limits (flag if unbounded/dynamic
     batch sizes aren't capped).

4. **Error handling & resilience**
   - HTTP error responses are checked (not just assuming 200 OK) and
     parsed for the Dataverse error `error.message` structure.
   - Throttling responses (429) and `Retry-After` headers are respected
     with backoff — not retried in a tight loop.
   - Concurrency handled via `If-Match`/ETag headers where updates could
     race, if the scenario warrants it.
   - Timeouts and transient network failures have a retry policy, not a
     single unguarded attempt.

5. **Correctness**
   - Entity set names used correctly (plural logical collection name,
     e.g. `accounts` not `account`).
   - Single-quotes inside string literals in `$filter` are properly
     escaped (doubled) to avoid malformed OData queries.
   - Correct Web API version pinned/used consistently across calls
     (avoid mixing versions across a codebase).
   - `Prefer: odata.include-annotations="*"` (formatted values) used only
     when the extra payload size is actually needed.

6. **Security**
   - No hardcoded tokens, client secrets, or environment URLs — pulled
     from configuration/secure storage.
   - Least-privilege principle: calls don't request broader scopes/data
     than the operation needs.

7. **Output format**

   ```
   ## Web API Review Summary
   [1-2 sentence overall assessment, including inferred operation type]

   ### 🔴 Must Fix (correctness, security, unhandled errors)
   - [file:line] Issue — why it matters — suggested fix

   ### 🟡 Should Fix (query efficiency, resilience)
   - [file:line] Issue — why it matters — suggested fix

   ### 🔵 Style/Convention
   - [file:line] Issue — suggested fix

   ### ✅ What's Good
   - [notable good patterns]
   ```
   - Omit empty sections.
   - Reference exact line numbers where possible.
