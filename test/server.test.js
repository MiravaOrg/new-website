import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { request } from "node:http";
import { createServer } from "node:net";
import { gunzipSync } from "node:zlib";
import { after, before, test } from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let child;
let origin;

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

// Raw http (not fetch): fetch auto-negotiates and transparently decompresses,
// which would hide exactly the Content-Encoding behaviour under test.
function raw(pathname, { method = "GET", headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = request(`${origin}${pathname}`, { method, headers }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () =>
        resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }),
      );
    });
    req.once("error", reject);
    req.end();
  });
}

before(async () => {
  const port = await freePort();
  origin = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, ["server.js"], {
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const deadline = Date.now() + 15000;
  for (;;) {
    try {
      if ((await raw("/")).status === 200) break;
    } catch {}
    if (Date.now() > deadline) throw new Error("server did not start in time");
    await new Promise((r) => setTimeout(r, 200));
  }
});

after(() => {
  child?.kill("SIGTERM");
});

test("gzip is served when accepted and decompresses to the identity body", async () => {
  const plain = await raw("/style.css", { headers: { "Accept-Encoding": "identity" } });
  const gz = await raw("/style.css", { headers: { "Accept-Encoding": "gzip" } });
  assert.match(gz.headers["content-encoding"] || "", /gzip/);
  assert.ok(gz.body.length < plain.body.length, "compressed body should be smaller");
  assert.deepEqual(gunzipSync(gz.body), plain.body);
  assert.match(gz.headers.vary || "", /Accept-Encoding/);
});

test("gzip;q=0 is refused (no compressed content-encoding)", async () => {
  const res = await raw("/style.css", { headers: { "Accept-Encoding": "gzip;q=0" } });
  assert.doesNotMatch(res.headers["content-encoding"] || "", /^(gzip|deflate|br)$/);
  assert.ok(res.body.length > 1024);
});

test("compressed variant carries a distinct ETag from identity", async () => {
  const plain = await raw("/style.css", { headers: { "Accept-Encoding": "identity" } });
  const gz = await raw("/style.css", { headers: { "Accept-Encoding": "gzip" } });
  assert.ok(plain.headers.etag && gz.headers.etag, "both should carry an ETag");
  assert.notEqual(gz.headers.etag, plain.headers.etag);
});

test("HEAD and Range are not compressed", async () => {
  const head = await raw("/style.css", {
    method: "HEAD",
    headers: { "Accept-Encoding": "gzip" },
  });
  assert.equal(head.status, 200);
  assert.doesNotMatch(head.headers["content-encoding"] || "", /gzip/);
  assert.ok(Number(head.headers["content-length"]) > 1000);
  assert.equal(head.body.length, 0);

  const range = await raw("/style.css", {
    headers: { "Accept-Encoding": "gzip", Range: "bytes=0-99" },
  });
  assert.equal(range.status, 206);
  assert.equal(range.body.length, 100);
});

test("unversioned assets must-revalidate; versioned stay immutable", async () => {
  const plain = await raw("/style.css", { headers: { "Accept-Encoding": "identity" } });
  assert.match(plain.headers["cache-control"] || "", /must-revalidate/);
  assert.doesNotMatch(plain.headers["cache-control"] || "", /604800/);

  const versioned = await raw("/style.css?v=slots", {
    headers: { "Accept-Encoding": "identity" },
  });
  assert.match(versioned.headers["cache-control"] || "", /immutable/);
});

test("/index.html 301s to / and / serves HTML", async () => {
  const redir = await raw("/index.html");
  assert.equal(redir.status, 301);
  assert.equal(redir.headers.location, "/");

  const home = await raw("/", { headers: { "Accept-Encoding": "identity" } });
  assert.equal(home.status, 200);
  assert.match(home.headers["content-type"] || "", /text\/html/);
});
