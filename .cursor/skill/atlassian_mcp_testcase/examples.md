# CSV examples — quality bar

All fields are double-quoted; steps stay on one line. Descriptions start with `To verify that ...`.

## E2E journey (web checkout)

```csv
"Epic","TestCase ID","Test Type","Category","Test Description","Preconditions","Test Steps","Expected Result","Priority","Execution Bucket","PRD Mapping","Automation Candidate","Risk Tag"
"Checkout","TC-CHK-001","test","E2E Journey","To verify that a logged-in user completes checkout with valid shipping and payment","User has items in cart and valid payment method on file","1) Open cart 2) Proceed to checkout 3) Confirm shipping 4) Submit payment 5) View confirmation","Order confirmation page shows order ID, cart is empty, order appears in order history","P0","Smoke","Checkout > Happy path purchase","Yes","High"
```

## Negative / validation

```csv
"Checkout","TC-CHK-012","test","Negative","To verify that checkout is blocked when required address field is empty","User on checkout step with cart total > 0","1) Clear postal code field 2) Click Continue","Inline error shows for postal code, user remains on same step, no order is created","P1","Regression","Checkout > Address validation","Yes","Medium"
```

## Visibility and suppression

```csv
"Product Detail","TC-PDP-020","test","Visibility","To verify that the discount badge appears when SKU is on promotion","SKU configured with active promotion in catalog","1) Open PDP for promoted SKU","Discount badge visible with correct promo copy next to price","P1","Regression","PDP > Promotional pricing","Partial","Low"
"Product Detail","TC-PDP-021","test","Suppression","To verify that the discount badge does not appear when promotion is expired","SKU exists but promotion end date is in the past","1) Open PDP for same SKU","No discount badge; standard price only; no stale promo copy","P1","Regression","PDP > Promotional pricing","Partial","Medium"
```

## Resilience / race

```csv
"Payments","TC-PAY-030","test","Race Condition","To verify that double-clicking Pay does not create duplicate charges","User on payment review with valid card","1) Click Pay 2) Immediately click Pay again before response","Only one charge is authorized, button enters loading/disabled state, single success receipt","P0","Both","Payments > Idempotent submit","Partial","High"
"Payments","TC-PAY-031","test","Resilience","To verify that checkout recovers after network timeout on Pay","Network throttled or offline mid-submit","1) Click Pay 2) Simulate timeout 3) Restore network 4) Retry Pay","User sees retryable error, no duplicate order on retry, final state matches single successful payment","P0","Regression","Payments > Timeout recovery","No","High"
```

## Cache / persistence (web session)

```csv
"Cart","TC-CART-040","test","Cache/Persistence","To verify that cart contents persist after browser refresh in same session","User logged in with two items in cart","1) Add two SKUs 2) Refresh page 3) Open cart","Cart still shows two items with correct quantities and prices","P1","Regression","Cart > Session persistence","Yes","Medium"
"Cart","TC-CART-041","test","Cache/Persistence","To verify that cart does not leak to another user after logout and login","User A has items in cart","1) Log out User A 2) Log in as User B 3) Open cart","Cart is empty or shows only User B items, never User A items","P0","Smoke","Cart > Account isolation","Yes","High"
```

## UI validation

```csv
"Login","TC-AUTH-050","test","UI Validation","To verify that error message copy matches spec for invalid credentials","User on login screen","1) Enter invalid username/password 2) Submit","Error text matches PRD copy, appears below form, fields remain editable","P2","Regression","Auth > Invalid login copy","Yes","Low"
```

## Analytics

```csv
"Onboarding","TC-ONB-060","test","Analytics","To verify that completion event fires once when user finishes onboarding","Analytics debugger or staging tap stream available","1) Complete all onboarding steps 2) Land on home","Single `onboarding_complete` event with correct user id and variant properties, no duplicate on back navigation","P1","Regression","Onboarding > Analytics","Partial","Medium"
```

## ID and epic short codes

- Epic short code: 3–6 uppercase letters derived from epic name (`Checkout` → `CHK`, `Reward Claim` → `RWC`).
- IDs increment per epic: `TC-CHK-001`, `TC-CHK-002`, …
- Do not reuse IDs across epics.

## Automation candidate guidance

| Value | When |
|-------|------|
| `Yes` | Stable UI, repeatable data, no external manual steps |
| `Partial` | Needs test hooks, feature flags, or data setup |
| `No` | Manual-only (app store, SMS OTP without test inbox, production-only integrations) |

For this repo’s Playwright suite, mark SauceDemo-style flows `Yes` when steps map to `data-test` selectors and `config.users` / `testData`.
