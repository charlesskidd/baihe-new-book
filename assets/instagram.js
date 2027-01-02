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


(function () {
  "use strict";
  var form = document.getElementById("ig-form");
  var query = document.getElementById("ig-query");
  if (!form || !query) return;
  var PENDING = "baihe-new-book-cari";
  function pageInput() {
    var list = document.querySelectorAll('#q, .gy-wrap input[type="search"], .gy-wrap input.gy-input');
    for (var i = 0; i < list.length; i++) {
      if (list[i] !== query && !list[i].disabled) return list[i];
    }
    return null;
  }
  function setValue(input, value) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function reveal(input) {
    var head = document.querySelector(".ig-top");
    var hh = head ? head.getBoundingClientRect().height : 0;
    var top = input.getBoundingClientRect().top;
    if (top < hh + 8 || top > window.innerHeight - 100) {
      window.scrollTo({ top: Math.max(0, top + window.scrollY - hh - 16), behavior: "auto" });
    }
  }
  function run(value, focus) {
    var input = pageInput();
    if (!input) return false;
    setValue(input, value);
    if (focus) reveal(input);
    return true;
  }
  query.addEventListener("input", function () { run(query.value, false); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (run(query.value, true)) { query.blur(); return; }
    try { sessionStorage.setItem(PENDING, query.value); } catch (err) {}
    location.href = "minguo.html";
  });
  document.addEventListener("input", function (e) {
    if (e.target !== query && e.target === pageInput()) query.value = e.target.value;
  });
  var pending = null;
  try { pending = sessionStorage.getItem(PENDING); } catch (e) {}
  if (pending !== null) {
    try { sessionStorage.removeItem(PENDING); } catch (e) {}
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (pageInput()) {
        clearInterval(timer);
        query.value = pending;
        run(pending, true);
      } else if (tries > 50) clearInterval(timer);
    }, 100);
  }
})();

/* Sesuaikan posisi pencarian dengan tinggi header */
(function () {
  function init() {
    var header = document.querySelector(".ig-top");
    if (!header) {
      var tries = 0;
      var timer = setInterval(function () {
        header = document.querySelector(".ig-top");
        if (header || ++tries > 40) { clearInterval(timer); if (header) start(); }
      }, 100);
      return;
    }
    start();
    function start() {
      function update() {
        var h = header.getBoundingClientRect().height;
        if (h > 0) {
          var value = Math.floor(h) + "px";
          if (document.documentElement.style.getPropertyValue("--fix-header-height") !== value)
            document.documentElement.style.setProperty("--fix-header-height", value);
        }
      }
      update();
      if (window.ResizeObserver) new ResizeObserver(update).observe(header);
      window.addEventListener("resize", update);
      window.addEventListener("load", update);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
