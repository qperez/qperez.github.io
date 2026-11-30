(function () {
  var q = document.getElementById("pub-search"),
      year = document.getElementById("pub-year"),
      type = document.getElementById("pub-type"),
      clear = document.getElementById("pub-clear"),
      count = document.getElementById("pub-count"),
      none = document.getElementById("pub-none"),
      items = Array.prototype.slice.call(document.querySelectorAll(".pub-item"));
  if (!q) return;

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  items.forEach(function (el) { el._text = norm(el.dataset.search); });

  function apply() {
    var terms = norm(q.value).split(/\s+/).filter(Boolean), n = 0;
    items.forEach(function (el) {
      var ok = (!year.value || el.dataset.year === year.value) &&
               (!type.value || el.dataset.type === type.value) &&
               terms.every(function (t) { return el._text.indexOf(t) !== -1; });
      el.hidden = !ok;
      if (ok) n++;
    });
    count.textContent = n;
    none.hidden = n !== 0;
  }

  q.addEventListener("input", apply);
  year.addEventListener("change", apply);
  type.addEventListener("change", apply);
  clear.addEventListener("click", function () { q.value = ""; year.value = ""; type.value = ""; apply(); });
})();
