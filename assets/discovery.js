(function () {
  "use strict";
  window.baiheReaderLink = function (url) {
    var m = /^https?:\/\/(?:[a-z0-9-]+\.)*jjwxc\.net\/(?:book2\/|onebook\.php\?novelid=)(\d+)/i.exec(String(url || ""));
    return m ? "https://m.jjwxc.net/book2/" + m[1] + "/1" : url;
  };
  var st = document.createElement("style");
  st.textContent = ".mh-links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.mh-links .mh-btn{width:100%;min-width:0;box-sizing:border-box;font-family:inherit;cursor:pointer;padding:5px 3px;white-space:normal}";
  document.head.appendChild(st);
})();

(function () {
  "use strict";
  document.addEventListener("click", async function (e) {
    var b = e.target.closest && e.target.closest("[data-mh-copy]");
    if (!b) return;
    var url = b.getAttribute("data-mh-copy"), ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; }
    catch (err) {
      var ta = document.createElement("textarea");
      ta.value = url; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (ignored) {}
      ta.remove();
    }
    var t = document.getElementById("mh-copy-toast");
    if (!t) {
      t = document.createElement("div"); t.id = "mh-copy-toast";
      t.setAttribute("role", "status");
      t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000;padding:10px 16px;border-radius:999px;background:#0095f6;color:#000;font:600 14px/1.4 sans-serif;pointer-events:none";
      document.body.appendChild(t);
    }
    t.textContent = ok ? "Tautan disalin" : "Gagal menyalin tautan";
    t.hidden = false;
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.hidden = true; }, 2200);
  });
})();
