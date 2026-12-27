# Mirava — Free Mirrors & Connectivity Dashboard

> Fast, free, and uncensored access to Linux mirrors, programming libraries, and essential tools.

The public site at `miravaorg.ir`: a searchable mirror directory with
per-package status checks and an availability radar. Static HTML/CSS/vanilla
JS served by a small Node/Express server (`server.js`) that also proxies the
upstream mirava-api. **Agents/developers: read [`AGENTS.md`](AGENTS.md) first**
(run commands, env vars, API map, deploy facts, conventions).

---

## ✨ Features

- 🌐 Browse **Iranian & global mirrors** in a searchable grid
- 📡 **Real-time per-package status** — green/red per endpoint, refreshed every 15s
- 📊 **24-hour uptime dashboard** — compare mirrors at a glance (`radar.html`)
- 📋 One-click **copy mirror URL**
- 📘 Handbook at [`/docs/`](docs-site/README.md) (Persian and English)
- 💡 Community-driven — suggest, vote, and contribute

---

## 🚀 Quick Start

```bash
npm install
npm start        # node server.js → http://localhost:3000
```

Opening `index.html` directly, or `python -m http.server`, renders the pages
but skips `server.js` — so the same-origin API proxies, the upstream
`/mirror.json` fetch, and the admin manager won't work. Use `node server.js`
for anything involving the API.

### How the pages reach the API

By default the pages call mirava-api **directly** through
`window.MIRAVA_API_BASE` in `api-config.js` (currently
`https://check.miravaorg.ir`). Set it to `""` to use the same-origin proxy
routes in `server.js` instead.

### Configuration (env vars, see `.env.example` for details)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `RADAR_URL` | `https://check.miravaorg.ir` | Upstream for `/api/radar/*`, `/api/v1/availability`, and the mirrors API |
| `MIRAVA_CHECK_API_URL` | `https://check.miravaorg.ir/api/v1/check` | Upstream for `/api/v1/check` |
| `MIRAVA_MIRRORS_URL` | `RADAR_URL + /api/v1/mirrors` | Upstream for `/mirror.json` and `/api/admin/mirrors` |
| `MIRROR_ADMIN_PASSWORD` | _(empty = manager disabled)_ | Password for `/manage.html` |
| `MIRROR_ADMIN_TOKEN` | falls back to `MIRROR_ADMIN_PASSWORD` | Bearer token sent to the mirrors API on writes |

```bash
RADAR_URL=https://check.miravaorg.ir MIRROR_ADMIN_PASSWORD=secret npm start
```

Only point `RADAR_URL` at `http://127.0.0.1:<port>` when the site runs beside
`mirava-api` on the same host, and use the port that host publishes
(`${PORT:-8081}` in mirava-api's compose file), not the container port `8080`.
If a radar route answers `502 radar_unavailable`, the server log names the
upstream origin, method, error name and code — start there instead of
guessing. Logs never include full URLs, query strings, or credentials. Full
details in [`AGENTS.md`](AGENTS.md).

### Test & lint

```bash
npm run lint     # syntax check (node --check) on server.js, script.js, checker.js, provider.js, suggestion.js, radar.js
node --test      # unit tests in lib/probe-utils.test.js
```

---

## 🗺 Pages & API at a glance

| Page | What it is |
|---|---|
| `index.html` | Mirror grid + per-package checker |
| `radar.html` | Availability radar dashboard |
| `provider.html` | Single-mirror detail view |
| `about.html` | About page |
| `manage.html` | Mirror manager (server-session protected) |
| `admin.html` | Suggestion console (client-side password check only — not a security boundary) |

| Route | What it does |
|---|---|
| `GET /api/v1/registries` | Supported registry/tech list |
| `GET\|POST /api/v1/check` | Proxies mirror probes to mirava-api |
| `GET /api/v1/availability` | Proxies upstream availability, `no-store` |
| `/api/radar/*` | Catch-all proxy to the radar API (`/recheck` is rewritten to `/api/recheck`) |
| `GET /mirror.json` | Mirrors API data, falling back to the static seed file on failure |
| `/api/admin/*` | Mirror-manager session + mirrors CRUD (requires `MIRROR_ADMIN_PASSWORD`) |

---

## 🚢 Deployment

Deploys to the Paasta project **`mirava-new-website`** by **source upload —
there is no git auto-deploy**, so merging to `main` does not update the live
site. Set the env vars above on the Paasta project. See `AGENTS.md` for the
full deploy notes.

---

## 🤝 Contributing

Check [open issues](https://github.com/MiravaOrg/new-website/issues) before starting.

**Where to help:**

| Area | Difficulty |
|------|-----------|
| Add/fix mirrors through `POST /api/v1/mirrors` (seed file is `mirror.json`) | 🟢 Easy |
| Add `packageUrls` for per-package status | 🟢 Easy |
| Improve Persian or add translations | 🟢 Easy |
| CSS / responsiveness / dark-mode | 🟡 Medium |
| Status check heuristics | 🟡 Medium |
| Admin panel (`admin.html`) | 🟡 Medium |
| Performance & batching | 🔴 Hard |

**How:**
1. Fork → branch off `main` (`feat/your-change`) → change → PR (reviewed before merge)

### 📝 PR & Issue title format

```
[area]: short description
```

```
[mirror-data]: add Arvan Cloud mirror
[css]: fix mobile layout on dashboard
[translation]: add Persian error strings
[admin]: add bulk-approve to queue
[bug]: fix package filter returning no results
[docs]: clarify packageUrls field
```

**Area tags:** `mirror-data` · `css` · `translation` · `status` · `admin` · `performance` · `bug` · `docs` · `seo`

Commits end with the OpenBot co-author trailer — see `AGENTS.md`.

### Adding a mirror

```json
{
  "name": "Mirror Name",
  "url": "https://mirror.example.ir",
  "description": "Short description",
  "packages": ["Ubuntu", "Debian"],
  "packageUrls": [
    { "name": "Ubuntu", "url": "https://mirror.example.ir/ubuntu/" }
  ]
}
```

---

## ⚠️ Known Issues

- **CORS / detection limits** — we detect if a server responds, not whether it serves valid content
- **No `packageUrls` coverage** — most mirrors lack per-package endpoints
- **ISP variance** — status is checked from the user's own network
- **Mirror manager** — `/manage.html` signs in with `MIRROR_ADMIN_PASSWORD` (server session). The suggestion console in `admin.html` still checks a password in the page, which is not a security boundary; both pages are publicly fetchable static files.
- **localStorage only** — uptime history resets on new browser or cleared storage
- **Stale-data fallback** — when the mirrors API is unreachable, `/mirror.json` serves the static seed; check the server `[upstream]` log line

---

## 🛠 Tech Stack

`Node.js` · `Express 4` · `HTML` · `CSS` · `Vanilla JS` · `Astro Starlight` · `mirror.json` · `localStorage` · `Fetch API`

---

## 📄 License

Open Source — Freedom Through Access
