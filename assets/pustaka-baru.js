/* Pratinjau pustaka baru — memakai markup & kelas sampul asli Baihe 52shuku (sampul.js). */
(function () {
  "use strict";
  var P = window.PREVIEW || {};
  var PALETTE = [
    ["var(--cover-1)", "var(--cover-1-end)"], ["var(--cover-2)", "var(--cover-2-end)"], ["var(--cover-3)", "var(--cover-3-end)"], ["var(--cover-4)", "var(--cover-4-end)"], ["var(--cover-5)", "var(--cover-5-end)"],
    ["var(--cover-6)", "var(--cover-6-end)"], ["var(--cover-7)", "var(--cover-7-end)"], ["var(--cover-8)", "var(--cover-8-end)"], ["var(--cover-9)", "var(--cover-9-end)"], ["var(--cover-10)", "var(--cover-10-end)"]
  ];
  function synHTML(t) {
    t = String(t || "").replace(/\r/g, "").trim();
    var parts = t.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length <= 1 && t.length > 320) {
      var sents = t.match(/[^.!?…]+[.!?…]+["”’)]*\s*|[^.!?…]+$/g) || [t], cur = "";
      parts = [];
      sents.forEach(function (s) { cur += s; if (cur.length >= 260) { parts.push(cur.trim()); cur = ""; } });
      cur = cur.trim();
      if (cur) { if (parts.length && cur.length < 80) parts[parts.length - 1] += " " + cur; else parts.push(cur); }
    }
    return parts.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n) { return Number(n || 0).toLocaleString("id-ID"); }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function colorOf(b) { return PALETTE[hash(b.id) % PALETTE.length]; }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function origLine(b) { return esc(b.o) + (b.py ? ' · <span class="bk-py">' + esc(b.py) + "</span>" : ""); }
  function sizeLabel(b) {
    if (b.jj) {
      if (b.ch) return b.ch;
      if (b.w) return fmt(b.w) + " kata";
      return "Belum terbit";
    }
    if (b.src && b.w) return fmt(b.w) + " kata";
    return b.p ? fmt(b.p) + " hal." : (b.ch ? String(b.ch) : "");
  }
  var BOOKS = P.books || [];
  var RECS = P.recs || [];
  RECS.forEach(function (b, i) { b._n = i + 1; b.rec = true; b._blob = norm([b.t, b.o, b.py, b.a, b.g, (b.tg || []).join(" "), b.sy].join(" ")); });
  BOOKS.forEach(function (b, i) { b._n = i + 1; b._blob = norm([b.t, b.o, b.py, b.a, b.g, (b.tg || []).join(" "), b.sy].join(" ")); });
  var JJ = P.jj || [];
  JJ.forEach(function (b, i) { b._n = i + 1; });
  var EXTRA = P.extra || [];
  EXTRA.forEach(function (b, i) { b._n = i + 1; b._blob = norm([b.t, b.o, b.py, b.a, b.g, (b.tg || []).join(" "), b.sy, b.note, b.gl].join(" ")); });
  var EVIEW = [];
  var S = { q: "", chip: "ALL", page: 1 };
  var VIEW = [];
  var app = document.getElementById("app");
  var grouped = P.kind === "minguo" || P.kind === "permata" || P.kind === "penulis";

  function coverHtml(b, key) {
    var c = colorOf(b), size = sizeLabel(b), marks = "";
    if (b.jj) marks += '<span class="bk-mk bk-jj">JJWXC</span>';
    if (b.gl) marks += '<span class="bk-mk bk-grp">' + esc(b.gl) + "</span>";
    if (b.f) marks += '<span class="bk-mk" title="Favorit Baihe Link · Sudah Dibaca">★</span>';
    if ((P.kind === "luo" || P.kind === "penulis" || P.kind === "permata") && !b.jj && !b.f && !b.rec) marks += '<span class="bk-mk bk-unread">Belum dibaca</span>';
    return '<div class="bk-cell" style="--c1:' + c[0] + ';--c2:' + c[1] + '">' +
      '<button type="button" class="bk" data-k="' + key + '" aria-label="' + esc(b.t) + (size ? " · " + esc(size) : "") + ' — ketuk untuk baca sinopsis">' +
      '<span class="bk-top"><span class="bk-mks">' + marks + '</span><span class="bk-no">' + (b.rk ? ("#" + b.rk + " · " + b.rt) : ("No. " + b._n)) + "</span></span>" +
      '<span class="bk-mid"><span class="bk-t">' + esc(b.t) + '</span><span class="bk-o">' + origLine(b) + "</span></span>" +
      '<span class="bk-bot"><span class="bk-a">' + esc(b.a) + '</span><span class="bk-rule"></span>' +
      '<span class="bk-foot"><span class="bk-pg">' + (size ? esc(size) : "Sinopsis ›") + "</span></span></span>" +
      "</button>" +
      "</div>";
  }

  function chipsHtml() {
    var h = '<div class="gy-filters pv-stack"><div class="gy-frow"><span class="gy-flabel">' + (P.kind === "penulis" ? "Penulis" : "Rak") + '</span><div class="gy-chips" id="chips">';
    if (grouped) {
      h += '<button type="button" class="gy-chip' + (S.chip === "ALL" ? " on" : "") + '" data-c="ALL">Semua · ' + BOOKS.length + "</button>";
      P.shelves.forEach(function (s) {
        var n = BOOKS.filter(function (b) { return b.shelf === s.id; }).length;
        h += '<button type="button" class="gy-chip' + (S.chip === s.id ? " on" : "") + '" data-c="' + s.id + '">' + esc(s.short) + " · " + n + "</button>";
      });
    } else if (P.kind === "top2026") {
      h += '<button type="button" class="gy-chip on" data-c="ALL">52shuku · ' + (BOOKS.length + EXTRA.length) + "</button>";
    } else if (P.kind === "luo") {
      var unread = BOOKS.filter(function (b) { return !b.f; }).length;
      var read = BOOKS.filter(function (b) { return b.f; }).length;
      h += '<button type="button" class="gy-chip' + (S.chip === "ALL" ? " on" : "") + '" data-c="ALL">Semua (' + BOOKS.length + ")</button>";
      h += '<button type="button" class="gy-chip' + (S.chip === "UNREAD" ? " on" : "") + '" data-c="UNREAD">Belum Dibaca (' + unread + ")</button>";
      h += '<button type="button" class="gy-chip' + (S.chip === "READ" ? " on" : "") + '" data-c="READ">★ Sudah Dibaca (' + read + ")</button>";
      h += '<button type="button" class="gy-chip' + (S.chip === "SEGAYA" ? " on" : "") + '" data-c="SEGAYA">Se-Gaya (' + RECS.length + ")</button>";
    }
    h += "</div></div></div>";
    return h;
  }

  function shelfInfo() {
    if (P.kind === "luo") {
      if (S.chip === "SEGAYA") return '<div class="pv-shelfhead"><h2 class="pv-h">Rekomendasi Se-Gaya (Belum Dibaca)</h2><span class="gy-badge">' + RECS.length + '</span></div><p class="pv-sub">20 novel murni 52shuku dari penulis lain yang belum ada di Favorit Baihe Link, cocok dengan ABO, Masuk ke Novel, dan Romantis Manis.</p>';
      if (S.chip === "UNREAD") return '<div class="pv-shelfhead"><h2 class="pv-h">Belum Dibaca dari Luò Xiǎo Pài</h2><span class="gy-badge">' + BOOKS.filter(function (b) { return !b.f; }).length + '</span></div><p class="pv-sub">Novel 52shuku Luò Xiǎo Pài yang belum ada di Favorit Baihe Link.</p>';
      if (S.chip === "READ") return '<div class="pv-shelfhead"><h2 class="pv-h">★ Sudah Dibaca · Favorit Baihe Link</h2><span class="gy-badge">' + BOOKS.filter(function (b) { return b.f; }).length + '</span></div><p class="pv-sub">Novel Luò Xiǎo Pài yang sudah masuk Favorit Baihe Link.</p>';
      return "";
    }
    if (!grouped || S.chip === "ALL") return "";
    var s = P.shelves.filter(function (x) { return x.id === S.chip; })[0];
    if (!s) return "";
    var n = BOOKS.filter(function (b) { return b.shelf === s.id; }).length;
    return '<div class="pv-shelfhead"><h2 class="pv-h">' + esc(s.name) + '</h2><span class="gy-badge">' + n + '</span></div><p class="pv-sub">' + esc(s.desc) + "</p>";
  }

  function renderShell() {
    var h = '<div class="gy-search"><div class="gy-searchbox"><span class="gy-ico">⌕</span>' +
      '<input class="gy-input" id="q" type="search" placeholder="Cari judul, penulis, tag, atau isi sinopsis…" autocomplete="off">' +
      '<button type="button" class="gy-clear" id="qx">Hapus</button></div></div>';
    h += chipsHtml();
    h += '<div id="shinfo"></div>';
    if (P.kind === "top2026") {
      h += '<section class="pv-subshelf" id="top9" aria-labelledby="top9h"><div class="pv-sec"><span class="gy-kicker">Sub-rak 1 · 52shuku</span><h2 class="pv-h" id="top9h">' + esc(P.topTitle || "Top 9 Pilihan 2026 (52shuku)") + '</h2><p class="pv-d">' + esc(P.topDesc || "") + '</p></div><p class="gy-count" id="cnt"></p><div class="bk-grid" id="grid"></div></section>';
      h += '<section class="pv-subshelf" id="rekomendasi" aria-labelledby="rech"><div class="pv-sec"><span class="gy-kicker">Sub-rak 2 · 52shuku</span><h2 class="pv-h" id="rech">' + esc(P.extraTitle || "Rekomendasi Pilihan Lainnya dari @scallionfingers (52shuku)") + '</h2><p class="pv-d">' + esc(P.extraDesc || "") + '</p></div><p class="gy-count" id="cnt2"></p><div class="bk-grid" id="grid2"></div></section>';
    } else {
      h += '<p class="gy-count" id="cnt"></p><div class="bk-grid" id="grid"></div>';
    }
    app.innerHTML = h;
    document.getElementById("q").addEventListener("input", function (e) { S.q = e.target.value; S.page = 1; renderList(false); });
    document.getElementById("qx").addEventListener("click", function () { S.q = ""; document.getElementById("q").value = ""; S.page = 1; renderList(false); });
    document.getElementById("chips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-c]"); if (!b) return;
      S.chip = b.getAttribute("data-c"); S.page = 1;
      Array.prototype.forEach.call(document.querySelectorAll("#chips .gy-chip"), function (x) { x.classList.toggle("on", x === b); });
      renderList(false);
    });
    var pagerHost = document.getElementById("bottompager");
    pagerHost.addEventListener("click", function (e) {
      var b = e.target.closest("[data-p]"); if (!b) return;
      S.page += b.getAttribute("data-p") === "next" ? 1 : -1;
      renderList(true);
    });
    app.addEventListener("click", function (e) {
      var b = e.target.closest("[data-k]"); if (!b) return;
      var k = b.getAttribute("data-k");
      if (k.indexOf("jj:") === 0) openBook(JJ[+k.slice(3)]);
      else if (k.indexOf("ex:") === 0) openBook(EVIEW[+k.slice(3)]);
      else openBook(VIEW[+k]);
    });
  }

  function filtered() {
    var q = norm(S.q.trim());
    var src = BOOKS;
    if (P.kind === "luo" && S.chip === "SEGAYA") src = RECS;
    return src.filter(function (b) {
      if (S.chip !== "ALL" && S.chip !== "SEGAYA") {
        if (grouped && b.shelf !== S.chip) return false;
        if (P.kind === "luo" && S.chip === "UNREAD" && b.f) return false;
        if (P.kind === "luo" && S.chip === "READ" && !b.f) return false;
      }
      return !q || b._blob.indexOf(q) >= 0;
    });
  }

  function renderExtra() {
    if (P.kind !== "top2026") return;
    var grid2 = document.getElementById("grid2");
    if (!grid2) return;
    var q = norm(S.q.trim());
    EVIEW = EXTRA.filter(function (b) { return !q || b._blob.indexOf(q) >= 0; });
    grid2.innerHTML = EVIEW.length ? EVIEW.map(function (b, k) { return coverHtml(b, "ex:" + k); }).join("") :
      '<div class="gy-empty">Belum ada judul yang cocok. Coba hapus pencarian atau filter.</div>';
    var c2 = document.getElementById("cnt2");
    if (c2) c2.textContent = EVIEW.length ? "Menampilkan " + EVIEW.length + " dari " + EXTRA.length + " judul" : "0 dari " + EXTRA.length + " judul";
  }

  function renderList(scroll) {
    VIEW = filtered();
    var pages = Math.max(1, Math.ceil(VIEW.length / P.pageSize));
    if (S.page > pages) S.page = pages;
    if (S.page < 1) S.page = 1;
    var start = (S.page - 1) * P.pageSize, slice = VIEW.slice(start, start + P.pageSize);
    document.getElementById("shinfo").innerHTML = shelfInfo();
    document.getElementById("grid").innerHTML = slice.length ? slice.map(function (b, k) { return coverHtml(b, String(start + k)); }).join("") :
      '<div class="gy-empty">Belum ada judul yang cocok. Coba hapus pencarian atau filter.</div>';
    var totalLabel = (P.kind === "luo" && S.chip === "SEGAYA") ? RECS.length : BOOKS.length;
    document.getElementById("cnt").textContent = VIEW.length ?
      "Menampilkan " + (start + 1) + "–" + (start + slice.length) + " dari " + fmt(VIEW.length) + " judul · total pustaka " + fmt(totalLabel) + " judul" :
      "0 dari " + fmt(totalLabel) + " judul";
    renderExtra();
    document.getElementById("bottompager").innerHTML = pages > 1 ? '<button type="button" data-p="prev"' + (S.page <= 1 ? " disabled" : "") + '>← Sebelumnya</button><span>Halaman ' + S.page + " / " + pages + '</span><button type="button" data-p="next"' + (S.page >= pages ? " disabled" : "") + ">Berikutnya →</button>" : "";
    if (scroll) { var top = document.getElementById("cnt").getBoundingClientRect().top + window.scrollY - 90; window.scrollTo(0, Math.max(0, top)); }
  }

  function renderJJ() {
    var sec = document.getElementById("jjsec");
    if (!sec || !JJ.length) return;
    sec.style.setProperty("--acc", "var(--p-primary)");
    var jjTitle = P.jjTitle || "Pustaka Khusus JJWXC Era Minguo";
    var jjDesc = P.jjDesc || "Novel langsung dari JJWXC disimpan terpisah dan tidak dicampur dengan rak 52shuku di atas.";
    sec.innerHTML = '<div class="pv-sec"><span class="gy-kicker">Bagian terpisah · Paling bawah</span><h2 class="pv-h" id="jjh">' + esc(jjTitle) + '</h2>' +
      '<p class="pv-d">' + esc(jjDesc) + '</p></div>' +
      '<div class="bk-grid">' + JJ.map(function (b, i) { return coverHtml(b, "jj:" + i); }).join("") + "</div>";
    var MORE = P.jjMore || [];
    MORE.forEach(function (x, i) { x._n = i + 1; x._more = true; });
    if (MORE.length) {
      sec.innerHTML += '<div class="pv-sec pv-jjmore"><span class="gy-kicker">Sub-rak JJWXC · Terpisah</span><h2 class="pv-h" id="jjmoreh">' + esc(P.jjMoreTitle || "Rekomendasi JJWXC") + '</h2>' +
        '<p class="pv-d">' + esc(P.jjMoreDesc || "") + '</p></div>' +
        '<div class="bk-grid">' + MORE.map(function (x, i) { return coverHtml(x, "jm:" + i); }).join("") + "</div>";
    }
    sec.addEventListener("click", function (e) {
      var b = e.target.closest("[data-k]"); if (!b) return;
      var k = b.getAttribute("data-k");
      if (k.indexOf("jm:") === 0) openBook(MORE[+k.slice(3)]); else openBook(JJ[+k.slice(3)]);
    });
  }

  /* ---------- modal detail (gaya popup asli Baihe 52shuku) ---------- */
  var modal = document.createElement("div");
  modal.className = "md md-book"; modal.hidden = true;
  modal.innerHTML = '<div class="md-back" data-close="1"></div><div class="md-sheet" role="dialog" aria-modal="true" aria-labelledby="mdT">' +
    '<button type="button" class="md-x" data-close="1" aria-label="Tutup">×</button><div class="md-body" id="mdB"></div></div>';
  document.body.appendChild(modal);
  var toast = document.createElement("div"); toast.className = "toast"; toast.hidden = true; document.body.appendChild(toast);
  var toastT = null;
  function showToast(m) { toast.textContent = m; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 1800); }
  function closeModal() { modal.hidden = true; document.documentElement.classList.remove("md-lock"); }
  modal.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) { closeModal(); return; }
    var cp = e.target.closest("[data-copy]");
    if (cp) {
      var u = cp.getAttribute("data-copy");
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { showToast("Tautan disalin"); }, function () { showToast(u); });
      else showToast(u);
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  function shelfNameOf(b) {
    if (!grouped || b.jj) return "";
    var s = P.shelves.filter(function (x) { return x.id === b.shelf; })[0];
    return s ? s.name : "";
  }
  function openBook(b) {
    if (!b) return;
    var c = colorOf(b);
    var h = '<div class="md-head"><div class="md-mini" style="--c1:' + c[0] + ";--c2:" + c[1] + '"><span>' + esc((b.t || "").slice(0, 2)) + '</span></div><div class="md-hx">' +
      '<h2 class="md-t" id="mdT">' + esc(b.t) + '</h2><div class="md-o">' + esc(b.o) + (b.py ? " · " + esc(b.py) : "") + "</div>" +
      '<div class="md-a">Penulis: <b>' + esc(b.a) + "</b></div></div></div>";
    h += '<div class="md-badges">';
    if (b.rk) h += '<span class="gy-b md-st">#' + esc(b.rk) + " · " + esc(b.rt) + "</span>";
    if (b.gl) h += '<span class="gy-b md-st">' + esc(b.gl) + "</span>";
    if (b.jj) h += '<span class="gy-b md-jj">JJWXC</span>';
    if (b.f) h += '<span class="gy-b md-fav">★ Favorit Baihe Link · Sudah Dibaca</span>';
    if ((P.kind === "luo" || P.kind === "penulis" || P.kind === "permata") && !b.jj && !b.f && !b.rec) h += '<span class="gy-b md-st">Belum dibaca</span>';
    if (b.rec) h += '<span class="gy-b md-st">Rekomendasi se-gaya · Belum dibaca</span>';
    if (b.s) h += '<span class="gy-b md-st">' + esc(b.s) + (b.e ? " · " + esc(b.e) : "") + "</span>";
    if (b.g) h += '<span class="gy-b md-g">' + esc(b.g) + "</span>";
    h += "</div>";
    var meta = [];
    if (b.p) meta.push(fmt(b.p) + " halaman");
    if (b.c) meta.push(fmt(b.c) + " bab");
    if (b.w) meta.push(fmt(b.w) + " kata");
    else if (b.jj && P.kind === "luo" && !b.ch) meta.push("Belum terbit, 0 kata");
    if (b.ch) meta.push(esc(b.ch));
    if (b.pov) meta.push(esc(b.pov));
    var sn = shelfNameOf(b);
    if (sn) meta.push("Rak: " + esc(sn));
    if (b.jj) meta.push(b._more ? (P.jjMoreTitle || "Rekomendasi JJWXC") : (P.jjTitle || "Pustaka Khusus JJWXC Era Minguo"));
    if (meta.length) h += '<div class="md-meta">' + meta.join(" · ") + "</div>";
    if (b.tg && b.tg.length) {
      h += '<div class="gy-tags">';
      for (var i = 0; i < b.tg.length; i++) h += '<span class="gy-tag">#' + esc(b.tg[i]) + "</span>";
      h += "</div>";
    }
    if (b.one) h += '<p class="pv-sub">Satu kalimat: ' + esc(b.one) + "</p>";
    if (b.note) h += '<p class="pv-sub">Catatan rekomendasi: ' + esc(b.note) + "</p>";
    h += '<h3 class="md-sh">Sinopsis</h3><div class="md-syn">' + (b.sy ? synHTML(b.sy) : "<p>Sinopsis belum tersedia.</p>") + "</div>";
    h += '<div class="md-actions">';
    if (b.u) {
      var _ru = window.baiheReaderLink(b.u); var label = /jjwxc\.net/i.test(String(_ru)) ? "Baca di JJWXC" : (/52shuku\.net/i.test(String(_ru)) ? "Baca di 52shuku" : "Baca");
      h += '<a class="gy-btn" href="' + esc(window.baiheReaderLink(b.u)) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>' +
        '<button type="button" class="gy-btn alt" data-copy="' + esc(window.baiheReaderLink(b.u)) + '">Salin Tautan</button>';
    }
        
    h += "</div>";
    document.getElementById("mdB").innerHTML = h;
    modal.hidden = false;
    document.documentElement.classList.add("md-lock");
    document.getElementById("mdB").scrollTop = 0;
    modal.querySelector(".md-x").focus({ preventScroll: true });
  }

  function renderSrc() {
    var sec = document.getElementById("srcsec");
    var SRC = P.src || [];
    if (!sec || !SRC.length) return;
    SRC.forEach(function (b, i) { b._n = i + 1; });
    sec.style.setProperty("--acc", "var(--cover-10)");
    sec.innerHTML = '<div class="pv-sec"><span class="gy-kicker">Bagian terpisah · Paling bawah</span><h2 class="pv-h" id="srch">' + esc(P.srcTitle || "Sumber Non-52shuku") + '</h2>' +
      '<p class="pv-d">' + esc(P.srcDesc || "") + '</p></div>' +
      '<div class="bk-grid">' + SRC.map(function (b, i) { return coverHtml(b, "src:" + i); }).join("") + "</div>";
    sec.addEventListener("click", function (e) {
      var b = e.target.closest("[data-k]"); if (!b) return;
      var k = b.getAttribute("data-k");
      if (k.indexOf("src:") === 0) openBook(SRC[+k.slice(4)]);
    });
  }

  renderShell();
  renderList(false);
  renderJJ();
  renderSrc();

  var HASH_MINGUO = { shanghai: "SH", panglima: "PG", opera: "OP", intelijen: "IN", kampus: "KP" };
  function applyHash() {
    var h = (location.hash || "").replace(/^#/, "").toLowerCase();
    if (!h) return;
    if (P.kind === "top2026") {
      var target = h === "jjwxc" ? "jjsec" : (h === "sumber" ? "srcsec" : (h === "rekomendasi" ? "rekomendasi" : (h === "top9" ? "top9" : "")));
      if (target) {
        var secT = document.getElementById(target);
        if (secT) setTimeout(function () { secT.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30);
      }
      return;
    }
    if (P.kind === "minguo") {
      if (h === "jjwxc") {
        var sec = document.getElementById("jjsec");
        if (sec) setTimeout(function () { sec.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30);
        return;
      }
      if (HASH_MINGUO[h]) {
        S.chip = HASH_MINGUO[h]; S.page = 1;
        Array.prototype.forEach.call(document.querySelectorAll("#chips .gy-chip"), function (x) { x.classList.toggle("on", x.getAttribute("data-c") === S.chip); });
        renderList(false);
      }
    } else if (P.kind === "luo") {
      if (h === "jjwxc") {
        var sec2 = document.getElementById("jjsec");
        if (sec2) setTimeout(function () { sec2.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30);
        return;
      }
      var map = { "belum-dibaca": "UNREAD", "sudah-dibaca": "READ", segaya: "SEGAYA" };
      if (map[h]) {
        S.chip = map[h]; S.page = 1;
        Array.prototype.forEach.call(document.querySelectorAll("#chips .gy-chip"), function (x) { x.classList.toggle("on", x.getAttribute("data-c") === S.chip); });
        renderList(false);
      }
    } else if (grouped && P.kind !== "minguo") {
      var hs = P.shelves.filter(function (x) { return x.slug === h || x.id.toLowerCase() === h; })[0];
      if (hs) {
        S.chip = hs.id; S.page = 1;
        Array.prototype.forEach.call(document.querySelectorAll("#chips .gy-chip"), function (x) { x.classList.toggle("on", x.getAttribute("data-c") === S.chip); });
        renderList(false);
      }
    }
  }
  window.addEventListener("hashchange", applyHash);
  applyHash();
})();
