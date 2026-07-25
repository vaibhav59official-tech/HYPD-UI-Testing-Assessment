# Design Decisions and Trade-offs

## Architecture

### Page Object Model (POM)
**Decision**: Implement thin POM with BasePage inheritance

**Rationale**:
- Separates UI selectors from test logic
- Reduces selector maintenance burden
- Improves readability

**Trade-off**:
- Slight overhead vs. no abstraction
- Worth it for multi-page application

### Inheritance vs. Composition
**Decision**: Use inheritance (BasePage extends)

**Rationale**:
- Simpler for small team
- Built-in methods available to all pages
- Easy to add common functionality

**Alternative Considered**: Composition (dependency injection)
- **Rejected**: Adds complexity for this scope

## Selectors

### Priority Order
1. `[data-test]` attributes (most stable)
2. Semantic HTML roles
3. `aria-label` attributes
4. CSS classes (with caution)
5. CSS selectors (avoid long chains)
6. XPath (last resort)

**Rationale**: Data-test attributes are maintained explicitly for testing and won't change with styling

### Selector Brittleness Mitigation
```typescript
// ❌ Brittle
.list > div:nth-child(3) > span:first-of-type

// ✅ Stable
[data-test="product-name"]
```

## Waits Strategy

### No Hard Sleeps
**Decision**: Use explicit waits only

**Code Example**:
```typescript
// ❌ Avoid
await page.waitForTimeout(2000);

// ✅ Use
await page.locator(selector).waitFor({ state: 'visible' });
```

**Rationale**:
- Hard sleeps cause flakiness
- Explicit waits adapt to actual UI state
- Faster test execution

### Timeout Strategy
```typescript
short:   5 seconds   // Fast operations (clicks, fills)
medium: 10 seconds   // Page loads, navigation
long:   30 seconds   // Slow operations, network delays
```

## Test Data Management

### Hard-Coded Demo Credentials
**Decision**: Use public SauceDemo credentials in code

**Rationale**:
- Public test application
- No actual security risk
- Simplifies setup

**Production Approach** (if building production app):
```typescript
const username = process.env.TEST_USER_USERNAME;
const password = process.env.TEST_USER_PASSWORD;
```

### Test Data Factory
**Decision**: Not implemented (scope is small)

**Future**: Add factory if tests grow beyond 50 cases

## Browser Strategy

### Matrix Testing
**Decision**: Test on Chromium, Firefox, WebKit

**Rationale**:
- Catches browser-specific CSS/JS issues
- ~90% of user base covered

**Not Included**:
- IE11 (deprecated)
- Older Chrome versions (evergreen browser)

### CI Strategy
**Decision**: Sequential execution (workers: 1)

**Rationale**:
- Ensures test isolation
- Prevents flakiness from shared state
- Simple debugging

**Trade-off**:
- Longer CI execution time (~10 min)
- Could parallelize with proper data isolation

**Future**: Increase workers once data isolation proven

## Assertion Placement

### Assertions in Tests, Not in Page Objects
**Decision**: Keep assertions in test files

**Rationale**:
```typescript
// ✅ Good - Intent is clear
test('should show error on invalid login', async () => {
  await loginPage.login('invalid', 'password');
  expect(await loginPage.getErrorMessage()).toContain('does not match');
});

// ❌ Avoid - Hidden assertion
test('should show error on invalid login', async () => {
  await loginPage.loginAndAssert('invalid', 'password');
});
```

- Failure reasons are obvious
- Easy to modify assertions
- Test intent transparent

**Exception**: Domain-level validation helpers
```typescript
// ✅ Acceptable - High-level assertion
await customAssertions.assertProductInCart(cartPage, 'Backpack');
```

## Error Handling

### Soft Assertions (Not Used)
**Decision**: Use hard assertions only

**Rationale**:
- Fail fast on first issue
- Simpler debugging
- Clear test results

**Only Use Soft Assertions If**:
- Checking multiple independent validations
- Want full report before failing

## CI/CD

### GitHub Actions
**Decision**: Use free GitHub Actions

**Rationale**:
- No additional cost
- Native GitHub integration
- Good enough for this scope

**Alternative Considered**: Jenkins, GitLab CI
- **Rejected**: Over-complex for scope

### Artifact Retention
- HTML reports: 30 days (useful)
- Videos: 7 days (debugging)
- Screenshots: 7 days (debugging)

**Rationale**: Balance between storage cost and debugging value

## Reporting

### Report Types
1. **HTML Report**: For stakeholders (visual)
2. **JSON Report**: For programmatic analysis
3. **JUnit XML**: For CI integration

**Rationale**: Different consumers have different needs

## Known Limitations & Future Improvements

### Current Limitations
1. **No API mocking** - All tests hit real server
2. **No visual testing** - Focus on functional
3. **No accessibility automation** - Manual review
4. **No performance testing** - Out of scope
5. **Sequential only** - Could parallelize

### Roadmap
- [ ] Add visual regression testing (Percy or similar)
- [ ] Add accessibility automation (axe-core)
- [ ] Add data-driven parameterized tests
- [ ] Add parallel execution with isolation
- [ ] Add performance baseline collection

## Performance Characteristics

| Metric | Value | Notes |
|--------|-------|-------|
| Total test count | 12 | Mandatory scope only |
| Avg test duration | 8 seconds | Includes navigation |
| Full suite time | ~2 minutes | Sequential execution |
| Setup time | ~15 seconds | Browser launch |
| Teardown time | ~5 seconds | Browser close |

## Security Considerations

### Secrets in Code
- ✅ Demo credentials (public app)
- ❌ Real API keys (if applicable)
- ❌ Personal data

### Credentials Storage
```typescript
// ✅ Good for public test app
const users = { standard: { username: 'standard_user', password: 'secret_sauce' } };

// ❌ Never do this for production
const apiKey = 'sk-1234567890';
```

## Code Quality Standards

### TypeScript Strict Mode
**Decision**: Enabled

**Rationale**:
- Catches type errors early
- Better IDE support
- Self-documenting code

### No `any` Types
**Decision**: Avoid `any` unless necessary

**Rationale**:
- Forces explicit types
- Prevents bugs
- Improves maintainability

### Naming Conventions
```typescript
// Page Objects
class LoginPage { }
class InventoryPage { }

// Specs
auth.spec.ts
inventory.spec.ts
checkout.spec.ts

// Helpers
assertions.ts
waits.ts

// Data
testData.ts
```

---

*Last Updated: 2024*
*Framework: Playwright 1.40+*
*TypeScript: 5.0+*