# Codex Frontend Workflow

Shared workflow for using GPT-5.4 / Codex across projects.

This document separates:
- planning / direction work
- implementation work
- storage location rules for shared playbooks

---

## 1) What to do here vs what to do in Codex

### Use the main assistant session for:
- defining product goals
- deciding whether the work is a landing page, dashboard, app surface, or branded story page
- choosing design direction and constraints
- writing prompt templates
- reviewing outputs and deciding what to change next
- turning vague ideas into a concrete implementation brief

### Use Codex / coding agent for:
- actual frontend implementation
- React / Next / Tailwind edits
- multi-file refactors
- responsive fixes
- animation implementation
- Playwright-based validation
- iterative "build → inspect → fix" loops

### Rule of thumb
- **Thinking / framing / reviewing** → do here first
- **Building / editing / validating code** → hand off to Codex

---

## 2) Standard operating flow

### Phase A — Define the work
Always define these first:
1. page type
   - landing page
   - dashboard
   - product UI
   - wedding / branded story page
2. target user
3. business goal
4. visual direction
5. constraints
6. must-have sections
7. motion expectations
8. desktop/mobile priority

### Phase B — Select the correct rule set
Use the matching playbook:
- `docs/FRONTEND_PLAYBOOK.md`
- landing page rules
- dashboard / app rules
- wedding / branded page rules

### Phase C — Prepare Codex brief
When handing to Codex, include:
- exact repo path
- page/app type
- visual thesis
- content plan
- interaction thesis
- hard rules
- stack (React / Next / Tailwind etc.)
- verification requirement (Playwright if available)

### Phase D — Codex implementation loop
Expected loop:
1. inspect repo structure
2. implement UI
3. run app/build
4. inspect in browser / Playwright
5. fix layout, spacing, contrast, motion
6. repeat until polished

### Phase E — Review and refine
Bring the result back to the main session for:
- design critique
- tighter hierarchy
- copy cleanup
- deciding next iteration

---

## 3) Frontend work classification

### A. Landing page
Use when the goal is persuasion, branding, or conversion.

Primary concerns:
- first impression
- brand clarity
- visual anchor
- narrative sequence
- CTA strength

### B. Dashboard / app surface
Use when the goal is operating, monitoring, or deciding.

Primary concerns:
- KPI readability
- task clarity
- heading clarity
- density without clutter
- layout hierarchy

### C. Wedding / branded story page
Use when the goal is emotional atmosphere plus practical information.

Primary concerns:
- poster-like first screen
- elegant typography
- atmosphere-led imagery
- minimal hero content
- mobile-first scroll rhythm

---

## 4) Shared prompt skeleton for Codex

```txt
/goal
Work in this repo: <REPO_PATH>

Task type:
- landing page / dashboard / product UI / wedding story page

Goal:
- <what the page should achieve>

Target user:
- <who it is for>

Visual thesis:
- <one sentence describing mood, material, and energy>

Content plan:
- <hero/support/detail/final cta OR dashboard structure>

Interaction thesis:
- <2-3 motion ideas>

Hard rules:
- follow docs/FRONTEND_PLAYBOOK.md
- start with composition, not components
- no unnecessary cards
- preserve existing design system if repo already has one
- ensure desktop and mobile both work well

Acceptance criteria:
- UI matches the stated visual thesis
- desktop and mobile are both usable
- no obvious layout overflow, contrast, or hierarchy problems
- existing product behavior is preserved unless explicitly changed

Verification commands:
- run the repo's lint/typecheck/build command where available
- use Playwright/browser/screenshot verification if available

Stop conditions:
- destructive change, secret/credential, external publication, or production-risk action requires escalation

Deliver:
- production-ready UI changes
- verification results
- changed files
- brief summary of what changed
- any remaining issues or follow-ups
```

---

## 5) Where to store shared documentation

### Recommended rule
If the document is meant to be reused across **multiple projects**, store it in the **workspace root shared docs** area:
- `~/ .openclaw/workspace/docs/`

In this workspace, that means:
- `/home/sy/.openclaw/workspace/docs/...`

Examples:
- `docs/FRONTEND_PLAYBOOK.md`
- `docs/CODEX_FRONTEND_WORKFLOW.md`
- future shared prompt playbooks

### Why root docs is correct
Because these are:
- cross-project references
- not tied to one repo's product logic
- useful even when sessions/worktrees are split
- easier to reuse from any agent/session

### Do NOT store shared playbooks inside one product repo unless:
- the rules are specific to that repo only
- they depend on that repo's private design system
- they would confuse other projects if reused

---

## 6) Worktrees and session separation

### Important idea
Sessions may be split, but shared documentation does **not** need to live inside each worktree.

If the guidance applies to all projects, keeping it at the top shared workspace docs layer is correct.

### Practical rule
- **Global reusable docs** → workspace root `docs/`
- **Repo-specific docs** → inside that repo
- **Task-specific notes** → inside the relevant worktree or repo branch

### Example
Good shared location:
- `/home/sy/.openclaw/workspace/docs/FRONTEND_PLAYBOOK.md`

Good repo-specific location:
- `/home/sy/.openclaw/workspace/marry1/docs/design-system.md`

Good task-specific location:
- `/home/sy/.openclaw/worktrees/.../NOTES.md`

---

## 7) Decision table

### Put it in workspace root docs if:
- multiple repos will reuse it
- it is a workflow, prompt system, or review standard
- it is not product-specific

### Put it in a project repo if:
- it describes that project's components, routes, tokens, business rules, or release flow
- it should version with the product itself

---

## 8) Final rule

For your question:
> “세션이 나눠져 있어도 지금 git 워크트리 제일 상단에 저장하면 되는건가?”

**Yes — if the document is a cross-project reusable playbook, storing it at the top shared workspace docs layer is the right approach.**

Not every worktree needs its own copy.

Use the top shared `docs/` area for reusable operating documents.
