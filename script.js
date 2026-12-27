const mirrorContainer = document.getElementById("mirrorCards");
const toast = document.getElementById("copyToast");
const searchInput = document.getElementById("mirrorSearchInput");
const statusFilter = document.getElementById("statusFilter");
const packageFilter = document.getElementById("packageFilter");
const categoryTabs = document.querySelectorAll(".category-tab");
const statusChartsContainer = document.getElementById("statusCharts");
const langToggle = document.getElementById("langToggle");

const translations = {
  fa: {
    documentTitle: "Mirava — آینه‌های نرم‌افزاری",
    navHome: "خانه",
    navChecker: "بررسی میرور",
    navMirrors: "میرورها",
    navStatus: "وضعیت",
    navRadar: "رادار",
    navDocs: "مستندات",
    navAbout: "درباره",
    navDonate: "حمایت",
    heroEyebrow: "پایش زنده مخازن نرم‌افزاری ایران",
    heroTitle: "دسترسی سریع و پایدار به آینه‌های نرم‌افزاری.",
    heroText:
      "فهرست زنده‌ای از میرورهای نرم‌افزاری ایران برای دسترسی سریع‌تر و قابل اتکاتر به پکیج‌ها، مخازن و ابزارهای توسعه.",
    inspectMirror: "بررسی زنده میرور",
    browseMirrors: "مشاهده فهرست میرورها",
    supportMirava: "حمایت از میراوا",
    heroMetricMirrors: "میرور ثبت‌شده",
    heroMetricOnline: "آنلاین",
    heroMetricInterval: "بررسی خودکار هر ۱۵ ثانیه",
    copyCmd: "کپی دستور",
    bentoTitle: "معماری پایش و شاخص‌گذاری",
    bentoSubtitle:
      "طراحی‌شده برای توسعه‌دهندگان و تیم‌های زیرساخت جهت یافتن سریع‌ترین مسیر پایدار به مخازن بسته.",
    bento1Title: "پایش دوگانه سمت مرورگر و سرور",
    bento1Desc:
      "وضعیت هر میرور و زیرمخزن هر ۱۵ ثانیه مستقیم از شبکه شما بررسی می‌شود. رادار جداگانه همان بسته‌های ثابت را با منبع رسمی مقایسه می‌کند.",
    bento1Meta1: "بازه بررسی ۱۵ ثانیه‌ای",
    bento1Meta2: "تایید وضعیت تک‌به‌تک پکیج‌ها",
    bento2Title: "پوشش کامل اکوسیستم‌های توسعه",
    bento2Desc:
      "دسته‌بندی دقیق مخازن سیستم‌عامل‌های لینوکس، رجیستری‌های کانتینر Docker و اکوسیستم‌هایی مانند PyPI، npm، Maven و Composer.",
    bento3Title: "تاریخچه بررسی سرور",
    bento3Desc:
      "رادار در پس‌زمینه هر میرور را بررسی می‌کند و نتیجه هر درخواست را در پایگاه داده ذخیره می‌کند. این صفحه همان رکوردها را نشان می‌دهد.",
    bento3Meta1: "یک مربع برای هر بررسی",
    bento3Meta2: "ذخیره‌سازی محلی بدون ردیابی",
    bento4Title: "متن‌باز و جامعه‌محور",
    bento4Desc:
      "فهرست کامل در فایل ساخت‌یافته mirror.json نگهداری می‌شود و کاربران می‌توانند میرورهای جدید را ثبت، بازبینی و در محیط خود میزبانی کنند.",
    bento4Meta2: "ثبت پیشنهاد جامعه",
    suggestMirror: "پیشنهاد میرور",
    suggestTitle: "پیشنهاد میرور جدید",
    mirrorName: "نام میرور *",
    mirrorUrl: "آدرس میرور *",
    mirrorDesc: "توضیح *",
    mirrorPackages: "پکیج‌ها / مخازن، جدا شده با کاما *",
    yourName: "نام شما (اختیاری)",
    yourEmail: "ایمیل شما (اختیاری)",
    submitSuggestion: "ثبت پیشنهاد",
    suggestionDone: "پیشنهاد با موفقیت ثبت شد.",
    mirrorNamePlaceholder: "مثلا: University of Tehran Mirror",
    mirrorUrlPlaceholder: "https://example.com/mirror",
    mirrorDescPlaceholder: "این میرور چه پکیج‌ها یا سرویس‌هایی را پوشش می‌دهد؟",
    mirrorPackagesPlaceholder: "مثلا: apt, pypi, npm, docker",
    submitterNamePlaceholder: "نامی که برای اعتباردهی نمایش داده شود",
    submitterEmailPlaceholder: "برای پیگیری، نه ارسال پیام تبلیغاتی",
    categoryAll: "همه",
    categoryOperatingSystems: "سیستم‌عامل‌ها",
    categoryContainers: "کانتینرها",
    categoryPackages: "پکیج‌ها",
    allStatuses: "همه وضعیت‌ها",
    iranianMirrors: "ایرانی",
    internationalMirrors: "بین‌المللی",
    onlineOnly: "فقط آنلاین",
    offlineOnly: "فقط آفلاین",
    checkingOnly: "در حال بررسی",
    allPackages: "همه پکیج‌ها",
    mirrorListEyebrow: "فهرست میرورها",
    mirrors: "فهرست میرورها",
    copied: "لینک کپی شد.",
    chartsEyebrow: "وضعیت اتصال",
    chartsTitle: "نمودار ۴ ساعت اخیر اتصال میرورها",
    paymentGateway: "راه‌های حمایت مالی",
    supportText:
      "اگر میراوا برای شما مفید بوده، می‌توانید در نگهداری و توسعه آن حمایت کنید.",
    payBtn: "پرداخت ریالی",
    support: "حمایت",
    community: "جامعه",
    contributors: "مشارکت‌کننده‌ها",
    thanks: "ساخته شده توسط کسانی که به اینترنت آزاد و باز باور دارند.",
    footerDesc:
      "فهرست آزاد و جامعه‌محور میرورهای نرم‌افزاری برای دسترسی سریع و مطمئن به مخازن بسته و ابزارهای توسعه.",
    footerColNav: "مسیرها",
    footerColResources: "منابع",
    footerAdmin: "پنل مدیریت",
    footerManage: "مدیریت میرورها",
    footerText: "© Mirava • متن‌باز • آزادی از مسیر دسترسی • قدرت گرفته شده از",
    searchPlaceholder: "جست‌وجوی میرور...",
    checking: "در حال بررسی",
    online: "آنلاین",
    offline: "آفلاین",
    copyHint: "برای کپی آدرس کلیک کنید",
    empty: "میروری با این فیلترها پیدا نشد.",
    chartSuffix: "وضعیت اتصال میرورهای",
    availability: "درصد دسترسی",
    active: "فعال",
    failed: "قطع",
    last24Hours: "۴ ساعت گذشته",
    uptimeWindow: "پنجره اتصال",
    hourlyOnline: "وصل",
    hourlyOffline: "قطع",
    noHistory: "بررسی‌ها را رادار در پایگاه داده ذخیره می‌کند.",
    currentHour: "بازه جاری",
    featuredMirrors: "میرورهای شاخص",
    chartDataScope: "داده نمودار",
    packagesLabel: "پکیج‌ها",
    mirrorColumn: "میرور",
    statusColumn: "وضعیت",
    recentChecks: "بررسی‌های اخیر",
    liaratrans: "لیارا",
    chartIntro:
      "نمودار بر اساس وضعیت اتصال همین میرورهای شاخص ساخته می‌شود، نه همه لیست.",
    gridEyebrow: "وضعیت اتصال",
    gridTitle: "ده بررسی آخر هر میرور",
    gridSubtitle: "هر مربع یک بررسی ذخیره‌شده است",
    noData: "بدون داده",
    pkgStatus: "وضعیت پکیج‌ها",
    liveStatus: "وضعیت زنده",
    uptimeBar: "نمودار آپتایم",
    sourceOriginal: "منبع اصلی",
    sourceMirrorIr: "میرور ایران",
    sourceMirrorIntl: "میرور بین‌المللی",
    copyUrl: "کپی آدرس",
    viewDetails: "مشاهده جزئیات",
    radarTitle: "رادار میرورها",
    radarSubtitle: "هر مربع یک بررسی از همان میرور است. ده بررسی آخر نشان داده می‌شود.",
    auditEmpty: "هنوز اندازه‌گیری‌ای ثبت نشده.",
    auditOk: "مطابق",
    auditMismatch: "ناهمخوان",
    auditStale: "عقب‌مانده",
    auditMissing: "ندارد",
    auditUnreachable: "بی‌پاسخ",
    auditMirrors: "میرور",
    viewMatrix: "ماتریس ۲۴ ساعته",
    viewKuma: "رادار Uptime Kuma",
    openFullRadar: "مشاهده رادار کامل",
    navMcp: "MCP",
    mcpTitle: "اتصال MCP به ایجنت‌های هوش مصنوعی",
    mcpSubtitle:
      "سرور MCP میراوا ابزارهای بررسی میرور — وضعیت، سرعت و نسخه پکیج‌ها — را مستقیم به ایجنت شما می‌دهد. آدرس زیر را در کلاینت موردنظر ثبت کنید.",
    mcpEndpointLabel: "آدرس سرور MCP",
    mcpHintClaudeCode: "در ترمینال اجرا کنید:",
    mcpHintCodex: "این بلوک را به ~/.codex/config.toml اضافه کنید:",
    mcpHintClaudeDesktop:
      "تنظیمات ← Connectors ← Add custom connector و آدرس را وارد کنید؛ یا در claude_desktop_config.json:",
    mcpHintChatgpt:
      "در تنظیمات، بخش Apps & Connectors (با فعال‌بودن Developer Mode) گزینه Create a custom connector را بزنید و آدرس زیر را ثبت کنید:",
    mcpHintOpencode: "این بلوک را به opencode.json پروژه اضافه کنید:",
  },
  en: {
    documentTitle: "Mirava — Free Mirrors",
    navHome: "Home",
    navChecker: "Inspector",
    navMirrors: "Mirrors",
    navStatus: "Status",
    navRadar: "Radar",
    navDocs: "Docs",
    navAbout: "About",
    navDonate: "Support",
    heroEyebrow: "LIVE PACKAGE INFRASTRUCTURE INDEX",
    heroTitle: "Fast, verifiable access to software mirrors.",
    heroText:
      "A live directory of Iranian software mirrors for faster, more reliable access to packages, repositories, and developer tools.",
    inspectMirror: "Inspect a Mirror",
    browseMirrors: "Browse Directory",
    supportMirava: "Support Mirava",
    heroMetricMirrors: "mirrors indexed",
    heroMetricOnline: "online",
    heroMetricInterval: "15s probe interval",
    copyCmd: "Copy command",
    bentoTitle: "Architecture & Telemetry",
    bentoSubtitle:
      "Engineered for developers and infrastructure teams to locate the fastest reachable package route.",
    bento1Title: "Dual-Layer Browser & Server Probing",
    bento1Desc:
      "Reachability for every mirror and package endpoint is verified directly from your network every 15s. The radar separately compares pinned packages with the official source.",
    bento1Meta1: "15s client-side probe",
    bento1Meta2: "Per-package endpoint verification",
    bento2Title: "Multi-Ecosystem Registry Index",
    bento2Desc:
      "Structured coverage across Linux OS repositories, Docker container registries, and language managers including PyPI, npm, Maven, and Composer.",
    bento3Title: "Server probe history",
    bento3Desc:
      "The radar probes each mirror in the background and stores every result. This page reads those records.",
    bento3Meta1: "One square per probe",
    bento3Meta2: "Zero-tracking local persistence",
    bento4Title: "Open & Community-Governed",
    bento4Desc:
      "Powered by a transparent mirror.json schema. Submit new mirrors, audit availability, or self-host the entire directory.",
    bento4Meta2: "Community submissions",
    suggestMirror: "Suggest Mirror",
    suggestTitle: "Suggest a New Mirror",
    mirrorName: "Mirror Name *",
    mirrorUrl: "Mirror URL *",
    mirrorDesc: "Description *",
    mirrorPackages: "Packages / Repositories, comma-separated *",
    yourName: "Your Name (Optional)",
    yourEmail: "Your Email (Optional)",
    submitSuggestion: "Submit Suggestion",
    suggestionDone: "Suggestion submitted successfully.",
    mirrorNamePlaceholder: "Example: University of Tehran Mirror",
    mirrorUrlPlaceholder: "https://example.com/mirror",
    mirrorDescPlaceholder: "What packages or services does this mirror cover?",
    mirrorPackagesPlaceholder: "e.g., apt, pypi, npm, docker",
    submitterNamePlaceholder: "How should we credit you?",
    submitterEmailPlaceholder: "For follow-up only. No spam.",
    categoryAll: "All",
    categoryOperatingSystems: "Operating Systems",
    categoryContainers: "Containers",
    categoryPackages: "Packages",
    allStatuses: "All statuses",
    iranianMirrors: "Iranian",
    internationalMirrors: "International",
    onlineOnly: "Online only",
    offlineOnly: "Offline only",
    checkingOnly: "Checking",
    allPackages: "All packages",
    mirrorListEyebrow: "Mirror list",
    mirrors: "Mirror Directory",
    copied: "Link copied.",
    chartsEyebrow: "Connectivity",
    chartsTitle: "4-hour mirror connectivity",
    paymentGateway: "Donation Options",
    supportText:
      "If Mirava has been useful to you, you can support its maintenance and development.",
    payBtn: "Rial Donation",
    support: "Support",
    community: "Community",
    contributors: "Contributors",
    thanks: "Built by people who believe in a free and open internet.",
    footerDesc:
      "An open, community-driven software mirror index for reliable access to package repositories and developer tools.",
    footerColNav: "DIRECTORY",
    footerColResources: "RESOURCES",
    footerAdmin: "Admin Console",
    footerManage: "Manage mirrors",
    footerText: "© Mirava • Open Source • Freedom Through Access • Powered by",
    searchPlaceholder: "Search mirrors...",
    checking: "Checking",
    online: "Online",
    offline: "Offline",
    copyHint: "Click to copy URL",
    empty: "No mirrors match these filters.",
    chartSuffix: "mirror connectivity for",
    availability: "availability",
    active: "active",
    failed: "failed",
    last24Hours: "Last 4 hours",
    uptimeWindow: "Connectivity window",
    hourlyOnline: "online",
    hourlyOffline: "offline",
    noHistory: "The radar stores each probe in the database.",
    currentHour: "Current slot",
    featuredMirrors: "Featured mirrors",
    chartDataScope: "Chart data",
    packagesLabel: "Packages",
    mirrorColumn: "Mirror",
    statusColumn: "Status",
    recentChecks: "Recent checks",
    liaratrans: "liara",
    chartIntro:
      "The chart is based on these featured mirrors, not the entire directory.",
    gridEyebrow: "Connectivity",
    gridTitle: "Latest ten checks",
    gridSubtitle: "Each square is one stored check",
    noData: "No data",
    pkgStatus: "Package status",
    liveStatus: "Live status",
    uptimeBar: "Uptime bar",
    sourceOriginal: "Original Source",
    sourceMirrorIr: "Iran Mirror",
    sourceMirrorIntl: "Intl Mirror",
    copyUrl: "Copy URL",
    viewDetails: "View details",
    radarTitle: "Mirror radar",
    radarSubtitle: "Each square is one stored check of that mirror. The latest ten are shown.",
    auditEmpty: "No measurements yet.",
    auditOk: "Match",
    auditMismatch: "Mismatch",
    auditStale: "Stale",
    auditMissing: "Missing",
    auditUnreachable: "No answer",
    auditMirrors: "Mirrors",
    viewMatrix: "24h Matrix",
    viewKuma: "Uptime Kuma Radar",
    openFullRadar: "Open full radar",
    navMcp: "MCP",
    mcpTitle: "Connect AI Agents via MCP",
    mcpSubtitle:
      "The Mirava MCP server exposes mirror probes — status, speed and package versions — directly to your agent. Register the URL below in your client of choice.",
    mcpEndpointLabel: "MCP server URL",
    mcpHintClaudeCode: "Run this in your terminal:",
    mcpHintCodex: "Add this block to ~/.codex/config.toml:",
    mcpHintClaudeDesktop:
      "Settings → Connectors → Add custom connector and paste the URL; or in claude_desktop_config.json:",
    mcpHintChatgpt:
      "In Settings → Apps & Connectors (Developer Mode enabled), choose Create a custom connector and register the URL below:",
    mcpHintOpencode: "Add this block to your project's opencode.json:",
  },
};

const historyStorageKey = "mirava-10m-connectivity-v1";
const AVAILABILITY_MS = 10 * 60 * 1000;
const AVAILABILITY_CELLS = 24;
const AVAILABILITY_KEEP = (24 * 60 * 60 * 1000) / AVAILABILITY_MS;
const featuredMirrorMatchers = [
  "arvancloud.ir/dev/linux-repository",
  "liara.ir/mirrors",
  "repo.iut.ac.ir",
  "mirror.iranserver.com",
  "docker.mobinhost.com",
  "mirror.shatel.ir",
  "runflare.com/mirrors",
  "mirror.afranet.com",
];
let currentLang = localStorage.getItem("mirava-lang") || "fa";
let allMirrors = [];
let histories = {};
let availabilityByURL = {};
let hourlyHistory = loadHourlyHistory();
let checkInProgress = false;
let lastCheckedAt = null;
const expandedMirrors = new Set();
let activeCategory = "all";
let radarFallbackActive = true;

const categoryMatchers = {
  "operating-systems": [
    "alma",
    "alpine",
    "arch",
    "centos",
    "ctan",
    "debian",
    "epel",
    "fedora",
    "freebsd",
    "kali",
    "linux",
    "manjaro",
    "mint",
    "openbsd",
    "opensuse",
    "oracle",
    "raspbian",
    "rhel",
    "rocky",
    "ubuntu",
    "windows",
  ],
  containers: [
    "container",
    "docker",
    "ghcr",
    "image",
    "k8s",
    "kubernetes",
    "mcr",
    "quay",
    "registry",
  ],
  packages: [
    "android",
    "composer",
    "dart",
    "flutter",
    "go",
    "gradle",
    "java",
    "maven",
    "node",
    "npm",
    "nuget",
    "packagist",
    "php",
    "pip",
    "pypi",
    "python",
    "ruby",
    "rust",
    "yarn",
  ],
};

function t(key) {
  return translations[currentLang][key] || key;
}

function normalizePackage(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function mirrorHasPackage(mirror, packageName) {
  if (packageName === "all") return true;
  const target = normalizePackage(packageName);
  const packageNames = [
    ...mirror.packages,
    ...(mirror.packageUrls || []).map((pkg) => pkg.name),
  ];
  return packageNames.some((pkg) => {
    const normalized = normalizePackage(pkg);
    return normalized.includes(target) || target.includes(normalized);
  });
}

function mirrorMatchesCategory(mirror, category) {
  if (category === "all") return true;
  const haystack = [
    mirror.name,
    mirror.description,
    mirror.url,
    ...mirror.packages,
    ...((mirror.packageUrls || []).map((pkg) => `${pkg.name} ${pkg.url}`)),
  ]
    .join(" ")
    .toLowerCase();

  return (categoryMatchers[category] || []).some((matcher) =>
    haystack.includes(matcher),
  );
}

function canonURL(raw) {
  try {
    const u = new URL(String(raw || "").trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return String(raw || "").trim();
    const path = u.pathname.replace(/\/+$/, "");
    return `${u.protocol}//${u.host.toLowerCase()}${path}`;
  } catch {
    return String(raw || "").trim();
  }
}

function checksForURL(url) {
  return availabilityByURL[canonURL(url)] || [];
}

function slotClock(iso) {
  const date = new Date(iso);
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function availabilityTimelines() {
  const rows = [];
  for (const [url, checks] of Object.entries(availabilityByURL)) {
    const series = [...checks]
      .sort((a, b) => new Date(a.checked_at) - new Date(b.checked_at) || (a.id || 0) - (b.id || 0))
      .slice(-10);
    if (!series.length) continue;
    const latest = series[series.length - 1];
    rows.push({
      url,
      name: latest.name || url,
      group: latest.group || "",
      series,
      currentStatus: latest.ok ? "up" : "down",
    });
  }
  rows.sort(
    (a, b) => a.name.localeCompare(b.name) || a.group.localeCompare(b.group) || a.url.localeCompare(b.url),
  );
  return rows;
}

function mirrorSeries(mirror) {
  const urls = [mirror.url];
  (mirror.packageUrls || []).forEach((pkg) => urls.push(pkg.url));
  const seen = new Set();
  const items = [];
  for (const url of urls) {
    for (const check of checksForURL(url)) {
      if (seen.has(check.id)) continue;
      seen.add(check.id);
      items.push(check);
    }
  }
  items.sort(
    (a, b) => new Date(a.checked_at) - new Date(b.checked_at) || (a.id || 0) - (b.id || 0),
  );
  return items.slice(-10);
}

function statusForMirror(mirror) {
  const series = mirrorSeries(mirror);
  if (!series.length) return "checking";
  return series[series.length - 1].ok ? "up" : "down";
}

function getStatus(url) {
  const checks = checksForURL(url);
  if (!checks.length) return "checking";
  return checks[checks.length - 1].ok ? "up" : "down";
}

function statusLabel(status) {
  if (status === "up") return t("online");
  if (status === "down") return t("offline");
  return t("checking");
}

function sourceTypeLabel(sourceType) {
  if (sourceType === "original") return t("sourceOriginal");
  if (sourceType === "mirror-intl") return t("sourceMirrorIntl");
  return t("sourceMirrorIr");
}

function resolvedSourceType(mirror) {
  return mirror.sourceType || "mirror-ir";
}

function getFilteredMirrors() {
  const query = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value;
  const packageName = packageFilter.value;

  return allMirrors.filter((mirror) => {
    const sourceType = resolvedSourceType(mirror);
    const statusMatches =
      status === "all" ||
      (status === "iranian" && sourceType === "mirror-ir") ||
      (status === "international" && sourceType === "mirror-intl") ||
      statusForMirror(mirror) === status;
    const categoryMatches = mirrorMatchesCategory(mirror, activeCategory);
    const packageMatches = mirrorHasPackage(mirror, packageName);
    const queryMatches =
      !query ||
      mirror.name.toLowerCase().includes(query) ||
      mirror.description.toLowerCase().includes(query) ||
      mirror.url.toLowerCase().includes(query) ||
      mirror.packages.some((pkg) => pkg.toLowerCase().includes(query));

    return statusMatches && categoryMatches && packageMatches && queryMatches;
  });
}

function showToast() {
  if (!toast) return;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}

function copyMirrorUrl(url) {
  navigator.clipboard.writeText(url).then(showToast).catch(showToast);
}

function copyDonationCode(code) {
  navigator.clipboard.writeText(code).then(showToast).catch(showToast);
}

function updateSummaryMetrics(filteredMirrors) {
  const dirCount = document.getElementById("directoryCount");
  if (dirCount) {
    dirCount.textContent =
      currentLang === "fa"
        ? `${filteredMirrors.length} / ${allMirrors.length} میرور`
        : `${filteredMirrors.length} / ${allMirrors.length} mirrors`;
  }
  const heroTotal = document.getElementById("heroMirrorCount");
  if (heroTotal) heroTotal.textContent = String(allMirrors.length);

  const heroOnline = document.getElementById("heroOnlineCount");
  if (heroOnline) {
    const upCount = allMirrors.filter((m) => statusForMirror(m) === "up").length;
    const anyChecked = allMirrors.some((m) => statusForMirror(m) !== "checking");
    heroOnline.textContent = anyChecked ? String(upCount) : "—";
  }
}

function renderCards() {
  const mirrors = getFilteredMirrors();
  updateSummaryMetrics(mirrors);
  mirrorContainer.innerHTML = "";

  if (!mirrors.length) {
    mirrorContainer.innerHTML = `<p class="empty-state">${t("empty")}</p>`;
    return;
  }

  mirrors.forEach((mirror) => {
    const status = statusForMirror(mirror);
    const sourceType = resolvedSourceType(mirror);
    const card = document.createElement("article");
    card.className = `mirror-card mirror-card-${status}`;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${mirror.name} - ${t("viewDetails")}`);

    const packageBadges = (mirror.packageUrls && mirror.packageUrls.length
      ? mirror.packageUrls.slice(0, 8).map((pkg) => {
          const s = getStatus(pkg.url);
          return `<button type="button" class="package pkg-${s}" data-package="${escapeAttr(pkg.name)}" title="${pkg.url}">${pkg.name}</button>`;
        })
      : mirror.packages.slice(0, 8).map((pkg) =>
          `<button type="button" class="package pkg-${status}" data-package="${escapeAttr(pkg)}" title="${mirror.url}">${pkg}</button>`,
        )
    ).join("");

    card.innerHTML = `
      <div class="mirror-card-head">
        <h3>${mirror.name}</h3>
        <div class="card-head-badges">
          <button type="button" class="source-tag source-${sourceType}" data-source="${sourceType}">${sourceTypeLabel(sourceType)}</button>
          <button type="button" class="status-pill ${status}" data-status="${status}">${statusLabel(status)}</button>
        </div>
      </div>
      <p class="desc">${mirror.description}</p>
      <div class="packages">
        ${packageBadges}
      </div>
      <div class="card-footer">
        <span class="mirror-link">${mirror.url}</span>
        <button class="copy-url-btn" aria-label="${t("copyUrl")}" title="${t("copyUrl")}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H8V7h11v14Z"/>
          </svg>
        </button>
      </div>
    `;

    card.querySelector(".copy-url-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      copyMirrorUrl(mirror.url);
    });

    card.querySelectorAll(".package").forEach((tag) => {
      tag.addEventListener("click", (event) => {
        event.stopPropagation();
        packageFilter.value = tag.dataset.package;
        renderAll();
        document.querySelector(".controls-section")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    });

    card.querySelector(".source-tag")?.addEventListener("click", (event) => {
      event.stopPropagation();
      statusFilter.value =
        sourceType === "mirror-intl" ? "international" : "iranian";
      renderAll();
    });

    card.querySelector(".status-pill")?.addEventListener("click", (event) => {
      event.stopPropagation();
      statusFilter.value = status;
      renderAll();
    });

    card.addEventListener("click", () => {
      window.location.href = `provider.html?url=${encodeURIComponent(mirror.url)}`;
    });
    card.addEventListener("keydown", (event) => {
      if (
        event.target === card &&
        (event.key === "Enter" || event.key === " ")
      ) {
        event.preventDefault();
        window.location.href = `provider.html?url=${encodeURIComponent(mirror.url)}`;
      }
    });

    mirrorContainer.appendChild(card);
  });
}

function renderPackageOptions() {
  const selected = packageFilter.value || "all";
  const packageNames = [
    ...new Set(
      allMirrors.flatMap((mirror) => [
        ...mirror.packages,
        ...(mirror.packageUrls || []).map((pkg) => pkg.name),
      ]),
    ),
  ].sort((a, b) => a.localeCompare(b));

  packageFilter.innerHTML = `<option value="all">${t("allPackages")}</option>`;
  packageNames.forEach((packageName) => {
    const option = document.createElement("option");
    option.value = packageName;
    option.textContent = packageName;
    packageFilter.appendChild(option);
  });

  packageFilter.value = packageNames.includes(selected) ? selected : "all";
}

function getFeaturedMirrors() {
  const selected = [];

  featuredMirrorMatchers.forEach((matcher) => {
    const found = allMirrors.find((mirror) =>
      mirror.url.toLowerCase().includes(matcher),
    );
    if (found && !selected.some((mirror) => mirror.url === found.url)) {
      selected.push(found);
    }
  });

  return selected.length ? selected : allMirrors.slice(0, 8);
}

function hourKey(date = new Date()) {
  const time = date.getTime();
  return new Date(time - (time % AVAILABILITY_MS)).toISOString();
}

function availabilitySamples(url, limit) {
  const samples = [];
  for (const bucket of hourlyHistory) {
    if (bucket.mirrors && typeof bucket.mirrors[url] === "boolean") {
      samples.push(bucket.mirrors[url]);
    }
  }
  return samples.slice(-limit);
}

function formatHourLabel(isoKey) {
  const date = new Date(isoKey);
  return new Intl.DateTimeFormat(currentLang === "fa" ? "fa-IR" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDateTimeLabel(isoKey) {
  const date = new Date(isoKey);
  return new Intl.DateTimeFormat(currentLang === "fa" ? "fa-IR" : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function escapeAttr(str) {
  return str.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function formatLastChecked() {
  if (!lastCheckedAt) return currentLang === "fa" ? "در حال بررسی…" : "checking…";
  const s = Math.round((Date.now() - lastCheckedAt) / 1000);
  if (s < 10) return currentLang === "fa" ? "همین الان" : "just now";
  if (s < 60) return currentLang === "fa" ? `${s} ثانیه پیش` : `${s}s ago`;
  const m = Math.floor(s / 60);
  return currentLang === "fa" ? `${m} دقیقه پیش` : `${m}m ago`;
}

function loadHourlyHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(historyStorageKey) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHourlyHistory() {
  localStorage.setItem(
    historyStorageKey,
    JSON.stringify(hourlyHistory.slice(-AVAILABILITY_KEEP)),
  );
}

function getHourlyBuckets() {
  const now = Date.now();
  const end = now - (now % AVAILABILITY_MS);
  const buckets = [];

  for (let index = AVAILABILITY_CELLS - 1; index >= 0; index -= 1) {
    const key = new Date(end - index * AVAILABILITY_MS).toISOString();
    const stored = hourlyHistory.find((bucket) => bucket.hour === key);
    buckets.push(
      stored || { hour: key, up: 0, down: 0, samples: 0, mirrors: {} },
    );
  }

  return buckets;
}

function recordHourlySnapshot(results) {
  const key = hourKey();
  const up = results.filter((result) => result.online).length;
  const down = results.length - up;
  const mirrors = Object.fromEntries(
    results.map((result) => [result.url, result.online]),
  );
  const existing = hourlyHistory.find((bucket) => bucket.hour === key);

  if (existing) {
    existing.up = up;
    existing.down = down;
    existing.samples = 1;
    existing.mirrors = mirrors;
  } else {
    hourlyHistory.push({ hour: key, up, down, samples: 1, mirrors });
  }

  const keepFrom = Date.now() - AVAILABILITY_KEEP * AVAILABILITY_MS;
  hourlyHistory = hourlyHistory
    .filter((bucket) => new Date(bucket.hour).getTime() >= keepFrom)
    .sort((a, b) => new Date(a.hour) - new Date(b.hour))
    .slice(-AVAILABILITY_KEEP);

  saveHourlyHistory();
}

function getMirrorUptime(mirrorUrl) {
  const buckets = getHourlyBuckets();
  let up = 0, total = 0;
  buckets.forEach((bucket) => {
    if (bucket.mirrors && typeof bucket.mirrors[mirrorUrl] === "boolean") {
      total++;
      if (bucket.mirrors[mirrorUrl]) up++;
    }
  });
  if (!total) {
    const hist = histories[mirrorUrl] || [];
    if (!hist.length) return null;
    const histUp = hist.filter(Boolean).length;
    return Math.round((histUp / hist.length) * 100);
  }
  return Math.round((up / total) * 100);
}

function renderAccessibilityChart() {
  const container = document.getElementById("accessibilityChart");
  if (!container) return;

  const featuredMirrors = getFeaturedMirrors();

  const rows = featuredMirrors.map((mirror) => {
    const uptime = getMirrorUptime(mirror.url);
    const status = statusForMirror(mirror);
    const recent = availabilitySamples(mirror.url, 12);

    const barColor =
      uptime === null
        ? "rgba(169,185,255,0.2)"
        : uptime >= 80
          ? "var(--green)"
          : uptime >= 50
            ? "#f5a623"
            : "var(--red)";

    const pctText =
      uptime === null ? `<span class="acc-no-data">${t("noData")}</span>` : `${uptime}%`;

    const sparkline = recent.length
      ? recent.map((v) => `<i class="${v ? "up" : "down"}"></i>`).join("")
      : "<i></i>".repeat(8);

    const pkgRows = mirror.packageUrls
      ? mirror.packageUrls
          .map((pkg) => {
            const ps = getStatus(pkg.url);
            return `<span class="acc-pkg pkg-${ps}">${pkg.name}</span>`;
          })
          .join("")
      : "";

    return `
      <div class="acc-row acc-row-${status}">
        <div class="acc-mirror-info">
          <strong>${mirror.name}</strong>
          <small>${mirror.url.replace(/^https?:\/\//, "")}</small>
        </div>
        <div class="acc-bar-wrap" aria-label="${t("uptimeBar")}">
          <div class="acc-bar" style="width:${uptime ?? 0}%;background:${barColor}"></div>
        </div>
        <div class="acc-pct">${pctText}</div>
        <span class="status-pill ${status} acc-pill">${statusLabel(status)}</span>
        <div class="acc-sparkline mini-history" aria-label="${t("recentChecks")}">${sparkline}</div>
        ${pkgRows ? `<div class="acc-pkgs">${pkgRows}</div>` : ""}
      </div>
    `;
  });

  container.innerHTML = rows.join("");
}

function renderCharts() {
  if (!statusChartsContainer) return;

  const buckets = getHourlyBuckets();
  const featuredMirrors = getFeaturedMirrors();
  const scopedBuckets = buckets.map((bucket) => {
    const hasScopedMirrorData =
      bucket.mirrors && Object.keys(bucket.mirrors).length;
    if (!hasScopedMirrorData) return bucket;

    const checks = featuredMirrors
      .map((mirror) => bucket.mirrors[mirror.url])
      .filter((value) => typeof value === "boolean");

    if (!checks.length) return { ...bucket, up: 0, down: 0 };

    const up = checks.filter(Boolean).length;
    return { ...bucket, up, down: checks.length - up };
  });
  const totals = buckets.reduce(
    (summary, bucket) => {
      const scoped =
        scopedBuckets.find((item) => item.hour === bucket.hour) || bucket;
      summary.up += scoped.up;
      summary.down += scoped.down;
      summary.samples += bucket.samples;
      return summary;
    },
    { up: 0, down: 0, samples: 0 },
  );
  const totalChecks = totals.up + totals.down;
  const uptime = totalChecks ? Math.round((totals.up / totalChecks) * 100) : 0;
  const maxChecks = Math.max(
    1,
    ...scopedBuckets.map((bucket) => bucket.up + bucket.down),
  );
  const pointSpan = Math.max(1, scopedBuckets.length - 1);
  const points = scopedBuckets
    .map((bucket, index) => {
      const total = bucket.up + bucket.down;
      const percent = total ? bucket.up / total : 0;
      const x = 18 + index * (644 / pointSpan);
      const y = 152 - percent * 122;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  statusChartsContainer.innerHTML = `
    <article class="featured-monitor">
      <div class="featured-chart">
        <div class="uptime-head">
          <div>
            <span class="eyebrow">${t("last24Hours")}</span>
            <h3>${t("uptimeWindow")}</h3>
            <p>${totals.samples ? t("chartIntro") : t("noHistory")}</p>
          </div>
          <div class="uptime-score">
            <strong>${uptime}%</strong>
            <span>${t("availability")}</span>
          </div>
        </div>

        <div class="timeline-chart" aria-label="${t("chartsTitle")}">
          <svg class="uptime-line" viewBox="0 0 680 180" preserveAspectRatio="none">
            <defs>
              <linearGradient id="uptimeFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="rgba(112, 142, 255, 0.38)" />
                <stop offset="100%" stop-color="rgba(112, 142, 255, 0)" />
              </linearGradient>
            </defs>
            <path class="uptime-area" d="${points} L 662 172 L 18 172 Z"></path>
            <path class="uptime-line-path" d="${points}"></path>
          </svg>

          <div class="hour-bars">
            ${scopedBuckets
              .map((bucket, index) => {
                const total = bucket.up + bucket.down;
                const upHeight = total
                  ? Math.max(4, (bucket.up / maxChecks) * 100)
                  : 2;
                const downHeight = total
                  ? Math.max(2, (bucket.down / maxChecks) * 100)
                  : 2;
                const isCurrent = index === buckets.length - 1;

                return `
                <div class="hour-slot ${isCurrent ? "current" : ""}" title="${formatHourLabel(bucket.hour)} · ${bucket.up} ${t("hourlyOnline")} / ${bucket.down} ${t("hourlyOffline")}">
                  <span class="down-bar" style="height:${downHeight}%"></span>
                  <span class="up-bar" style="height:${upHeight}%"></span>
                  <small>${new Date(bucket.hour).getMinutes() === 0 || isCurrent ? formatHourLabel(bucket.hour) : ""}</small>
                </div>
              `;
              })
              .join("")}
          </div>
        </div>

        <div class="chart-legend">
          <span><i class="legend-dot up"></i>${totals.up} ${t("hourlyOnline")}</span>
          <span><i class="legend-dot down"></i>${totals.down} ${t("hourlyOffline")}</span>
          <span class="current-hour">${t("currentHour")}: ${formatHourLabel(buckets[buckets.length - 1].hour)}</span>
        </div>
      </div>

      <div class="featured-table-wrap">
        <div class="featured-table-head">
          <span class="eyebrow">${t("chartDataScope")}</span>
          <h3>${t("featuredMirrors")}</h3>
        </div>
        <div class="featured-table">
          ${featuredMirrors
            .map((mirror) => {
              const status = statusForMirror(mirror);
              const recent = availabilitySamples(mirror.url, 10);

              return `
                <div class="featured-row ${status}">
                  <div class="featured-main">
                    <strong>${mirror.name}</strong>
                    <small>${mirror.url.replace(/^https?:\/\//, "")}</small>
                  </div>
                  <span class="status-pill ${status}">${statusLabel(status)}</span>
                  <div class="mini-history" aria-label="${t("recentChecks")}">
                    ${
                      recent.length
                        ? recent
                            .map(
                              (item) =>
                                `<i class="${item ? "up" : "down"}"></i>`,
                            )
                            .join("")
                        : "<i></i><i></i><i></i><i></i><i></i>"
                    }
                  </div>
                  <div class="featured-packages" aria-label="${t("packagesLabel")}">
                    ${mirror.packages
                      .slice(0, 4)
                      .map((pkg) => `<span>${pkg}</span>`)
                      .join("")}
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    </article>
  `;
}

function renderStatusGrid() {
  const container = document.getElementById("statusGrid");
  if (!container) return;

  const timelines = availabilityTimelines();

  if (!timelines.length) {
    container.innerHTML = `<p class="empty-state">${t("noHistory")}</p>`;
    return;
  }

  const mirrorStats = timelines.map((row) => {
    const upCount = row.series.filter((check) => check.ok).length;
    const pct = Math.round((upCount / row.series.length) * 100);
    return { ...row, pct };
  });

  const onlineCount  = mirrorStats.filter((s) => s.currentStatus === "up").length;
  const offlineCount = mirrorStats.filter((s) => s.currentStatus === "down").length;
  const knownPcts    = mirrorStats.filter((s) => s.pct !== null).map((s) => s.pct);
  const avgUptime    = knownPcts.length
    ? Math.round(knownPcts.reduce((a, b) => a + b, 0) / knownPcts.length)
    : null;

  const headlineClass = avgUptime === null || avgUptime >= 80 ? "sg-hl-ok"
    : avgUptime >= 50 ? "sg-hl-warn" : "sg-hl-crit";
  const headlineText =
    avgUptime === null || avgUptime >= 80
      ? (currentLang === "fa" ? "همه سیستم‌ها عملیاتی" : "All systems operational")
      : avgUptime >= 50
      ? (currentLang === "fa" ? "اختلال جزئی در برخی میرورها" : "Partial degradation detected")
      : (currentLang === "fa" ? "اختلال گسترده شناسایی شد" : "Major outage detected");

  const rows = mirrorStats
    .map(({ url, name, group, series, pct, currentStatus }) => {
      const pctClass = pct >= 80 ? "sg-good" : pct >= 50 ? "sg-mid" : "sg-bad";
      const host = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
      const cells = series
        .map((check, i) => {
          const isCurrent = i === series.length - 1;
          const state = check.ok ? "up" : "down";
          const statusWord = state === "up" ? t("online") : t("offline");
          const when = formatDateTimeLabel(check.checked_at);
          const tip = escapeAttr([name, when, statusWord, state].join("\x01"));
          return `<div class="sg-slot">
            <div class="sg-cell sg-${state}${isCurrent ? " sg-current" : ""}" data-tip="${tip}"></div>
            <span class="sg-slot-time">${slotClock(check.checked_at)}</span>
          </div>`;
        })
        .join("");

      return `
        <div class="sg-row-wrap">
          <div class="sg-row" data-url="${escapeAttr(url)}">
            <div class="sg-label">
              <span class="sg-name">${name}${group ? ` · ${group}` : ""}</span>
              <span class="sg-url">${host}</span>
            </div>
            <div class="sg-live ${currentStatus}"></div>
            <div class="sg-cells">${cells}</div>
            <div class="sg-pct ${pctClass}">${pct}%</div>
            <div></div>
          </div>
        </div>`;
    })
    .join("");

  container.innerHTML = `
    <div class="sg-headline ${headlineClass}">
      <span class="sg-hl-dot"></span>
      <span class="sg-hl-text">${headlineText}</span>
      <span class="sg-hl-time">${currentLang === "fa" ? "آخرین بررسی" : "checked"} ${formatLastChecked()}</span>
    </div>

    <div class="sg-summary">
      <div class="sg-sum-item">
        <span class="sg-sum-num sg-good">${onlineCount}</span>
        <span class="sg-sum-lbl">${t("online")}</span>
      </div>
      <div class="sg-sum-sep"></div>
      <div class="sg-sum-item">
        <span class="sg-sum-num sg-bad">${offlineCount}</span>
        <span class="sg-sum-lbl">${t("offline")}</span>
      </div>
      <div class="sg-sum-sep"></div>
      <div class="sg-sum-item">
        <span class="sg-sum-num">${avgUptime !== null ? avgUptime + "%" : "—"}</span>
        <span class="sg-sum-lbl">${t("availability")}</span>
      </div>
      <div class="sg-sum-sep"></div>
      <div class="sg-sum-item">
        <span class="sg-sum-num">${timelines.length}</span>
        <span class="sg-sum-lbl">${currentLang === "fa" ? "میرور" : "mirrors"}</span>
      </div>
    </div>

    <div class="sg-wrap">
      <div class="sg-head">
        <div class="sg-label-ph"></div>
        <div></div>
        <div class="sg-hour-labels"></div>
        <div class="sg-pct-head">${t("availability")}</div>
        <div></div>
      </div>
      ${rows}
    </div>

    <div class="sg-legend">
      <span class="sg-legend-item"><i class="sg-dot sg-up"></i>${t("online")}</span>
      <span class="sg-legend-item"><i class="sg-dot sg-down"></i>${t("offline")}</span>
      <span class="sg-legend-pkg">${t("gridSubtitle")}</span>
    </div>
    <div id="sgTooltip" class="sg-tooltip" hidden></div>
  `;

  // Rich hover tooltip using HTML
  const tip = container.querySelector("#sgTooltip");
  container.addEventListener("mousemove", (e) => {
    const cell = e.target.closest(".sg-cell");
    if (!cell || !cell.dataset.tip) { tip.hidden = true; return; }
    const [name, dateStr, statusStr, state] = cell.dataset.tip.split("\x01");
    tip.innerHTML = `
      <div class="sg-tip-name">${name}</div>
      <div class="sg-tip-time">${dateStr}</div>
      <div class="sg-tip-status sg-tip-${state}"><span class="sg-tip-dot"></span>${statusStr}</div>`;
    tip.hidden = false;
    const rect = container.getBoundingClientRect();
    let x = e.clientX - rect.left + 14;
    let y = e.clientY - rect.top - 80;
    if (x + 240 > rect.width) x = e.clientX - rect.left - 240;
    if (y < 4) y = e.clientY - rect.top + 20;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  });
  container.addEventListener("mouseleave", () => { tip.hidden = true; });

  // Expand/collapse row to show per-package status
  container.querySelectorAll(".sg-row-clickable").forEach((row) => {
    const toggle = () => {
      const url   = row.dataset.url;
      const wrap  = row.closest(".sg-row-wrap");
      const panel = wrap && wrap.querySelector(".sg-pkg-panel");
      const chev  = row.querySelector(".sg-chevron");
      if (!panel) return;
      const open = expandedMirrors.has(url);
      if (open) {
        expandedMirrors.delete(url);
        panel.classList.add("sg-hidden");
        wrap.classList.remove("sg-row-open");
        chev && chev.classList.remove("open");
      } else {
        expandedMirrors.add(url);
        panel.classList.remove("sg-hidden");
        wrap.classList.add("sg-row-open");
        chev && chev.classList.add("open");
      }
    };
    row.addEventListener("click", toggle);
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });
}

function renderAll() {
  renderCards();
  if (radarFallbackActive) renderStatusGrid();
}

function initRadarFallback() {
  radarFallbackActive = true;
  const fallback = document.getElementById("statusGrid");
  if (fallback) fallback.removeAttribute("hidden");
  renderStatusGrid();
}

async function loadAuditSummary() {
  const box = document.getElementById("auditSummary");
  if (!box) return;
  const empty = `<p class="audit-summary-empty">${t("auditEmpty")}</p>`;
  try {
    const response = await fetch((window.MIRAVA_API_BASE || "") + "/api/radar/summary.json", { cache: "no-store" });
    if (!response.ok) throw new Error("radar");
    const data = await response.json();
    const counts = data.counts || {};
    const mirrors = (data.groups || []).reduce(
      (n, group) => n + (group.mirrors ? group.mirrors.length : 0),
      0,
    );
    const total =
      (counts.ok || 0) +
      (counts.mismatch || 0) +
      (counts.stale || 0) +
      (counts.missing || 0) +
      (counts.unreachable || 0) +
      (counts.error || 0);
    if (!mirrors && !total) {
      box.innerHTML = empty;
      return;
    }
    const pill = (key, n, tone) =>
      `<span class="audit-pill audit-pill-${tone}"><b>${n}</b> ${t(key)}</span>`;
    box.innerHTML =
      pill("auditMirrors", mirrors, "live") +
      pill("auditOk", counts.ok || 0, "ok") +
      pill("auditMismatch", counts.mismatch || 0, "bad") +
      pill("auditStale", counts.stale || 0, "warn") +
      pill("auditMissing", counts.missing || 0, "miss") +
      pill("auditUnreachable", counts.unreachable || 0, "down");
  } catch {
    box.innerHTML = empty;
  }
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "fa" ? "rtl" : "ltr";
  document.title = t("documentTitle");
  langToggle.textContent = currentLang === "fa" ? "EN" : "FA";
  searchInput.placeholder = t("searchPlaceholder");
  document.getElementById("mirrorName").placeholder = t("mirrorNamePlaceholder");
  document.getElementById("mirrorUrl").placeholder = t("mirrorUrlPlaceholder");
  document.getElementById("mirrorDesc").placeholder = t("mirrorDescPlaceholder");
  document.getElementById("mirrorPackages").placeholder = t("mirrorPackagesPlaceholder");
  document.getElementById("submitterName").placeholder = t("submitterNamePlaceholder");
  document.getElementById("submitterEmail").placeholder = t("submitterEmailPlaceholder");

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    element.textContent = t(key);
  });

  const currentStatus = statusFilter.value;
  statusFilter.value = currentStatus;

  renderPackageOptions();
  renderAll();
  loadAuditSummary();
  window.dispatchEvent(
    new CustomEvent("mirava-lang-change", { detail: { lang: currentLang } }),
  );
}

function debounce(func, wait) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

function applyAvailability(checks) {
  const byURL = {};
  let newest = 0;
  for (const check of checks || []) {
    const key = canonURL(check.url);
    if (!byURL[key]) byURL[key] = [];
    byURL[key].push(check);
    const at = new Date(check.checked_at).getTime();
    if (at > newest) newest = at;
  }
  for (const list of Object.values(byURL)) {
    list.sort(
      (a, b) => new Date(a.checked_at) - new Date(b.checked_at) || (a.id || 0) - (b.id || 0),
    );
  }
  availabilityByURL = byURL;
  if (newest) lastCheckedAt = newest;
}

async function loadAvailability() {
  if (checkInProgress) return;
  checkInProgress = true;
  try {
    const response = await fetch((window.MIRAVA_API_BASE || "") + "/api/v1/availability", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      applyAvailability(data.checks);
      renderAll();
    }
  } catch {
    /* the grid keeps the last server snapshot */
  } finally {
    checkInProgress = false;
  }
}

async function loadMirrors() {
  try {
    const response = await fetch((window.MIRAVA_API_BASE || "") + "/mirror.json");
    const data = await response.json();
    const approvedMirrors = JSON.parse(
      localStorage.getItem("approvedMirrors") || "[]",
    );
    allMirrors = [
      ...(data.official_iran_mirrors || []),
      ...(data.global_mirrors || []),
      ...approvedMirrors,
    ];
    renderPackageOptions();
    applyLanguage();
    initRadarFallback();
    loadAvailability();
    setInterval(loadAvailability, 15000);
  } catch {
    mirrorContainer.innerHTML = `<p class="empty-state">${t("empty")}</p>`;
  }
}

window.displayMirrors = (mirrors) => {
  allMirrors = mirrors;
  renderPackageOptions();
  renderAll();
};

/* -----------------------------
   CONTRIBUTORS (STATIC LIST)
--------------------------------*/
const contributors = [
  "ArmanTaheriGhaleTaki",
  "geedook",
  "maede-ps",
  "javadghane",
  "mohammadhasananisi",
  "jarqvi",
  "amirparsadd",
  "vesal-j",
  "msnp1381",
  "sinaaboutalebi",
  "ehsannarmani",
  "erfuuan",
  "linuxmaster14",
  "imdanieldev",
  "mrarianet",
  "hesam-init",
  "aliinreallife",
  "alireza5969",
  "sirwanveisi",
  "alialmasi",
  "alitavaliee",
  "ohmydevops",
  "amirabbas-gh"
];

const contributorsContainer = document.getElementById("contributors");

if (contributorsContainer) {
  contributors.forEach((username) => {
    const a = document.createElement("a");
    a.href = `https://github.com/${username}`;
    a.target = "_blank";
    a.rel = "noopener";

    // Local default image as data URI (no internet needed)
    const defaultAvatar = `/images/${username}.webp`;

    const img = document.createElement("img");
    img.src = defaultAvatar;
    img.alt = username;
    img.title = username;
    img.referrerPolicy = "no-referrer";
    img.onerror = function () {
      this.remove();
      const span = document.createElement("span");
      span.className = "mono";
      span.style.fontSize = "0.7rem";
      span.style.color = "var(--text-secondary)";
      span.textContent = username.slice(0, 2).toUpperCase();
      a.appendChild(span);
    };

    a.appendChild(img);
    contributorsContainer.appendChild(a);
  });
}

searchInput.addEventListener("input", debounce(renderCards, 180));
statusFilter.addEventListener("change", renderAll);
packageFilter.addEventListener("change", renderAll);
categoryTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeCategory = tab.dataset.category || "all";
    categoryTabs.forEach((item) => {
      item.classList.toggle("active", item === tab);
    });
    renderAll();
  });
});
document.querySelectorAll(".crypto-list div").forEach((row) => {
  row.addEventListener("click", () => {
    const code = row.querySelector("code");
    if (code) copyDonationCode(code.textContent.trim());
  });
});
langToggle.addEventListener("click", () => {
  currentLang = currentLang === "fa" ? "en" : "fa";
  localStorage.setItem("mirava-lang", currentLang);
  applyLanguage();
});

function initInPageNav() {
  const supportSection = document.getElementById("support");
  if (!supportSection) return;

  const homeLink = document.querySelector('.site-nav a[href="index.html"]');
  const supportNavLink = document.querySelector('.site-nav a[href="#support"]');
  const supportLinks = document.querySelectorAll('a[href="#support"]');

  function getTopbarOffset() {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue("--topbar-offset")
      .trim();
    return parseInt(raw, 10) || 56;
  }

  function setNavActive(section) {
    if (homeLink) {
      if (section === "support") {
        homeLink.removeAttribute("aria-current");
      } else {
        homeLink.setAttribute("aria-current", "page");
      }
    }
    if (supportNavLink) {
      if (section === "support") {
        supportNavLink.setAttribute("aria-current", "location");
      } else {
        supportNavLink.removeAttribute("aria-current");
      }
    }
  }

  function scrollToSupport(updateHash = true) {
    supportSection.scrollIntoView({ behavior: "smooth", block: "start" });
    if (updateHash) {
      history.replaceState(null, "", "#support");
    }
    setNavActive("support");
  }

  let navScrollLock = false;

  function updateNavFromScroll() {
    if (navScrollLock) return;

    const offset = getTopbarOffset();
    const rect = supportSection.getBoundingClientRect();
    const inSupport = rect.top <= offset + 24 && rect.bottom > offset + 24;
    setNavActive(inSupport ? "support" : "home");

    if (!inSupport && location.hash === "#support") {
      history.replaceState(null, "", `${location.pathname}${location.search}`);
    }
  }

  supportLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navScrollLock = true;
      scrollToSupport();
      link.blur();
      setTimeout(() => {
        navScrollLock = false;
        updateNavFromScroll();
      }, 700);
    });
  });

  window.addEventListener("scroll", updateNavFromScroll, { passive: true });
  updateNavFromScroll();

  if (location.hash === "#support") {
    requestAnimationFrame(() => scrollToSupport(false));
  }
}

function initScrollReveal() {
  const nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof IntersectionObserver === "undefined"
  ) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -24px 0px" },
  );

  nodes.forEach((node) => observer.observe(node));
}

initScrollReveal();
initInPageNav();
loadMirrors();
