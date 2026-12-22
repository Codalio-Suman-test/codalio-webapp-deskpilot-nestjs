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
| `web` | `server` | image default (`node dist/src/main.js`) | `PORT`, default 8080 | yes |

- **web** is the only process. It binds to `0.0.0.0`. AI triage runs inline during the request, so there is no worker.
- There is no scheduled work.
- **Shutdown:** on SIGTERM the API stops taking new requests, finishes the ones in flight, closes the database connection and exits. Each AI call times out after 12 seconds, so a triage request (two calls) ends inside a 30-second stop window. A triage cut short by a forced stop stays `pending`; **Re-run Worker** on the ticket (`POST /api/{organization}/tickets/{id}/ai/retry`) runs it again.

### Migrations

Run once per deployment, before the new version starts:

```sh
node_modules/.bin/prisma migrate deploy --schema=prisma/schema.prisma && node dist/prisma/seed.js
```

`prisma migrate deploy` applies the migrations. `node dist/prisma/seed.js` is the compiled seed, which `npm run build` writes next to the app, so the command needs no npm, npx or ts-node. It creates the roles and the first admin (see [Seed data](#seed-data)). The command is safe on an empty database and on every later deployment.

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
| `ADMIN_EMAIL` | yes | | Email of the first admin, created by the migration command on the first deployment. |
| `ADMIN_PASSWORD` | yes | | Password of the first admin. Used only when the admin is created; later changes have no effect. |
| `ADMIN_ORGANIZATION_NAME` | no | `DeskPilot` | Name of the first organization. |
| `SEED_DEMO_DATA` | no | empty | `true` seeds demo and test accounts. Never set it in production. |

Secrets: `JWT_SECRET`, `APP_AI_API_KEY` and `ADMIN_PASSWORD`. Supply them through the deployment's secret store, never in the image or the repository.

Client build variables (public, compiled into the bundle):

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | API base URL. |
| `VITE_DEMO_PASSWORD` | empty | Password for the demo login buttons. Leave it unset for production builds. |
| `VITE_DEMO_LOGINS` | empty | `true` shows the demo login buttons. Leave it unset for production builds. |

### File storage

The app stores no files, so it needs no S3 bucket.

### Seed data

The seed runs on every deployment, as the end of the migration command (`node dist/prisma/seed.js`). Locally, `npx prisma db seed` runs the same file from source with `ts-node`. Each run creates what is missing and changes nothing else:

- **Always:** the three roles (`admin`, `agent`, `customer`).
- **When `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set:** the first organization (`ADMIN_ORGANIZATION_NAME`), its role permissions and one `admin` user. An existing admin is never changed. Setting only one of the two variables stops the command with an error.
- **Only with `SEED_DEMO_DATA=true`:** demo organizations, permissions and demo or test data. For development and demos only.

### Verify a deployment

Run these against a new deployment. `APP` is the app's public address, and `ADMIN_EMAIL` and `ADMIN_PASSWORD` are the values the deployment uses. The commands need `curl` and `jq`. The app has no file uploads.

1. **Health:** `curl -fsS -o /dev/null -w '%{http_code}\n' "$APP/api/health"` prints `200`.
2. **Sign in:** open `$APP/login` and sign in as the admin; the admin overview opens. Over the API:

   ```sh
   LOGIN=$(curl -fsS -X POST "$APP/api/auth/login" -H 'Content-Type: application/json' \
     -d "$(jq -n --arg email "$ADMIN_EMAIL" --arg password "$ADMIN_PASSWORD" '{$email, $password}')")
   ORG=$(echo "$LOGIN" | jq -r .organization_slug)
   AUTH="Authorization: Bearer $(echo "$LOGIN" | jq -r .token)"
   ```

3. **Create records:** a category under **Admin → Categories**, then a ticket under **Customer portal → New ticket** (`/portal/tickets/new`). Over the API:

   ```sh
   JSON='Content-Type: application/json'
   CATEGORY=$(curl -fsS -X POST "$APP/api/$ORG/categories" -H "$AUTH" -H "$JSON" \
     -d '{"name":"Billing","slug":"billing"}' | jq -r .id)
   curl -fsS -X POST "$APP/api/$ORG/tickets" -H "$AUTH" -H "$JSON" \
     -d "{\"subject\":\"Cannot download invoice\",\"description\":\"The download button does nothing.\",\"priority\":\"medium\",\"category_id\":$CATEGORY}" | jq -r .id
   ```

4. **AI triage (with the three `APP_AI_*` variables set):** open the ticket under **Agent → Tickets** and run the AI triage; it finishes within the request.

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
