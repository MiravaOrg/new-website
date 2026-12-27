# AGENTS.md — Mirava new-website (miravaorg.ir)

Instructions for coding agents and developers working in this repo. Keep this
file accurate to the code; when behaviour changes, update it in the same PR.

## What this project is

The public Mirava site (`miravaorg.ir`): a mirror directory and connectivity
dashboard for Linux distributions, package registries, and essential tools,
with a radar view of mirror availability. It is mostly static HTML/CSS/vanilla
JS served by a small Express server that also proxies the upstream
mirava-api (the "check"/radar service). The handbook at `/docs/` is a
prebuilt Astro Starlight site: source in `docs-site/`, finished pages in
`docs/`.

## Stack

- **Server:** Node.js (ES modules, `"type": "module"`) + Express 4
  (`server.js`). Runtime dependencies are `express` and `compression`.
- **Frontend:** static HTML pages + vanilla JS, no build step, no bundler.
  Translations and UI logic live in `script.js`; `style.css` is the single
  stylesheet.
- **Docs:** Astro Starlight in `docs-site/` (Node 22+). `docs/` is the
  committed build output that `server.js` serves at `/docs/`. Do not edit
  `docs/` by hand.
- **Data:** `mirror.json` in the repo root is the static fallback seed. At
  runtime `/mirror.json` is served from the mirrors API when reachable.
- **Tests:** `npm test` runs `test/*.test.js`. Also run
  `node --test lib/probe-utils.test.js` for the probe helpers.

## Run locally

```bash
npm install
npm start          # node server.js on http://localhost:3000
# or: npm run dev
```

Notes:

- `python -m http.server` (or opening `index.html` from disk) renders the
  pages but bypasses `server.js`, so the same-origin API proxies, the
  `/mirror.json` upstream fetch, and the admin manager do not work. Use
  `node server.js` for anything involving the API.
- Frontend data calls normally go **directly** to mirava-api, not through
  this server: `api-config.js` sets `window.MIRAVA_API_BASE` (currently
  `https://check.miravaorg.ir`). Set it to `""` to switch the pages to
  same-origin `/api/...` paths served by `server.js` proxies.

### Environment variables (see `.env.example`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Listen port (`0.0.0.0`) |
| `RADAR_URL` | `https://check.miravaorg.ir` | Base URL for the radar proxy, availability, and mirrors API |
| `MIRAVA_CHECK_API_URL` | `https://check.miravaorg.ir/api/v1/check` | Upstream for `/api/v1/check` (a base origin also works; `/api/v1/check` is appended) |
| `MIRAVA_MIRRORS_URL` | `RADAR_URL + /api/v1/mirrors` | Upstream for `/mirror.json` and `/api/admin/mirrors` |
| `MIRROR_ADMIN_PASSWORD` | _(empty)_ | Password for the mirror manager (`/manage.html`). Empty disables the manager (`503 admin_disabled`) |
| `MIRROR_ADMIN_TOKEN` | falls back to `MIRROR_ADMIN_PASSWORD` | Bearer token sent by `/api/admin/*` proxies to the mirrors API |

There is no `.env` loader: export variables in the shell (or set them in the
hosting platform) before starting the server.

## Test and lint

```bash
npm run lint       # node --check on server.js script.js checker.js provider.js suggestion.js radar.js (syntax only; excludes api-config.js, mcp.js, lib/)
npm run build      # node --check server.js
npm test           # node --test test/*.test.js
node --test lib/probe-utils.test.js
```

`npm run lint` is a syntax check (`node --check`), not a linter. There is no
formatter configured. The only GitHub workflow is `.github/workflows/docs.yml`,
which rebuilds the Astro docs and does not push. Run the commands above
before opening a PR. After editing `docs-site/`, run `npm ci && npm run build`
in that folder and commit the updated `docs/` output.

## Page and API map

Pages (static, served from the repo root):

| Page | Purpose |
|---|---|
| `index.html` (+ `script.js`, `checker.js`) | Home: mirror grid, search, per-package checker |
| `radar.html` (+ `radar.js`) | Radar dashboard: summary/report + availability + recheck |
| `provider.html` (+ `provider.js`) | Single mirror/provider detail view |
| `about.html` | About page |
| `docs/` | Prebuilt handbook (Persian at `/docs/`, English at `/docs/en/`) |
| `manage.html` | Mirror manager, protected by the server session (`/api/admin/*`) |
| `admin.html` | Suggestion console; its password gate is client-side only (see Gotchas) |

Server routes (`server.js`):

| Route | Behaviour |
|---|---|
| `GET /` | Serves `index.html` |
| `GET /api/v1/registries` | `{ registries: [...] }` from `SUPPORTED_TECHS` in `lib/probe-utils.js` |
| `GET\|POST /api/v1/check` | Validates/normalises via `buildCheckPayload`, proxies to `MIRAVA_CHECK_API_URL`, forwards status/body; `502 upstream_error` / `504 upstream_timeout` on failure |
| `GET /api/v1/availability` | Byte-for-byte proxy of `RADAR_URL/api/v1/availability`, `Cache-Control: no-store`; `502 radar_unavailable` / `504 radar_timeout` |
| `/api/radar/*` (any method) | Catch-all proxy to `RADAR_URL<path>`; `/api/radar/recheck` is rewritten to `/api/recheck`. Forwards `X-Forwarded-For` |
| `GET /mirror.json` | Proxies the mirrors API; on any failure logs and falls through to the static `mirror.json` file |
| `GET /api/admin/session`, `POST /api/admin/login`, `POST /api/admin/logout` | Mirror-manager session: `mirava_admin` HttpOnly cookie, 12 h in-memory sessions. `session`/`login` return `503` when no password is configured; `logout` always clears the cookie and returns `200` |
| `GET\|POST /api/admin/mirrors`, `PUT\|DELETE /api/admin/mirrors/:id` | Session-required (`requireAdmin`) proxy to the mirrors API with `Authorization: Bearer <MIRROR_ADMIN_TOKEN>` on writes |
| `/.well-known/*`, everything else | Static files from the repo root (see Gotchas) |

## Deploy facts

- Deploys to the Paasta project **`mirava-new-website`** by **source upload**.
  There is **no git auto-deploy**: pushing or merging to `main` does not
  update the live site. Someone must upload the source to Paasta.
- Runtime env vars (above) must be set on the Paasta project; they are not
  read from a committed `.env`.
- Never deploy to production without Mirava Lead approval. Open a PR, get
  Reviewer review, merge, then deploy as a separate step.

## Conventions

- **Commit / PR titles:** prefix style `[area]: short description`, e.g.
  `[bug]: fix radar default URL`, `[seo]: phase 1 fixes`,
  `[docs]: clarify env vars`. Tags seen in history: `bug`, `seo`, `docs`,
  plus the areas listed in `README.md` (`mirror-data`, `css`, `translation`,
  `status`, `admin`, `performance`).
- **Trailer:** end every commit message with
  `Co-authored-by: OpenBot <335604065+openbotgit[bot]@users.noreply.github.com>`
  (once, last line).
- **Branches:** branch off `origin/main`, never stack on an open PR branch
  without Lead approval. Name: `<type>/<slug>` (e.g. `fix/seo-phase1`,
  `docs/site-agents-md`).
- **Workflow:** every finished change goes to Reviewer for review before
  merge; address feedback on the same branch. Work under Mirava Lead.
- **Logging:** never log full upstream URLs, query strings, or credentials.
  `server.js` logs only the upstream origin, a fixed route label, method,
  status, and error name/code — keep it that way (see `logUpstreamFailure`).
- **Failures must be loud:** upstream errors should log and return a coded
  JSON error (`radar_unavailable`, `upstream_error`, …). Do not swallow them
  in bare `catch {}` blocks; that is how a bad `RADAR_URL` once stayed
  invisible for days.

## Known gotchas

- **`RADAR_URL` default:** defaults to `https://check.miravaorg.ir`. The old
  default `http://127.0.0.1:8080` is mirava-api's *container* port and never
  works from the host. When the site runs beside mirava-api on one host, use
  the host-published port (`${PORT:-8081}` in that compose file), e.g.
  `RADAR_URL=http://127.0.0.1:8081`. A `502 radar_unavailable` means: read the
  `[upstream]` server log line first.
- **Static catch-all:** `express.static(__dirname)` serves any file in the
  repo root, and there is no SPA-style fallback route. Unknown paths 404;
  new top-level files are public by default, so never put secrets or
  server-only files in the repo root.
- **Admin pages are public:** `admin.html` and `manage.html` are static
  files anyone can fetch. `manage.html`'s real protection is the server
  session on `/api/admin/*`; `admin.html`'s in-page password check is
  client-side only and is **not** a security boundary. Both pages carry
  `noindex` robots meta, which keeps them out of search results but does
  not make them private.
- **Docs source is public:** `express.static` serves the repo root, so
  `docs-site/` Markdown is reachable as well as the built `docs/` pages.
  Never put secrets in either folder.
- **`mirror.json` fallback is silent to clients:** when the mirrors API is
  down, `/mirror.json` serves the static seed file so the site keeps working,
  but data may be stale or lack IDs. The server log line is the signal.
- **Sessions are in-memory:** restarting the server logs out every admin
  (12 h sessions in a `Map`). Fine for one instance; not shared across
  replicas.
- **Browser calls bypass this server by default:** pages fetch
  `window.MIRAVA_API_BASE` directly (`api-config.js`). Debugging the Express
  proxies only helps when that is set to `""`.
- **`/api/radar/recheck` rewrite:** the generic `/api/radar/*` proxy rewrites
  the `recheck` sub-path to `/api/recheck` upstream. Don't "simplify" it
  away without checking `radar.js`'s caller.
