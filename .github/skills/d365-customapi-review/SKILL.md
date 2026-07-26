---
name: d365-customapi-review
description: >-
  Reviews Dataverse Custom API definitions and their backing plugin
  implementation (including legacy custom actions) for contract design,
  security, and reusability. Use when the user asks to "review this custom
  API", "check this custom action", "code review for custom API", or shares
  a Custom API request/response parameter definition plus its plugin logic.
---

## Reference

Before reviewing, apply the shared conventions in
`../_shared/d365-coding-standards.md` (naming, error handling, logging).
Also apply the execution-context, sandbox, and performance checks from
`../d365-plugin-review/SKILL.md` to the backing plugin implementation,
since a Custom API is ultimately still a plugin.

## Procedure

1. **Identify API shape**
   - Bound (to an entity/entity collection) or unbound?
   - Request parameters: names, types, required vs optional, and whether
     they're primitive, entity reference, or entity collection.
   - Response parameters: same, plus whether the contract returns enough
     (or too much) information to the caller.

2. **Contract design**
   - Parameter names are clear and follow the shared naming convention
     (`{prefix}_ParameterName` in PascalCase where applicable).
   - Required parameters are actually validated as present/non-null in
     the plugin before use — don't trust the platform's "required" flag
     alone if the API can also be invoked via unbound execution paths.
   - Response includes enough for the caller to act without a follow-up
     call, but doesn't leak internal/sensitive fields not needed by the
     consumer.
   - Breaking changes: if this is a modification to an *existing* Custom
     API, flag any change to parameter names/types/removal that would
     break existing callers — prefer additive changes or a new API
     version.

3. **Security**
   - Custom API's configured privilege/security role requirements match
     what the plugin actually needs — flag if it's registered with
     broader privileges (e.g. "Prv All") than the operation requires.
   - The plugin does not assume the caller is trusted just because they
     could invoke the API — input parameters are validated/sanitized
     regardless of the platform-level privilege check.
   - No sensitive data (credentials, internal IDs not meant for the
     caller, other users' data) returned in the response by default.

4. **Reusability & isolation**
   - Logic is written so it can be called consistently from both
     server-side (other plugins/plugins chaining) and client-side
     (`Xrm.WebApi.execute`) without duplicating logic elsewhere.
   - Isolation mode is Sandbox unless there's a documented, justified
     reason for None.
   - The API does one clear thing — flag if it's trying to do multiple
     unrelated operations that should be separate APIs.

5. **Backing plugin quality**
   - Apply the full `d365-plugin-review` checklist (execution context,
     sandbox safety, performance, error handling, tracing) to the C#
     implementation.
   - Exceptions surfaced as `InvalidPluginExecutionException` with a
     message meaningful to any caller of the API (not just the original
     developer), since Custom APIs are often consumed by other teams.

6. **Documentation**
   - Custom API's Description field (and each parameter's Description)
     is filled in meaningfully — this is the primary discovery mechanism
     for other developers/teams who will call it later.

7. **Output format**

   ```
   ## Custom API Review Summary
   [1-2 sentence overall assessment: bound/unbound, purpose, consumers]

   ### 🔴 Must Fix (security, breaking changes, correctness)
   - [file:line] Issue — why it matters — suggested fix

   ### 🟡 Should Fix (contract design, reusability, error handling)
   - [file:line] Issue — why it matters — suggested fix

   ### 🔵 Style/Convention
   - [file:line] Issue — suggested fix

   ### ✅ What's Good
   - [notable good patterns]
   ```
   - Omit empty sections.
   - Reference exact line numbers where possible.
