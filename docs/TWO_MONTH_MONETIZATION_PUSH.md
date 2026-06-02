# Two-Month Monetization Push

Date: 2026-05-21

## Goal

Use the remaining GPT Pro runway to ship one reusable automation engine and turn it into three monetizable surfaces:

1. Flight price alert MVP
2. Small-business AI operator assistant
3. AI automation factory setup package

The point is not to build three unrelated products. The point is to build one core engine:

> watch a changing external signal, decide whether it matters, then notify or act with a useful explanation.

## Product Stack

### Lane A: Flight Price Alert

Target:
- Korean travelers watching Japan, Southeast Asia, and family-trip routes.

MVP:
- User saves route, date window, passenger count, and target price.
- System checks prices on a schedule.
- Alert says whether to buy, wait, or ignore.

Initial routes:
- ICN to TYO
- ICN to OSA
- ICN to BKI

Monetization test:
- Free: 1 watched route
- Paid: 5-10 watched routes, faster checks, family/group alerts
- First price test: KRW 3,900 to 9,900/month

Risk:
- Flight data is unstable and crawling can break.

Mitigation:
- Treat it as a private MVP first.
- Prefer official APIs where possible.
- Use browser automation only for personal testing and proof of demand.

### Lane B: Small-Business AI Operator

Target:
- One narrow operator segment first, not every small business.

Candidate niches:
- Pension/guesthouse owners
- Hair salons
- Academies
- Small clinics/beauty shops
- Restaurants with reservations and reviews

MVP:
- Review reply drafts
- Customer message templates
- Blog/Instagram post drafts
- Simple weekly sales or booking summary
- Telegram or Kakao-style notification report

Monetization test:
- Setup fee: KRW 100,000 to 300,000
- Monthly: KRW 30,000 to 100,000

Risk:
- Generic AI assistant is too broad and easy to ignore.

Mitigation:
- Pick one niche and sell a concrete weekly outcome.

### Lane C: Automation Factory Package

Target:
- Solo developers, creators, and small operators who want their own AI automation setup.

Offer:
- "I set up your personal AI automation control room."

Deliverables:
- Telegram command interface
- Scheduled jobs
- Browser automation scripts
- Daily report workflow
- Basic repo/deploy automation

Monetization test:
- Setup package: KRW 300,000 to 700,000
- Maintenance: KRW 50,000 to 200,000/month

Risk:
- Harder to explain than a single-purpose app.

Mitigation:
- Use the flight alert MVP as the public demo.

## Execution Order

### Week 1: Flight Alert Core

Acceptance criteria:
- Store watch targets in a local JSON or SQLite file.
- Run a checker manually from CLI.
- Return normalized price records.
- Compare current price to previous snapshot.
- Produce a Korean alert message with buy/wait/ignore judgment.
- Send Telegram DM only when a threshold is crossed.

Implementation preference:
- Start with a simple data adapter interface.
- First adapter can be mock/manual or browser-collected.
- Do not overbuild account systems yet.

### Week 2: Telegram MVP + Landing

Acceptance criteria:
- Telegram commands for adding/listing/removing watch targets.
- Daily scheduled check.
- One landing page explaining the offer.
- Waitlist form or Telegram join CTA.
- 5 test users or 5 real watched routes.

### Weeks 3-4: Accuracy + Demand Test

Acceptance criteria:
- Track price history per route.
- Add "good deal" logic based on history and route class.
- Collect user feedback.
- Test paid wording with at least 10 prospects.
- Decide continue/pivot by evidence.

Continue criteria:
- At least 3 people ask to use it repeatedly, or
- At least 1 person agrees to pay, or
- Alerts produce clearly useful fare drops.

Pivot criteria:
- Data source keeps breaking, or
- Users say alerts are not trusted, or
- No one cares after direct outreach.

### Weeks 5-6: Small-Business Assistant Spinout

Acceptance criteria:
- Reuse same scheduler/report engine.
- Choose one niche.
- Build one weekly report template.
- Build 3 concrete automations for that niche.
- Sell setup to 3 prospects.

### Weeks 7-8: Automation Factory Offer

Acceptance criteria:
- Convert the built system into a demo case study.
- Prepare setup checklist.
- Prepare pricing page or sales message.
- Offer to 10 likely buyers.
- Close at least one paid setup or collect strong objections.

## Daily Operating Rule

Every day should produce one of:
- A working product increment
- A user/prospect conversation
- A price/data reliability finding
- A sales page or demo improvement

Avoid:
- More ideation without shipping
- Generic dashboards
- Building login/billing before demand
- Expanding to many travel routes before one route works

## Immediate Next Actions

1. Create repo or folder for `flight-price-watch`.
2. Define watch target schema.
3. Build CLI skeleton:
   - add target
   - list targets
   - run check
   - generate alert
4. Choose first data source strategy:
   - manual/mock now
   - browser/API adapter next
5. Wire Telegram report only after local check works.

## Stop Conditions

Stop or pivot if:
- No reliable price input after 10 hours of implementation.
- No interested tester after 20 direct asks.
- Users only want a free toy and will not leave route/date/price data.

Do not stop if:
- The first data source is ugly.
- The UI is rough.
- The first alert is manual-assisted.

