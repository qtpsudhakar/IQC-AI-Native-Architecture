# Page object standards

How page objects in `tests/pages/` are written, by people and by agents.
The example to copy is [`tests/pages/checkout.page.ts`](../../tests/pages/checkout.page.ts).

```
docs/features/   →   tests/*.spec.ts      →   tests/pages/*.page.ts   →   Browser
expected values      steps + assertions       locators + actions
```

**One reason to change per file.** When the UI changes, only the page object changes.
When the spec changes, only the test changes.

## The standards

| # | Standard | Why | Checked by |
|---|---|---|---|
| 1 | One file per page: `tests/pages/<page>.page.ts`, in lowercase kebab-case | Everyone knows where a page lives | Machine (name), review (one page) |
| 2 | A plain class that takes `page`. No base class | Nothing to trace through when a test fails | Machine |
| 3 | All locators together at the top, never inside an action | A UI change is a one-line fix | Machine |
| 4 | Every locator ends with `.describe('...')` | The failure names the element, in plain English | Machine |
| 5 | `getByRole`, then `getByLabel`, then `getByTestId`. No XPath, CSS, `nth()`, `first()` or `last()` | Finds elements the way a user does | Machine (allowed kinds), review (order) |
| 6 | Names say the purpose: `applyCouponButton`, not `submitBtn` | Tests read like the spec | Review |
| 7 | Every action checks that it happened | A failure points at the step that broke | Machine (an `expect` is there), review (it is the right one) |
| 8 | Totals and messages are asserted in the test, never in the page object | Expected values come from `docs/features/` and belong to the engineer | Machine |
| 9 | Read each locator from the live page before writing it. Never guess | It must match exactly one element, or the list you meant | Review |

## Locators

A fixed element is a field, set in the constructor:

```ts
this.applyCouponButton = page.getByRole('button', { name: 'Apply coupon' }).describe('Apply coupon button');
```

An element that depends on data is a method that returns a `Locator`:

```ts
addItemButton(name: string): Locator {
  return this.page.getByRole('button', { name: `Add ${name}`, exact: true }).describe(`Add ${name} button`);
}
```

## Actions

```ts
async addItem(name: string): Promise<void> {
  const itemsBefore = await this.cartItems.count();
  await this.addItemButton(name).click();
  await expect(this.cartItems).toHaveCount(itemsBefore + 1);   // it happened
}
```

"It happened" is not "it is correct". The page object checks that the item reached the cart.
The test checks that the total is right:

```ts
await checkout.addItem('Laptop bag');
await expect(checkout.total).toHaveText('₹1000');              // it is correct
```

## Adding a page

1. Read the page's acceptance criteria in `docs/features/`.
2. Open the page and take a snapshot. Note the role and name of each element the tests need.
3. Create `tests/pages/<page>.page.ts` in this order: locators, constructor, actions.
4. Add a fixture for it in `tests/fixtures.ts`, so that tests never call `new`.
5. Run `npm run check:pages` and `npm run typecheck`.

## When a page object breaks

Classify the failure first, with the `debug-failing-test` skill. If the UI changed, fix the
locator and nothing else. An `expect(...)` in a page object is protected like any other.

## Where these come from

They follow the standards of [psd-agentic](https://github.com/qtpsudhakar/psd-agentic), where
Cucumber step files take the place of page classes. Here the tests are Playwright tests, so the
page class stays, and the standards for locators and actions apply inside it.
