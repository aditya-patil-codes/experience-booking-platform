# Wonderly

![CI](https://github.com/aditya-patil-codes/experience-booking-platform/actions/workflows/ci.yml/badge.svg)

A booking marketplace for small group experiences like food walks, tours and cooking classes. Hosts list experiences and dates, customers search and book seats.

**The core promise: two people can never buy the same last seat, even if they click at the exact same moment.** A test fires 50 bookings at once at a date with 5 seats, and exactly 5 succeed.

**Stack:** Next.js 16, React 19, TypeScript, TanStack Query, Express 5, PostgreSQL, Prisma, Zod, Vitest, Docker, GitHub Actions

## Architecture

```mermaid
flowchart LR
    B[Browser] ==> W[Next.js web app]
    W ==>|"/api/* is forwarded"| A[Express API]
    A ==>|Prisma| D[(PostgreSQL)]
```

* **`web/`** is the Next.js frontend. Server data lives in TanStack Query, search filters live in the URL, and forms use React Hook Form with Zod.
* **`api/`** is a REST API. Routes validate the input and check permissions, and the booking rules live in one service file.
* The frontend forwards `/api` requests to the API, so the browser sees one site. The login cookie just works and there is no CORS to set up.

## How booking works

1. A booking runs in a database transaction that locks the date's row with `SELECT ... FOR UPDATE`. A second booking for the same date waits, then counts the seats again.
2. The booking is saved as a **15 minute hold** while the customer pays, so nobody else can take those seats.
3. Holds expire **by the clock**. Seats taken means paid bookings plus holds that have not expired yet, so seats free up the moment a hold runs out, without a background job.

## Key decisions

| Decision | Why |
| :--- | :--- |
| Lock the row in a transaction | The simplest way to make "check seats, then book" safe when many people book at once |
| Money stored as whole cents | `19.99 * 100` is `1998.9999999999998` in JavaScript, and money must be exact |
| Grouped seat counts, never one query per item | The host dashboard runs 2 queries in total, however many experiences or dates there are |
| Index on `(city, priceCents)` | Measured with `EXPLAIN ANALYZE` on 20,000 rows: about 5.8 ms down to about 0.16 ms ([query plans](docs)) |
| Tests run against real Postgres, no mocks | Locks and transactions are the whole point, and a mock would pass even if they were broken |
| Ownership checked on every request | Users only see and change their own data. Another person's booking returns 404, so its existence is not even confirmed |
| One error shape with stable codes | The frontend reacts to codes like `NOT_ENOUGH_SEATS` and shows errors under the right form field |
| Edits send only the changed fields | An old browser tab cannot overwrite newer changes it never saw |
| Cache cleared on logout | The next person on the same browser never sees the previous user's data |

## Testing

39 API tests with Vitest and Supertest against a separate Postgres test database. They cover auth, roles and ownership, search, holds and expiry, and concurrency. CI runs lint, typecheck and all tests on every push.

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
```

Start the API, then start the web app in a second terminal:

```bash
cd api && npm install && npx prisma generate && npx prisma migrate deploy && npm run seed && npm run dev
```

```bash
cd web && npm install && npm run dev
```

Open http://localhost:3000 and log in as `demo@example.com` (customer) or `host1@example.com` (host). The password for both is `password123`.

To run the tests, see [docs/testing.md](docs/testing.md).

## Known limitations and next steps

* Times are stored in UTC but shown in the viewer's time zone. The fix is a time zone per experience.
* Payments are next: Stripe test checkout with a webhook that is safe to receive twice, and a double entry ledger.
* Then frontend tests, an AWS deploy and a k6 load test.

## Author

**Aditya Patil** · [LinkedIn](https://www.linkedin.com/in/adityapatilcodes/)
