import crypto from "node:crypto";
import compression from "compression";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SUPPORTED_TECHS,
  buildCheckPayload,
  resolveUpstreamCheckUrl,
} from "./lib/probe-utils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

// The radar (mirava-api) is reached over the public edge by default. The old
// default, http://127.0.0.1:8080, is the API's *container* port: from the host
// nothing listens there, so every radar route silently fell through to its 502.
const RADAR_URL = (
  process.env.RADAR_URL || "https://check.miravaorg.ir"
).replace(/\/$/, "");

// Upstream failures used to be swallowed by bare `catch {}` blocks, which is how
// a misconfigured RADAR_URL stayed invisible for days. Every catch below logs.
// Only the origin and a fixed route label are logged: full upstream URLs can
// carry query strings and credentials, and error text is free-form.
function upstreamOrigin(rawUrl) {
  try {
    return new URL(rawUrl).origin;
  } catch {
    return "invalid-url";
  }
}

function logUpstreamFailure({ label, url, method = "GET", err, status }) {
  const cause = err && err.cause;
  const code = (cause && (cause.code || cause.errno)) || (err && err.code);
  const parts = [
    `[upstream] ${label} failed`,
    `origin=${upstreamOrigin(url)}`,
    `method=${method}`,
  ];
  if (status !== undefined) parts.push(`status=${status}`);
  if (err) {
    parts.push(`error=${err.name || "Error"}`);
    if (code) parts.push(`code=${code}`);
  }
  console.error(parts.join(" "));
}

// A 5xx we forward is still an upstream failure worth seeing in the log.
function logUpstreamStatus({ label, url, method = "GET", status }) {
  if (status < 500) return;
  console.error(
    `[upstream] ${label} returned ${status} origin=${upstreamOrigin(url)} method=${method}`,
  );
}
const UPSTREAM_CHECK_URL = resolveUpstreamCheckUrl(
  process.env.MIRAVA_CHECK_API_URL,
);

app.disable("x-powered-by");

// Basic hardening headers on every response. CSP is deliberately not set
// here yet: the pages use inline scripts/styles and external fonts, so a
// safe policy needs its own tested rollout.
app.use((_req, res, next) => {
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Compress text responses when the client accepts it (css/js/html were
// served uncompressed, which matters on slow connections). The
// `compression` package replaces the earlier hand-rolled res.write/end
// interceptor: it forwards write/end callbacks and string encodings,
// accepts Uint8Array bodies, guards headersSent, streams instead of
// buffering whole bodies, and negotiates Accept-Encoding properly (so
// `gzip;q=0` is refused, unlike the old includes("gzip") check).
// Threshold keeps the old ~1 KB floor so tiny responses stay identity.
app.use((_req, res, next) => {
  // `compression` sets Content-Encoding at header time but leaves the
  // (weak) ETag from `send`/express untouched, so the gzipped variant
  // would share the identity variant's validator. Suffix the ETag at
  // exactly that moment: wrapper runs before headers are sent, and
  // compression only sets Content-Encoding when it really compresses.
  const origSetHeader = res.setHeader.bind(res);
  res.setHeader = (name, value) => {
    if (
      !res.headersSent &&
      String(name).toLowerCase() === "content-encoding" &&
      value &&
      value !== "identity"
    ) {
      const etag = res.getHeader("ETag");
      if (typeof etag === "string" && etag.startsWith("W/") && !etag.includes("-cmp")) {
        origSetHeader("ETag", `W/${etag.slice(2, -1)}-cmp"`);
      }
    }
    return origSetHeader(name, value);
  };
  next();
});
app.use(compression({ threshold: 1024 }));

// The homepage is canonical at / ; /index.html used to serve a duplicate.
app.get("/index.html", (_req, res) => res.redirect(301, "/"));

// Browsers without the SVG icon link fall back here. No .ico asset is
// checked in, so serve the existing logo instead of a 404.
app.get("/favicon.ico", (_req, res) => {
  res.sendFile(path.join(__dirname, "images", "logo.svg"));
});

app.use(express.json({ limit: "32kb" }));

app.get("/api/v1/registries", (_req, res) => {
  res.json({ registries: Array.from(SUPPORTED_TECHS).sort() });
});

async function handleCheck(req, res) {
  const input = req.method === "GET" ? req.query : req.body || {};
  const built = buildCheckPayload(input);
  if (built.error) {
    return res.status(built.status).json({ error: built.error });
  }

  const timeoutMs =
    built.payload.type === "speed"
      ? ((built.payload.timeout || 10) + 15) * 1000
      : 25000;

  try {
    const upstreamRes = await fetch(UPSTREAM_CHECK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(built.payload),
      signal: AbortSignal.timeout(timeoutMs),
    });

    const contentType = upstreamRes.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      logUpstreamFailure({
        label: "check",
        url: UPSTREAM_CHECK_URL,
        method: "POST",
        status: upstreamRes.status,
      });
      return res.status(502).json({
        error: {
          code: "upstream_error",
          message: `Upstream returned unexpected status ${upstreamRes.status}`,
        },
      });
    }

    logUpstreamStatus({
      label: "check",
      url: UPSTREAM_CHECK_URL,
      method: "POST",
      status: upstreamRes.status,
    });
    const data = await upstreamRes.json();
    return res.status(upstreamRes.status).json(data);
  } catch (err) {
    logUpstreamFailure({
      label: "check",
      url: UPSTREAM_CHECK_URL,
      method: "POST",
      err,
    });
    const isTimeout =
      err && (err.name === "TimeoutError" || err.name === "AbortError");
    return res.status(isTimeout ? 504 : 502).json({
      error: {
        code: isTimeout ? "upstream_timeout" : "upstream_error",
        message: isTimeout
          ? "The mirror probe timed out."
          : "Unable to reach the Mirava check service.",
      },
    });
  }
}

app.get("/api/v1/check", handleCheck);
app.post("/api/v1/check", handleCheck);

app.get("/api/v1/availability", async (_req, res) => {
  const url = `${RADAR_URL}/api/v1/availability`;
  try {
    const upstream = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    const body = Buffer.from(await upstream.arrayBuffer());
    logUpstreamStatus({
      label: "availability",
      url,
      status: upstream.status,
    });
    res.status(upstream.status);
    const type = upstream.headers.get("content-type");
    if (type) res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", "no-store");
    res.send(body);
  } catch (err) {
    logUpstreamFailure({ label: "availability", url, err });
    const isTimeout =
      err && (err.name === "TimeoutError" || err.name === "AbortError");
    res.status(isTimeout ? 504 : 502).json({
      error: {
        code: isTimeout ? "radar_timeout" : "radar_unavailable",
        message: isTimeout
          ? "The mirror radar did not answer in time."
          : "The mirror radar is not reachable.",
      },
    });
  }
});

app.use("/api/radar", async (req, res) => {
  const incoming = req.url || "/";
  const pathOnly = incoming.split("?")[0];
  const upstreamPath =
    pathOnly === "/recheck" ? `/api/recheck${incoming.slice("/recheck".length)}` : incoming;
  const headers = { Accept: "application/json" };
  const forwarded = req.headers["x-forwarded-for"];
  const peer = req.socket?.remoteAddress || "";
  headers["X-Forwarded-For"] = forwarded ? `${forwarded}, ${peer}` : peer;
  const init = { method: req.method, headers };
  if (req.method !== "GET" && req.method !== "HEAD") {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(req.body ?? {});
  }
  const url = `${RADAR_URL}${upstreamPath}`;
  try {
    const upstream = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(20000),
    });
    const body = Buffer.from(await upstream.arrayBuffer());
    logUpstreamStatus({
      label: "radar",
      url,
      method: req.method,
      status: upstream.status,
    });
    res.status(upstream.status);
    const type = upstream.headers.get("content-type");
    if (type) res.setHeader("Content-Type", type);
    res.setHeader(
      "Cache-Control",
      upstream.headers.get("cache-control") || "no-store",
    );
    res.send(body);
  } catch (err) {
    logUpstreamFailure({ label: "radar", url, method: req.method, err });
    const isTimeout =
      err && (err.name === "TimeoutError" || err.name === "AbortError");
    res.status(isTimeout ? 504 : 502).json({
      error: {
        code: isTimeout ? "radar_timeout" : "radar_unavailable",
        message: isTimeout
          ? "The mirror radar did not answer in time."
          : "The mirror radar is not reachable.",
      },
    });
  }
});

function mirrorsAPI() {
  if (process.env.MIRAVA_MIRRORS_URL) {
    return process.env.MIRAVA_MIRRORS_URL.replace(/\/$/, "");
  }
  return `${RADAR_URL}/api/v1/mirrors`;
}

app.get("/mirror.json", async (req, res, next) => {
  const upstream = mirrorsAPI();
  if (!upstream) {
    next();
    return;
  }
  try {
    const response = await fetch(upstream, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) {
      throw new Error(`upstream responded ${response.status}`);
    }
    const body = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.send(body);
  } catch (err) {
    // Falling back to the static mirror.json is correct, but it must not be
    // silent: that fallback is why the site kept serving stale, id-less data.
    logUpstreamFailure({ label: "mirror.json", url: upstream, err });
    next();
  }
});

const ADMIN_PASSWORD = process.env.MIRROR_ADMIN_PASSWORD || "";
const ADMIN_TOKEN = process.env.MIRROR_ADMIN_TOKEN || ADMIN_PASSWORD;
const SESSION_MS = 12 * 60 * 60 * 1000;
const sessions = new Map();

function passwordMatches(given) {
  if (!ADMIN_PASSWORD || typeof given !== "string") return false;
  const a = crypto.createHash("sha256").update(given, "utf8").digest();
  const b = crypto.createHash("sha256").update(ADMIN_PASSWORD, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    if (key !== name) continue;
    return decodeURIComponent(part.slice(eq + 1).trim());
  }
  return "";
}

function pruneSessions() {
  const now = Date.now();
  for (const [token, exp] of sessions) {
    if (exp < now) sessions.delete(token);
  }
}

function sessionOK(req) {
  const token = readCookie(req, "mirava_admin");
  const exp = token && sessions.get(token);
  if (!exp || exp < Date.now()) {
    if (token) sessions.delete(token);
    return false;
  }
  return true;
}

function setSessionCookie(res, token, maxAge) {
  const parts = [
    `mirava_admin=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${maxAge}`,
  ];
  res.setHeader("Set-Cookie", parts.join("; "));
}

function requireAdmin(req, res, next) {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({
      error: {
        code: "admin_disabled",
        message: "Set MIRROR_ADMIN_PASSWORD to open the mirror manager.",
      },
    });
  }
  if (!sessionOK(req)) {
    return res.status(401).json({
      error: { code: "unauthorized", message: "Sign in again." },
    });
  }
  return next();
}

app.get("/api/admin/session", (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({
      ok: false,
      error: {
        code: "admin_disabled",
        message: "Set MIRROR_ADMIN_PASSWORD to open the mirror manager.",
      },
    });
  }
  return res.json({ ok: sessionOK(req) });
});

app.post("/api/admin/login", (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({
      error: {
        code: "admin_disabled",
        message: "Set MIRROR_ADMIN_PASSWORD to open the mirror manager.",
      },
    });
  }
  const password = req.body && req.body.password;
  if (!passwordMatches(password)) {
    return res.status(401).json({
      error: { code: "unauthorized", message: "Wrong password." },
    });
  }
  pruneSessions();
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, Date.now() + SESSION_MS);
  setSessionCookie(res, token, SESSION_MS / 1000);
  return res.json({ ok: true });
});

app.post("/api/admin/logout", (req, res) => {
  const token = readCookie(req, "mirava_admin");
  if (token) sessions.delete(token);
  setSessionCookie(res, "", 0);
  return res.json({ ok: true });
});

async function proxyMirrors(req, res) {
  const id = req.params.id ? `/${encodeURIComponent(req.params.id)}` : "";
  const headers = { Accept: "application/json" };
  const init = { method: req.method, headers, signal: AbortSignal.timeout(8000) };
  if (req.method !== "GET" && req.method !== "HEAD") {
    headers["Content-Type"] = "application/json";
    headers.Authorization = `Bearer ${ADMIN_TOKEN}`;
    init.body = JSON.stringify(req.body ?? {});
  }
  const url = `${mirrorsAPI()}${id}`;
  try {
    const upstream = await fetch(url, init);
    const body = Buffer.from(await upstream.arrayBuffer());
    logUpstreamStatus({
      label: "admin-mirrors",
      url,
      method: req.method,
      status: upstream.status,
    });
    res.status(upstream.status);
    const type = upstream.headers.get("content-type");
    if (type) res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", "no-store");
    return res.send(body);
  } catch (err) {
    logUpstreamFailure({ label: "admin-mirrors", url, method: req.method, err });
    return res.status(502).json({
      error: {
        code: "mirrors_unavailable",
        message: "The mirror API is not reachable.",
      },
    });
  }
}

app.get("/api/admin/mirrors", requireAdmin, proxyMirrors);
app.post("/api/admin/mirrors", requireAdmin, proxyMirrors);
app.put("/api/admin/mirrors/:id", requireAdmin, proxyMirrors);
app.delete("/api/admin/mirrors/:id", requireAdmin, proxyMirrors);

function staticCacheHeaders(res, filePath, req) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".css" || ext === ".js") {
    // Versioned (?v=) assets get a long immutable cache. Unversioned ones
    // must revalidate instead of taking a timed cache (the earlier
    // max-age=604800): only index.html versions its assets, so a timed
    // unversioned cache served new HTML with week-old JS/CSS after a
    // deploy. must-revalidate is the simpler robust option here — no
    // per-page asset versioning to keep in sync, and the send ETag makes
    // the revalidation a cheap conditional request.
    const versioned = new URL(req.url, "http://localhost").searchParams.has("v");
    res.setHeader(
      "Cache-Control",
      versioned
        ? "public, max-age=31536000, immutable"
        : "public, max-age=0, must-revalidate",
    );
  } else if (ext === ".html") {
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  }
}

app.use("/.well-known", express.static(path.join(__dirname, ".well-known")));
app.use(
  express.static(__dirname, {
    setHeaders: (res, filePath, stat) => staticCacheHeaders(res, filePath, res.req),
  }),
);

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Mirava server listening on http://${HOST}:${PORT}`);
  console.log(
    `radar upstream: ${upstreamOrigin(RADAR_URL)}${process.env.RADAR_URL ? "" : " (default)"}`,
  );
  if (!ADMIN_PASSWORD) {
    console.log("mirror manager disabled (MIRROR_ADMIN_PASSWORD is empty)");
  }
});
