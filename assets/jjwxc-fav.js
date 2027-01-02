/* Karya JJWXC Penulis Favorit — sampul gaya Baihe 52shuku, sub-rak per penulis, paginasi bawah per sub-rak, popup sinopsis. */
(function () {
  "use strict";
  var DATA = window.JJFAV || [];
  var PAGE = 12;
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
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  DATA.forEach(function (b) { b._blob = norm([b.t, b.o, b.py, b.a, b.g, b.shelfName, (b.tg || []).join(" "), b.sy].join(" ")); });

  var shelves = Array.prototype.slice.call(document.querySelectorAll(".jf-shelf"));
  var q = "";
  var state = {};
  shelves.forEach(function (s) { state[s.getAttribute("data-shelf")] = 1; });

  function applyShelf(sec, scroll) {
    var slug = sec.getAttribute("data-shelf");
    var cells = Array.prototype.slice.call(sec.querySelectorAll(".bk-cell"));
    var match = cells.filter(function (c) { var b = DATA[+c.querySelector("[data-i]").getAttribute("data-i")]; return !q || b._blob.indexOf(q) >= 0; });
    var pages = Math.max(1, Math.ceil(match.length / PAGE));
    if (state[slug] > pages) state[slug] = pages;
    if (state[slug] < 1) state[slug] = 1;
    var p = state[slug];
    var start = (p - 1) * PAGE, end = start + PAGE;
    cells.forEach(function (c) { c.hidden = true; });
    match.forEach(function (c, k) { c.hidden = !(k >= start && k < end); });
    sec.hidden = !!q && !match.length;
    var cnt = sec.querySelector(".jf-count");
    if (cnt) {
      cnt.textContent = match.length ?
        (pages > 1 ? "Menampilkan " + (start + 1) + "–" + Math.min(end, match.length) + " dari " + match.length + " novel" : "Menampilkan " + match.length + " dari " + cells.length + " novel") :
        "0 dari " + cells.length + " novel";
    }
    var pager = sec.querySelector(".jf-pager");
    if (pager) {
      if (pages > 1) {
        pager.hidden = false;
        pager.innerHTML = '<button type="button" data-p="prev"' + (p <= 1 ? " disabled" : "") + '>← Sebelumnya</button><span>Halaman ' + p + " / " + pages + '</span><button type="button" data-p="next"' + (p >= pages ? " disabled" : "") + ">Berikutnya →</button>";
      } else {
        pager.hidden = true;
        pager.innerHTML = "";
      }
    }
    if (scroll && cnt) {
      var top = cnt.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo(0, Math.max(0, top));
    }
  }
  function applyAll() {
    shelves.forEach(function (s) { applyShelf(s, false); });
    var any = shelves.some(function (s) { return !s.hidden; });
    var empty = document.getElementById("jf-empty");
    if (!any) {
      if (!empty) { empty = document.createElement("div"); empty.id = "jf-empty"; empty.className = "gy-empty"; empty.textContent = "Belum ada novel yang cocok. Coba hapus pencarian."; document.getElementById("app").appendChild(empty); }
      empty.hidden = false;
    } else if (empty) empty.hidden = true;
  }

  shelves.forEach(function (sec) {
    var pager = sec.querySelector(".jf-pager");
    if (!pager) return;
    pager.addEventListener("click", function (e) {
      var b = e.target.closest("[data-p]"); if (!b || b.disabled) return;
      var slug = sec.getAttribute("data-shelf");
      state[slug] += b.getAttribute("data-p") === "next" ? 1 : -1;
      applyShelf(sec, true);
    });
  });

  function resetSearch(v) {
    q = norm(v.trim());
    shelves.forEach(function (s) { state[s.getAttribute("data-shelf")] = 1; });
    applyAll();
  }
  var input = document.getElementById("q");
  input.addEventListener("input", function () { resetSearch(input.value); });
  document.getElementById("qx").addEventListener("click", function () { input.value = ""; resetSearch(""); });

  document.getElementById("chips").addEventListener("click", function (e) {
    var a = e.target.closest("[data-jump]"); if (!a) return;
    var j = a.getAttribute("data-jump");
    Array.prototype.forEach.call(document.querySelectorAll("#chips .gy-chip"), function (x) { x.classList.toggle("on", x === a); });
    if (!j) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); if (history.replaceState) history.replaceState(null, "", location.pathname); return; }
    var sec = document.getElementById(j);
    if (sec) { e.preventDefault(); if (history.replaceState) history.replaceState(null, "", "#" + j); sec.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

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

  function openBook(b) {
    if (!b) return;
    var cell = document.querySelector('.bk[data-i="' + DATA.indexOf(b) + '"]');
    var c1 = "var(--cover-1)", c2 = "var(--cover-1-end)";
    if (cell) { var cs = getComputedStyle(cell.parentNode); c1 = cs.getPropertyValue("--c1").trim() || c1; c2 = cs.getPropertyValue("--c2").trim() || c2; }
    var h = '<div class="md-head"><div class="md-mini" style="--c1:' + c1 + ";--c2:" + c2 + '"><span>' + esc((b.t || "").slice(0, 2)) + '</span></div><div class="md-hx">' +
      '<h2 class="md-t" id="mdT">' + esc(b.t) + '</h2><div class="md-o">' + esc(b.o) + (b.py ? " · " + esc(b.py) : "") + "</div>" +
      '<div class="md-a">Penulis: <b>' + esc(b.a) + "</b></div></div></div>";
    h += '<div class="md-badges"><span class="gy-b md-jj">JJWXC</span>';
    if (b.s) h += '<span class="gy-b md-st">' + esc(b.s) + "</span>";
    if (b.g) h += '<span class="gy-b md-g">' + esc(b.g) + "</span>";
    h += "</div>";
    var meta = [];
    if (b.ch) meta.push(esc(b.ch));
    if (b.shelfName) meta.push("Sub-rak: " + esc(b.shelfName));
    meta.push("Karya JJWXC Penulis Favorit");
    h += '<div class="md-meta">' + meta.join(" · ") + "</div>";
    if (b.tg && b.tg.length) {
      h += '<div class="gy-tags">';
      for (var i = 0; i < b.tg.length; i++) h += '<span class="gy-tag">#' + esc(b.tg[i]) + "</span>";
      h += "</div>";
    }
    h += '<h3 class="md-sh">Sinopsis</h3><div class="md-syn">' + (b.sy ? synHTML(b.sy) : "<p>Sinopsis belum tersedia.</p>") + "</div>";
    h += '<div class="md-actions">';
    if (b.u) {
      h += '<a class="gy-btn" href="' + esc(window.baiheReaderLink(b.u)) + '" target="_blank" rel="noopener noreferrer">' + (/jjwxc\.net/i.test(String(window.baiheReaderLink(b.u))) ? "Baca di JJWXC" : (/52shuku\.net/i.test(String(window.baiheReaderLink(b.u))) ? "Baca di 52shuku" : "Baca")) + '</a>' +
        '<button type="button" class="gy-btn alt" data-copy="' + esc(window.baiheReaderLink(b.u)) + '">Salin Tautan</button>';
    }
        
    h += "</div>";
    document.getElementById("mdB").innerHTML = h;
    modal.hidden = false;
    document.documentElement.classList.add("md-lock");
    document.getElementById("mdB").scrollTop = 0;
    modal.querySelector(".md-x").focus({ preventScroll: true });
  }

  document.getElementById("app").addEventListener("click", function (e) {
    var b = e.target.closest(".bk[data-i]"); if (!b) return;
    openBook(DATA[+b.getAttribute("data-i")]);
  });

  function applyHash() {
    var hsh = (location.hash || "").replace(/^#/, "").toLowerCase();
    if (!hsh) return;
    var sec = document.getElementById(hsh);
    if (sec && sec.classList.contains("jf-shelf")) {
      Array.prototype.forEach.call(document.querySelectorAll("#chips .gy-chip"), function (x) { x.classList.toggle("on", x.getAttribute("data-jump") === hsh); });
      setTimeout(function () { sec.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30);
    }
  }
  window.addEventListener("hashchange", applyHash);

  applyAll();
  applyHash();
})();
