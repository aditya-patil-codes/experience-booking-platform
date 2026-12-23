# Wonderly

![CI](https://github.com/aditya-patil-codes/experience-booking-platform/actions/workflows/ci.yml/badge.svg)

A booking marketplace for small group experiences like food walks, tours and cooking classes. Hosts list experiences and dates, customers search, book seats and pay.

**Live demo: [wonderly-experiences.vercel.app](https://wonderly-experiences.vercel.app)** · Log in as `demo@example.com` (customer) or `host1@example.com` (host), password `password123`. Pay with the test card `4100 2800 0000 1007`, no real money moves. The free server sleeps when idle, so the first visit can take up to a minute.

**The core promise: two people can never buy the same last seat, even if they click at the exact same moment.** A test fires 50 bookings at once at a date with 5 seats, and exactly 5 succeed.

**Stack:** Next.js 16, React 19, TypeScript, TanStack Query, Express 5, PostgreSQL, Prisma, Zod, Razorpay, Vitest, Docker, GitHub Actions, deployed on Vercel, Render and Neon

## Architecture

```mermaid
flowchart LR
    B[Browser] ==> W[Next.js web app]
    W ==>|"/api/* is forwarded"| A[Express API]
    A ==>|Prisma| D[(PostgreSQL)]
    A ==>|creates orders| R[Razorpay]
    R ==>|"signed webhook: order paid"| A
    A ==>|"every 5 min: checks pending orders"| R
```

* **`web/`** is the Next.js frontend. Server data lives in TanStack Query, search filters live in the URL, and forms use React Hook Form with Zod.
* **`api/`** is a REST API. Routes validate the input and check permissions, and the booking rules live in one service file.
* The frontend forwards `/api` requests to the API, so the browser sees one site. The login cookie just works and there is no CORS to set up.

## How booking works

1. A booking runs in a database transaction that locks the date's row with `SELECT ... FOR UPDATE`. A second booking for the same date waits, then counts the seats again.
2. The booking is saved as a **15 minute hold** while the customer pays, so nobody else can take those seats.
3. Holds expire **by the clock**. Seats taken means paid bookings plus holds that have not expired yet, so seats free up the moment a hold runs out, without a background job.
4. To pay, the API creates a Razorpay order with an amount it calculates itself. The customer pays in Razorpay's popup.
5. **Only the webhook marks a booking paid, never the browser.** The API checks the signature, records the payment exactly once, and writes it to a double entry ledger. A payment that arrives after its hold expired is kept only if the seats are still free.
6. **Webhooks can get lost, so the API also asks.** Every 5 minutes a reconciliation job asks Razorpay about pending orders and sends the answer through the same code as the webhook. In local testing it found 4 payments whose webhooks never arrived and confirmed them.

## Key decisions

| Decision | Why |
| :--- | :--- |
| Lock the row in a transaction | The simplest way to make "check seats, then book" safe when many people book at once |
| Money stored as whole cents | `19.99 * 100` is `1998.9999999999998` in JavaScript, and money must be exact |
| Grouped seat counts, never one query per item | The host dashboard runs 2 queries in total, however many experiences or dates there are |
| Prices sorted in one currency | Every price is also stored in euro cents, so ₹160 sorts below €94.50. Indexed with the city: on 20,000 rows, "Berlin, cheapest first" went from about 1.5 ms to about 0.02 ms (`EXPLAIN ANALYZE`) |
| Tests run against real Postgres, no mocks | Locks and transactions are the whole point, and a mock would pass even if they were broken |
| Ownership checked on every request | Users only see and change their own data. Another person's booking returns 404, so its existence is not even confirmed |
| One error shape with stable codes | The frontend reacts to codes like `NOT_ENOUGH_SEATS` and shows errors under the right form field |
| Edits send only the changed fields | An old browser tab cannot overwrite newer changes it never saw |
| Cache cleared on logout | The next person on the same browser never sees the previous user's data |
| Payments behind a small interface | Booking code never imports Razorpay. Tests use a fake that only replaces the network call, and another provider would be one new adapter |
| Webhooks verified and idempotent | An HMAC signature over the raw body proves the sender. Providers deliver at least once, so a conditional update lets only the first delivery count |
| Webhooks plus reconciliation | The webhook is fast but can fail, the reconciliation job is slow but reliable. Both use the same idempotent code, so a payment found by both is still recorded once |
| Every experience has its own time zone | Dates are stored in UTC and shown in the local time of the place, so a 7:00 hike in Lisbon says 7:00 to everyone |
| Uploaded photos are redrawn, never stored as sent | Opening and saving our own copy proves it is a real image, keeps it small and removes hidden data like the GPS position |
| Double entry ledger | Every payment is split into the host's share and the platform fee, debits always equal credits, and balances are calculated, never stored |

## Testing

76 API tests with Vitest and Supertest against a separate Postgres test database. They cover auth, roles and ownership, search, holds and expiry, concurrency, forged and duplicate webhooks, late payments, lost webhooks, bookmarks, photo uploads and ledger balance. 5 Playwright browser tests click through the real site: search, booking and paying, bookmarks, hosting, and two people racing for the last seat. CI runs everything on every push, and the site only deploys when it all passes.

## Run it locally

You need Node.js 24 and Docker.

```bash
docker compose up -d
```

Create `api/.env`:

```
DATABASE_URL=postgresql://app:app@localhost:5432/experiences?schema=public
JWT_SECRET=replace_me_with_any_random_text_at_least_32_chars
PORT=4000
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
RAZORPAY_WEBHOOK_SECRET=any_random_text_you_choose
```

The Razorpay values are test mode keys from a free Razorpay account. To make a real test payment, see [docs/payments.md](docs/payments.md).

Start the API, then start the web app in a second terminal:

```bash
cd api && npm install && npx prisma generate && npx prisma migrate deploy && npm run seed && npm run dev
```

```bash
cd web && npm install && npm run dev
```

Open http://localhost:3000 and log in as `demo@example.com` (customer) or `host1@example.com` (host). The password for both is `password123`.

To run the tests, see [docs/testing.md](docs/testing.md). To put it online for free, see [docs/deploy.md](docs/deploy.md).

## Known limitations and next steps

* The date filter uses the visitor's own day, while dates are shown in the local time of the experience. Close to midnight the two can differ.
* A late payment whose seats are gone is recorded in the ledger as a refund owed, but the refund itself is not automatic yet.
* Reconciliation runs on a timer inside the API. With several servers each one runs it, which is safe because a payment can only be claimed once, but a single scheduled job would be cleaner.
* The free API server sleeps when nobody uses it, so the first visit can take up to a minute.
* Then frontend tests, an AWS deploy and a k6 load test.

## Author

**Aditya Patil** · [LinkedIn](https://www.linkedin.com/in/adityapatilcodes/)
