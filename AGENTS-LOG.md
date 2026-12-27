# Agents log

What each agent was asked to do, and what really happened. All times are 27 December 2026, local time.

## Phase 1: the foundation (lead only)

Slow shop, database, load test, `config.js`, empty files and `CONTRACT.md`. Committed 22:07:03 as `d2e4939`.

## Phase 2: five agents at the same time

First try at 22:09:44 failed: Claude Code did not know the new files in `.claude/agents/` yet, because they were made in the same session.
We started five general agents instead, with the same model (Sonnet) and each in its own worktree. Each was told to read and follow its own agent file.

All five started between 22:09:44 and 22:09:56, from commit `d2e4939`.

| Agent | Task | Committed | Working time | Own tests |
|---|---|---|---|---|
| cache | Redis cache for top products | 22:10:26 `227d544` | 35 s | 3 |
| database | Fast order query and index | 22:10:33 `36f9541` | 45 s | 4 |
| servers | nginx for three copies, cart in Redis | 22:10:41 `6861a56` | 51 s | 4 |
| dashboard | The web page | 22:11:52 `0d3f454` | 2 min 4 s | 7 |
| jobs | Queue and worker | 22:13:40 `2fb7325` | 3 min 51 s | 5 |

Every agent changed only its own files. None needed a change in a file it did not own.

## Phase 3: merging (lead only)

One at a time, with all tests after each.

| Merged | Time | Conflicts | Tests passed |
|---|---|---|---|
| database | 22:13:56 | none | 15 of 15 |
| cache | 22:13:58 | none | 18 of 18 |
| jobs | 22:14:01 | none | 23 of 23 |
| servers | 22:14:06 | none | 27 of 27 |
| dashboard | 22:14:11 | none | 34 of 34 |

Then the lead ran all five steps in Docker. That showed one mistake no test with fakes could find:
nginx shared nine requests 7, 1 and 1 between the copies. The lead fixed it.

## Phase 4: review

The first reviewer started at 22:14:54 and was stopped when the user paused the work. A new one started at about 22:19:30 and used 1 min 54 s.
It found no mismatch in names, arguments, return values, Redis keys or ports. It found eight other things:

| # | Finding | What we did |
|---|---|---|
| 1 | Leftover requests ran into the next level | Fixed |
| 2 | Requests still waiting at the end are not counted | Described in FINDINGS.md |
| 3 | Everyone can miss the cache at once | Kept simple, described in FINDINGS.md |
| 4 | `npm run load` did not clean up first | Fixed |
| 5 | The worker cannot keep up with the load test | Described in FINDINGS.md |
| 6 | p95 included error answers | Fixed |
| 7 | A comment promised too much about emails | Fixed |
| 8 | Invalid JSON gave an HTML error page | Fixed |

## Phase 5: measuring (lead only)

`npm run load:all` ran four times with no agents working. After the first two runs the lead found a mistake of its own from phase 1:
the app turned new connections away under load. It was fixed for all steps, and everything was measured again from 22:39 to 22:50.
The last run is the one in `results.json`.
