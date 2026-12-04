# Enrol customers in your ClassroomIO academy the moment they sign up

**Acme Solar** is a made-up company that sells software to monitor solar panels. Every new customer should take its onboarding course, which runs on [ClassroomIO](https://classroomio.com).

This repo is the companion to the guide _How to enrol customers in your academy the moment they sign up_.

## Before and after

**Before** (the first commit), onboarding was manual:

1. A customer signs up.
2. Someone on the team adds them to the onboarding course in ClassroomIO by hand.
3. When they finish, the same person opens the **Team view** and clicks **Mark onboarded**.

Some customers got missed and never took the course.

**After** (this version), nobody has to do anything:

- **One API call at sign-up** enrols the customer in the course, or emails them an invite if they're new to the academy.
- **One webhook** tells the app when they join the course and when they finish it.

Compare the two commits to see exactly what changed.

## Run it

You need Node.js 22.9 or later, Docker, and a ClassroomIO organization on the **Early Adopter** or **Enterprise** plan.

```bash
npm install
cp .env.example .env   # then fill in the ClassroomIO values, see below

npm run db:up          # start Postgres in Docker (port 5433)
npm run db:setup       # create or update the customers table
npm run dev            # start the app with live reload
```

Open http://localhost:3000, sign up a customer, then open the **Team view** at http://localhost:3000/admin. It asks for a password: use `ADMIN_PASSWORD` from `.env`, with any username.

Already have Postgres? Skip `db:up` and point `DATABASE_URL` in `.env` at it.

## Connect ClassroomIO

Fill these in `.env`:

| Variable                     | Where to find it                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------- |
| `CLASSROOMIO_API_KEY`        | **Automation → API** in your ClassroomIO dashboard. Create a key and copy it.         |
| `CLASSROOMIO_COURSE_ID`      | Open your onboarding course in the dashboard. The id is in the URL after `/courses/`. |
| `CLASSROOMIO_WEBHOOK_SECRET` | Shown once when you create the webhook below.                                         |
| `CLASSROOMIO_API_URL`        | Leave it as it is, unless you self-host ClassroomIO.                                  |

### Create the webhook

ClassroomIO can only send webhooks to a public HTTPS address, not to `localhost`. While you develop, open a tunnel to your machine:

```bash
cloudflared tunnel --url http://localhost:3000
# or: ngrok http 3000
```

Then in ClassroomIO, open **Automation → Webhooks** and create a webhook:

- **Payload URL:** your tunnel address + `/webhooks/classroomio`, like `https://your-tunnel.trycloudflare.com/webhooks/classroomio`
- **Events:** `course.member.added` and `course.completed`

Copy the signing secret into `CLASSROOMIO_WEBHOOK_SECRET` and restart the app.

## How it works

### 1. Enrol at sign-up

When a customer signs up, `customerService.signUp` saves them and calls `onboardingService.enrol`. That sends one request to ClassroomIO:

```http
POST /public-api/v1/courses/{courseId}/enrollments
Authorization: Bearer <your API key>

{ "email": "ada@example.com" }
```

ClassroomIO answers with a `status`:

| `status`                         | What it means                                 | Shown in the team view |
| -------------------------------- | --------------------------------------------- | ---------------------- |
| `enrolled` or `already_enrolled` | They already had an account, so they're in    | In the course          |
| `invited` or `already_invited`   | They're new, so ClassroomIO emailed an invite | Invited                |

If the call fails, sign-up still works. The customer shows as **Not enrolled** with a **Retry** button. Retrying is safe: calling the endpoint again for the same email changes nothing.

### 2. Listen for webhooks

When something happens in ClassroomIO, it sends a `POST` request to `/webhooks/classroomio` with a JSON body that describes the event. `webhook.routes.ts` handles it in four steps:

1. **Read the raw body.** The signature is made from the exact bytes ClassroomIO sent, so we check it before parsing the JSON.
2. **Check the signature.** ClassroomIO signs `<timestamp>.<body>` with your webhook secret and sends the result in `X-Cio-Signature-256`. We sign the same text with our copy of the secret. If the two match, the request came from ClassroomIO and nobody changed it. Requests older than five minutes are rejected too, so an old request can't be replayed. See `integrations/classroomio/signature.ts`.
3. **Act on the event.** `onboardingService.handleWebhook` ignores other courses, then:
   - `course.member.added` → the customer accepted the invite and is **In the course**
   - `course.completed` → the customer finished, and is marked **Done**
4. **Answer `200`.** Anything else makes ClassroomIO retry the delivery, so the same event can arrive twice. That's harmless here: each event only sets a value, and setting it twice gives the same result.

## Deploy to Railway

1. Create a project on [Railway](https://railway.com) and add a **PostgreSQL** database.
2. Add a service from your copy of this GitHub repo. Railway builds it with `npm run build` and starts it with `npm start`.
3. In the service's **Variables**, add:
   - `DATABASE_URL` set to `${{Postgres.DATABASE_URL}}`
   - `ADMIN_PASSWORD` set to a strong password
   - the four `CLASSROOMIO_*` values
4. In **Settings → Deploy**, set the **Pre-deploy command** to `npm run db:setup:prod`. It creates or updates the table before each release.
5. In **Settings → Networking**, generate a domain.
6. In ClassroomIO, create a second webhook for production with the payload URL `https://<your-domain>/webhooks/classroomio`, and put its secret in `CLASSROOMIO_WEBHOOK_SECRET`. No tunnel needed.

## Scripts

| Script                  | What it does                                         |
| ----------------------- | ---------------------------------------------------- |
| `npm run dev`           | Starts the app and restarts it when you save a file  |
| `npm run build`         | Bundles the app into `dist/` with tsup               |
| `npm start`             | Runs the bundled app                                 |
| `npm run typecheck`     | Checks types                                         |
| `npm run db:up`         | Starts Postgres in Docker                            |
| `npm run db:down`       | Stops it (your data stays in a Docker volume)        |
| `npm run db:setup`      | Creates the `customers` table, or adds new columns   |
| `npm run db:setup:prod` | The same, from the bundled app (used when deploying) |

## Project structure

A request goes **route → service → repository → database**. Each layer only talks to the one below it.

```text
src/
  server.ts                      starts the app
  app.ts                         Express setup
  config/                        settings from .env
  db/                            the Postgres pool, schema.sql and the setup script
  models/                        the Customer type
  repositories/
    customer.repository.ts       every SQL query for customers
  services/
    customer.service.ts          sign up, find and list customers
    onboarding.service.ts        enrol a customer and handle ClassroomIO events
  integrations/
    classroomio/
      client.ts                  the enrolment API call
      signature.ts               checks that a webhook came from ClassroomIO
      config.ts                  the ClassroomIO settings from .env
      types.ts                   the shapes of API responses and webhooks
  routes/
    customer.routes.ts           sign-up and the customer's account page
    admin.routes.ts              the team view and the Retry button
    webhook.routes.ts            receives ClassroomIO webhooks
  middlewares/                   the 404 and error pages
  views/                         the HTML pages
public/style.css                 the styles
docker-compose.yml               Postgres for local development
```

Every folder has an `index.ts`, so imports use short aliases instead of relative paths:

```ts
import { onboardingService } from "@services";
import { classroomioClient } from "@integrations";
```

The aliases live in `tsconfig.json`. `tsx` reads them in development, and `tsup` resolves them when it builds `dist/`.
