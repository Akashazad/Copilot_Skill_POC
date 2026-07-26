---
name: d365-jswebresource-review
description: >-
  Reviews Dynamics 365 / Dataverse client-side JavaScript web resources
  (form scripts, ribbon rules) for correctness, performance, and best
  practices. Use when the user asks to "review this form script", "check
  this JS web resource", "code review for client script", or shares
  JavaScript using Xrm.Page or the formContext client API.
---

## Reference

Before reviewing, apply the shared conventions in
`../_shared/d365-coding-standards.md` (naming, error handling, logging).

## Procedure

1. **Identify script context**
   - Determine if this is a form event handler (OnLoad/OnSave/OnChange),
     a ribbon command, or a shared utility library, from function
     signatures and comments.

2. **Client API correctness**
   - Uses `formContext` / `executionContext.getFormContext()` — not the
     deprecated global `Xrm.Page`.
   - `getAttribute`/`getControl` calls are null-checked before use
     (a control may not exist on every form the script runs on).
   - Event handlers registered with a named function reference (so they
     can be unregistered), not inline anonymous functions passed directly
     where removal might later be needed.
   - `OnSave` handlers that call `formContext.data.save()` internally check
     to avoid infinite save loops.
   - `executionContext.getEventArgs().preventDefault()` used correctly for
     save cancellation, not a `return false` (which doesn't work in the
     Dataverse client API).

3. **Async / Web API calls from client scripts**
   - `Xrm.WebApi` calls use Promises/`async`-`await` correctly, with
     `.catch()` or `try/catch` around every call — no unhandled rejections.
   - No synchronous XMLHttpRequest calls (deprecated, blocks the UI thread).
   - Long-running operations show user feedback
     (`Xrm.Utility.showProgressIndicator` / form notification), not a
     silently frozen form.

4. **Performance & UX**
   - No heavy DOM manipulation or polling loops (`setInterval` without
     clear justification and cleanup).
   - OnChange handlers on frequently-changing fields avoid expensive
     synchronous work (e.g. repeated full-form re-validation).
   - Ribbon-enabled/visible rules are cheap synchronous checks, not
     Web API calls (ribbon rules should not make server round-trips).

5. **Security & hygiene**
   - No `eval()`, no hardcoded environment URLs, GUIDs, or org-specific
     values that should be configuration-driven.
   - No secrets or connection info in client script (it's downloadable by
     any authenticated user).
   - `console.log`/`console.error` gated behind a debug flag, not left
     bare in production code.

6. **Maintainability**
   - No global-scope variable pollution — functions namespaced under a
     single object (e.g. `Contoso.Account.Forms`) rather than bare
     globals.
   - Consistent naming per the shared standards file.
   - No duplicated logic that should live in a shared library web resource.

7. **Output format**

   ```
   ## JS Web Resource Review Summary
   [1-2 sentence overall assessment, including inferred trigger/event type]

   ### 🔴 Must Fix (correctness, security)
   - [file:line] Issue — why it matters — suggested fix

   ### 🟡 Should Fix (performance, UX, error handling)
   - [file:line] Issue — why it matters — suggested fix

   ### 🔵 Style/Convention
   - [file:line] Issue — suggested fix

   ### ✅ What's Good
   - [notable good patterns]
   ```
   - Omit empty sections.
   - Reference exact line numbers where possible.
