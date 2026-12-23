# rapidq web app

The website and dashboard for [rapidq](https://github.com/emperorbj/rapidq-api), a service that runs slow work in the background. Developers sign up here, create a project and an API key, and watch their jobs run.

**[Live site](https://rapidq.amplify.app)** · **[Docs for API users](https://rapidq.amplify.app/docs)** · **[API code](https://github.com/emperorbj/rapidq-api)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/dashboard-dark.png">
  <img src="public/dashboard-light.png" alt="A project's Overview page in the rapidq dashboard">
</picture>

- [What's in it](#whats-in-it)
- [Run it locally](#run-it-locally)
- [Environment variables](#environment-variables)
- [How it talks to the API](#how-it-talks-to-the-api)
- [Where things are](#where-things-are)
- [Common changes](#common-changes)
- [Before you push](#before-you-push)
- [Deploying](#deploying)
- [Troubleshooting](#troubleshooting)

## What's in it

| Page | Address | What it does |
| --- | --- | --- |
| Landing page | `/` | Explains rapidq, with a live animation of jobs running and retrying |
| Docs | `/docs` | Quickstart, all 20 job types, files, statuses, errors and limits |
| Account | `/register`, `/login`, `/verify`, `/reset-password` | Sign-up, email codes and password reset |
| Projects | `/projects` | Lists projects and creates new ones |
| Overview | `/projects/:id` | Finished and failed jobs, and how long they take |
| Jobs | `/projects/:id/jobs` | Finds, submits, cancels and retries jobs |
| API keys | `/projects/:id/keys` | Creates, rotates and revokes keys |
| Workers | `/projects/:id/workers` | Shows how busy each worker is |

Two shortcuts: `⌘K` or `Ctrl+K` opens search in the dashboard and docs, and `D` switches between dark and light.

It's built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn components on Base UI, TanStack Query, Axios and Motion.

## Run it locally

You need Node 20.9 or later, Yarn 4, and a rapidq API to connect to.

**1. Get Yarn 4**, if `yarn --version` shows 1.x or nothing. Yarn 1 can't read this project's lock file.

```bash
npm install -g corepack
corepack enable
corepack prepare yarn@4.18.1 --activate
```

**2. Install and configure.**

```bash
git clone https://github.com/emperorbj/rapidq-fe.git
cd rapidq-fe
yarn install
cp .env.example .env.local
```

**3. Start the API** by following [Running it locally](https://github.com/emperorbj/rapidq-api#running-it-locally) in the API's README. The app expects it at `http://127.0.0.1:8000`; if yours is somewhere else, change `API_URL` in `.env.local`.

**4. Start the app** and open http://localhost:3000.

```bash
yarn dev
```

The landing page and docs work without the API. Signing in and the dashboard need it.

## Environment variables

| Name | Used for | Example |
| --- | --- | --- |
| `API_URL` | Local development. Next.js forwards `/api/*` to this address. | `http://127.0.0.1:8000` |
| `NEXT_PUBLIC_API_URL` | Deployed sites. The browser calls this address directly, and the docs show it in their examples. | `https://api.example.com` |

Leave `NEXT_PUBLIC_API_URL` out of `.env.local`. When it's set, the app stops using `API_URL`.

`NEXT_PUBLIC_API_URL` is built into the site, so changing it needs a new build. Anyone can read `NEXT_PUBLIC_` values in the browser, so never put a secret in one.

## How it talks to the API

```
Local      browser ──► Next.js (/api/*) ──► API
Deployed   browser ───────────────────────► API
Uploads    browser ───────────────────────► S3
```

**Deployed sites call the API directly** because it limits sign-ins by IP address. Through Next.js, every user would share one address and could lock each other out.

**Two origin lists must include the site's address**, such as `https://rapidq.amplify.app`:

- `CORS_ORIGINS` in the API's settings, or every request fails.
- The S3 bucket's CORS rule for `POST`, or file uploads fail.

**There are two kinds of credentials:**

| Credential | Used for | Kept in |
| --- | --- | --- |
| Login token | Reading and managing everything in the dashboard | `localStorage`, for 60 minutes |
| Project API key | Submitting jobs, and uploading or opening files | `sessionStorage`, until the tab closes |

## Where things are

| Path | What it holds |
| --- | --- |
| `app/` | Pages. `(auth)` is sign-in, `(app)` is the dashboard, `docs` is the docs |
| `components/app`, `components/jobs` | Dashboard screens and their loading skeletons |
| `components/landing`, `components/docs`, `components/auth` | Parts used by those pages |
| `components/ui` | shadcn components |
| `components/brand` | Logo and the job stream animation |
| `lib/queries.ts` | Every request to the API, and how often each one refreshes. **Start here.** |
| `lib/api.ts` | Axios setup, sign-in header and error messages |
| `lib/session.ts` | Stores the login token and API keys |
| `lib/types.ts` | The API's response types |
| `lib/catalog.ts` | The 20 job types, with their fields and sample payloads |
| `lib/docs/` | Docs menu, code samples and example results |
| `app/globals.css` | Colours and other design tokens for both themes |

## Common changes

**Add or change a job type.** The API has no endpoint that lists job types, so the app keeps its own copy. After changing `handlers/catalog.py` in the API:

1. Update `lib/catalog.ts`. The New job page and the docs both read it.
2. Add an example result to `lib/docs/results.json`.

**Change a limit in the API**, such as file size or jobs per minute. Update the numbers written into the pages under `app/docs`.

**Add an API request.** Add a hook to `lib/queries.ts` and its types to `lib/types.ts`.

**Change the logo.** `components/brand/logo.tsx` and `app/icon.svg` are separate copies, so change both, then export `app/favicon.ico` and `app/apple-icon.png` again.

Next.js 16 differs from earlier versions. Its guides for this exact version are in `node_modules/next/dist/docs/`.

## Before you push

```bash
yarn format
yarn lint && yarn build
```

The build checks types too. For a quicker check while you work, use `yarn typecheck`; in a fresh clone it needs one `yarn dev` or `yarn build` first.

There are no automated tests yet, so try your change in the browser in both themes and at phone width.

## Deploying

The site runs on AWS Amplify Gen 3, as the app `rapidq` in `eu-north-1`. Its build settings are in `amplify.jsonc`.

| Push to | Updates |
| --- | --- |
| `main` | The live site, https://rapidq.amplify.app |
| Any other branch | The preview, https://preview-76y7--rapidq.amplify.app |

**The preview uses the live API and database**, so anything you create or delete there is real.

If a build fails, the version already running stays up.

To deploy a preview from your computer, uncommitted changes included:

```bash
export AWS_PROFILE=your-profile AWS_REGION=eu-north-1
aws amplifygen3 deploy
```

To change the API address, set it, then deploy again:

```bash
aws amplifygen3 var set NEXT_PUBLIC_API_URL https://api.example.com -e preview -e production
```

After Amplify's build, `scripts/split-amplify-routes.mjs` shortens some routing rules that Amplify would otherwise reject. The file explains when it can be removed.

## Troubleshooting

| Problem | Likely cause |
| --- | --- |
| "The rapidq API isn't responding" locally | The API isn't running, or `API_URL` is wrong. Restart `yarn dev` after changing it. |
| The same message on a deployed site | The site's address is missing from the API's `CORS_ORIGINS`. |
| Uploads fail but everything else works | The site's address is missing from the S3 bucket's CORS rule, or `yarn dev` started on a port other than 3000. |
| Jobs stay in Queued | The API's workers aren't running. |
| `yarn install` rewrites `yarn.lock` | You're using Yarn 1. See [Run it locally](#run-it-locally). |
| A hydration warning that mentions `bis_skin_checked` | A browser extension is changing the page. It isn't a bug in the app. |
