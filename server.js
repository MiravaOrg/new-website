import crypto from "node:crypto";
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
const UPSTREAM_CHECK_URL = resolveUpstreamCheckUrl(
  process.env.MIRAVA_CHECK_API_URL,
);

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
      return res.status(502).json({
        error: {
          code: "upstream_error",
          message: `Upstream returned unexpected status ${upstreamRes.status}`,
        },
      });
    }

    const data = await upstreamRes.json();
    return res.status(upstreamRes.status).json(data);
  } catch (err) {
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
  try {
    const upstream = await fetch(`${RADAR_URL}/api/v1/availability`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    const body = Buffer.from(await upstream.arrayBuffer());
    res.status(upstream.status);
    const type = upstream.headers.get("content-type");
    if (type) res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", "no-store");
    res.send(body);
  } catch (err) {
    console.error("[radar] /api/v1/availability proxy failed:", err?.message);
    res.status(502).json({
      error: {
        code: "radar_unavailable",
        message: "The mirror radar is not running.",
      },
    });
  }
});

// Default to the public radar API. The previous default was
// http://127.0.0.1:8080, which is a *container* port: from the host running
// this Express process nothing listens there, so every radar request failed
// and the site rendered empty status panels. See RUNBOOK.md failure mode #4.
const RADAR_URL = (
  process.env.RADAR_URL || "https://check.miravaorg.ir"
).replace(/\/$/, "");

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
  try {
    const upstream = await fetch(`${RADAR_URL}${upstreamPath}`, init);
    const body = Buffer.from(await upstream.arrayBuffer());
    res.status(upstream.status);
    const type = upstream.headers.get("content-type");
    if (type) res.setHeader("Content-Type", type);
    res.setHeader(
      "Cache-Control",
      upstream.headers.get("cache-control") || "no-store",
    );
    res.send(body);
  } catch (err) {
    console.error("[radar] /api/radar proxy failed:", err?.message);
    res.status(502).json({
      error: {
        code: "radar_unavailable",
        message: "The mirror radar is not running.",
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
    const response = await fetch(upstream, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) {
      throw new Error(String(response.status));
    }
    const body = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.send(body);
  } catch {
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
  try {
    const upstream = await fetch(`${mirrorsAPI()}${id}`, init);
    const body = Buffer.from(await upstream.arrayBuffer());
    res.status(upstream.status);
    const type = upstream.headers.get("content-type");
    if (type) res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", "no-store");
    return res.send(body);
  } catch {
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

app.use("/.well-known", express.static(path.join(__dirname, ".well-known")));
app.use(express.static(__dirname));

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Mirava server listening on http://${HOST}:${PORT}`);
  if (!ADMIN_PASSWORD) {
    console.log("mirror manager disabled (MIRROR_ADMIN_PASSWORD is empty)");
  }
});
