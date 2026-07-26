---
name: js-code-review
description: >-
  Reviews JavaScript/TypeScript code for bugs, security issues, performance
  problems, and style consistency against team coding standards. Use when
  the user asks to "review this code", "check this PR/diff", "code review",
  or references a .js/.jsx/.ts/.tsx file for feedback.
---

## Procedure

1. **Identify scope**
   - If a diff/PR is provided, review only changed lines plus enough
     surrounding context to judge correctness.
   - If a whole file is provided, review the entire file.

2. **Check correctness & bugs**
   - Unhandled promise rejections / missing `try...catch` around `await`
   - Loose equality (`==`) where strict equality (`===`) should be used
   - Mutation of shared/external state (props, function args, module-level vars)
   - Off-by-one errors in loops, incorrect array bounds
   - Missing `return` statements, unreachable code
   - Race conditions in async code (e.g. unguarded concurrent writes)

3. **Check security**
   - `eval()`, `new Function()`, or dynamic `setTimeout(string, ...)`
   - Unsanitized `innerHTML` / `dangerouslySetInnerHTML`
   - Hardcoded secrets, API keys, tokens, or credentials
   - Unvalidated/untrusted input passed to DB queries, shell commands, or URLs
   - Missing CSRF/auth checks on sensitive client-triggered actions

4. **Check performance**
   - Expensive operations inside loops or render paths
   - Unindexed/linear search over large arrays where a Map/Set would help
   - Uncleared timers, intervals, or event listeners (memory leaks)
   - Unnecessary re-renders (if React: missing memoization, unstable deps
     in `useEffect`/`useMemo`/`useCallback`)

5. **Check style & consistency**
   - `const`/`let` used correctly, no stray `var`
   - Consistent async pattern (prefer `async`/`await` over mixed `.then` chains)
   - Naming conventions match project standard (camelCase for variables/functions,
     PascalCase for classes/components)
   - No magic numbers/strings without named constants
   - Function length reasonable; flag functions doing more than one clear thing

6. **Check maintainability**
   - Missing or inadequate error handling
   - Dead code, commented-out blocks, leftover `console.log`/debugger statements
   - Missing JSDoc/type annotations on exported functions (if project uses them)
   - Test coverage gaps for new logic (flag, don't write tests unless asked)

7. **Produce output in this format**

   ```
   ## Code Review Summary
   [1-2 sentence overall assessment]

   ### 🔴 Must Fix (bugs, security)
   - [file:line] Issue — why it matters — suggested fix

   ### 🟡 Should Fix (performance, maintainability)
   - [file:line] Issue — why it matters — suggested fix

   ### 🔵 Style/Nitpicks
   - [file:line] Issue — suggested fix

   ### ✅ What's Good
   - [brief positive notes, if any stand out]
   ```

   - Omit any section with no findings.
   - Keep each finding to 1-2 lines; don't rewrite entire functions unless asked.
   - Reference exact file names and line numbers when available.

## Notes

- Do not flag style issues already enforced by the project's linter config
  (check for `.eslintrc*` in the repo root first) — focus on what tooling
  can't catch.
- If reviewing a diff, don't re-flag pre-existing issues outside the changed
  lines unless they directly interact with the change.
