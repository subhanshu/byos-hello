# BYOS Hello World

A demo Next.js application deployed via [BYOS Panel](https://github.com/subhanshu/byos-panel).

## Features

- **API endpoint** – `/api/hello` returns JSON with server info
- **PostgreSQL** – connects to the database, creates a `visits` table, and counts page visits
- **Environment variable checker** – `/api/env-check` validates that all required vars are set
- **Standalone build** – uses `output: 'standalone'` for self-contained production deployments

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `APP_NAME` | ✅ | Display name for the app |
| `API_SECRET_KEY` | ✅ | Secret for API route protection |
| `NODE_ENV` | ✅ | `production` or `development` |

## Running locally

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL
npm run dev
```

## Production build

```bash
npm run build
node .next/standalone/server.js
```
