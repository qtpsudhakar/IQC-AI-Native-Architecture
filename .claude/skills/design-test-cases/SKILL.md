---
name: design-test-cases
description: Use when turning a user story or feature document into test scenarios and a coverage map for the engineer to approve.
---

# Design test cases

1. Read the feature in `docs/features/` and the terms in `docs/glossary.md`.
2. List every rule as a numbered line. Mark anything unclear as a question
   for the engineer. Do not invent rules.
3. Write scenarios that cover each rule: the main path, one boundary
   (e.g. the minimum subtotal) and one rejection.
4. For every scenario give: title, steps, expected result **taken from the docs**,
   and the rule number it covers.
5. Save to `specs/<feature>.md` with a coverage table (rule → scenario).
6. End with "Questions for the engineer" and "Status: waiting for approval".
   Do not write test code until the engineer approves.
