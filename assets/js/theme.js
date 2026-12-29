// Set the page colors before loading the stylesheets, including on deep links.
(() => {
  const key = "portfolio-theme";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let choice;
  let toggle;
  try { choice = localStorage.getItem(key); } catch { /* Storage is optional. */ }

  function applyTheme() {
    const dark = choice ? choice === "dark" : system.matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
    }
  }

  applyTheme();
  system.addEventListener("change", applyTheme);
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) {
      choice = event.newValue;
      applyTheme();
    }
  });
  document.addEventListener("DOMContentLoaded", () => {
    toggle = document.getElementById("theme-toggle");
    if (!toggle) return;
    applyTheme();
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      choice = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme();
      try { localStorage.setItem(key, choice); } catch { /* Keep this page's choice. */ }
    });
  });
})();
