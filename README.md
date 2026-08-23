# AI Code Review System

An AI-powered code review system: paste code (or open a GitHub PR) and get
automated feedback combining an LLM review with deterministic static
analysis (ESLint + security/secret-detection rules). Results are
persisted to MongoDB and browsable via a web UI, a CLI, or the REST API
directly.

## Architecture

This is a monorepo with three independent Node.js projects:

- **`server/`** — Express backend (ES modules). Owns all business logic:
  - `src/core/reviewEngine.js` — `reviewCode()` (pure LLM review via
    OpenAI) and `reviewCodeWithStaticAnalysis()` (merges the LLM result
    with `src/core/staticAnalysis.js`'s ESLint-based findings — security
    rules, hardcoded-secret detection, syntax-error handling)
  - `src/models/Review.js` — Mongoose schema for saved reviews
  - `src/routes` / `src/controllers` — REST API (`/api/reviews`)
  - `src/services/githubService.js` + `src/routes/webhookRoutes.js` — GitHub
    webhook handling: fetches a PR's changed files, reviews them, posts
    the results back as a PR comment
  - `src/middleware/verifyGithubSignature.js` — HMAC signature
    verification for the webhook endpoint
  - Auth-gated pull-request review, not the frontend's auth (see below)

- **`client/`** — Vite + React + React Router + Tailwind CSS SPA.
  - Pages: paste-and-review (`/`), history list (`/history`), review
    detail (`/history/:id`)
  - Authentication via [Clerk](https://clerk.com) — every page except
    `/sign-in` and `/sign-up` is behind a signed-in check
    (`src/components/ProtectedRoute.jsx`). This is genuinely wired up and
    required to use the app, not a leftover template feature.
  - Talks to the server's REST API only; contains no review logic itself.

- **`cli/`** — standalone `ai-review <file>` command (Commander + axios +
  chalk). A thin client of the same `/api/reviews` endpoint the web UI
  uses — it does not reimplement any review logic. Exits non-zero if the
  review contains a `critical`/`high` severity issue, so it can gate a CI
  pipeline.

## Running locally (without Docker)

Each project runs independently; you need all three (plus MongoDB)
running at once for the full experience.

```bash
# 1. MongoDB - run your own local instance, or via Docker:
docker run -d -p 27017:27017 --name mongodb mongo:7

# 2. Copy env file and fill in real values (OPENAI_API_KEY at minimum)
cp .env.example server/.env

# 3. Server
cd server
npm install
npm run dev          # http://localhost:5000, auto-reloads via nodemon

# 4. Client (separate terminal)
cd client
npm install
# client/.env needs VITE_API_BASE_URL=http://localhost:5000
# client/.env.local needs VITE_CLERK_PUBLISHABLE_KEY (from your Clerk dashboard)
npm run dev           # http://localhost:5173 (or next free port)

# 5. CLI (separate terminal, optional)
cd cli
npm install
npm link              # makes `ai-review` available globally
ai-review path/to/file.js
```

> **Note:** `nodemon` only watches `js,mjs,cjs,json` files — editing
> `.env` while the server is running does **not** trigger a reload. Stop
> and restart `npm run dev` manually after changing `.env`, or you'll be
> debugging against stale config.

## Running via Docker Compose (recommended)

This starts MongoDB, the server, and the client together, fully
containerized:

```bash
# from the project root
cp .env.example .env   # fill in real values first
docker-compose up --build
```

- Client: http://localhost:5173
- Server: http://localhost:5000
- MongoDB: internal to the compose network only (not exposed to the host)

Notes on the Docker setup:
- `docker-compose.yml` **overrides** `MONGO_URI` to
  `mongodb://mongo:27017/ai_code_review` for the containerized server,
  regardless of what's in `.env` — inside the compose network, MongoDB is
  reachable at hostname `mongo`, not `localhost`. The `.env`/`.env.example`
  value is only used for non-Docker local dev.
- `VITE_API_BASE_URL` and `VITE_CLERK_PUBLISHABLE_KEY` are passed as Docker
  **build args** to the client image — Vite bakes them in at build time,
  so they must be set correctly *before* `--build`, not changed afterward
  without rebuilding.
- `docker-compose down` removes the containers but keeps the named
  `mongo-data` volume, so your data survives a restart. `docker-compose up`
  (without `--build`) reuses cached images.

## GitHub webhook (pull request auto-review)

The server exposes `POST /api/webhooks/github`, which reviews a PR's
changed files and posts the results as a comment when a PR is opened or
updated (`pull_request` events, actions `opened`/`synchronize`).

To test this locally, you need to expose your local server to the
internet (GitHub can't reach `localhost`) — [ngrok](https://ngrok.com) is
the simplest way:

```bash
ngrok config add-authtoken <your-authtoken>
ngrok http 5000
```

Then, in the target repo's GitHub settings → Webhooks → Add webhook:
- **Payload URL**: `<your-ngrok-https-url>/api/webhooks/github`
- **Content type**: `application/json`
- **Secret**: must match `GITHUB_WEBHOOK_SECRET` in `server/.env`
- **Events**: just `pull_request`

`GITHUB_TOKEN` (a PAT with `repo` scope, or fine-grained with
Contents/Pull requests/Webhooks permissions) is required for the server
to fetch PR files and post comments via the GitHub API.

Since ngrok's free tier assigns a new random URL on every restart, you'll
need to update the webhook's Payload URL each time ngrok restarts, or
deploy the server somewhere with a stable URL for anything beyond local
testing.

## Using the CLI

```bash
ai-review path/to/file.js                                   # against http://localhost:5000 by default
ai-review path/to/file.js --api-url http://localhost:5000    # explicit
```

Output is color-coded by severity (chalk), with a final count line and
a non-zero exit code whenever a `critical`/`high` issue is present —
suitable as a CI gate.

## Environment variables

See `.env.example` at the project root for the full list, with comments
explaining which are used where (server runtime vs. client build-time)
and the Docker-specific `MONGO_URI` override caveat.

## Tests

```bash
cd server
npm test    # node's built-in test runner, mocks the OpenAI client - no real API calls
```

## Known limitations / out of scope

- No rate limiting on the API or the review endpoint (an LLM call per
  request, no throttling).
- No production deployment configuration (no HTTPS/TLS, no reverse proxy
  config, no process manager beyond Docker's own restart policy).
- ngrok-based webhook testing is a local-dev convenience only, not a
  production webhook delivery mechanism.
- Client-side auth (Clerk) has no server-side session verification - the
  server's REST API itself has no auth check of its own.
