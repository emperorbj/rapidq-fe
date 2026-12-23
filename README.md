# rapidq dashboard

The web app for the rapidq API: landing page, sign-up, projects, jobs, API keys and workers.

## Run it

```bash
yarn install
cp .env.example .env.local   # set API_URL if the API isn't on http://127.0.0.1:8000
yarn dev
```

In development, Next.js proxies `/api/*` to `API_URL`, so the API needs no CORS setup.

In production, set `NEXT_PUBLIC_API_URL` to the API's public address before building. The browser then calls the API directly, so the site's origin must be in the API's `CORS_ORIGINS` and in the S3 bucket's CORS rule.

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

## Deploying

The site runs on AWS Amplify Gen 3 (app `rapidq`, `eu-north-1`), configured in `amplify.jsonc`.

- Pushing to `main` updates the live site, https://rapidq.amplify.app.
- Pushing any other branch updates the preview.

To deploy a preview from your computer, uncommitted changes included:

```bash
export AWS_PROFILE=your-profile AWS_REGION=eu-north-1
aws amplifygen3 deploy
```

Change `NEXT_PUBLIC_API_URL` with `aws amplifygen3 var set`, then deploy again.
