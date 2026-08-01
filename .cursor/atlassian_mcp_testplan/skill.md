---
name: test-plan-generator
description: Generate deep QA test plans from PRDs, Jira issues, Confluence pages, or pasted specs. Produces markdown narrative plus structured tables with scope, assumptions, risks, priorities, traceability, and out-of-scope. Use when the user asks for a test plan, QA plan, release readiness coverage, or high-level test strategy.
---

# Test Plan Generator

## Purpose

Use this skill to create execution-ready QA test plans with strong risk coverage and clear traceability to requirements.

Primary source: Atlassian MCP (Confluence pages, Jira issues). Pasted PRD/spec text is also supported.

## When To Apply

Apply when the user asks to:
- generate a test plan or QA plan
- prepare release readiness documentation
- convert PRD/spec/Jira/Confluence requirements into a QA execution plan

## Supported Inputs

Prefer inputs in this order:
1. Confluence/Jira requirements (via MCP if available)
2. PRD or feature spec text
3. User-provided bullet-point requirements

If requirements are incomplete, ask only the minimum follow-up questions needed to produce a useful plan.

## Atlassian MCP intake (`user-atlassian`)

Use when the user provides a Confluence URL, page ID, Jira epic/story key, or fix version—not full pasted PRD text.

1. **Resolve `cloudId`**
   - Try the site hostname from a Confluence/Jira URL as `cloudId` first.
   - On failure, call **`getAccessibleAtlassianResources`** and use the returned `cloudId`.

2. **Confluence**
   - **`getConfluencePage`**: `cloudId`, `pageId`, `contentFormat: "markdown"` (or `html`).
   - Large PRDs: **`getConfluencePageDescendants`**, then fetch child pages that define scope.
   - **`searchConfluenceUsingCql`** when searching by space/title.

3. **Jira**
   - **`getJiraIssue`** for epic/story keys; include description, acceptance criteria, labels, components, fix version.
   - **`searchJiraIssuesUsingJql`** for release scope (e.g. `fixVersion = "x.y"` OR `parent = EPIC-KEY`).

4. **Auth**
   - On MCP auth errors, authenticate `user-atlassian` and retry once.

5. **Traceability in the plan**
   - Reference Confluence page title/section or Jira keys in `Detailed Test Approaches`, `Scope Of Testing` details, and `To Do` where relevant.
   - Mark unknowns as `TBD` with a short note—do not invent integrations or platforms.

## Required Output Format (Match Exactly)

Always produce sections in this exact order and with these exact headings:

1. `Test Plan`
2. `[<Feature Name>]`
3. Metadata table:
   - `Created By :`
   - `Reviewed By :`
   - `Created Date :`
4. `Project Details :` table with rows:
   - `Feature Name`
   - `Introduction About Feature`
   - `Team Members`
   - `Business/User Impact`
5. `To Do:`
6. `Scope Of Testing:` table with columns:
   - `#`
   - `Areas/Testing Types`
   - `Details`
   - `Status`
7. `Delivery Matrix:` table with columns:
   - `Platforms`
   - `Integrated with New Services(Yes/No)`
8. `Detailed Test Approaches:` numbered list
9. `Testing Strategy:` with sub-sections:
   - `Test cases to execute`
   - `Acceptance Criteria/Definition of Readiness for QA`
   - `Exit Criteria`
   - `Team Tests` table
   - `Problem/Bug Severity Classification`
   - `Environment`
   - `Estimations` + module effort table
   - `Go Live Requirements`
   - `Sanity Post Production Deployment`
10. `Test Closure:` table with columns:
    - `Types of test`
    - `Status`
    - `Link of Data`

Deliver the plan as **markdown in the chat** using the headings above. If the user asks for a file, also write `<feature_name>_test_plan.md` (lowercase, underscores) at the workspace root with the same content.

## Scope of Content to Fill

While preserving the exact format above, ensure the generated content includes:
- functional and E2E journeys
- API + backend coverage (when in PRD; otherwise row with `TBD` / N/A for UI-only scope)
- resilience/chaos scenarios (applicable to platform: network, timeouts, retries)
- cross-platform/device coverage (web browsers, mobile OS versions as specified)
- business risk focus
- rollout validation (flags, phased rollout, backward compatibility)
- entry and exit criteria
- production sanity checks

**Web-only / UI-only features:** omit or mark N/A app-only rows (ANR/Crash, reinstall) unless PRD mentions PWA, offline, or native clients. Still cover browsers, viewports, session/auth, and regression automation where relevant.

## Table Content Rules

- Keep table names and column names exactly as specified.
- Fill realistic values from the source requirements; do not leave placeholder text unless data is missing.
- If data is missing, keep the row and mark with `TBD` plus one concise note.
- `Scope Of Testing` should include at least:
  - Functional Testing
  - API + BE Testing
  - Dark mode testing (if UI exists)
  - Device/version coverage
  - Chaos/Resilience
  - Business Risk Assessment
  - PRD Bug Bash
  - Roll-out plans defined
  - Device Coverage / Delivery Matrix
  - Third Party Testing (if integrations exist)
  - ANR/Crash Validations (for app flows)
  - Backward Compatibility
  - API Contract Validation - Automation
  - End-to-End Automation

Use `Status` values such as `Planned`, `In Progress`, `Done`, `N/A`, or `TBD` consistently.

## Workflow

### 1) Extract Source Data

Collect from Confluence/Jira/PRD:
- feature summary
- impacted platforms
- APIs and integrations
- risks and rollout notes
- test effort assumptions
- personas and critical user journeys

### 2) Map to Template

Populate every required heading and table in the same order as the template.

### 3) Add Depth Without Breaking Format

Add detailed scenarios inside:
- `Scope Of Testing` details (concrete areas, not “all cases covered”)
- `Detailed Test Approaches` (numbered: approach, focus, risk, traceability to PRD/Jira)
- `Testing Strategy` subsections (smoke vs regression, automation scope, environments)

### 4) Validate Before Final Output

Check:
- all required headings are present
- all required tables are present
- no section order drift
- no generic "covered" claims without details
- no missing critical risk or exit criteria
- `Testing Strategy` includes entry/exit, severity rules, go-live and post-deploy sanity

### 5) Optional gap note

After the `Test Closure` table, you may add a short **`Out of Scope / Open Questions`** bullet list (does not replace template sections) for ambiguous PRD areas.

## Relationship to Test Case CSV Skill

- **This skill** → strategic test plan (markdown template).
- **`atlassian-mcp-testcase-generator`** → detailed executable rows in CSV.
- Cross-reference: note in `End-to-End Automation` / `Test cases to execute` whether cases will be exported via CSV or tracked in Jira/Xray.

## Avoid

- changing heading names from the template
- reordering template sections
- outputting a different format (for example only traceability matrix)
- shallow content with only happy paths
- missing test closure and go-live sections

## Additional Resources

- See [examples.md](examples.md) for expected structure and quality level.
