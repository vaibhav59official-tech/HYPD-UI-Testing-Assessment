# Test Design Document - SauceDemo

## 1. Scope

Target application: [SauceDemo](https://www.saucedemo.com) — a demo e-commerce storefront with login, inventory, cart, and checkout flows.

This document covers automated coverage already implemented and additional SauceDemo-specific test ideas for future expansion.

---

## 2. Automated Test Coverage (Implemented)

| # | Scenario | Spec File | Status |
|---|----------|-----------|--------|
| 1 | Valid login (standard user) | `auth.spec.ts` | ✅ |
| 2 | Invalid login error message | `auth.spec.ts` | ✅ |
| 3 | Locked-out user blocked | `auth.spec.ts` | ✅ |
| 4 | Logout + inventory access blocked | `auth.spec.ts` | ✅ |
| 5 | Inventory item display (name, price, button) | `inventory.spec.ts` | ✅ |
| 6 | Sort by price (low to high) | `inventory.spec.ts` | ✅ |
| 7 | Product detail page consistency | `inventory.spec.ts` | ✅ |
| 8 | Add multiple products to cart | `cart.spec.ts` | ✅ |
| 9 | Remove product from cart | `cart.spec.ts` | ✅ |
| 10 | Complete checkout (happy path) | `checkout.spec.ts` | ✅ |
| 11 | Checkout missing first name error | `checkout.spec.ts` | ✅ |
| 12 | Checkout summary: subtotal + tax = total | `checkout.spec.ts` | ✅ |
| 13 | Checkout empty postal code error | `checkout.spec.ts` | ✅ |
| 14 | Checkout empty last name error | `checkout.spec.ts` | ✅ |
| 15 | Accessibility: axe scan + alt text + keyboard | `accessibility.spec.ts` | ✅ |
| 16 | Responsive: mobile (375px) inventory | `responsive.spec.ts` | ✅ |
| 17 | Responsive: tablet (768px) grid + cart badge | `responsive.spec.ts` | ✅ |

---

## 3. Additional Test Ideas (SauceDemo-Specific, Not Yet Automated)

### P0 — Critical

| # | Test Idea | Risk | SauceDemo Context |
|---|-----------|------|-------------------|
| 1 | Browser back button after adding to cart | Cart state lost or duplicated | SPA navigation on `inventory.html` / `cart.html` |
| 2 | Page refresh after adding to cart | Badge count desync | Cart badge should persist after reload |
| 3 | Multiple logout/login cycles | Session not cleared | Burger menu logout → re-login |
| 4 | Sort persistence after navigation | Sort resets unexpectedly | `product_sort_container` select value |
| 5 | Duplicate add/remove same product | Badge count incorrect | Add → remove → add same item |

### P1 — High

| # | Test Idea | Risk | SauceDemo Context |
|---|-----------|------|-------------------|
| 6 | Invalid checkout zip (`ABC123`) | Input validation gap | Postal code field on `checkout-step-one.html` |
| 7 | Very long first name (500 chars) | UI overflow / crash | Checkout form field limits |
| 8 | Unicode characters in name (`José`, `田中`) | Encoding issues | Checkout customer info |
| 9 | Special symbols in name (`O'Brien`) | Parsing errors | Checkout customer info |
| 10 | SQL injection string in checkout | Security handling | `<script>alert(1)</script>` in name field |
| 11 | XSS payload in checkout fields | Security handling | Verify no script execution |
| 12 | Whitespace-only last name | Validation bypass | Checkout step one |
| 13 | Continue shopping from cart | Navigation broken | `continue-shopping` button on cart page |
| 14 | Cancel checkout mid-flow | State corruption | Back from step two to cart |
| 15 | Performance glitch user login | Slow page load | `performance_glitch_user` account |

### P2 — Medium

| # | Test Idea | Risk | SauceDemo Context |
|---|-----------|------|-------------------|
| 16 | Problem user account behavior | Unexpected errors | `problem_user` demo account |
| 17 | Visual user account behavior | Image rendering issues | `visual_user` demo account |
| 18 | Error user account behavior | Forced error states | `error_user` demo account |
| 19 | Hamburger menu keyboard access | Accessibility gap | `#react-burger-menu-btn` |
| 20 | Cart badge hidden when empty | UI state incorrect | Badge only visible with items |
| 21 | Finish order then back button | Re-submit order | `checkout-complete.html` |
| 22 | Session expiry simulation | Unauthorized access | Direct URL to `inventory.html` |
| 23 | Parallel tab cart sync | State inconsistency | Two tabs, same session |
| 24 | Sort all four options (az, za, lohi, hilo) | Sort logic errors | All `<select>` values |
| 25 | Remove all items then checkout | Empty cart checkout | Checkout button on empty cart |

---

## 4. Accessibility Tests

### Automated (Implemented)

| Check | Method | Assertion |
|-------|--------|-----------|
| WCAG 2.1 AA scan | `@axe-core/playwright` on inventory page | No critical violations |
| Image alt text | Inspect `.inventory_item_img img` | Every image has non-empty `alt` |
| Button accessible name | Inspect `[data-test^="add-to-cart"]` | Each button has `data-test` identifier |
| Keyboard tab navigation | Tab through login form | Username → Password → Login button focus order |

### Manual / Future Automation

| Check | Why |
|-------|-----|
| Visible focus indicator on all interactive elements | WCAG 2.4.7 |
| Screen reader announces cart badge count | WCAG 4.1.2 |
| Color contrast on error messages | WCAG 1.4.3 |
| Burger menu operable via keyboard only | WCAG 2.1.1 |

---

## 5. Responsive / Cross-Browser Checks

### Automated Browsers (Playwright Projects)

| Engine | Project | Viewport |
|--------|---------|----------|
| Chrome | `chromium` | Desktop Chrome (1280×720) |
| Firefox | `firefox` | Desktop Firefox (1280×720) |
| WebKit (Safari) | `webkit` | Desktop Safari (1280×720) |

### Automated Viewports

| Device | Width | Test |
|--------|-------|------|
| Mobile (iPhone-like) | 375px | Login + inventory display |
| Tablet (iPad-like) | 768px | Product grid + cart badge |

### Manual / Future

| Check | Viewport |
|-------|----------|
| Hamburger menu visibility | 375px |
| Product image scaling | 768px, 1280px |
| Checkout form layout | 375px |

---

## 6. Negative / Edge Cases

### Automated

| Case | Input | Expected |
|------|-------|----------|
| Missing first name | `""` | Error: "First Name is required" |
| Whitespace first name | `"   "` | Error: "First Name is required" |
| Empty postal code | `""` | Error: "Postal Code is required" |
| Invalid credentials | `invalid_user` / `wrong_password` | Error: credentials mismatch |
| Locked user | `locked_out_user` | Error: locked out |

### Recommended (Manual / Future)

| Case | Input | Expected |
|------|-------|----------|
| Invalid zip format | `ABC123` | Rejected or accepted gracefully |
| Very long name | 500 characters | Truncated or rejected |
| Unicode name | `José García` | Accepted without corruption |
| SQL injection | `' OR 1=1 --` | No backend exposure |
| XSS payload | `<script>alert(1)</script>` | No script execution |
| Special symbols | `!@#$%^&*()` in zip | Handled gracefully |

---

## 7. Test Execution Matrix

| Scenario | Chrome | Firefox | WebKit | Mobile 375px | Tablet 768px |
|----------|--------|---------|--------|--------------|--------------|
| Login | ✅ | ✅ | ✅ | ✅ | — |
| Inventory + Sort + Detail | ✅ | ✅ | ✅ | — | ✅ |
| Cart | ✅ | ✅ | ✅ | — | ✅ |
| Checkout | ✅ | ✅ | ✅ | — | — |
| Accessibility | ✅ | ✅ | ✅ | — | — |
| Logout access block | ✅ | ✅ | ✅ | — | — |

---

## 8. Deliberately Not Automated

| Item | Reason |
|------|--------|
| API/backend tests | Assignment scope is UI-only |
| Payment gateway | SauceDemo has no real payment |
| Email notifications | No email integration in demo app |
| `performance_glitch_user` | Known slow rendering; excluded intentionally |
| Visual regression | Baseline maintenance overhead; listed as future work |
| Full inventory → detail → cart price consistency | Covered partially via inventory detail; cart tests focus on cart behavior |

---

## 9. Automation ROI

- **Automated scenarios:** 17+
- **Regression coverage:** ~85% of SauceDemo user journeys
- **Estimated time saved per release:** ~4 hours
- **Maintenance cost:** ~2 hours per sprint

---

*Document Version: 2.0*
*Last Updated: July 2026*
