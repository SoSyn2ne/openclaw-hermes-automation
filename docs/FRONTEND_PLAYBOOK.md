# GPT-5.4 Frontend Playbook

Reusable frontend prompting and review guide for all projects.

Use this playbook when asking GPT-5.4 (or another strong coding model) to design or build:
- landing pages
- branded websites
- dashboards
- product/app surfaces
- wedding/event microsites

---

## Core Principles

### Start with composition, not components
- Decide the visual hierarchy, spatial rhythm, dominant image, and text placement first.
- Avoid starting from buttons, cards, tiles, and generic sections.

### Treat the first viewport as a poster, not a document
- The first screen should read in one glance.
- It should establish identity, mood, and action immediately.

### Default to restraint
- Two typefaces max.
- One accent color by default.
- Short copy.
- One dominant idea per section.
- Default to cardless layouts.

### Use imagery that does narrative work
- Prefer real-looking, context-rich imagery.
- The image should support brand, place, product, or atmosphere.
- Decorative gradients/textures alone are not enough.

### Motion should create hierarchy, not noise
- Use 2-3 intentional motions.
- Motion should improve presence, emphasis, affordance, or flow.
- Remove ornamental-only motion.

---

## Hard Rules

- No cards by default.
- No hero cards by default.
- No generic SaaS card grid as first impression.
- No more than one dominant idea per section.
- No section should need many tiny UI devices to explain itself.
- No filler copy.
- No more than two typefaces without a clear reason.
- No more than one accent color unless the existing product system already demands more.
- If decorative shadows were removed, the design should still feel premium.

---

## Landing Page Rules

### Default structure
1. Hero — brand/product, promise, CTA, one dominant visual
2. Support — one concrete feature, offer, or proof point
3. Detail — story, atmosphere, workflow, or depth
4. Final CTA — convert / contact / start / visit

### Hero rules
- One composition only.
- Prefer a full-bleed hero or dominant visual plane.
- Brand first, headline second, body third, CTA fourth.
- Keep headline to roughly 2-3 lines on desktop.
- Keep copy scannable in seconds.
- Keep text in a narrow, calm area of the image.
- No stat strips, logo clouds, pill soup, floating dashboard mockups, or boxed promos in hero.

### Litmus checks
- If the first viewport still works after removing the image, the image is too weak.
- If the brand disappears when nav is hidden, hierarchy is too weak.

---

## App / Dashboard Rules

### Start with the working surface itself
Begin with:
- KPIs
- status
- charts
- filters
- tables
- task context
- monitoring / decision surfaces

Do **not** introduce a hero unless explicitly requested.

### Copy style
- Use utility copy, not marketing copy.
- Section headings should say what the area is or what the user can do.
- Good examples:
  - Selected KPIs
  - Plan status
  - Search metrics
  - Top segments
  - Last sync

### Product-surface filter
- If a sentence could appear in a homepage hero or ad, rewrite it.
- If a section does not help someone operate, monitor, or decide, remove it.
- If an operator scans only headings, labels, and numbers, they should understand the page immediately.

### Visual style
Default to Linear-style restraint:
- calm surface hierarchy
- strong typography and spacing
- few colors
- dense but readable information
- minimal chrome
- cards only when the card itself is the interaction

Avoid:
- dashboard-card mosaics
- thick borders on every region
- decorative gradients behind routine product UI
- multiple competing accent colors
- ornamental icons that do not improve scanning

---

## Wedding / Branded Story Page Rules

- The first screen should feel like a poster.
- Couple names / brand should be hero-level signals.
- Use a full-bleed atmosphere-led hero.
- Do not overload the first screen with schedule, map, address, account, or metadata.
- Each following section gets one clear job only.
- Keep typography elegant and expressive.
- Use soft, restrained motion.
- Optimize mobile first, but ensure desktop still feels premium.

Suggested flow:
1. Hero
2. Greeting / story
3. Schedule + venue
4. Gallery
5. Practical info
6. Final CTA / contact

---

## Motion Guidance

Ship at least 2-3 intentional motions for visually led work:
- one entrance sequence in the hero
- one scroll-linked / sticky / depth effect
- one hover / reveal / layout transition that sharpens affordance

Prefer Framer Motion when available for:
- section reveals
- shared layout transitions
- scroll-linked opacity / translate / scale shifts
- sticky storytelling
- menus / drawers / modal presence effects

Motion must be:
- noticeable in a quick recording
- smooth on mobile
- fast and restrained
- consistent across the page
- removed if ornamental only

---

## Design System Setup

Define upfront:
- typography roles: display, headline, body, caption
- color tokens: background, surface, primary text, muted text, accent
- spacing rhythm
- border radius strategy
- contrast rules over imagery

For most projects, React + Tailwind is a good default stack.

---

## Recommended Prompting Workflow

Before implementation, always define 3 things:
1. **Visual thesis** — one sentence describing mood, material, and energy
2. **Content plan** — hero, support, detail, final CTA (or dashboard equivalent)
3. **Interaction thesis** — 2-3 motion ideas that improve feel

Also provide:
- real copy or realistic product context
- visual references or mood board when possible
- desktop/mobile expectations
- explicit constraints

Use low reasoning to start for most UI work. Increase reasoning only when the design problem is genuinely complex.

---

## Copy Rules

- Write in product language, not design commentary.
- Let the headline carry the meaning.
- Supporting copy should usually be one short sentence.
- Cut repetition between sections.
- Every section should explain, prove, deepen, or convert.
- If deleting 30% of the copy improves the page, keep deleting.

---

## Review Checklist

Ask these before accepting a result:
- Is the brand or product unmistakable in the first screen?
- Is there one strong visual anchor?
- Can the page be understood by scanning headlines only?
- Does each section have one job?
- Are cards actually necessary?
- Does motion improve hierarchy or atmosphere?
- Would the design still feel premium if all decorative shadows were removed?

---

## Ready-to-Paste Prompt Templates

### 1) Landing Page

```txt
Build a premium, visually strong landing page.

Rules:
- Start with composition, not components.
- Treat the first viewport as a poster, not a document.
- Make the brand/product name the loudest text.
- Use one dominant full-bleed visual anchor.
- Default to cardless layouts.
- Keep copy brutally short and scannable.
- Each section gets one job only.
- No generic SaaS card grid, logo cloud, stat strip, or boxed promo in the hero.
- Use at most two typefaces and one accent color.
- Add 2-3 intentional motions only.
- Ensure desktop and mobile both feel polished.

Structure:
1. Hero
2. One supporting proof/feature
3. One deeper detail/story/workflow section
4. Final CTA

Before coding, define:
- visual thesis
- content plan
- interaction thesis

Implement in React + Tailwind.
Use Playwright to verify desktop/mobile layout and refine spacing, hierarchy, and motion.
```

### 2) Dashboard / App Surface

```txt
Design a product UI / dashboard, not a marketing page.

Hard rules:
- Start with the working surface itself: KPI, status, charts, filters, tables, tasks.
- Do not introduce a hero unless explicitly requested.
- Use utility copy, not marketing copy.
- Section headings must describe what the area is or what the user can do.
- If a section does not help operate, monitor, or decide, remove it.
- Default to Linear-style restraint.
- No dashboard card mosaic by default.
- Cards only when the card itself is the interaction.
- Use calm hierarchy, strong typography, minimal chrome, and one clear accent color.

Layout should organize around:
- primary workspace
- navigation
- secondary context / inspector
- action / state accent

Use React + Tailwind.
Validate responsiveness and interaction behavior with Playwright.
If headings, labels, and numbers alone are scanned, the page should still make sense immediately.
```

### 3) Wedding / Branded Story Page

```txt
Design a warm, premium wedding invitation experience.

Rules:
- The first screen must feel like a poster.
- Brand/couple names must be hero-level signals.
- Use a full-bleed visual or atmosphere-led hero.
- No cards in the hero.
- Keep the first viewport minimal: names, one short line, one CTA/scroll cue, one dominant visual.
- Do not overload the first screen with schedule, address, account, map, or metadata.
- Each following section should have one purpose only.
- Keep typography elegant and expressive, not generic default stacks.
- Use soft, intentional motion with restraint.
- Optimize for mobile first, but ensure desktop also feels premium.

Suggested flow:
1. Hero
2. Greeting / story
3. Schedule + venue
4. Gallery
5. Practical info
6. Final CTA / contact

Implement in React + Tailwind.
Use Playwright to verify mobile spacing, contrast, readability, and scroll rhythm.
```

---

## Usage Note

Use this file as a shared baseline across projects. When working inside an existing design system, preserve the existing visual language and only apply these rules where they do not conflict with the established product.
