/* الصفحة الرئيسية: قائمة الشغل + البحث بالكود */
(function () {
  var jobs = (window.AMARVO && window.AMARVO.jobs) || [];
  var list = document.getElementById("jobs");
  var empty = document.getElementById("empty");
  var input = document.getElementById("q");

  function pct(job) {
    var done = job.stages.filter(function (s) { return s.status === "done"; }).length;
    return Math.round((done / job.stages.length) * 100);
  }
  function currentLabel(job) {
    var active = job.stages.filter(function (s) { return s.status === "active"; })[0];
    return active ? "شغال دلوقتي: " + active.name : "تم التسليم";
  }
  function nextLabel(job) {
    var next = job.stages.filter(function (s) { return s.status === "next"; })[0];
    return next ? "الجاي: " + next.name : "";
  }
  function fmtShort(dateStr) {
    var d = new Date(dateStr + "T00:00:00");
    if (isNaN(d)) return dateStr;
    try {
      return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(d);
    } catch (e) { return dateStr; }
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function render(items) {
    list.innerHTML = items.map(function (job) {
      return '' +
        '<a class="job-card" href="job.html?id=' + encodeURIComponent(job.id) + '">' +
          '<div class="job-head">' +
            '<div>' +
              '<div class="job-title">' + esc(job.title) + '</div>' +
              '<div class="job-meta">' + esc(job.client) + ' &middot; ' + esc(job.area) + '</div>' +
            '</div>' +
            '<span class="chip">' + esc(job.id) + '</span>' +
          '</div>' +
          '<div class="bar"><i style="width:' + pct(job) + '%"></i></div>' +
          '<div class="stage-line">' +
            '<span>' + esc(currentLabel(job)) + '</span>' +
            '<b>' + pct(job) + '%</b>' +
          '</div>' +
          '<div class="job-foot">التسليم المتوقع: ' + esc(fmtShort(job.delivery)) + '</div>' +
        '</a>';
    }).join("");
    empty.hidden = items.length > 0;
  }

  function filter() {
    var q = (input.value || "").trim().toLowerCase();
    if (!q) return render(jobs);
    render(jobs.filter(function (job) {
      return (job.id + " " + job.title + " " + job.client + " " + job.area).toLowerCase().indexOf(q) !== -1;
    }));
  }

  input.addEventListener("input", filter);
  render(jobs);
})();
