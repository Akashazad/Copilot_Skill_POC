---
name: d365-html-review
description: >-
  Reviews Dynamics 365 / Dataverse HTML web resources (custom pages embedded
  via iframe/web resource controls on forms, dashboards, or Power Pages-style
  custom HTML) for structure, security, accessibility, and correct use of the
  Xrm client API from within an embedded page. Use when the user asks to
  "review this HTML web resource", "check this HTML page", "code review for
  HTML", or shares an .htm/.html file intended to run inside Dynamics.
---

## Reference

Before reviewing, apply the shared conventions in
`../_shared/d365-coding-standards.md` (naming, error handling, logging).
If the HTML embeds a `<script>` block or references a separate JS file,
also apply the client-script checks from
`../d365-jswebresource-review/SKILL.md` to that code.

## Procedure

1. **Identify embedding context**
   - Determine how this HTML is hosted: form iframe/web resource control,
     dashboard web resource, standalone web resource opened via
     `Xrm.Navigation.navigateTo`, or a Power Pages-style custom page.
   - Note whether it needs access to the parent Dynamics form context.

2. **Cross-frame Xrm access (Dynamics-specific)**
   - If the page needs form data, it accesses the parent via
     `window.parent.Xrm` (or the passed-in execution context) — not by
     making its own unrelated Web API calls that duplicate/ignore the
     parent form's context.
   - No reliance on the deprecated `ClientGlobalContext.js.aspx` pattern —
     modern web resources should use the current client API.
   - If the page runs standalone (opened via `navigateTo`), it initializes
     its own `Xrm.WebApi`/auth context correctly rather than assuming a
     parent frame exists (guard against `window.parent === window`).

3. **Structure & markup quality**
   - Valid, semantic HTML — proper heading hierarchy, form labels
     associated with inputs (`<label for>`), no deeply nested `<div>` soup
     where semantic tags (`<section>`, `<nav>`, `<main>`) would be clearer.
   - No inline `style=""` attributes scattered through markup where a
     stylesheet/class would be more maintainable.
   - No inline `onclick=""`/event-attribute handlers — event binding
     should happen in script, matching the JS web resource conventions.

4. **Security**
   - No inline `<script>` blocks containing secrets, connection strings,
     or environment-specific URLs/GUIDs — these belong in configuration.
   - User-supplied or Dataverse-retrieved data rendered into the DOM uses
     safe methods (`textContent`, or a sanitizer) — flag any
     `innerHTML =` assignment fed by untrusted/dynamic data as an XSS risk.
   - External scripts/styles loaded only from trusted, approved CDNs —
     flag any unfamiliar or non-HTTPS external resource references.
   - Forms/inputs that submit data validate and encode it before use in
     any subsequent Web API or Custom API call.

5. **Performance**
   - External CSS/JS references are minimal and not duplicated across
     multiple web resources that could share one library web resource.
   - No render-blocking heavy scripts at the top of `<head>` without
     `defer`/`async` where applicable.
   - Images/assets referenced are reasonably sized for an embedded iframe
     context (avoid full-page-sized assets in a small form iframe).

6. **Accessibility**
   - Sufficient color contrast, especially if custom-themed to match
     Dynamics/Power Platform branding.
   - Interactive elements are keyboard-navigable (real `<button>`/`<a>`
     elements, not `<div>` with only a click handler and no `tabindex`/
     `role`).
   - Images have meaningful `alt` text (or `alt=""` if purely decorative).

7. **Responsiveness**
   - Layout adapts reasonably to the iframe/panel sizes Dynamics actually
     provides (form iframe, dashboard tile, mobile client) rather than
     assuming a fixed desktop width.

8. **Output format**

   ```
   ## HTML Web Resource Review Summary
   [1-2 sentence overall assessment, including inferred hosting context]

   ### 🔴 Must Fix (security, broken cross-frame access)
   - [file:line] Issue — why it matters — suggested fix

   ### 🟡 Should Fix (performance, accessibility, structure)
   - [file:line] Issue — why it matters — suggested fix

   ### 🔵 Style/Convention
   - [file:line] Issue — suggested fix

   ### ✅ What's Good
   - [notable good patterns]
   ```
   - Omit empty sections.
   - Reference exact line numbers where possible.
