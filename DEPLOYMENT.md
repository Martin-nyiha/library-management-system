# Deployment Guide

This document records how the Library Management System was deployed, and the problems solved along the way. The project is a monorepo with two deployable parts:

| Part | Folder | Host | Live URL |
|---|---|---|---|
| Backend API (NestJS + Prisma) | `api/` | Render (Frankfurt) | https://library-management-system-gg28.onrender.com |
| Frontend (React + Vite) | `client/` | Vercel | https://library-management-system-nine-phi-19.vercel.app |
| Database (PostgreSQL) | n/a | Neon (Frankfurt) | Not public |

Both hosts deploy from the `main` branch of the GitHub repository. `main` stays always-deployable: all changes go through a feature branch and a pull request before they are merged.

---

## 1. Deploying the database (Neon)

1. Create a Neon project and use the `transactions-dev` branch as the database.
2. Open **Connect**, turn **pooling off**, and copy the connection string. It ends with `?sslmode=require`.
3. Use this string as `DATABASE_URL`. It is stored only in environment variables, never in the repository.

The Neon project is in Frankfurt, the same region as the Render service, which keeps query latency low.

---

## 2. Deploying the backend (`api/`) on Render

### Service settings

| Setting | Value |
|---|---|
| Service type | Web Service |
| Repository / branch | `library-management-system` / `main` |
| Root Directory | `api` |
| Language | Node |
| Region | Frankfurt (EU Central) |
| Instance type | Free |
| Build Command | `pnpm install --frozen-lockfile --prod=false && pnpm prisma generate && pnpm prisma migrate deploy && rm -f tsconfig.build.tsbuildinfo && pnpm build` |
| Start Command | `pnpm start:prod` (runs `node dist/main`) |

What the build command does:

1. `pnpm install --frozen-lockfile --prod=false` installs exactly the locked versions, including dev dependencies. The build needs them (`@nestjs/cli`, `typescript` and `prisma` are dev dependencies).
2. `pnpm prisma generate` generates the Prisma Client. It is generated code and is not committed, so skipping this step crashes the app on startup.
3. `pnpm prisma migrate deploy` applies the existing migrations to the production database. It never resets data and never creates new migrations. `migrate dev` is for local development only and is never used in production.
4. `rm -f tsconfig.build.tsbuildinfo` removes the TypeScript incremental build cache, so `nest build` always writes a fresh `dist/` folder.
5. `pnpm build` compiles the TypeScript to `dist/main.js`, which the start command runs.

### Environment variables (set in Render, not in the repo)

| Key | Purpose |
|---|---|
| `NODE_VERSION` | `22.19.0`, so Render uses the same Node version as local development |
| `DATABASE_URL` | Neon connection string (pooling off, `sslmode=require`) |
| `JWT_SECRET` | Long random string used to sign and verify tokens |
| `FRONTEND_URL` | Exact URL of the deployed frontend, used by CORS (see section 4) |

Values are entered without quotation marks and without trailing spaces. `PORT` is provided by Render, and `main.ts` already reads it.

### Package manager version

`api/package.json` pins the package manager with `"packageManager": "pnpm@12.16.1"`, so Render builds with the same pnpm version used locally. `api/pnpm-workspace.yaml` allows install scripts for `bcrypt`, Prisma and its engines.

### Seeding the librarian account

The seed script (`api/prisma/seed.ts`) creates the librarian from `LIBRARIAN_EMAIL` and `LIBRARIAN_PASSWORD`. It runs only when started by hand, so it does not run on Render. It is run from a local machine whose `api/.env` points at the Neon database:

```bash
cd api
pnpm prisma db seed
```

The seed uses `upsert`, so running it again resets the librarian's password to the value in `api/.env`. Public registration always creates a patron, so nobody can promote themselves to librarian.

---

## 3. Deploying the frontend (`client/`) on Vercel

### Project settings

| Setting | Value |
|---|---|
| Repository / branch | `library-management-system` / `main` |
| Root Directory | `client` |
| Framework Preset | Vite |
| Build Command | Default (`vite build`) |
| Output Directory | `dist` |
| Install Command | Default (Vercel detects pnpm from `pnpm-lock.yaml`) |

### Environment variable

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://library-management-system-gg28.onrender.com` (no trailing slash) |

The code builds request addresses as `${import.meta.env.VITE_API_URL}/books`, so a trailing slash would produce `//books`. Vite reads this variable at build time, so after changing it the project must be redeployed (Deployments, then Redeploy). Anything starting with `VITE_` is visible in the browser, so no secrets are stored in it.

### Single-page-app rewrite

`client/vercel.json` sends every path to `index.html`, so refreshing a deep link such as `/books/3` is handled by React Router instead of returning a 404:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## 4. Connecting the two (CORS)

The API only accepts browser requests from the origin set in `FRONTEND_URL` (read in `api/src/main.ts`). After the first Vercel deploy:

1. In Render, open the service and go to **Environment**.
2. Set `FRONTEND_URL` to `https://library-management-system-nine-phi-19.vercel.app` (no trailing slash, no path).
3. Save. Render redeploys automatically.

Several origins can be listed separated by commas, for example to also allow `http://localhost:5173` during local development.

---

## 5. Verifying the deployment

| Check | Expected result |
|---|---|
| Open the live frontend | The catalog loads books from the API |
| `GET /books` on the API | JSON list of books with pagination |
| `POST /auth/login` as the librarian | Returns an access token |
| `POST /books` with no token | `401` |
| `POST /books` as the librarian with an empty body | `400` (the role guard passed, validation rejected the body) |
| `POST /books` as a patron | `403` |
| Refresh the page on `/books/3` | The page stays; no 404 |

The 401 / 400 / 403 pattern proves the role checks work in production. These calls were made with `curl`, because browser-based API tools are blocked by CORS.

The free Render instance sleeps when idle, so the first request after a quiet period can take up to 50 seconds. Open the live site once before a demo to wake it.

---

## 6. Issues encountered and how they were resolved

| # | Symptom | Cause | Fix |
|---|---|---|---|
| 1 | Render build failed with `ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE` | Adding the `packageManager` field changed what pnpm expects, but `api/pnpm-lock.yaml` was not updated, and `--frozen-lockfile` refuses an outdated lockfile | Ran `pnpm install` locally, committed the updated `pnpm-lock.yaml`, merged it, and redeployed |
| 2 | Build command would have run `yarn pnpm install ...` | Render pre-fills the Build Command field with `yarn` | Cleared the field and pasted the full pnpm command |
| 3 | Repository missing from the Render and Vercel import lists | The GitHub App was not yet allowed to read the repository | Granted each app access to `library-management-system` in the GitHub permissions page |
| 4 | Risk of `dist/` not being produced | `tsconfig.build.tsbuildinfo` is tracked in Git, and a stale incremental cache can make `nest build` skip writing output | Added `rm -f tsconfig.build.tsbuildinfo` before `pnpm build` |
| 5 | Catalog stuck on "Loading books..." after the first Vercel deploy | The browser blocked API calls because `FRONTEND_URL` did not yet match the deployed frontend | Set `FRONTEND_URL` to the Vercel URL and let Render redeploy |
| 6 | API tool in the browser sent a request and got no response | Browser-based tools are subject to the same CORS rule | Tested with `curl` from the terminal instead |
| 7 | Librarian login returned `401 Invalid email or password` | The librarian account is created by the seed script, not by Render's environment variables, so the password set on Render was never stored | Ran `pnpm prisma db seed` against the database with the intended password |
| 8 | First request slow (up to about 50 seconds) | The free Render instance sleeps when idle | Documented; open the live site before a demo |
| 9 | Risk of 404 on refreshing deep links | Static hosts look for a file at the path | Added `client/vercel.json` with a rewrite to `index.html` |

---

## 7. Security notes

- All secrets (`DATABASE_URL`, `JWT_SECRET`, librarian credentials) live only in environment variables or local `.env` files. `.env` files are listed in `.gitignore` and are not tracked.
- The Postman collection in the repository contains no passwords or tokens. Its `token` and `patronPassword` variables are empty and must be filled in locally.
- Demo logins are shared in the submission document, not in the repository.

---

## 8. Updating the live apps

1. Create a feature branch, commit, and open a pull request into `main`.
2. After the merge, Render and Vercel deploy `main`. If Render does not start a deploy by itself, use **Manual Deploy**, then **Deploy latest commit**.
3. After changing `VITE_API_URL` or `FRONTEND_URL`, redeploy so the new value takes effect (Vercel needs a rebuild; Render restarts automatically when an environment variable is saved).
