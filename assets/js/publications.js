(function () {
  var PER_PAGE = 10;
  var q = document.getElementById("pub-search"),
      year = document.getElementById("pub-year"),
      type = document.getElementById("pub-type"),
      clear = document.getElementById("pub-clear"),
      count = document.getElementById("pub-count"),
      none = document.getElementById("pub-none"),
      pager = document.getElementById("pub-pager"),
      items = Array.prototype.slice.call(document.querySelectorAll(".pub-item")),
      matches = items, page = 1, viewAll = false;
  if (!q) return;

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  items.forEach(function (el) { el._text = norm(el.dataset.search); });

  function filter() {
    var terms = norm(q.value).split(/\s+/).filter(Boolean);
    matches = items.filter(function (el) {
      return (!year.value || el.dataset.year === year.value) &&
             (!type.value || el.dataset.type === type.value) &&
             terms.every(function (t) { return el._text.indexOf(t) !== -1; });
    });
    page = 1;
    render();
  }

  function button(label, text, target, opts) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.setAttribute("aria-label", label);
    if (opts.current) b.setAttribute("aria-current", "page");
    if (opts.disabled) b.disabled = true;
    else b.addEventListener("click", function () { go(target); });
    return b;
  }

  function render() {
    var perPage = viewAll ? Math.max(matches.length, 1) : PER_PAGE,
        pages = Math.max(1, Math.ceil(matches.length / perPage)),
        start = (page - 1) * perPage,
        shown = matches.slice(start, start + perPage);
    items.forEach(function (el) {
      var i = shown.indexOf(el);
      el.hidden = i === -1;
      el.classList.toggle("pub-alt", i % 2 === 1);
    });

    count.textContent = matches.length === 0 ? "0 publications" :
      "Showing " + (start + 1) + "–" + (start + shown.length) + " of " + matches.length + " publications";
    none.hidden = matches.length !== 0;

    pager.textContent = "";
    pager.hidden = matches.length <= PER_PAGE;
    if (pager.hidden) return;
    if (!viewAll) {
      pager.appendChild(button("Previous page", "Previous", page - 1, { disabled: page === 1 }));
      for (var i = 1; i <= pages; i++) {
        pager.appendChild(button("Page " + i, String(i), i, { current: i === page }));
      }
      pager.appendChild(button("Next page", "Next", page + 1, { disabled: page === pages }));
    }
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "pub-viewall";
    toggle.textContent = viewAll ? "Show 10 per page" : "View all";
    toggle.addEventListener("click", function () {
      viewAll = !viewAll;
      page = 1;
      render();
      pager.querySelector(".pub-viewall").focus();
    });
    pager.appendChild(toggle);
  }

  function go(n) {
    page = n;
    render();
    var first = matches[(page - 1) * PER_PAGE];
    if (first) {
      var h = first.querySelector("h2");
      h.tabIndex = -1;
      h.focus();
      first.scrollIntoView({ block: "start" });
    }
  }

  q.addEventListener("input", filter);
  year.addEventListener("change", filter);
  type.addEventListener("change", filter);
  clear.addEventListener("click", function () { q.value = ""; year.value = ""; type.value = ""; filter(); });
  render();
})();
