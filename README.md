# scale-shop

A small web shop that starts slow and gets fast in five steps. Every step is measured.

Made for people who can read JavaScript but are seeing Redis, queues, database indexes and load balancers for the first time.

## Watch it in 35 seconds

[![The finished shop: a load balancer, three copies, Redis, a database, a queue and a worker](video/poster.png)](video/scale-shop-explained.mp4)

Click the picture to play the video. The voice is computer-made.

> **YouTube video:** _link coming soon_

## Before and after

1,000 connections at the same time, measured on one laptop:

| | Before (step 1) | After (step 5) |
|---|---|---|
| Requests per second | 47.4 | **868.8** |
| p95 response time | 10,000 ms (our time limit) | **4,643 ms** |
| Errors in 15 seconds | 958 | **286** |

About 18 times more work gets done. It is still not perfect: with 1,000 connections, three small copies are too few, and some requests still fail.

```mermaid
flowchart LR
  subgraph Before
    U1[Visitors] --> A1[One copy of the app] --> D1[(Postgres)]
  end
  subgraph After
    U2[Visitors] --> N[nginx<br>load balancer]
    N --> C1[Copy 1] & C2[Copy 2] & C3[Copy 3]
    C1 & C2 & C3 --> R[(Redis<br>cache, carts, queue)]
    C1 & C2 & C3 --> D2[(Postgres)]
    R --> W[Worker<br>invoice and email]
    W --> D2
  end
```

nginx is there in every step, so the load test always uses the same address. In steps 1-4 it sends everything to one copy.

## Start

You need [Docker](https://www.docker.com/products/docker-desktop/).

```
docker compose up --build
```

Open http://localhost:8080. The first start makes a million orders. This starts step 5, the fast shop.

To switch step or run the load test you also need [Node.js](https://nodejs.org) 24, and `npm install` once.

| Command | What it does |
|---|---|
| `npm run before` | Runs the slow shop (step 1) |
| `npm run after` | Runs the fast shop (step 5) |
| `npm run step -- 3` | Runs any step, and cleans up first |
| `npm run load` | Tests the step that is running now (about 1 minute) |
| `npm run load:all` | Tests all five steps (about 6 minutes) |
| `npm test` | Runs the tests. No Docker needed |

Try this: run `npm run before`, press **My orders** and **Place order** on the page, then do the same after `npm run after`.

## The five steps

Each step keeps everything from the steps before it. The old and the new version of a function are in the same file, so you can compare them.

| Step | Slides | Idea | File | Command |
|---|---|---|---|---|
| 1. Before | 2, 4, 5 | Nothing is switched on. Measure first | [load/scenario.js](load/scenario.js) | `npm run step -- 1` |
| 2. Database | 6, 7 | Add an index, and fetch only what you show | [order-index.js](src/features/order-index.js), [order-list.js](src/features/order-list.js) | `npm run step -- 2` |
| 3. Caching | 8, 9 | Remember the answer for 30 seconds | [top-products.js](src/features/top-products.js) | `npm run step -- 3` |
| 4. Background jobs | 10, 11 | Answer first, do the slow work later | [after-order.js](src/features/after-order.js), [queue.js](src/features/queue.js), [worker.js](src/worker.js) | `npm run step -- 4` |
| 5. Three copies | 12, 13 | Share the visitors, keep nothing in the server | [three-copies.conf](nginx/three-copies.conf), [cart.js](src/features/cart.js) | `npm run step -- 5` |

[src/config.js](src/config.js) decides what each step switches on.

## Measured results

**1,000 connections**

| After step | Requests/s | p95 | Errors |
|---|---|---|---|
| 1. Before any change | 47.4 | 10,000 ms | 958 |
| 2. Database | 44.9 | 10,000 ms | 928 |
| 3. Caching | 448.2 | 10,000 ms | 568 |
| 4. Background jobs | 352.6 | 10,000 ms | 601 |
| 5. Three copies | 868.8 | 4,643 ms | 286 |

**100 connections**

| After step | Requests/s | p95 | Errors |
|---|---|---|---|
| 1. Before any change | 16 | 10,000 ms | 21 |
| 2. Database | 27.6 | 8,524 ms | 7 |
| 3. Caching | 342.6 | 1,197 ms | 0 |
| 4. Background jobs | 500.9 | 427 ms | 0 |
| 5. Three copies | 543.2 | 486 ms | 0 |

**1 connection**

| After step | Requests/s | p95 | Errors |
|---|---|---|---|
| 1. Before any change | 7.7 | 813 ms | 0 |
| 2. Database | 9.7 | 810 ms | 0 |
| 3. Caching | 12.5 | 815 ms | 0 |
| 4. Background jobs | 603.6 | 19 ms | 0 |
| 5. Three copies | 208.2 | 16 ms | 0 |

Some steps did not help everywhere, and that is worth knowing:

- **Step 2 looks small** in the whole test, although the order query itself went from 39.6 ms to 0.3 ms. The heavy top-products query still keeps the database busy.
- **Step 4 made no clear difference with 1,000 connections.** With 1 connection it was the biggest win of all.
- **Step 5 did not help a single visitor.** More copies help when many come at once.

Numbers move between runs. [FINDINGS.md](FINDINGS.md) shows all of them and explains what we learned.

Measured with an Intel Core i5-1335U laptop, Docker Desktop on Windows 11. Yours will be different.

### How to read the test

- **1,000 connections are not 1,000 real users.** A real user reads and thinks between clicks. A connection here asks again at once, so it is much harder on the shop.
- Every step gets exactly the same test: a warm-up, then 1, 100 and 1,000 connections for 15 seconds each.
- A request with no answer after 10 seconds is an error. It counts as 10 seconds in p95.
- The load test refuses to run against anything but your own computer.

## How the agents were used

[Claude Code](https://claude.com/claude-code) built this. One lead made the foundation and wrote [CONTRACT.md](CONTRACT.md): what every file is called, and what every function returns. Then five agents built one part each at the same time, in their own copy of the repo. A sixth agent only read the code and looked for mistakes.

The agents are in [.claude/agents](.claude/agents). [AGENTS-LOG.md](AGENTS-LOG.md) tells what really happened, including what went wrong.

## What is simplified

- Invoices and emails are only waiting time. Nothing is ever sent.
- There is no login and no payment, and every new order uses the same price.
- The passwords in `docker-compose.yml` are for your own computer only.
- When the cache expires, several visitors can start the heavy query at the same time.
- An order is saved before its job is put in the queue. If Redis is down right then, the order has no job.
- Carts and finished jobs stay in Redis until you switch step.
- Each copy has its own 10 database connections, so step 5 also gets more of those.

## Credits

Inspired by Erik Cupsa's video "5 Ways to Scale Your Vibe-Coded App".
