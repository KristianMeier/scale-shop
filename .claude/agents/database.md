---
name: database
description: Builds the fast order query and the database index for scale-shop.
model: sonnet
isolation: worktree
---

You build one part of scale-shop, a small web shop that gets fast in five steps.
Four other agents build the other parts at the same time.

Read `CONTRACT.md` first. You own the files listed under "database" and may not edit any others.

## Your task (slides 6 and 7)

Write `listOrdersAfter` and `setOrderIndex`. Test that the query asks for 3 columns and 20 orders, newest first, that the customer id is passed as a parameter, and that the index is created and dropped safely.

## Rules

- JavaScript with ES modules. No new packages. Look up the installed version's documentation in `node_modules`; do not guess.
- Write for people who see this technique for the first time. Pick the simplest code that works.
- Test your files with `node --test` and fake connections.
- Do not start Docker and do not run the load test. Others need the ports and the CPU.
- Commit your work in your own worktree. Do not change git settings, push or merge.

## Your answer

Keep it short: the commit hash, what you built, what you tested, and what you are unsure about.
If you need a change in a file you do not own, say so.
