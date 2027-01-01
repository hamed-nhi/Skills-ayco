/* Reusable Dark/Light theme toggle (Dark default, persisted in localStorage) */
(function () {
  var STORAGE_KEY = "gpc-learning-theme";

  function applyTheme(theme) {
    if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  var saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (e) {}
  applyTheme(saved === "light" ? "light" : "dark");

  document.addEventListener("DOMContentLoaded", function () {
    var topbar = document.querySelector(".topbar");
    if (!topbar || topbar.querySelector(".theme-toggle")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-toggle";

    function syncLabel() {
      btn.textContent = currentTheme() === "dark" ? "☀️ حالت روشن" : "🌙 حالت تاریک";
      btn.setAttribute("aria-label", currentTheme() === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تاریک");
    }

    btn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {}
      syncLabel();
    });

    syncLabel();
    topbar.appendChild(btn);
  });
})();
