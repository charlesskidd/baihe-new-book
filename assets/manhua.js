/* Baihe Manhua — kartu sampul asli, tautan baca, paginasi bawah per sub-rak, popup sinopsis. */
(function () {
  "use strict";
  var DATA = window.MANHUA || [];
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
  DATA.forEach(function (b) { b._blob = norm([b.t, b.o, b.py, b.en, b.a, b.shelf, (b.tg || []).join(" "), b.sy].join(" ")); });

  var shelves = Array.prototype.slice.call(document.querySelectorAll(".mh-shelf"));
  var q = "";
  var state = {};
  shelves.forEach(function (s) { state[s.getAttribute("data-shelf")] = 1; });

  function applyShelf(sec, scroll) {
    var slug = sec.getAttribute("data-shelf");
    var cards = Array.prototype.slice.call(sec.querySelectorAll(".mh-card"));
    var match = cards.filter(function (c) { var b = DATA[+c.getAttribute("data-i")]; return !q || b._blob.indexOf(q) >= 0; });
    var pages = Math.max(1, Math.ceil(match.length / PAGE));
    if (state[slug] > pages) state[slug] = pages;
    if (state[slug] < 1) state[slug] = 1;
    var p = state[slug];
    var start = (p - 1) * PAGE, end = start + PAGE;
    cards.forEach(function (c) { c.hidden = true; });
    match.forEach(function (c, k) { c.hidden = !(k >= start && k < end); });
    var cnt = sec.querySelector(".mh-count");
    if (cnt) {
      cnt.textContent = match.length ?
        (pages > 1 ? "Menampilkan " + (start + 1) + "–" + Math.min(end, match.length) + " dari " + match.length + " judul" : "Menampilkan " + match.length + " dari " + cards.length + " judul") :
        "0 dari " + cards.length + " judul";
    }
    var empty = sec.querySelector(".gy-empty");
    if (!match.length) {
      if (!empty) { empty = document.createElement("div"); empty.className = "gy-empty"; empty.textContent = "Belum ada judul yang cocok. Coba hapus pencarian."; sec.querySelector(".mh-grid").appendChild(empty); }
      empty.hidden = false;
    } else if (empty) empty.hidden = true;
    var pager = sec.querySelector(".mh-pager");
    if (pager) {
      if (pages > 1) {
        pager.hidden = false;
        pager.innerHTML = '<button type="button" data-p="prev"' + (p <= 1 ? " disabled" : "") + '>← Sebelumnya</button><span>Halaman ' + p + " / " + pages + '</span><button type="button" data-p="next"' + (p >= pages ? " disabled" : "") + ">Berikutnya →</button>";
      } else {
        pager.hidden = true;
        pager.innerHTML = "";
      }
    }
    if (scroll) {
      var top = cnt.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo(0, Math.max(0, top));
    }
  }
  function applyAll() { shelves.forEach(function (s) { applyShelf(s, false); }); }

  shelves.forEach(function (sec) {
    var pager = sec.querySelector(".mh-pager");
    if (!pager) return;
    pager.addEventListener("click", function (e) {
      var b = e.target.closest("[data-p]"); if (!b || b.disabled) return;
      var slug = sec.getAttribute("data-shelf");
      state[slug] += b.getAttribute("data-p") === "next" ? 1 : -1;
      applyShelf(sec, true);
    });
  });

  var input = document.getElementById("q");
  input.addEventListener("input", function () {
    q = norm(input.value.trim());
    shelves.forEach(function (s) { state[s.getAttribute("data-shelf")] = 1; });
    applyAll();
  });
  document.getElementById("qx").addEventListener("click", function () {
    input.value = ""; q = "";
    shelves.forEach(function (s) { state[s.getAttribute("data-shelf")] = 1; });
    applyAll();
  });

  /* ---------- modal detail (gaya popup asli Baihe 52shuku) ---------- */
  var modal = document.createElement("div");
  modal.className = "md md-book"; modal.hidden = true;
  modal.innerHTML = '<div class="md-back" data-close="1"></div><div class="md-sheet" role="dialog" aria-modal="true" aria-labelledby="mdT">' +
    '<button type="button" class="md-x" data-close="1" aria-label="Tutup">×</button><div class="md-body" id="mdB"></div></div>';
  document.body.appendChild(modal);
  function closeModal() { modal.hidden = true; document.documentElement.classList.remove("md-lock"); }
  modal.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  function openBook(b) {
    if (!b) return;
    var h = '<div class="md-head mh-md-head"><div class="mh-md-cover"><img src="' + esc(b.img) + '" alt="Sampul ' + esc(b.t) + '" decoding="async"></div><div class="md-hx">' +
      '<h2 class="md-t" id="mdT">' + esc(b.t) + '</h2><div class="md-o">' + esc(b.o) + (b.py ? " · " + esc(b.py) : "") + "</div>" +
      (b.en ? '<div class="md-o mh-md-en">' + esc(b.en) + "</div>" : "") +
      '<div class="md-a">Penulis: <b>' + esc(b.a) + "</b></div></div></div>";
    h += '<div class="md-badges"><span class="gy-b md-st">' + esc(b.len) + '</span><span class="gy-b md-g">Manhua</span></div>';
    h += '<div class="md-meta">Rak: ' + esc(b.shelf) + "</div>";
    if (b.tg && b.tg.length) {
      h += '<div class="gy-tags">';
      for (var i = 0; i < b.tg.length; i++) h += '<span class="gy-tag">#' + esc(b.tg[i]) + "</span>";
      h += "</div>";
    }
    h += '<h3 class="md-sh">Sinopsis</h3><div class="md-syn">' + (b.sy ? synHTML(b.sy) : "<p>Sinopsis belum tersedia.</p>") + "</div>";
    h += '<div class="md-actions mh-md-actions">';
    var first = (b.links || []).find(function (l) { return l.u; });
    if (first) {
      var readURL = esc(window.baiheReaderLink(first.u));
      h += '<a class="gy-btn" href="' + readURL + '" target="_blank" rel="noopener noreferrer">' + (/jjwxc\.net/i.test(String(readURL)) ? "Baca di JJWXC" : (/52shuku\.net/i.test(String(readURL)) ? "Baca di 52shuku" : "Baca")) + '</a>' +
        '<button type="button" class="gy-btn alt" data-mh-copy="' + readURL + '">Salin Tautan</button>';
    }
    h += "</div>";
    document.getElementById("mdB").innerHTML = h;
    modal.hidden = false;
    document.documentElement.classList.add("md-lock");
    modal.querySelector(".md-sheet").scrollTop = 0;
    document.getElementById("mdB").scrollTop = 0;
    modal.querySelector(".md-x").focus({ preventScroll: true });
  }
  document.getElementById("app").addEventListener("click", function (e) {
    var b = e.target.closest(".mh-open"); if (!b) return;
    openBook(DATA[+b.getAttribute("data-i")]);
  });

  function applyHash() {
    var hsh = (location.hash || "").replace(/^#/, "").toLowerCase();
    if (!hsh) return;
    var sec = document.getElementById(hsh);
    if (sec && sec.classList.contains("mh-shelf")) setTimeout(function () { sec.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30);
  }
  window.addEventListener("hashchange", applyHash);

  applyAll();
  applyHash();
})();
