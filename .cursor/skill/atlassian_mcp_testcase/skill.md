---
name: atlassian-mcp-testcase-generator
description: Generate enterprise-grade QA test cases as a downloadable CSV from PRDs, Confluence pages, Jira issues, or pasted feature specs. Covers journey-level E2E, epic-level deep dives, edge cases, resilience, persistence, UI validation, analytics, risk prioritization, and gap analysis. Use when the user asks for test cases, E2E QA coverage, edge-case generation, or a CSV test-case export.
---

# Atlassian MCP Test Case Generator

## Purpose

Convert PRD/spec content into a downloadable `.csv` file of execution-ready QA test cases with deep coverage and zero implicit claims.

Primary source: Atlassian MCP (Confluence pages, Jira issues). Pasted text specs are also supported.

## When To Apply

- generate test cases from PRD/spec/Confluence/Jira requirements
- produce E2E test scenarios with edge cases and negative paths
- create high-risk QA scenarios and a regression/smoke split
- identify requirement gaps before QA execution
- export test cases as CSV

## Atlassian MCP intake (`user-atlassian`)

Use when the user provides a Confluence URL, page ID, or Jira key instead of pasted requirements.

1. **Resolve `cloudId`**
   - If the user gives a site URL (e.g. `https://your-site.atlassian.net/...`), try that hostname as `cloudId` on the first MCP call.
   - If calls fail or no site is given, call **`getAccessibleAtlassianResources`** and use the returned `cloudId`.

2. **Confluence PRD / spec**
   - **`getConfluencePage`**: `cloudId`, `pageId` (numeric ID or tiny-link segment from `/wiki/x/...`), `contentFormat: "markdown"` (or `html` if markdown is thin).
   - For large PRDs: **`getConfluencePageDescendants`** to list child pages, then fetch each relevant page.
   - Search: **`searchConfluenceUsingCql`** when the user names a space/title but not an ID.

3. **Jira epic / story / bug**
   - **`getJiraIssue`**: `cloudId`, `issueIdOrKey` (e.g. `PROJ-123`), `responseContentFormat: "markdown"`; use `fields: ["*all"]` only when custom fields matter.
   - Bulk scope: **`searchJiraIssuesUsingJql`** (e.g. `parent = PROJ-1` or `fixVersion = ...`).

4. **Auth**
   - If MCP returns auth errors, authenticate the `user-atlassian` namespace and retry once.

5. **Traceability**
   - Set **`PRD Mapping`** from Confluence page title + section heading, or Jira `Epic > Story` / issue key + summary.

Do not invent requirements not present in fetched content; record gaps in **Gap Analysis**.

## Workflow

### 1) Understand The System

Before generating any cases, extract from the PRD:
- core features and user personas
- key workflows from entry to completion
- system boundaries: UI, API, DB, integrations, analytics, experimentation, caching, downstream services
- assumptions and ambiguities

Confirm scope with the user:
- platform(s): web, app, or both
- epics/modules in scope
- rollout/experiment flags in scope

If critical scope data is missing, ask targeted follow-ups before proceeding.

### 2) Build Internal Coverage Matrix (Per Epic)

For each epic, silently verify coverage exists across every applicable dimension before writing output:

- primary journey (positive)
- negative and validation paths
- boundary and edge cases
- loading / empty / error / success states
- state transitions
- cross-module interactions
- network: offline, slow, timeout, retry, recovery
- lifecycle: minimize, background, kill, relaunch
- cache/persistence: same session, app restart, logout-login same account, login different account, clear cache, clear data, reinstall, backend-state-unchanged-but-local-changed
- visibility: where each UI element/CTA/tooltip/modal/icon must appear
- suppression: where each element must NOT appear
- navigation: forward, back, cross-close, re-entry, immediate back after CTA tap, interruption during render
- race conditions: rapid taps, action during loading, quick back press
- screen transitions: entry during load, exit during load, delayed API with partial UI render
- UI validation: copy correctness, CTA labels, icon visibility, tooltip/modal alignment, layout stability, overlap/clip/truncate, dark mode/orientation
- API validation behind UI
- data consistency and state persistence
- analytics attribution and event correctness
- backward compatibility and rollout/experiment behavior
- regression impact on existing flows

If any applicable category is uncovered for an epic, add cases before finalizing.

**Scope note:** For **web-only** specs (no native app), skip mobile-only lifecycle rows (minimize/kill/reinstall) unless the PRD mentions PWA, offline, or local storage; still cover session refresh, back/forward, and tab close/reopen where relevant.

### 3) Generate Test Cases (Strict Schema)

Produce two layers per epic:
1. **Journey-level E2E cases** — full user flows from entry to completion
2. **Epic-level deep-dive cases** — screen-specific states, actions, interruptions, exclusions

Functional depth is mandatory for every epic. Include explicit rows for:
- core business logic validations
- field-level and rule-level validations
- CTA state changes (enabled, disabled, loading, blocked)
- permission or eligibility gates
- success, failure, and partial-success outcomes
- downstream data/state effects after each primary action

Minimum testcase volume rules:
- default target: **60+ total rows** per medium PRD
- minimum per epic: **8 rows** (or all applicable categories, whichever is higher)
- if PRD has 5+ epics: target **80+ rows**
- never stop at a shallow set; keep adding rows until all applicable categories are explicit

Each test-case description must start with `To verify that ...`.

Every case must include these columns (CSV headers):

| Column | Rules |
|---|---|
| `Epic` | Epic or module name from the PRD |
| `TestCase ID` | Unique, format `TC-<EPIC_SHORT>-<NNN>` |
| `Test Type` | test |
| `Category` | One of: `E2E Journey`, `Functional`, `Negative`, `Boundary`, `State Transition`, `Resilience`, `Lifecycle`, `Cache/Persistence`, `Visibility`, `Suppression`, `Navigation`, `Race Condition`, `UI Validation`, `API Validation`, `Analytics`, `Rollout/Experiment`, `Backward Compatibility`, `Regression` |
| `Test Description` | Starts with `To verify that ...` |
| `Preconditions` | Setup state before execution |
| `Test Steps` | Numbered inline: `1) ... 2) ... 3) ...` (no line breaks) |
| `Expected Result` | Concrete, observable outcome |
| `Priority` | `P0` / `P1` / `P2` |
| `Execution Bucket` | `Smoke` / `Regression` / `Both` |
| `PRD Mapping` | `Epic > User Story` or section reference |
| `Automation Candidate` | `Yes` / `No` / `Partial` |
| `Risk Tag` | `High` / `Medium` / `Low` |

### 4) Mandatory Edge-Case Expansion

For each epic, explicitly generate concrete cases (not claims) for every applicable item:

- app minimize/resume and kill/relaunch
- back press during navigation or loading
- rapid repeated CTA taps
- tap outside tooltip/modal/overlay
- network disconnected before and during click
- slow loading and user action during load
- wrong-screen visibility checks
- cache persistence and reset behavior
- logout-login same account; login different account
- reinstall, clear cache, clear data
- dark mode, orientation, device-specific rendering (if UI exists)
- cron/scheduled/time-window behavior (if in PRD)

### 5) Visibility and Suppression Rule

For every UI element, CTA, icon, tooltip, modal, or screen in the PRD, generate both:
- case(s) where it **must appear** (correct state/eligibility)
- case(s) where it **must NOT appear** (wrong state/ineligible/expired)

### 6) Persistence Rule

Wherever the PRD mentions local cache, client persistence, lifetime suppression, reinstall, or account behavior, generate dedicated cases for:
- same session
- app restart
- logout-login same account
- login with different account
- clear cache
- clear app data
- reinstall
- backend state unchanged but local state changed

### 7) Transition Rule

Generate screen-transition cases for:
- entry during loading
- exit during loading
- immediate back navigation after CTA tap
- navigation interruption during screen rendering
- delayed API response while UI is partially rendered

### 8) UI Rule

Generate UI validation cases for:
- copy and text correctness
- CTA labels and states
- icon visibility and alignment
- tooltip and modal design correctness
- layout stability (no jank/shift)
- overlap, clip, or truncation
- theme/dark mode behavior (if relevant)

### 9) High-Risk Scenarios

High-risk scenarios must be represented in **two places**:
1. As normal CSV rows in the testcase sheet (mandatory)
2. As a separate markdown summary section (top 10) after CSV (mandatory)

CSV rules for high-risk coverage:
- create dedicated rows under epic `High Risk Flows` or tag high-risk rows inside each epic
- set `Risk Tag` to `High`
- set `Priority` to `P0` or `P1`
- map each row to concrete flow and expected business impact

Also produce a separate section of the top 10 high-risk E2E scenarios with:
- why it is high risk
- execution recommendation: `smoke` or `regression`

Prioritize: revenue impact, entitlement changes, reward/coupon issuance, state transitions, rollout/experimentation, analytics attribution, duplicate actions/race conditions, failure recovery/rollback.

### 10) Self-Check Before Final Output

Before writing the CSV, verify no epic is missing:
- lifecycle interruptions
- network degradation/recovery
- race conditions
- visibility/suppression
- local cache persistence
- back-navigation timing
- UI validation
- loading-state transitions
- retry/recovery
- cross-platform parity (if both app and web in scope)
- deep functional validations for business rules and entitlement logic
- high-risk rows inside CSV (not only markdown summary)

Also verify output volume:
- meets minimum row target for PRD size
- includes minimum per-epic depth

If any category is missing, add cases before proceeding.

### 11) Gap Analysis

Append a `Gap Analysis` section (non-CSV, markdown) after the CSV block, calling out:
- missing or ambiguous requirements
- undefined states (loading, empty, error, expired, disabled, blocked, fallback)
- missing observability (analytics events, experiment tags, logs, monitoring)
- scenarios not in PRD but needed for QA

## CSV Output Contract

The primary deliverable is a `.csv` file the user can download directly.

### File Rules

| Property | Value |
|---|---|
| Encoding | UTF-8 with BOM |
| Delimiter | comma (`,`) |
| Quoting | all fields double-quoted |
| Multiline in cells | forbidden — use inline numbering (`1) ... 2) ...`) |
| File name | `<feature-name>_test_cases.csv` (lowercase, underscores) |
| Location | workspace root unless user specifies otherwise |
| Header row | required, must match column names exactly from step 3 |

### Writing the File

Use the file-write tool to create the CSV at the workspace root. Prefix file content with UTF-8 BOM (`\uFEFF`) as the first character before the header row.

Example first two lines:

```
"Epic","TestCase ID","Test Type","Category","Test Description","Preconditions","Test Steps","Expected Result","Priority","Execution Bucket","PRD Mapping","Automation Candidate","Risk Tag"
"Reward Claim","TC-RWC-001","test","E2E Journey","To verify that an eligible user can claim a reward end-to-end","User is logged in and eligible for reward","1) Open Rewards tab 2) Tap eligible reward 3) Tap Claim CTA 4) Observe success state","Coupon issued once, success state shown, reward state updates to Claimed, claim analytics event fired","P0","Smoke","Reward Claim > Successful claim","Yes","High"
```

After writing the CSV, confirm the file path and row count to the user.

## Output Organization

Within the CSV, sort rows in this order:
1. Epic (grouped)
2. Journey-level E2E cases first
3. Functional and business-rule validation cases
4. Screen-level deep-dive cases
5. Network and resilience cases
6. Cache and lifecycle cases
7. Analytics validation cases
8. High-risk rows (or tagged rows interleaved in each epic)

After the CSV file, append in the chat response:
1. High-risk scenarios (markdown)
2. Gap analysis (markdown)

## Quality Bar

- Zero duplicate test cases
- Every case has a concrete expected result
- Every edge case is an explicit row, not a claim
- Functional depth is explicit, not implied
- High-risk scenarios are present in CSV rows and markdown summary
- Language is concise, automation-friendly (Playwright-ready)
- Output reflects real-world system behavior, not theoretical coverage

## Avoid

- only happy-path testing
- generic "edge case covered" claims without concrete CSV rows
- missing suppression/visibility validation
- missing persistence/lifecycle behavior
- incomplete expected outcomes
- multiline content inside CSV cells
- vague test steps

## Additional Resources

- See [examples.md](examples.md) for CSV row samples and quality bar.
