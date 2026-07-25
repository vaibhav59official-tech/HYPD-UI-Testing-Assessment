# SauceDemo UI Testing Assignment - Playwright

Automated UI test suite for the [SauceDemo](https://www.saucedemo.com) application using Playwright with TypeScript.

**Author:** Vaibhav Singh · **GitHub:** [vaibhav59official-tech](https://github.com/vaibhav59official-tech)

![Playwright Tests](https://github.com/vaibhav59official-tech/HYPD--UI-Testing-Assessment-/actions/workflows/tests.yml/badge.svg)

> **Reviewer quick start:** See [SUBMISSION.md](SUBMISSION.md) for setup, execution steps, assumptions, and known issues.

## Project Overview

This project demonstrates:
- Page Object Model (POM) architecture
- Test data separation and centralized configuration
- Multi-browser execution (Chromium, Firefox, WebKit)
- CI/CD with artifact publishing
- Accessibility checks via `@axe-core/playwright`
- Storage state authentication for faster test execution
- Screenshot, video, and trace capture on failure

## Why Playwright?

Playwright was chosen for this assignment because it provides:

- **Auto waiting** — actions and assertions retry until elements are ready, reducing flaky tests without manual sleeps
- **Stable locators** — supports resilient selectors (`data-test`, role, text) aligned with the Page Object Model
- **Built-in tracing** — captures screenshots, DOM snapshots, and network activity on failure for fast debugging
- **Parallel execution** — runs independent tests concurrently across workers for shorter feedback loops
- **Cross-browser support** — same test suite runs on Chromium, Firefox, and WebKit with minimal changes

## Verified Environment

Tests were verified locally on:

| Component | Version |
|-----------|---------|
| OS | macOS Sequoia 15.x |
| Primary Browser | Google Chrome (Playwright Chromium) |
| Node.js | 20.x / 22.x |
| Playwright | 1.49+ |
| Additional Browsers | Firefox 133+, Safari/WebKit 18+ |

## Prerequisites

- Node.js 18+
- npm
- Internet access (SauceDemo is cloud-hosted)

> **Note:** Do not commit `node_modules/`, `.auth/`, `reports/`, or `test-results/`. Run `npm install` after cloning.

## Installation

### From ZIP archive

```bash
unzip SDET-UI-Testing-Assignment-Vaibhav-Singh.zip
cd ui-test-assignment
npm install
npx playwright install
```

### From Git repository

```bash
git clone https://github.com/vaibhav59official-tech/HYPD--UI-Testing-Assessment-.git
cd HYPD--UI-Testing-Assessment-
npm install
npx playwright install
```

Copy environment template (optional):

```bash
cp .env.example .env
```

## Configuration

- **Base URL:** `https://www.saucedemo.com` (override via `BASE_URL` in `.env`)
- **Demo users:**
  - `standard_user` / `secret_sauce`
  - `locked_out_user` / `secret_sauce`
  - `performance_glitch_user` / `secret_sauce`

Settings live in `config/config.ts` and `playwright.config.ts`.

## Storage State Authentication

Most tests need an authenticated user, but only `auth.spec.ts` validates the login flow itself. To avoid repeating a full UI login before every cart, inventory, or checkout test, the project uses **Playwright storage state** — a bonus optimization encouraged by the assignment.

### How it works

1. **`global-setup.ts`** runs once before the test suite. It performs a real UI login as `standard_user` and saves the session to `.auth/standard-user.json`.
2. **`playwright.config.ts`** loads that file via `storageState`, so each new browser context starts already authenticated.
3. **Non-auth specs** call `openInventory()` and navigate directly to `/inventory.html`.

### Why keep a separate login test?

`auth.spec.ts` opts out of the saved session with:

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```

This ensures authentication is still validated end-to-end:

- Valid login reaches the inventory page
- Invalid and locked-out users are rejected
- Logout clears the session and blocks direct access to `/inventory.html`

Storage state speeds up tests; it does not replace authentication coverage.

### Files involved

| File | Purpose |
|------|---------|
| `global-setup.ts` | Performs one UI login and writes `.auth/standard-user.json` |
| `.auth/` | Generated session folder (gitignored; recreated on each run) |
| `tests/helpers/session.ts` | `openInventory()` helper for authenticated specs |
| `tests/specs/auth.spec.ts` | True login/logout tests without storage state |

## Project Structure

```
HYPD--UI-Testing-Assessment-/
├── config/
│   └── config.ts
├── tests/
│   ├── specs/
│   │   ├── auth.spec.ts
│   │   ├── inventory.spec.ts
│   │   ├── cart.spec.ts
│   │   ├── checkout.spec.ts
│   │   ├── accessibility.spec.ts
│   │   └── responsive.spec.ts
│   ├── pages/
│   ├── helpers/
│   └── data/
├── docs/images/
│   └── playwright-html-report.png
├── scripts/
│   └── create-submission-zip.sh
├── .github/workflows/
│   └── tests.yml
├── global-setup.ts
├── playwright.config.ts
├── TEST_PLAN.md
├── DESIGN_DECISIONS.md
├── SUBMISSION.md
└── README.md
```

## Assumptions

1. SauceDemo (`https://www.saucedemo.com`) is publicly available and requires internet access.
2. Demo user credentials (`standard_user`, `locked_out_user`) are used as documented by SauceDemo.
3. Tests are UI-only — no API mocking or backend validation.
4. `.auth/standard-user.json` is auto-generated on first test run via `global-setup.ts`.
5. Browser binaries are installed locally via `npx playwright install`.

## Running Tests

```bash
npm run test              # All tests, all browsers (8 journeys × 3 browsers = 24 runs)
npm run test:chrome       # Chromium only
npm run test:firefox      # Firefox only
npm run test:webkit       # WebKit only
npm run test:headed       # Visible browser
npm run test:debug        # Debug mode
npm run test:ui           # Playwright UI mode
npm run clean             # Remove reports, test-results, and .auth/
```

## Viewing Reports

After running tests:

```bash
npm run report
```

Reports are generated in:

| Output | Path |
|--------|------|
| HTML report | `reports/html/` |
| JSON results | `reports/results.json` |
| JUnit XML | `reports/junit.xml` |

### Sample HTML Report

Tests are organized as **journeys** with `test.step()` so related validations appear as expandable steps in the HTML report. For example, the Cart journey shows individual steps for adding products, verifying count, removing items, and validating the updated cart:


To regenerate the report locally:

```bash
npm run test:chrome
npm run report
```

## Failure Artifacts

On test failure, Playwright automatically captures:

| Artifact | Location |
|----------|----------|
| Screenshots | `test-results/<test-name>/test-failed-1.png` |
| Videos | `test-results/<test-name>/video.webm` |
| Traces (on retry) | `test-results/<test-name>/trace.zip` |

Open a trace:

```bash
npx playwright show-trace test-results/<folder>/trace.zip
```

CI uploads HTML reports and failure artifacts for every run (see `.github/workflows/tests.yml`).

## Test Coverage

### A. Authentication & Access Control (`auth.spec.ts`)
- **Authentication negative scenarios** — invalid login, locked-out user
- **Authentication flow** — valid login, logout, blocked inventory access

### B. Product Inventory (`inventory.spec.ts`)
- Inventory items render with name, price, and action button
- Sort by price (low to high)
- Product detail page matches selected item

### C. Cart Behavior (`cart.spec.ts`)
- **Cart journey** — add products, verify count, verify names, remove item, verify updated cart

### D. Checkout Journey (`checkout.spec.ts`)
- **Checkout happy path** — summary validation (`subtotal + tax = total`) and confirmation
- **Checkout validation errors** — missing first name, empty last name, empty postal code

### E. Accessibility (`accessibility.spec.ts`)
- Axe WCAG scan (no critical violations)
- Image alt text present
- Keyboard navigation on login form

### F. Responsive (`responsive.spec.ts`)
- Mobile viewport (375px): inventory display
- Tablet viewport (768px): product grid and cart badge

### G. Test Isolation & Performance
- Auth specs use a fresh browser context (no storage state) for true UI login flows
- All other specs reuse the pre-authenticated session from `.auth/standard-user.json`
- Each test still gets a fresh browser context; only the login step is skipped where appropriate
- No fixed sleeps

## Key Features

- **Page Objects:** Thin POM layer; assertions stay in specs
- **Stable selectors:** `data-test` attributes with CSS class fallbacks
- **Explicit waits:** Playwright auto-waiting; no hard-coded sleeps
- **Storage state login:** `global-setup.ts` saves session for faster non-auth tests
- **Journey-based reporting:** Related checks grouped with `test.step()` for readable HTML reports
- **Multi-browser:** Chromium, Firefox, WebKit enabled in config
- **Parallel execution:** `fullyParallel: true` locally; `workers: 1` in CI
- **Reporting:** HTML + JSON + JUnit
- **CI/CD:** `npm ci` → `playwright install` → `playwright test` → artifact upload

## Known Limitations

1. **SauceDemo is a demo environment** — no real payments, emails, or inventory APIs
2. **`performance_glitch_user` excluded** — intentional slow rendering in demo app
3. **Visual regression not implemented** — functional coverage prioritized
4. **API setup intentionally avoided** — UI-only scope per assignment
5. **Storage state is session-based** — regenerated on each test run via `global-setup.ts`
6. **Zip format validation not enforced by SauceDemo** — invalid zip cases documented in TEST_PLAN for manual testing

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Timeout errors | Check network; increase timeout in `config/config.ts` |
| Browser not found | Run `npx playwright install` |
| Stale results | Run `npm run clean` then re-run tests |
| Selector not found | Use `npm run test:debug` to inspect elements |

## CI/CD Integration

GitHub Actions workflow (`.github/workflows/tests.yml`):

1. `npm ci`
2. `npx playwright install --with-deps`
3. `npm run test`
4. Upload HTML report, JUnit/JSON, and failure artifacts

Triggers on push and pull requests to `main`.

## Submission

| Item | Details |
|------|---------|
| **Format** | GitHub repository or ZIP archive |
| **Email subject** | `SDET UI Testing Assignment - Vaibhav Singh` |
| **Repository** | [github.com/vaibhav59official-tech/HYPD--UI-Testing-Assessment-](https://github.com/vaibhav59official-tech/HYPD--UI-Testing-Assessment-) |
| **Branch to review** | `main` |
| **Local OS** | macOS Sequoia 15.x |
| **Primary browser** | Google Chrome (Playwright Chromium) |
| **Full details** | [SUBMISSION.md](SUBMISSION.md) |

Create a submission-ready ZIP:

```bash
npm run zip
```

## License

Private assignment project.

## Author

**Vaibhav Singh** — [github.com/vaibhav59official-tech](https://github.com/vaibhav59official-tech)
