# Test plan examples — structure and quality bar

The agent must output **exact heading names** from the skill. Below is a **truncated** sample showing tone, depth, and table shape—not a full enterprise plan.

---

## Test Plan

## [SauceDemo Checkout Enhancement]

| Field | Value |
|-------|-------|
| Created By : | QA Lead (TBD) |
| Reviewed By : | Engineering Manager (TBD) |
| Created Date : | 2026-08-01 |

## Project Details :

| Row | Content |
|-----|---------|
| Feature Name | SauceDemo Checkout Enhancement |
| Introduction About Feature | Extends checkout with address validation rules and order summary accuracy; impacts cart → checkout step one → overview → complete. |
| Team Members | PM: TBD; Dev: TBD; QA: TBD |
| Business/User Impact | Incorrect totals or failed validation blocks purchase completion; high visibility on demo storefront used for QA training. |

## To Do:

- [ ] Confirm acceptance criteria in Jira PROJ-42 and linked Confluence PRD section “Checkout”
- [ ] Finalize browser matrix (Chrome, Firefox, Safari)
- [ ] Define smoke vs regression suite for release branch
- [ ] Align automation coverage with Playwright journeys in `checkout.spec.ts`

## Scope Of Testing:

| # | Areas/Testing Types | Details | Status |
|---|---------------------|---------|--------|
| 1 | Functional Testing | Happy path checkout; validation errors (empty first name, last name, postal code); cart item count on summary; confirmation message | Planned |
| 2 | API + BE Testing | N/A — UI-only demo app; no public APIs in scope | N/A |
| 3 | Dark mode testing (if UI exists) | N/A unless PRD specifies theme; SauceDemo default theme only | N/A |
| 4 | Device/version coverage | Desktop Chromium, Firefox, WebKit per `playwright.config.ts`; responsive spot-check 375px / 768px | Planned |
| 5 | Chaos/Resilience | Slow network simulation on submit; double-click Continue/Finish; refresh mid-checkout | Planned |
| 6 | Business Risk Assessment | Wrong tax/total calculation; order marked complete without payment step (demo limitation documented) | Planned |
| 7 | PRD Bug Bash | Exploratory session on checkout edge inputs (special chars in name fields) | Planned |
| 8 | Roll-out plans defined | Single release to demo env; no feature flags in PRD | TBD — confirm with PM |
| 9 | Device Coverage / Delivery Matrix | See Delivery Matrix below | Planned |
| 10 | Third Party Testing (if integrations exist) | None in PRD | N/A |
| 11 | ANR/Crash Validations (for app flows) | Web only | N/A |
| 12 | Backward Compatibility | Existing cart and inventory flows must not regress | Planned |
| 13 | API Contract Validation - Automation | N/A | N/A |
| 14 | End-to-End Automation | Playwright POM: `CheckoutPage`, journeys in `tests/specs/checkout.spec.ts`; storage-state auth | In Progress |

## Delivery Matrix:

| Platforms | Integrated with New Services(Yes/No) |
|-----------|--------------------------------------|
| Web — Chrome, Firefox, Safari (desktop) | No |
| Web — mobile viewports (375px, 768px) | No |

## Detailed Test Approaches:

1. **Journey-based E2E** — Execute cart → checkout → overview → complete with two products; assert `subtotal + tax = total` and thank-you header (maps to PRD §Checkout Happy Path).
2. **Negative validation** — One test per required field empty; assert inline error and no navigation to overview (PRD §Validation).
3. **Regression** — Re-run inventory, cart, and auth smoke after checkout changes; locked-user and logout flows unchanged.
4. **Automation** — Extend existing Playwright specs; no new API layer; use `testData.checkoutData` and `config.selectors`.
5. **Exploratory** — 60-minute bug bash on boundary postal codes and unicode names (not in PRD — document findings).

## Testing Strategy:

### Test cases to execute

- Smoke: checkout happy path (1 journey), one validation error, cart badge after add.
- Regression: full `tests/specs` suite across three browsers; accessibility scan on login + inventory as baseline.
- Manual-only: any PRD items not automatable on SauceDemo (document in test closure).

### Acceptance Criteria/Definition of Readiness for QA

- Build deployed to QA URL; `BASE_URL` configured.
- PRD acceptance criteria reviewed; no open P0/P1 dev blockers.
- Test data and users documented (`config.users`, `testData`).

### Exit Criteria

- 100% P0 smoke pass; P1 defects triaged or waived by PM.
- Automation green on CI (GitHub Actions `tests.yml`).
- Known limitations listed in test closure (demo app constraints).

### Team Tests

| Team | Responsibility |
|------|----------------|
| QA | Functional, E2E automation, regression |
| Dev | Unit/integration (if any backend added later) |
| PM | Sign-off on scope and waivers |

### Problem/Bug Severity Classification

| Severity | Definition | Example |
|----------|------------|---------|
| P0 | Blocker — cannot complete checkout | Continue button does nothing |
| P1 | Major — wrong total or data loss in cart | Tax calculation incorrect |
| P2 | Minor — copy/layout | Truncated label on mobile |
| P3 | Cosmetic | Spacing |

### Environment

- QA: `https://www.saucedemo.com` (or staging URL if PRD overrides `BASE_URL`)
- CI: Ubuntu, Playwright browsers with deps
- Production sanity: read-only smoke post-deploy (if applicable)

### Estimations

| Module | Effort (person-days) | Notes |
|--------|----------------------|-------|
| Checkout functional | 2 | Includes manual + automation updates |
| Regression pass | 1 | Full browser matrix |
| Bug bash | 0.5 | Optional |
| **Total** | **3.5** | TBD after PRD final |

### Go Live Requirements

- QA sign-off; release notes; rollback = redeploy previous tag (TBD per org process).

### Sanity Post Production Deployment

- Login → add item → complete checkout → confirm thank-you page.
- Verify inventory page loads and cart badge clears.

## Test Closure:

| Types of test | Status | Link of Data |
|---------------|--------|--------------|
| Smoke | TBD | `reports/html` after `npm run test` |
| Regression | TBD | CI artifact / `reports/junit.xml` |
| E2E Automation | TBD | `tests/specs/checkout.spec.ts` |
| Exploratory / Bug bash | TBD | Session notes (Confluence TBD) |

---

## Quality checklist (for agents)

- Every `Scope Of Testing` row has **specific** details, not “will test feature.”
- **Exit** and **go-live** sections mention concrete checks.
- **N/A** and **TBD** used honestly when PRD lacks APIs, mobile app, or third parties.
- Headings match the skill **verbatim** (including colons and table column names).
