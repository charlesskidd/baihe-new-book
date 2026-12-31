(function () {
  "use strict";
  var base = "https://charlesskidd.github.io/baihe-gacha/";
  var missing = new Set(["jj-10677484", "jj-10703149", "jj-10715474", "jj-10726595", "jj-10775754", "jj-11043122", "jj-11096514", "jj-11189399", "jj-11189525", "jj-3210921", "jj-5357838", "jj-5979807", "jj-6139453", "jj-6225948", "jj-684643", "jj-7687397", "jj-7891621", "jj-8017210", "jj-8796424", "jj-9040201", "jj-9169732", "jj-9199129", "jj-9206159", "jj-9781688"]);
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  window.baiheReaderLink = function (url) {
    var m = /^https?:\/\/(?:[a-z0-9-]+\.)*jjwxc\.net\/(?:book2\/|onebook\.php\?novelid=)(\d+)/i.exec(String(url || ""));
    return m ? "https://m.jjwxc.net/book2/" + m[1] + "/1" : url;
  };
  window.baiheDiscoveryActions = function (b) {
    var id = String(b.id == null ? "" : b.id);
    var url = String(b.u || "");
    var jj = /jjwxc\.net\/(?:book2\/|onebook\.php\?novelid=)(\d+)/i.exec(url);
    var twin = "";
    var custom = String(b.sy || b.one || b.t || "").trim().slice(0, 1000);
    if (id && missing.has(id)) {
      if (custom) twin = "kembaran.html?custom=" + encodeURIComponent(custom);
    } else if (jj) {
      twin = "kembaran.html?id=jj:" + jj[1];
    } else if (/^jj-\d+$/.test(id)) {
      twin = "kembaran.html?id=jj:" + id.slice(3);
    } else if (id && id.indexOf("jj-") !== 0) {
      twin = "kembaran.html?id=52:" + encodeURIComponent(id);
    } else if (custom) {
      twin = "kembaran.html?custom=" + encodeURIComponent(custom);
    }
    var q = String(b.a == null ? "" : b.a).replace(/\s+/g, " ").trim();
    if (/^(tidak tercatat|penulis tidak tercatat|penulis tidak diketahui|anonim|anonymous|unknown|-|—)$/i.test(q)) q = "";
    var m = q.match(/[（(]([^()（）]*[\u3400-\u9fff][^()（）]*)[)）]/);
    if (m) q = m[1].replace(/\s+/g, "");
    else {
      var dup = q.match(/^(.*?)\s*[（(]([^()（）]+)[)）]\s*$/);
      if (dup && dup[1].toLowerCase() === dup[2].toLowerCase()) q = dup[1].trim();
    }
    function link(cls, href, label) {
      return '<a class="gy-btn alt ' + cls + '" href="' + esc(base + href) + '" target="_blank" rel="noopener noreferrer">' + label + "</a>";
    }
    return (twin ? link("md-kembaran", twin, "Cari Kembaran ↗") : "") +
      (q ? link("md-atlas-btn", "penulis.html?q=" + encodeURIComponent(q) + "&exact=1", "Atlas Penulis ↗") : "");
  };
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
