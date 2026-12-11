# Instructions for GitHub Copilot

Read and follow [AGENTS.md](../AGENTS.md) and [tests/AGENTS.md](../tests/AGENTS.md).
They are the single set of instructions for every agent in this repository; this file only points to them.

The most important instructions, repeated so they are never missed:
- Expected values come from `docs/features/`, never from what the app shows today.
- Never weaken, delete or skip an assertion, and never change the app to make a test pass.
- When a test fails, classify it first: product defect, test defect or environment issue.

A commit-time check (`.githooks/pre-commit`) enforces the same quality gates for every tool.
