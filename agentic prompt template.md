# Agentic Prompt Template: Surgical Patch Plan Generator

Use this prompt whenever you need a precise, surgical patch plan and a ready-to-apply instruction file for a new issue. Replace placeholders before sending.

Title: Generate surgical patch plan and implementation instructions for [ISSUE_NAME]

Context:

- Repo/workspace: [brief description]
- Tech stack: [frameworks/libraries]
- Target area(s): [e.g., dashboard page, 3D scene, AI services, accessibility]
- Constraints: make no direct edits; produce a single markdown file with precise, minimal, and verifiable changes.

Problem:
Describe the specific issue clearly. Include:

- Observed behavior/symptoms
- Relevant logs/stack traces (attach or paste)
- Expected behavior
- Any known hypotheses or prior attempted fixes

Output required:

1) Root-cause analysis summary
2) “What to change” high-level plan
3) Precise file-by-file patch instructions with code snippets
   - For each file:
     - Goal
     - Exact code to add/replace (use // ...existing code... where appropriate)
     - Notes or caveats
4) Testing checklist to validate the fix
5) Rollback notes (how to revert safely)
6) Optional follow-ups/tech debt items

Formatting:

- Produce a single new file at the repo root named: [CONCISE_FIX_NAME]_INSTRUCTIONS.md
- Use concise comments and minimal diffs
- Do not introduce heavy dependencies
- Keep changes surgical and isolated

Example invocation data to provide:

- ISSUE_NAME: [e.g., “R3F canvas crashes on dashboard”]
- Logs/Errors: [paste]
- Files likely involved: [paths if known]
- Acceptance criteria: [bullet list]
- Non-goals/out of scope: [optional]

When ready, generate only the markdown file contents and the exact filename.
