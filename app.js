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
