# Running the tests

The tests run against a separate `experiences_test` database. The test setup refuses to run unless the database name contains `_test`, so a test run can never wipe your development data.

**1. Create the test database** (with Docker already running)

```bash
docker compose exec db createdb -U app experiences_test
```

**2. Create `api/.env.test`**

```
DATABASE_URL=postgresql://app:app@localhost:5432/experiences_test?schema=public
JWT_SECRET=replace_me_with_any_random_text_at_least_32_chars
NODE_ENV=test
```

**3. Apply the migrations and run the tests** from `api/`

```bash
npm run db:test:migrate
npm test
```

## What the tests prove

| File | What it proves |
| :--- | :--- |
| `auth.test.ts` | Register, login, logout, the httpOnly cookie, duplicate emails and wrong passwords |
| `experiences.test.ts` | Roles and ownership, search by city, pagination, the cities list, seats left per date and the host dashboard |
| `bookings.test.ts` | Holds, sold out dates, expired and cancelled holds freeing their seats, that nobody can cancel someone else's booking, and that a booking paid during a cancel stays paid |
| `images.test.ts` | Photos are made smaller and lose their hidden data, fake and oversized files are refused, only the owner can change a photo, the limit of 4 extra photos holds when 6 arrive at once, and no old files stay behind |
| `bookmarks.test.ts` | Saving twice counts once even at the same moment, everyone only sees their own, and bookmarks go when the experience is deleted |
| `concurrency.test.ts` | 50 bookings at once for 5 seats: exactly 5 succeed and 45 get `409 NOT_ENOUGH_SEATS` |
| `payments.test.ts` | The amount is calculated on the server, one order per booking, no paying for someone else or for an expired hold, and an already paid order is confirmed instead of reopened |
| `webhooks.test.ts` | Forged signatures are rejected, a duplicate webhook counts once, and late payments are kept or recorded as a refund owed |
| `reconcile.test.ts` | A lost webhook is fixed, a webhook arriving after that does nothing, abandoned orders are given up on, and one failed lookup does not stop the rest |
| `ledger.test.ts` | Every payment is split into host share and platform fee, and unbalanced entries are refused |
