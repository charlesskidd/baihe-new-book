(function () {
  "use strict";
  var key = "baihe-new-book-theme";
  var root = document.documentElement;
  function apply(theme) {
    var dark = theme === "dark";
    root.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#000000" : "#FFFFFF");
    var button = document.getElementById("ig-theme-toggle");
    if (button) {
      var label = dark ? "Aktifkan mode terang" : "Aktifkan mode gelap";
      button.setAttribute("aria-label", label);
      button.setAttribute("aria-pressed", dark ? "true" : "false");
      button.setAttribute("title", label);
      button.querySelector(".ig-label").textContent = dark ? "Terang" : "Gelap";
    }
  }
  apply(root.getAttribute("data-theme"));
  document.getElementById("ig-theme-toggle").addEventListener("click", function () {
    var theme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(theme);
    try { localStorage.setItem(key, theme); } catch (e) {}
  });
  window.addEventListener("storage", function (e) {
    if (e.key === key || e.key === null) apply(e.newValue === "dark" ? "dark" : "light");
  });
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    try { apply(localStorage.getItem(key)); } catch (err) {}
  });
})();
