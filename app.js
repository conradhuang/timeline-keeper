const STORAGE_KEY = "color-scheme";
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const themeToggleBtn = document.getElementById("theme-toggle");

function getSystemScheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredScheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function applyScheme(stored) {
  if (colorSchemeMeta) {
    colorSchemeMeta.content = stored ?? "light dark";
  }
}

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const currentRendered = getStoredScheme() ?? getSystemScheme();
    const target = currentRendered === "dark" ? "light" : "dark";
    const systemScheme = getSystemScheme();

    if (target === systemScheme) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage restrictions
      }
      applyScheme(null);
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {
        // Ignore storage restrictions
      }
      applyScheme(target);
    }
  });
}

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    applyScheme(getStoredScheme());
  }
});

// Share / copy page link button
const copyBtn = document.getElementById("copy-page-url");
const copyFeedback = document.getElementById("copy-feedback");

if (copyBtn && copyFeedback) {
  copyBtn.addEventListener("click", async () => {
    const url = window.location.href.split("#")[0];
    try {
      await navigator.clipboard.writeText(url);
      copyFeedback.textContent = `✓ 已複製本頁網址：${url}`;
    } catch {
      copyFeedback.textContent = `本頁網址：${url}`;
    }
  });
}

// Automatically keep the direct APK download button & version badges synced to the latest public Release
const LATEST_RELEASE_API = "https://api.github.com/repos/conradhuang/timeline-keeper/releases/latest";

async function syncLatestApkDownload() {
  const downloadLink = document.getElementById("direct-apk-download");
  const downloadLabel = document.getElementById("download-btn-label");
  if (!downloadLink) return;

  try {
    const res = await fetch(LATEST_RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!res.ok) return;
    const release = await res.json();
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const apk =
      assets.find((a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk") && a.name.toLowerCase().includes("release")) ||
      assets.find((a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk"));

    if (!apk || !apk.browser_download_url) return;

    downloadLink.href = apk.browser_download_url;
    const tag = typeof release.tag_name === "string" ? release.tag_name : "";
    const sizeMb = typeof apk.size === "number" && apk.size > 0 ? `・${(apk.size / (1024 * 1024)).toFixed(1)} MB` : "";

    if (tag && downloadLabel) {
      downloadLabel.textContent = `免費下載最新版 APK（${tag}${sizeMb}）`;
    }
    if (tag) {
      document.querySelectorAll(".version-pill, .mock-pill").forEach((el) => {
        el.textContent = tag;
      });
    }
  } catch {
    // Keep static direct APK fallback URL silently
  }
}

syncLatestApkDownload();
