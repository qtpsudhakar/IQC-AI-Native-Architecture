# Instructions for the tests folder

- Spec files are named after their feature: `tests/<feature>.spec.ts`, or
  `tests/<feature>-<area>.spec.ts` when one feature needs more than one file.
- Tag every test with the acceptance criterion it covers: `{ tag: '@AC-2' }`. `npm run coverage` reads the tags.
- Import `test` and `expect` from `./fixtures`, not from `@playwright/test`.
- Page objects live in `tests/pages/`. Add a method there before repeating steps in a test.
- Page objects follow `docs/standards/page-objects.md`. Run `npm run check:pages` after changing one.
- Test names state the expected behaviour: `'SAVE10 gives 10% off'`, not `'test coupon 1'`.
- Every test asserts the total or the message from `docs/features/coupons.md`.
- A healer may fix a locator or a wait. It may not touch an `expect(...)` line.
