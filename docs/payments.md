# Making a test payment locally

Payments use Razorpay in **test mode**, so no real money moves.

**1. Get test keys.** Create a free Razorpay account, switch the dashboard to Test Mode, and generate a test key under Account & Settings, then API Keys. Put the key id and secret in `api/.env`, and choose any random text for `RAZORPAY_WEBHOOK_SECRET`.

**2. Give your local API a public address.** Razorpay has to reach your laptop to send the webhook. Use [ngrok](https://ngrok.com) pointed at the API:

```bash
ngrok http 4000
```

Webhooks did not arrive through a free Cloudflare quick tunnel in my testing, but they did through ngrok. ngrok also shows every incoming request at http://localhost:4040, which is the easiest way to see a webhook arrive.

**3. Add the webhook in the Razorpay dashboard** (in Test Mode, under Account & Settings, then Webhooks):

* URL: your ngrok address followed by `/webhooks/payments`
* Secret: the same value as `RAZORPAY_WEBHOOK_SECRET`
* Event: `order.paid`

**4. Pay.** Log in as `demo@example.com`, book a seat, open My bookings and click Pay. Choose Card and use `4100 2800 0000 1007` with any future date, any CVV and `1234` as the OTP. Test cards from outside India are refused with "International cards are not supported", unless Razorpay has enabled them for your account. The booking shows "confirming" until the webhook arrives, then turns Paid.

**5. Check the ledger** from the repo root:

```bash
docker compose exec db psql -U app -d experiences -c 'SELECT account, direction, "amountCents" FROM "LedgerEntry";'
```

Each payment adds a cash debit, a host credit and a platform fee credit, and the debits always equal the credits.

**6. Lost webhooks.** If a webhook never arrives (for example ngrok was off), the API fixes it by itself: every 5 minutes, and once at startup, it asks Razorpay about pending orders older than 2 minutes. Orders still unpaid after 24 hours are marked failed. To run it once by hand, from `api/`:

```bash
npm run reconcile
```

It prints how many payments it checked and what happened to each, for example `"outcomes": { "paid": 1 }`.
