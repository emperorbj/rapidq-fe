# rapidq dashboard

The web app for the rapidq API: landing page, sign-up, projects, jobs, API keys and workers.

## Run it

```bash
yarn install
cp .env.example .env.local   # set API_URL if the API isn't on http://127.0.0.1:8000
yarn dev
```

Next.js proxies `/api/*` to `API_URL`, so the API needs no CORS setup for this app.
`API_URL` is read when the dev server starts, and at build time in production.

File uploads go straight from the browser to S3. The bucket needs a CORS rule that
allows `POST` from this site's origin.

## Where things are

| Path | What it holds |
| --- | --- |
| `lib/api.ts` | Axios client, auth header, error messages |
| `lib/queries.ts` | Every React Query hook, including polling intervals |
| `lib/session.ts` | Login token (localStorage) and API keys (sessionStorage) |
| `lib/types.ts` | Mirrors the API's response schemas |
| `lib/catalog.ts` | Mirrors `handlers/catalog.py`; update both together |
| `components/jobs`, `components/app` | Dashboard screens, each next to its skeleton |
| `components/landing` | Landing page and the queue simulation |

## Checks

```bash
yarn typecheck && yarn lint && yarn build
```
