/* صفحة الشغل: بيانات + QR + مراحل + تحديثات الورشة */
(function () {
  var A = window.AMARVO || { jobs: [] };
  var root = document.getElementById("jobRoot");
  var id = (new URLSearchParams(location.search).get("id") || "").trim();
  var job = A.jobs.filter(function (j) { return j.id.toLowerCase() === id.toLowerCase(); })[0];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function pctIsolate(html) {
    return html.replace(/(\d+)%/g, '<span class="num">$1%</span>');
  }
  function fmt(dateStr) {
    if (!dateStr) return "";
    var d = new Date(dateStr + "T00:00:00");
    if (isNaN(d)) return dateStr;
    try {
      return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(d);
    } catch (e) {
      return dateStr;
    }
  }
  function shortDate(dateStr) {
    var d = new Date(dateStr + "T00:00:00");
    if (isNaN(d)) return dateStr;
    try {
      return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long" }).format(d);
    } catch (e) {
      return dateStr;
    }
  }

  if (!job) {
    root.innerHTML =
      '<div class="card" style="margin-top:22px">' +
        '<h1 style="font-size:20px;margin-bottom:6px">الشغل مش موجود</h1>' +
        '<p class="muted" style="font-size:14px">الكود <b>' + esc(id || "—") + '</b> مش موجود في النسخة التجريبية.</p>' +
        '<p style="margin-top:14px"><a class="btn" href="index.html">رجوع لكل الشغل</a></p>' +
      '</div>';
    return;
  }

  document.title = job.id + " — " + job.title + " — أمارفو لايف";

  var doneCount = job.stages.filter(function (s) { return s.status === "done"; }).length;
  var pct = Math.round((doneCount / job.stages.length) * 100);
  var active = job.stages.filter(function (s) { return s.status === "active"; })[0];

  var statusMap = {
    done: { pill: "pill-done", label: "خلصت", dot: "✓" },
    active: { pill: "pill-active", label: "شغال دلوقتي", dot: "•" },
    next: { pill: "pill-next", label: "لسه جاي", dot: "" }
  };

  var stagesHtml = job.stages.map(function (stage, i) {
    var st = statusMap[stage.status] || statusMap.next;
    var updates = (stage.updates || []).map(function (u) {
      return '' +
        '<figure class="upd">' +
          '<img src="' + esc(u.img) + '" alt="صورة من الورشة" loading="lazy">' +
          '<figcaption>' +
            '<span class="upd-note">' + esc(u.text) + '</span>' +
            '<span class="upd-date">' + esc(shortDate(u.date)) + '</span>' +
          '</figcaption>' +
        '</figure>';
    }).join("");
    return '' +
      '<div class="tl-item ' + stage.status + '">' +
        '<span class="tl-dot">' + (stage.status === "done" ? "✓" : (i + 1)) + '</span>' +
        '<div class="stage-card">' +
          '<div class="stage-head">' +
            '<h3>' + esc(stage.name) + '</h3>' +
            '<span class="pill ' + st.pill + '">' + st.label + '</span>' +
          '</div>' +
          '<div class="stage-date">' + esc(fmt(stage.date)) + '</div>' +
          '<p class="stage-note">' + esc(stage.note) + '</p>' +
          (updates ? '<div class="updates">' + updates + '</div>' : "") +
        '</div>' +
      '</div>';
  }).join("");

  var matsHtml = job.materials.map(function (m) {
    var st = statusMap[m.status] || statusMap.next;
    return '' +
      '<li class="mat">' +
        '<div class="mat-main">' +
          '<span class="mat-item">' + esc(m.item) + '</span>' +
          '<span class="mat-mat">' + esc(m.material) + '</span>' +
        '</div>' +
        '<div class="mat-side">' +
          '<span class="mat-sup">' + esc(m.supplier) + '</span>' +
          '<span class="pill ' + st.pill + '">' + esc(m.label) + '</span>' +
        '</div>' +
      '</li>';
  }).join("");

  var termsHtml = job.terms.map(function (t) {
    return '<div><dt>' + esc(t.k) + '</dt><dd>' + pctIsolate(esc(t.v)) + '</dd></div>';
  }).join("");

  root.innerHTML = '' +
    '<section class="job-hero">' +
      '<div class="job-hero-top">' +
        '<span class="chip">' + esc(job.id) + '</span>' +
        '<span class="muted">' + esc(job.type) + '</span>' +
      '</div>' +
      '<h1>' + esc(job.title) + '</h1>' +
      '<p class="job-client">' + esc(job.client) + ' &middot; ' + esc(job.area) + '</p>' +
      '<div class="bar bar-lg"><i style="width:' + pct + '%"></i></div>' +
      '<div class="progress-line">' +
        '<span>' + (active ? "شغال دلوقتي: " + esc(active.name) : "تم التسليم") + '</span>' +
        '<b>' + pct + '%</b>' +
      '</div>' +
    '</section>' +

    '<section class="card">' +
      '<h2 class="card-title">بيانات الشغل</h2>' +
      '<dl class="facts">' +
        '<div><dt>العميل</dt><dd>' + esc(job.client) + '</dd></div>' +
        '<div><dt>المنطقة</dt><dd>' + esc(job.area) + '</dd></div>' +
        '<div><dt>تاريخ التعاقد</dt><dd>' + esc(fmt(job.agreed)) + '</dd></div>' +
        '<div><dt>التسليم المتوقع</dt><dd>' + esc(fmt(job.delivery)) + '</dd></div>' +
      '</dl>' +
    '</section>' +

    '<section class="card qr-card">' +
      '<h2 class="card-title">كود الشغل</h2>' +
      '<div class="qr-box"><canvas id="qr" width="132" height="132" aria-label="كود QR لصفحة الشغل"></canvas></div>' +
      '<p class="qr-hint">امسح الكود بكاميرا الموبايل يفتحلك صفحة الشغل في أي وقت.</p>' +
      '<div class="qr-url" id="qrUrl"></div>' +
      '<button class="btn" id="copyBtn" type="button">انسخ اللينك</button>' +
    '</section>' +

    '<section class="card">' +
      '<h2 class="card-title">الخامات المتفق عليها</h2>' +
      '<ul class="mats">' + matsHtml + '</ul>' +
    '</section>' +

    '<section class="card">' +
      '<h2 class="card-title">المراحل وتحديثات الورشة</h2>' +
      '<div class="tl">' + stagesHtml + '</div>' +
    '</section>' +

    '<section class="card">' +
      '<h2 class="card-title">الشروط</h2>' +
      '<dl class="terms">' + termsHtml + '</dl>' +
    '</section>';

  /* ---- QR ---- */
  var hosted = location.protocol === "http:" || location.protocol === "https:";
  var url = hosted
    ? location.origin + location.pathname + "?id=" + encodeURIComponent(job.id)
    : (A.placeholderBase || "") + "job.html?id=" + encodeURIComponent(job.id);

  document.getElementById("qrUrl").textContent = url;

  function drawQR(text) {
    var canvas = document.getElementById("qr");
    if (!canvas || typeof qrcode === "undefined") return;
    var qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();

    var box = 132, pad = 6, count = qr.getModuleCount();
    var cell = (box - pad * 2) / count;
    var dpr = Math.min(3, window.devicePixelRatio || 2);
    canvas.width = box * dpr;
    canvas.height = box * dpr;
    canvas.style.width = box + "px";
    canvas.style.height = box + "px";
    var ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, box, box);
    ctx.fillStyle = "#2C2318";
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(
            Math.round(pad + c * cell),
            Math.round(pad + r * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
  }

  function ensureQR(cb) {
    if (typeof qrcode !== "undefined") return cb();
    var s = document.createElement("script");
    s.src = "assets/vendor/qrcode.min.js";
    s.onload = cb;
    document.head.appendChild(s);
  }
  ensureQR(function () { drawQR(url); });

  var copyBtn = document.getElementById("copyBtn");
  copyBtn.addEventListener("click", function () {
    var done = function () { copyBtn.textContent = "اتنسخ ✓"; setTimeout(function () { copyBtn.textContent = "انسخ اللينك"; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { window.prompt("انسخ اللينك:", url); });
    } else {
      window.prompt("انسخ اللينك:", url);
    }
  });
})();
