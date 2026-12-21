# DeskPilot (NestJS)

DeskPilot is a help-desk app: organizations, support tickets and AI-assisted ticket triage. This version's API is NestJS with Prisma. A React client calls it under `/api`.

## Stack

| Part | Technology |
| --- | --- |
| API (`server/`) | Node.js, NestJS 11, Prisma 6, Rhino, PostgreSQL |
| Client (`client/`) | React 18, Vite 5, TypeScript, Tailwind CSS 4 |

## Repository layout

| Path | Contents |
| --- | --- |
| `server/` | NestJS API and Prisma schema, migrations and seed |
| `client/` | React single-page app, built to static files |
| `.codalio/` | Generator metadata, not used at runtime |

## Deployment

The repository has no Dockerfile: the deployment engine builds the API with its standard NestJS image (`npm ci`, Prisma client generation and `npm run build`). Production is configured only through environment variables and reads no `.env` file.

### Services

| Service | Context | Command | Port | Public |
| --- | --- | --- | --- | --- |
| `web` | `server` | `npm run start:prod` (runs `node dist/src/main.js`, the image default) | `PORT`, default 8080 | yes |

- **web** is the only process. It binds to `0.0.0.0`. AI triage runs inline during the request, so there is no worker.
- There is no scheduled work.
- **Shutdown:** on SIGTERM the API stops taking new requests, finishes the ones in flight, closes the database connection and exits. Each AI call times out after 12 seconds, so a triage request (two calls) ends inside a 30-second stop window. A triage cut short by a forced stop stays `pending`; **Re-run Worker** on the ticket (`POST /api/{organization}/tickets/{id}/ai/retry`) runs it again.

### Migrations

Run once per deployment, before the new version starts:

```sh
npx prisma migrate deploy --schema=prisma/schema.prisma
```

### Health check

`GET /api/health` returns `200` when the app is healthy. It needs no login.

### Client

| Setting | Value |
| --- | --- |
| Path | `client` |
| Build command | `npm ci && npm run build` |
| Output directory | `client/dist` |

The client calls the API at `/api` on its own address, so the host must route `/api` to the `web` service.

### Environment variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | yes | | PostgreSQL connection. One database serves the app. |
| `JWT_SECRET` | yes | | Signs sign-in tokens. The app does not start without it. Keep the same value across deployments and replicas. |
| `PORT` | no | `8080` | Listening port. |
| `APP_AI_BASE_URL` | yes for AI | | Base URL of the AI provider's chat-completions API. |
| `APP_AI_API_KEY` | yes for AI | | Key for the AI provider. |
| `APP_AI_MODEL` | yes for AI | | Model name. When any of the three AI variables is empty, the AI endpoints return `503`. |
| `SEED_DEMO_DATA` | no | empty | `true` seeds demo and test accounts. Never set it in production. |

Secrets: `JWT_SECRET` and `APP_AI_API_KEY`. Supply them through the deployment's secret store, never in the image or the repository.

Client build variables (public, compiled into the bundle):

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | API base URL. |
| `VITE_DEMO_PASSWORD` | empty | Password for the demo login buttons. Leave it unset for production builds. |
| `VITE_DEMO_LOGINS` | empty | `true` shows the demo login buttons. Leave it unset for production builds. |

### File storage

The app stores no files, so it needs no S3 bucket.

### Seed data

`npx prisma db seed` runs `prisma/seed.ts` with `ts-node`, a development dependency. It creates the three roles. Organizations, permissions and demo or test data are created only with `SEED_DEMO_DATA=true`.

## Local development

Requirements: Node.js and PostgreSQL.

```sh
# API; set DATABASE_URL and JWT_SECRET first (see server/.env.example)
cd server
npm install
npx prisma migrate deploy
SEED_DEMO_DATA=true npx prisma db seed
PORT=6000 npm run start:dev

# Client; its dev server proxies /api to the API
cd client
npm install
npm run dev
```

The client's proxy target is `VITE_API_TARGET`, or `http://127.0.0.1:` plus `API_PORT` (default `6000`).

## Tests

```sh
# API
cd server
npm test
npm run test:e2e

# Client
cd client
npm test
npm run lint
```
