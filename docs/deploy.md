# Deploying Wonderly for free

Four free services, no paid plan anywhere:

| Part | Service | Free limits that matter |
| :--- | :--- | :--- |
| Website (`web/`) | Vercel, Hobby plan | For non commercial projects |
| API (`api/`) | Render, free web service | Sleeps after 15 minutes without visitors and needs up to a minute to wake up |
| Database | Neon, free plan | 1 GB, sleeps when idle, does not expire |
| Uploaded photos | Cloudflare R2 | 10 GB |

The site shows "Waking up the demo server" while the API wakes up, so a slow first visit does not look broken.

Never paste keys or passwords into chats, issues or commits. They only go into the dashboards below.

## 1. Database on Neon

1. Sign up at neon.com and create a project. Choose a region in Europe, for example Frankfurt.
2. Copy the connection string. It looks like `postgresql://user:password@host/neondb?sslmode=require`.
3. In a terminal, inside `api/`, create the tables and load the sample data:

```bash
DATABASE_URL="your Neon connection string" npx prisma migrate deploy
DATABASE_URL="your Neon connection string" npm run seed
```

The variable on the command line wins over `api/.env`, so this does not touch your local database.

## 2. Photo storage on Cloudflare R2

1. Sign up at cloudflare.com, open R2 and create a bucket called `wonderly-photos`.
2. Under "Manage R2 API tokens", create a token with Object Read and Write on that bucket only.
3. Write down the Access Key ID, the Secret Access Key and the endpoint, which looks like `https://<account id>.r2.cloudflarestorage.com`.

## 3. API on Render

1. Sign up at render.com with GitHub.
2. Click New, then Blueprint, and choose this repository. Render reads `render.yaml` and creates the free `wonderly-api` service.
3. Render asks for the secret values:

| Name | Value |
| :--- | :--- |
| `DATABASE_URL` | The Neon connection string |
| `JWT_SECRET` | A new random text. Run `openssl rand -base64 48` and paste the result |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | The same test values as in your `api/.env` |
| `S3_BUCKET` | `wonderly-photos` |
| `S3_ENDPOINT` | The R2 endpoint |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | The R2 token |

4. Wait for the deploy, then open `https://<your service>.onrender.com/health`. It should say `{"status":"ok","db":"up"}`.

## 4. Website on Vercel

1. Sign up at vercel.com with GitHub and import this repository.
2. Set the Root Directory to `web`. Vercel finds Next.js by itself.
3. Add two environment variables:

| Name | Value |
| :--- | :--- |
| `API_URL` | `https://<your service>.onrender.com` |
| `SITE_URL` | The address Vercel gives you, like `https://wonderly.vercel.app` |

4. Deploy. If you only learn the address after the first deploy, set `SITE_URL` then and click Redeploy. It is needed for the LinkedIn preview image.

The website sends every `/api` request on to Render, so the browser only ever talks to one site and the login cookie works without extra setup.

## 5. Razorpay webhook

In the Razorpay dashboard (Test Mode), under Webhooks, change the URL to `https://<your service>.onrender.com/webhooks/payments`. Keep the same secret and the `order.paid` event. Remove the old ngrok webhook.

## 6. Check that everything works

1. Open the site. The first visit may show the wake up message.
2. Register a customer account, book a seat and pay with the test card `4100 2800 0000 1007`.
3. The booking turns Paid within a few seconds.
4. Log in as a host, upload a photo, then restart the Render service. The photo must still be there.

## Good to know

* Every push to `main` deploys again on both Render and Vercel.
* Anyone can log in with the sample accounts in the README and change the sample listings. Run the seed again to reset them.
* To keep the API awake while you are applying for jobs, Render's smallest paid plan works with the same `render.yaml`.
