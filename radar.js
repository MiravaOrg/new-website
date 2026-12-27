const translations = {
  fa: {
    documentTitle: "رادار میراوا",
    navHome: "خانه",
    navChecker: "بررسی میرور",
    navMirrors: "میرورها",
    navStatus: "وضعیت",
    navRadar: "رادار",
    navDocs: "مستندات",
    navAbout: "درباره",
    browse: "فهرست میرورها",
    title: "رادار میرورها",
    lead: "همان مورد را از میرور و از منبع رسمی می‌پرسیم و مقدار را مقایسه می‌کنیم. سبز یعنی این بررسی جواب مطابق گرفته است.",
    providersTitle: "ارائه‌دهنده‌ها",
    providersLead: "هر مخزن سالم یک امتیاز دارد، ضرب در سهم پاسخ‌های مطابق ۳۰ روز اخیر. میراوا به هیچ دامنه‌ای وزن اضافه نمی‌دهد.",
    colRank: "رتبه",
    colProvider: "دامنه",
    colScore: "امتیاز",
    colHealthy: "سالم",
    colRepos: "مخزن",
    colMismatch: "ناهمخوان",
    uptimeSearch: "جست‌وجوی میرور یا فناوری: iranserver، npm، docker",
    uptimeTitle: "وضعیت میرورها",
    uptimeLead: "سرور میراوا هر ۱۰ دقیقه هر میرور را بررسی و نتیجه را ذخیره می‌کند. هر ستون یک بررسی است؛ ۱۰ بررسی آخر نمایش داده می‌شود.",
    allUp: "همه سرویس‌ها در دسترس‌اند",
    someDown: "سرویس در دسترس نیست",
    noChecks: "هنوز بررسی‌ای ثبت نشده. چند دقیقه بعد دوباره سر بزنید.",
    uptimeError: "نتیجه بررسی‌ها خوانده نشد.",
    up: "در دسترس",
    down: "قطع",
    latency: "تأخیر",
    uptimeShort: "دسترسی",
    httpCode: "کد HTTP",
    groupsTitle: "اکوسیستم‌ها",
    sortScore: "بیشترین امتیاز",
    sortName: "نام",
    search: "جست‌وجو: liara، npm، lodash",
    methodTitle: "این صفحه چه می‌گوید",
    method: "مقدار مقایسه‌شده همان چیزی است که ابزار نصب به آن اعتماد می‌کند: checksum فایل، cksum در Cargo، هش h1 ماژول Go، و digest مانیفست Docker. برای Pacman فقط نسخه مقایسه می‌شود. اکوسیستم‌هایی که mirava-core پیاده نکرده بررسی نمی‌شوند و امتیازی نمی‌گیرند.",
    footer: "رادار میراوا میرورها را اداره نمی‌کند. هر میرور با همان بررسی و همان امتیاز سنجیده می‌شود.",
    empty: "هنوز اندازه‌گیری‌ای ثبت نشده. سرویس رادار را اجرا کنید.",
    noMatch: "موردی با این جست‌وجو نیست.",
    checked: "آخرین بررسی",
    recheck: "بررسی مجدد",
    queued: "در صف بررسی",
    cooldown: "کمی بعد دوباره بخواهید",
    unavailable: "رادار در دسترس نیست.",
    unsupported: "بررسی نشده",
    ok: "مطابق",
    mismatch: "ناهمخوان",
    stale: "عقب‌مانده",
    missing: "ندارد",
    unreachable: "بی‌پاسخ",
    error: "خطا",
    of: "از",
    alone: "فقط یک ارائه‌دهنده این‌جا بررسی می‌شود.",
  },
  en: {
    documentTitle: "Mirava radar",
    navHome: "Home",
    navChecker: "Inspector",
    navMirrors: "Mirrors",
    navStatus: "Status",
    navRadar: "Radar",
    navDocs: "Docs",
    navAbout: "About",
    browse: "Directory",
    title: "Mirror radar",
    lead: "Each pinned item is read from the mirror and from the official source. Green means this check got the same value.",
    providersTitle: "Providers",
    providersLead: "A healthy repository is worth one point, times its share of matching answers over the last 30 days. Mirava adds weight to nobody.",
    colRank: "Rank",
    colProvider: "Domain",
    colScore: "Score",
    colHealthy: "Healthy",
    colRepos: "Repos",
    colMismatch: "Mismatch",
    uptimeSearch: "Search a mirror or technology: iranserver, npm, docker",
    uptimeTitle: "Mirror status",
    uptimeLead: "The Mirava server checks every mirror every 10 minutes and stores the result. Each bar is one check; the last 10 are shown.",
    allUp: "All services are up",
    someDown: "services are down",
    noChecks: "No checks stored yet. Come back in a few minutes.",
    uptimeError: "Could not read the check results.",
    up: "Up",
    down: "Down",
    latency: "Latency",
    uptimeShort: "Uptime",
    httpCode: "HTTP",
    groupsTitle: "Ecosystems",
    sortScore: "Highest score",
    sortName: "Name",
    search: "Search: liara, npm, lodash",
    methodTitle: "What this page says",
    method: "The compared value is the one an installer trusts: a file checksum, the Cargo cksum, the Go module h1 hash, and the Docker manifest digest. Pacman compares versions only. Ecosystems mirava-core does not implement are listed and not scored.",
    footer: "Mirava Radar does not operate these mirrors. Every mirror is checked and scored the same way.",
    empty: "No measurements yet. Start the radar service.",
    noMatch: "Nothing matches this search.",
    checked: "Last check",
    recheck: "Re-check",
    queued: "Queued",
    cooldown: "Try again shortly",
    unavailable: "The radar is not running.",
    unsupported: "Not checked",
    ok: "Match",
    mismatch: "Mismatch",
    stale: "Stale",
    missing: "Missing",
    unreachable: "No answer",
    error: "Error",
    of: "of",
    alone: "Only one provider is checked here.",
  },
};

const verdicts = ["ok", "mismatch", "stale", "missing", "unreachable", "error"];
let lang = localStorage.getItem("mirava-lang") || "fa";
let summary = null;
let report = null;
let monitor; // undefined until the first load finishes; null when it failed
let sortMode = "score";
let query = "";
let uptimeQuery = "";

const t = (key) => translations[lang][key] || key;

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
  document.title = t("documentTitle");
  const toggle = document.getElementById("langToggle");
  if (toggle) toggle.textContent = lang === "fa" ? "EN" : "FA";
  document.querySelectorAll("[data-radar-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.radarI18n);
  });
  const search = document.getElementById("radarSearch");
  if (search) search.placeholder = t("search");
  const uptimeSearch = document.getElementById("uptimeSearch");
  if (uptimeSearch) uptimeSearch.placeholder = t("uptimeSearch");
  const method = document.getElementById("radarMethod");
  if (method) method.textContent = t("method");
  render();
}

function rowsFor(groupId, name) {
  const group = (report?.groups || []).find((item) => item.id === groupId);
  return group?.mirrors?.[name]?.rows || {};
}

function countOf(counts, key) {
  return counts?.[key] || 0;
}

function visibleMirror(group, mirror) {
  if (!query) return true;
  const hay = [
    group.title,
    group.id,
    mirror.name,
    mirror.host,
    mirror.provider,
    mirror.label,
    ...(group.items || []),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(query);
}

function orderedMirrors(group) {
  const mirrors = (group.mirrors || []).filter((mirror) => visibleMirror(group, mirror));
  if (sortMode === "name") {
    return mirrors.slice().sort((a, b) => a.name.localeCompare(b.name));
  }
  return mirrors;
}

function clock(iso) {
  return new Date(iso).toLocaleString(lang === "fa" ? "fa-IR" : "en-GB", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Address without scheme, so two entries of one host stay distinguishable.
function shortURL(url) {
  return String(url || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

function series(list) {
  list.sort((a, b) => new Date(a.checked_at) - new Date(b.checked_at) || a.id - b.id);
  const last = list[list.length - 1];
  const up = list.filter((c) => c.ok).length;
  return { list, last, pct: Math.round((up / list.length) * 100) };
}

// One row per mirror and technology (iranserver npm, iranserver docker, ...).
// A mirror that lists no package addresses has a single row of its own.
function monitorRows() {
  const group = (checks) => {
    const map = new Map();
    for (const check of checks || []) {
      const key = `${check.url}\n${check.item || ""}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(check);
    }
    return map;
  };
  const items = group(monitor?.items);
  const itemMirrors = new Set([...items.values()].map((list) => list[0].url));
  const rows = [];
  for (const list of items.values()) {
    const first = list[0];
    rows.push({ ...series(list), name: first.name || hostOf(first.url), techs: [first.item], address: shortURL(first.item_url || first.url), group: first.group });
  }
  for (const list of group(monitor?.checks).values()) {
    const first = list[0];
    if (itemMirrors.has(first.url)) continue;
    rows.push({ ...series(list), name: first.name || hostOf(first.url), techs: first.packages || [], address: shortURL(first.url), group: first.group });
  }
  return rows;
}

// The directory spells one technology many ways ("Docker Registry", "Docker",
// "NPM", "npm"); rows are grouped under one name for each.
const techNames = {
  docker: "Docker",
  dockerregistry: "Docker",
  arch: "Arch Linux",
  archlinux: "Arch Linux",
  pypi: "PyPI",
  pip: "PyPI",
  python: "PyPI",
  npm: "npm",
  centos: "CentOS",
  centosstream: "CentOS",
  almalinux: "AlmaLinux",
  opensuse: "openSUSE",
  epel: "EPEL",
  mint: "Linux Mint",
  linuxmint: "Linux Mint",
  maven: "Maven",
  mavencentral: "Maven",
  googlemaven: "Maven",
  composer: "Composer",
  composerpackagist: "Composer",
  nodejs: "Node.js",
  rubygems: "RubyGems",
};

function techOf(name) {
  const key = String(name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!key) return { key: "other", label: "—" };
  return { key, label: techNames[key] || String(name).trim() };
}

function rowsHTML(items) {
  const slots = 10;
  return items
      .map((row) => {
        const empty = Math.max(0, slots - row.list.length);
        const bars =
          '<i class="beat beat-empty"></i>'.repeat(empty) +
          row.list
            .map((check) => {
              const detail = [
                check.ok ? t("up") : t("down"),
                check.status_code ? `${t("httpCode")} ${check.status_code}` : "",
                check.latency_ms ? `${check.latency_ms} ms` : "",
                check.error || "",
              ]
                .filter(Boolean)
                .join(" · ");
              return `<i class="beat ${check.ok ? "beat-up" : "beat-down"}" title="${esc(clock(check.checked_at))} — ${esc(detail)}"></i>`;
            })
            .join("");
        const mark = lang === "fa" ? "٪" : "%";
        const latency = row.last.ok && row.last.latency_ms ? `${row.last.latency_ms} ms` : "";
        const problem = !row.last.ok && row.last.error ? `<small class="uptime-error" dir="ltr">${esc(row.last.error)}</small>` : "";
        const shown = row.techs.slice(0, 6);
        const more = row.techs.length - shown.length;
        const tech =
          `<span class="uptime-techs" dir="ltr">` +
          shown.map((name) => `<span class="uptime-tech">${esc(name)}</span>`).join("") +
          (more > 0 ? `<span class="uptime-tech uptime-tech-more" title="${esc(row.techs.slice(6).join(", "))}">+${more}</span>` : "") +
          `</span>`;
        return `<div class="uptime-row">
          <span class="uptime-dot ${row.last.ok ? "uptime-dot-up" : "uptime-dot-down"}" title="${esc(row.last.ok ? t("up") : t("down"))}"></span>
          <span class="uptime-who">
            <b>${esc(row.name)}</b>
            ${tech}
            <small dir="ltr">${esc(row.address)}</small>
            ${problem}
          </span>
          <span class="uptime-latency" dir="ltr">${esc(latency)}</span>
          <span class="uptime-pct" title="${esc(t("uptimeShort"))}">${row.pct}${mark}</span>
          <span class="uptime-beats" dir="ltr">${bars}</span>
        </div>`;
      })
    .join("");
}

function renderUptime() {
  const banner = document.getElementById("uptimeBanner");
  const root = document.getElementById("uptimeList");
  if (monitor === undefined) return;
  if (!monitor) {
    banner.className = "uptime-banner uptime-banner-down";
    banner.textContent = t("uptimeError");
    root.innerHTML = "";
    return;
  }
  let rows = monitorRows();
  if (!rows.length) {
    banner.className = "uptime-banner";
    banner.textContent = t("noChecks");
    root.innerHTML = "";
    return;
  }
  const downCount = rows.filter((row) => !row.last.ok).length;
  banner.className = `uptime-banner ${downCount ? "uptime-banner-down" : "uptime-banner-up"}`;
  banner.innerHTML = `<strong>${downCount ? `${downCount} ${esc(t("someDown"))}` : esc(t("allUp"))}</strong>`;

  if (uptimeQuery) {
    rows = rows.filter((row) => `${row.name} ${row.techs.join(" ")} ${row.address}`.toLowerCase().includes(uptimeQuery));
  }
  // Group by technology, fastest mirror first inside each group. Mirrors that
  // did not answer have no latency and stay at the bottom of their group.
  const latencyOf = (row) => (row.last.ok && row.last.latency_ms ? row.last.latency_ms : Infinity);
  const byLatency = (a, b) => latencyOf(a) - latencyOf(b) || a.name.localeCompare(b.name);
  const groups = new Map();
  for (const row of rows) {
    const tech = techOf(row.techs[0]);
    const key = tech.label.toLowerCase();
    if (!groups.has(key)) groups.set(key, { label: tech.label, rows: [] });
    groups.get(key).rows.push(row);
  }
  const ordered = [...groups.values()].sort((a, b) => a.label.localeCompare(b.label));
  root.innerHTML = ordered.length
    ? ordered
        .map((group) => {
          const up = group.rows.filter((row) => row.last.ok).length;
          const head = `<h3 class="uptime-group-head"><span dir="ltr">${esc(group.label)}</span><small>${up}/${group.rows.length} ${esc(t("up"))}</small></h3>`;
          return `<section class="uptime-group">${head}${rowsHTML(group.rows.sort(byLatency))}</section>`;
        })
        .join("")
    : `<p class="audit-summary-empty">${esc(t("noMatch"))}</p>`;
}

function renderCounts() {
  const box = document.getElementById("radarCounts");
  const when = document.getElementById("radarWhen");
  if (!summary) {
    box.innerHTML = `<p class="audit-summary-empty">${esc(t("unavailable"))}</p>`;
    when.textContent = "";
    return;
  }
  const counts = summary.counts || {};
  const total = verdicts.reduce((n, key) => n + countOf(counts, key), 0);
  const mirrors = (summary.groups || []).reduce((n, group) => n + (group.mirrors || []).length, 0);
  when.textContent = summary.generated_at ? `${t("checked")} ${summary.generated_at}` : "";
  if (!mirrors && !total) {
    box.innerHTML = `<p class="audit-summary-empty">${esc(t("empty"))}</p>`;
    return;
  }
  const pill = (key, n, toneName) =>
    `<span class="audit-pill audit-pill-${toneName}"><b>${n}</b> ${esc(t(key))}</span>`;
  box.innerHTML =
    `<span class="audit-pill audit-pill-live"><b>${mirrors}</b> ${esc(t("colRepos"))}</span>` +
    pill("ok", countOf(counts, "ok"), "ok") +
    pill("mismatch", countOf(counts, "mismatch"), "bad") +
    pill("stale", countOf(counts, "stale"), "warn") +
    pill("missing", countOf(counts, "missing"), "miss") +
    pill("unreachable", countOf(counts, "unreachable"), "down") +
    pill("error", countOf(counts, "error"), "down");
}

function renderProviders() {
  const body = document.getElementById("providerBody");
  const rows = summary?.providers || [];
  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="6">${esc(t("empty"))}</td></tr>`;
    return;
  }
  body.innerHTML = rows
    .map(
      (row) => `<tr>
        <td>${row.rank}</td>
        <td dir="ltr">${esc(row.provider)}</td>
        <td>${row.score}</td>
        <td>${row.healthy}</td>
        <td>${row.repositories}</td>
        <td>${countOf(row.counts, "mismatch")}</td>
      </tr>`,
    )
    .join("");
}

function renderGroups() {
  const root = document.getElementById("radarGroups");
  const status = document.getElementById("radarSearchStatus");
  const groups = summary?.groups || [];
  let shown = 0;
  const html = groups
    .map((group) => {
      const mirrors = orderedMirrors(group);
      shown += mirrors.length;
      if (!mirrors.length) return "";
      const cards = mirrors
        .map((mirror) => {
          const rows = rowsFor(group.id, mirror.name);
          const ok = countOf(mirror.counts, "ok");
          const total = mirror.items || group.items?.length || 0;
          const pct = total ? Math.round((ok / total) * 100) : 0;
          const mark = lang === "fa" ? "٪" : "%";
          const squares = (group.items || [])
            .map((item) => {
              const verdict = rows[item]?.verdict || "unreachable";
              const detail = rows[item]?.detail || "";
              return `<i class="sq sq-${esc(verdict)}" title="${esc(item)}: ${esc(t(verdict))}${detail ? " — " + esc(detail) : ""}"></i>`;
            })
            .join("");
          const items = (group.items || [])
            .map((item) => {
              const row = rows[item] || {};
              const verdict = row.verdict || "unreachable";
              return `<li><code dir="ltr">${esc(item)}</code><span class="audit-pill audit-pill-${tone(verdict)}">${esc(t(verdict))}</span></li>`;
            })
            .join("");
          const queued = mirror.queued
            ? `<span class="audit-pill audit-pill-warn">${esc(t("queued"))}</span>`
            : "";
          return `<details class="radar-mirror">
            <summary>
              <span class="radar-mirror-who">
                <span class="radar-host" dir="ltr">${esc(mirror.host || mirror.name)}</span>
                <span class="radar-when">${esc(mirror.checked_at || "")}</span>
                ${queued}
              </span>
              <span class="radar-pct">${pct}${mark} <small dir="ltr">${ok} ${esc(t("of"))} ${total}</small></span>
              <span class="radar-strip">${squares}</span>
            </summary>
            <ul class="radar-items">${items}</ul>
            <button type="button" class="radar-recheck" data-group="${esc(group.id)}" data-mirror="${esc(mirror.name)}">${esc(t("recheck"))}</button>
          </details>`;
        })
        .join("");
      const note = group.providers < 2 ? `<p class="radar-when">${esc(t("alone"))}</p>` : "";
      return `<section class="radar-group" id="${esc(group.id)}">
        <h3>${esc(group.title)} <small dir="ltr">${esc(group.official || "")}</small></h3>
        ${note}
        ${cards}
      </section>`;
    })
    .join("");
  root.innerHTML = html || `<p class="audit-summary-empty">${esc(query ? t("noMatch") : t("empty"))}</p>`;
  status.textContent = query ? `${shown}` : "";
  root.querySelectorAll(".radar-recheck").forEach((button) => {
    button.addEventListener("click", () => requestRecheck(button));
  });
}

function tone(verdict) {
  if (verdict === "ok") return "ok";
  if (verdict === "stale") return "warn";
  if (verdict === "missing") return "miss";
  if (verdict === "mismatch" || verdict === "error" || verdict === "unreachable") return "bad";
  return "miss";
}

function renderUnsupported() {
  const node = document.getElementById("radarUnsupported");
  const items = summary?.unsupported || [];
  if (!items.length) {
    node.textContent = "";
    return;
  }
  const counts = {};
  items.forEach((item) => {
    counts[item.ecosystem] = (counts[item.ecosystem] || 0) + 1;
  });
  const text = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => `${name} ${n}`)
    .join(" · ");
  node.textContent = `${t("unsupported")}: ${text}`;
}

function render() {
  renderUptime();
  renderCounts();
  renderProviders();
  renderGroups();
  renderUnsupported();
}

async function requestRecheck(button) {
  button.disabled = true;
  try {
    const response = await fetch((window.MIRAVA_API_BASE || "") + "/api/radar/recheck", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ group: button.dataset.group, mirror: button.dataset.mirror }),
    });
    const data = await response.json().catch(() => ({}));
    if (data.status === "queued") button.textContent = t("queued");
    else if (data.status === "cooldown") button.textContent = t("cooldown");
    else button.disabled = false;
  } catch {
    button.disabled = false;
  }
}

async function loadMonitor() {
  try {
    const response = await fetch((window.MIRAVA_API_BASE || "") + "/api/v1/availability", { cache: "no-store" });
    if (!response.ok) throw new Error("availability");
    monitor = await response.json();
  } catch {
    monitor = null;
  }
  renderUptime();
}

async function loadRadar() {
  try {
    const [summaryRes, reportRes] = await Promise.all([
      fetch((window.MIRAVA_API_BASE || "") + "/api/radar/summary.json", { cache: "no-store" }),
      fetch((window.MIRAVA_API_BASE || "") + "/api/radar/report.json", { cache: "no-store" }),
    ]);
    if (!summaryRes.ok) throw new Error("summary");
    summary = await summaryRes.json();
    report = reportRes.ok ? await reportRes.json() : { groups: [] };
  } catch {
    summary = null;
    report = null;
  }
  renderCounts();
  renderProviders();
  renderGroups();
  renderUnsupported();
}

function load() {
  loadMonitor();
  loadRadar();
  // The server stores a new check every few minutes; keep the page current.
  setInterval(loadMonitor, 60 * 1000);
}

document.getElementById("langToggle").addEventListener("click", () => {
  lang = lang === "fa" ? "en" : "fa";
  localStorage.setItem("mirava-lang", lang);
  applyLanguage();
});

document.getElementById("uptimeSearch").addEventListener("input", (event) => {
  uptimeQuery = event.target.value.trim().toLowerCase();
  renderUptime();
});

document.getElementById("radarSearch").addEventListener("input", (event) => {
  query = event.target.value.trim().toLowerCase();
  renderGroups();
});

document.querySelectorAll("[data-sort]").forEach((button) => {
  button.addEventListener("click", () => {
    sortMode = button.dataset.sort;
    document.querySelectorAll("[data-sort]").forEach((node) => {
      node.classList.toggle("active", node === button);
    });
    renderGroups();
  });
});

applyLanguage();
load();
