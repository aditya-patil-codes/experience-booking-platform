# Deploying Wonderly for free

Three free services, no paid plan and no card anywhere:

| Part | Service | Free limits that matter |
| :--- | :--- | :--- |
| Website (`web/`) | Vercel, Hobby plan | For non commercial projects |
| API (`api/`) | Render, free web service | Sleeps after 15 minutes without visitors and needs up to a minute to wake up |
| Database, including uploaded photos | Neon, free plan | 1 GB, sleeps when idle, does not expire |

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

## 2. API on Render

1. Sign up at render.com with GitHub.
2. Click New, then Blueprint, and choose this repository. Render reads `render.yaml` and creates the free `wonderly-api` service.
3. Render asks for the secret values:

| Name | Value |
| :--- | :--- |
| `DATABASE_URL` | The Neon connection string |
| `JWT_SECRET` | A new random text. Run `openssl rand -base64 48` and paste the result |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | The same test values as in your `api/.env` |

4. Wait for the deploy, then open `https://<your service>.onrender.com/health`. It should say `{"status":"ok","db":"up"}`.

## 3. Website on Vercel

1. Sign up at vercel.com with GitHub and import this repository.
2. Set the Root Directory to `web`. Vercel finds Next.js by itself.
3. Add two environment variables:

| Name | Value |
| :--- | :--- |
| `API_URL` | `https://<your service>.onrender.com` |
| `SITE_URL` | The address Vercel gives you, like `https://wonderly.vercel.app` |

4. Deploy. If you only learn the address after the first deploy, set `SITE_URL` then and click Redeploy. It is needed for the LinkedIn preview image.

The website sends every `/api` request on to Render, so the browser only ever talks to one site and the login cookie works without extra setup.

## 4. Razorpay webhook

In the Razorpay dashboard (Test Mode), under Webhooks, change the URL to `https://<your service>.onrender.com/webhooks/payments`. Keep the same secret and the `order.paid` event. Remove the old ngrok webhook.

## 5. Check that everything works

1. Open the site. The first visit may show the wake up message.
2. Register a customer account, book a seat and pay with the test card `4100 2800 0000 1007`.
3. The booking turns Paid within a few seconds.
4. Log in as a host and upload a photo, then restart the Render service. The photo must still be there.

## Good to know

* Uploaded photos are stored in the database (`IMAGE_STORAGE=database` in `render.yaml`), so no card or file service is needed. Neon's free 1 GB holds a few thousand photos. For more, set `IMAGE_STORAGE=s3` with an S3 or Cloudflare R2 bucket and the `S3_` variables from `api/src/config.ts`.

* Every push to `main` first runs CI (`.github/workflows/ci.yml`): the API is linted, typechecked and tested, and the website is linted, typechecked and built.
* Render deploys only after those checks pass (`autoDeployTrigger: checksPass` in `render.yaml`).
* For Vercel, turn on the same rule once: Project Settings, Deployment Checks, add the GitHub checks `api` and `web`. Production then waits for both.
* Anyone can log in with the sample accounts in the README and change the sample listings. Run the seed again to reset them.
* To keep the API awake while you are applying for jobs, Render's smallest paid plan works with the same `render.yaml`.
