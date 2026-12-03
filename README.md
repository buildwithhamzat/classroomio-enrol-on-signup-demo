# Enrol customers in your ClassroomIO academy the moment they sign up

**Acme Solar** is a made-up company that sells software to monitor solar panels. Every new customer should take its onboarding course, which runs on [ClassroomIO](https://classroomio.com).

This repo is the companion to the guide _How to enrol customers in your academy the moment they sign up_.

## Before: how onboarding works today

Run the app and you'll see the problem:

1. A customer signs up on the home page.
2. Someone on the Acme Solar team adds them to the onboarding course in ClassroomIO by hand.
3. When the customer finishes, the same person opens the **Team view** and clicks **Mark onboarded**.

Steps 2 and 3 are manual, so some customers get missed and never take the course.

## After: what the guide adds

- **One API call at sign-up** enrols the new customer in the course, or invites them if they're new to your academy.
- **One webhook** tells the app when they finish, and marks them as onboarded.

No one on the team has to do anything.

## Run it

You need Node.js 20.6 or later and Docker.

```bash
npm install
cp .env.example .env

npm run db:up      # start Postgres in Docker (port 5433)
npm run db:setup   # create the customers table
npm run dev        # start the app with live reload
```

Open http://localhost:3000, sign up a customer, then open the **Team view** at http://localhost:3000/admin.

Already have Postgres? Skip `db:up` and point `DATABASE_URL` in `.env` at it.

## Scripts

| Script              | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Starts the app and restarts it when you save a file |
| `npm run build`     | Bundles the app into `dist/` with tsup             |
| `npm start`         | Runs the compiled app                              |
| `npm run typecheck` | Checks types without building                      |
| `npm run db:up`     | Starts Postgres in Docker                          |
| `npm run db:down`   | Stops it (your data stays in a Docker volume)      |
| `npm run db:setup`  | Creates the `customers` table                      |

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
    customer.service.ts          what the app does: sign up, list, mark onboarded
  routes/
    customer.routes.ts           sign-up and the customer's account page
    admin.routes.ts              the team view
  middlewares/                   the 404 and error pages
  views/                         the HTML pages
public/style.css                 the styles
docker-compose.yml               Postgres for local development
```

Every folder has an `index.ts`, so imports use short aliases instead of relative paths:

```ts
import { customerService } from '@services';
```

The aliases live in `tsconfig.json`. `tsx` reads them in development, and `tsup` resolves them when it builds `dist/`.
