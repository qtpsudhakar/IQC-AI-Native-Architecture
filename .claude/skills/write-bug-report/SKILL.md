---
name: write-bug-report
description: Use when a failure is classified as a product defect, to draft an evidence-backed bug report for the engineer to review before it is filed.
---

# Write a bug report

Save the draft to `bugs/draft-<short-name>.md` with these sections:

1. **Title**: what is wrong, in one line (e.g. "Expired coupon accepted on the cart page").
2. **Acceptance criterion broken**: quote the AC number and line from `docs/features/`.
3. **Steps to reproduce**: numbered, starting from http://localhost:3000.
4. **Expected / Actual**: with the exact values (subtotal, discount, total).
5. **Evidence**: failing test name, trace path, screenshot path.
6. **Likely cause** (optional): file and function, marked as a hypothesis.
7. **Severity suggestion**: with one line of reasoning. The engineer decides.
8. **Status: draft, waiting for the engineer.**

Never file the bug yourself. Never change the test to match the app.
