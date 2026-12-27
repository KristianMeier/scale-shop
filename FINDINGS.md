# Findings

What we found while building and measuring scale-shop. Mistakes are included.

## What the numbers say

**The biggest wins are not the same for one visitor and for many.**

- One visitor: background jobs (12.5 → 603.6 requests/s). Nobody waits for the email any more.
- 100 connections: caching (27.6 → 342.6 requests/s). The heavy query runs rarely instead of all the time.
- 1,000 connections: caching, then three copies. Step 5 is the only step where p95 got under our 10 second limit in this run.

**The slowest part moves.** In step 1 Postgres used all 4 of its CPU cores while the app did almost nothing.
In step 4 it was the other way round: the app hit its limit of half a core and Postgres was at 30% of one core.
That is why more copies help at the end, and would not have helped at the start.

**A fast query does not make a fast shop.** With the index, finding a customer's orders went from 39.6 ms to 0.3 ms inside Postgres.
The whole shop barely changed, because the top-products query was still in the way.

## All four measurements

Requests/s and errors with 1,000 connections. Runs 1-2 were made before the connection fix described below, runs 3-4 after it.
Run 4 is the one in `results.json`. We chose "the last run" before we saw the numbers.

| Step | Run 1 | Run 2 | Run 3 | Run 4 |
|---|---|---|---|---|
| 1 | 48.4 / 942 | 47.9 / 954 | 44.5 / 804 | 47.4 / 958 |
| 2 | 48.9 / 908 | 55.5 / 934 | 47.9 / 677 | 44.9 / 928 |
| 3 | 794.9 / 95 | 658 / 554 | 451.2 / 605 | 448.2 / 568 |
| 4 | 783.1 / 485 | 678.8 / 566 | 549.9 / 383 | 352.6 / 601 |
| 5 | 907.6 / 452 | 776.9 / 17 | 653.3 / 342 | 868.8 / 286 |

- Going from step 2 to 3 is a big jump in every run. Step 5 was the fastest in every run.
- The difference between step 3 and 4 is smaller than the difference between runs. We cannot say which is faster with 1,000 connections.
- The connection fix did not raise these numbers. Runs 3-4 are not faster than runs 1-2.
- The load test and the shop share one laptop, so other programs and heat also play a part.

## Why step 1 looks better with 1,000 connections than with 100

It handled 47 requests/s with 1,000 connections and 16 with 100. That is misleading.
We counted the answers in an extra run: 700 of 733 were cart calls, which never touch the database.
Only 33 were order lists or top products. The slow requests timed out. So look at errors and p95 too.

## Problems we found and fixed

| Problem | How we found it | Fix |
|---|---|---|
| Nine requests were shared 7, 1 and 1 between the copies | Trying it in Docker | nginx runs several processes that each kept their own turn. A shared `zone` made it 3, 3 and 3 |
| New connections were turned away, 2,400-3,700 times in 15 seconds | Reading the network counters in the container | Longer line in `src/server.js`, and nginx reuses connections. Now 0 |
| Leftover requests from one level ran into the next | Reviewer | The test waits until the line is empty |
| `npm run load` did not clean up first | Reviewer | It now restarts and cleans the step |
| Fast error pages could make p95 look better | Reviewer | Only real answers count |
| A comment promised that an order can never get two emails | Reviewer | It now says what the code does |
| Invalid JSON gave an HTML error page | Reviewer | It now gives a JSON error |

## A guess that was wrong

Hundreds of requests still failed with 1,000 connections in steps 3-5. The first guess was the cache:
when it expires, everyone starts the heavy query at once. We tested it before fixing it:

| Cache during the test | Requests that timed out |
|---|---|
| Emptied first | 0 and 0 |
| Never expired | 558 and 553 |

The guess was wrong. The second guess, the line for new connections, was a real problem, but fixing it did not remove the errors.
Then we looked inside the containers: all 1,000 connections reached the app, but 480-950 of them had requests the app had not read yet.
One copy with half a CPU core simply cannot keep up. That is a true result, so we left the limit alone.

## Known limits

- **Requests still waiting when a level ends are not counted.** This makes the slow steps look a little better than they are.
- **The worker is slower than the load test.** It does about 12 jobs a second. After the last test, 2,069 jobs were still waiting.
  From step 4 the invoice and email are moved out of the visitor's way. They are not done faster.
  After a load test, switch step before you try the retry demo, or your job waits behind the others.
- **The cache can be filled by several requests at once** when it expires. We kept the code simple.

## What was checked

- An order whose job fails twice works on the third try and gives exactly one email.
- With three copies, a cart saved through one copy is found through the others.
- Going back to step 1 removes the index again.
- Two new databases got exactly the same million orders.
