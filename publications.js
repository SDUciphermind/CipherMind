/* Shared records with the home page. The public catalogue works offline and on GitHub Pages. */
(function () {
  "use strict";
  const { el } = window.YISHAN_SITE;
  const { isZh, localizedHref } = window.YISHAN_I18N;
  const tr = (zh, en) => isZh ? zh : en;
  const $ = (selector) => document.querySelector(selector);
  const results = $("#pub-results");
  const query = $("#pub-query");
  const classic = $("#classic");
  const membersOnly = $("#lab-only");
  const hasPdf = $("#pdf-only");
  const sortText = new Intl.Collator("en", { sensitivity: "base", numeric: true }).compare;
  const count = (n) => tr(n + " 篇", n + (n === 1 ? " paper" : " papers"));
  const typeNames = {
    inproceedings: tr("会议论文", "Conference"),
    article: tr("期刊论文", "Journal"),
    book: tr("专著", "Book"),
    phdthesis: tr("博士论文", "PhD thesis"),
    mastersthesis: tr("硕士论文", "Master’s thesis"),
    misc: tr("其他", "Other"),
  };
  const statusNames = {
    published: tr("已发表", "Published"),
    accepted: tr("已录用", "Accepted"),
    submitted: tr("已投稿", "Submitted"),
  };
  if (!isZh) {
    document.querySelectorAll("[data-en]").forEach((node) => { node.textContent = node.dataset.en; });
    document.title = "Publications · CipherMind Lab";
    document.querySelector('meta[name="description"]').content = document.title;
    query.placeholder = "Search titles, authors, venues or DOIs";
  }
  $(".db-controls").setAttribute("aria-label", tr("筛选条件", "Filters"));
  $(".db-groups").setAttribute("aria-label", tr("分组方式", "Group by"));

  function button(text, cls, action) {
    const btn = el("button", cls, text);
    btn.type = "button";
    btn.addEventListener("click", action);
    return btn;
  }
  function external(text, address) {
    const a = el("a", null, text);
    a.href = address;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }

  // Add aliases only for exact matches with the public team directory.
  const members = new Map(Object.values(window.CM_MEMBERS).flat().map(({ name }) => [name.en, name.zh]));
  function authorName(name) {
    return isZh && members.has(name) ? members.get(name) + " · " + name : name;
  }
  function normalize(text) {
    return String(text).normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
      .replace(/[‐‑‒–—]/g, "-").replace(/\s+/g, " ").trim();
  }
  function aliases(name) {
    return [name, members.get(name), name.split(" ").reverse().join(" ")].filter(Boolean).map(normalize);
  }
  const authorSearch = name => aliases(name).join(" ");
  const papers = window.CM_PUBLICATIONS.map((p) => {
    // Imported records store these fields on single lines in their BibTeX entries.
    const bib = p.bibtex || "";
    const fields = Object.fromEntries(Array.from(bib.matchAll(/^\s*(\w+)\s*=\s*[{"](.+)[}"],?\s*$/gm),
      ([, key, value]) => [key.toLowerCase(), value]));
    const type = p.type || bib.match(/^@(\w+)/)?.[1].toLowerCase() || "misc";
    const status = p.status || "published";
    const venue = p.venue.replace(/\s+\d+(?:\(\d+\))?$/, "");
    const publisher = p.publisher || fields.publisher;
    const year = String(p.year);
    const search = normalize([p.title, p.venue, fields.journal, fields.booktitle, publisher, p.id,
      ...p.authors.map(authorSearch), p.doi, p.url, year, typeNames[type], statusNames[status]].join(" "));
    return { ...p, year, type, status, venueName: venue, publisher, search };
  }).sort((a, b) => b.year - a.year);
  const facets = [
    { key: "author", title: tr("作者", "Author"), values: p => p.authors, name: authorName, match: authorSearch },
    { key: "venue", title: tr("会议 / 期刊", "Venue"), values: p => [p.venueName] },
    { key: "type", title: tr("类型", "Type"), values: p => [p.type], name: v => typeNames[v] || v },
    { key: "year", title: tr("年份", "Year"), values: p => [p.year] },
    { key: "status", title: tr("发表状态", "Status"), values: p => [p.status], name: v => statusNames[v] || v },
  ];
  for (const f of facets) {
    f.name ||= (v) => v;
    f.match ||= normalize;
    f.options = [...new Set(papers.flatMap(f.values))].sort(sortText);
    if (f.key === "year") f.options.reverse();
    f.selected = new Set();
  }
  const [authors, venues] = facets;
  const titles = new Set(papers.map(p => normalize(p.title)));
  const doiKey = value => normalize(value).replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/, "");
  const dois = new Map(papers.filter(p => p.doi).map(p => [doiKey(p.doi), p.id]));
  let group = "year";
  let matched = [];

  // Match a full name as one author, even in a query such as "Kai Hu 2025".
  // Splitting it into two substrings would let unrelated fields satisfy each half.
  const names = new Map(authors.options.flatMap(a => aliases(a).map(alias => [alias, a])));
  const nameLength = Math.max(1, ...Array.from(names.keys(), s => s.split(" ").length));
  function searchTerms(input) {
    const text = normalize(input);
    const id = dois.get(doiKey(text));
    if (id) return [p => p.id === id];
    if (titles.has(text)) return [p => normalize(p.title) === text];
    const words = text.split(" ").filter(Boolean);
    const tests = [];
    for (let i = 0; i < words.length;) {
      let length = Math.min(nameLength, words.length - i);
      while (length > 1 && !names.has(words.slice(i, i + length).join(" "))) length--;
      const term = words.slice(i, i + length).join(" ");
      const author = names.get(term);
      const venue = venues.options.find(v => normalize(v) === term);
      if (author) tests.push(p => p.authors.includes(author));
      else if (venue) tests.push(p => p.venueName === venue);
      else if (/^\d{4}$/.test(term)) tests.push(p => p.year === term);
      else tests.push(p => p.search.includes(term));
      i += length;
    }
    return tests;
  }

  // Use the original publication year for references, separate from the website grouping year.
  const pagesText = (p) => /^\d+[-–]\d+$/.test(p.pages) ? "pp. " + p.pages.replace("-", "–") : p.pages;
  const bibKey = p => p.bibtex?.match(/^@\w+\s*{\s*([^,\s]+)/)?.[1] || p.id;
  function reference(p, latex = false) {
    const date = p.publicationYear || p.year;
    const source = [p.venue, pagesText(p), p.venue.includes(String(date)) ? "" : date].filter(Boolean).join(", ");
    const text = p.authors.join(", ") + ". " + p.title + (/[.?!]$/.test(p.title) ? " " : ". ") +
      source + "." + (p.doi ? " " + p.doi : "");
    if (!latex) return text;
    return "\\bibitem{" + bibKey(p) + "}\n" + text.replace(/[&%$#_{}]/g, "\\$&")
      .replace(/F₂⁸/g, "$\\mathbf{F}_{2^8}$").replace(/𝔽ₚ/g, "$\\mathbb{F}_p$")
      .replace(/Fₚ/g, "$\\mathbf{F}_p$").replace(/χ²/g, "$\\chi^2$")
      .replace(/×/g, "$\\times$").replace(/[‐‑]/g, "-").replace(/–/g, "--").replace(/—/g, "---");
  }

  function readLocation() {
    const params = new URLSearchParams(location.search);
    for (const f of facets) {
      f.selected = new Set(params.getAll(f.key).filter(v => f.options.includes(v)));
    }
    query.value = params.get("q") || "";
    group = ["type", "author"].includes(params.get("group")) ? params.get("group") : "year";
    membersOnly.checked = params.get("lab") === "1";
    hasPdf.checked = params.get("pdf") === "1";
    classic.checked = params.get("view") === "citations";
  }
  function currentUrl(author) {
    const url = new URL(location.href);
    const params = new URLSearchParams();
    if (!isZh) params.set("lang", "en");
    if (query.value.trim()) params.set("q", query.value.trim());
    for (const f of facets) {
      const values = author && f === authors ? [author] : f.selected;
      for (const value of values) params.append(f.key, value);
    }
    if (group !== "year") params.set("group", group);
    if (group === "author" && membersOnly.checked && (!author || members.has(author))) params.set("lab", "1");
    if (hasPdf.checked) params.set("pdf", "1");
    if (classic.checked) params.set("view", "citations");
    url.search = params.toString();
    url.hash = "";
    return url;
  }
  function update() {
    const url = currentUrl();
    // Some browsers won't let file:// pages change their own query string.
    try { history.replaceState(null, "", url); } catch { /* The filters still work offline. */ }
    render();
  }
  function matchPaper(p, except, tokens) {
    return (!hasPdf.checked || p.pdf) && tokens.every(test => test(p)) &&
      facets.every(f => f === except || !f.selected.size || f.values(p).some(v => f.selected.has(v)));
  }

  let noticeTimer;
  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      const notice = $("#copy-notice");
      notice.textContent = message;
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => { notice.textContent = ""; }, 2400);
    } catch {
      const dlg = $("#copy-manual");
      const field = dlg.querySelector("textarea");
      field.value = text;
      dlg.showModal();
      field.select();
    }
  }
  function download(text, filename) {
    const a = el("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  // A filter shows how many papers would match each option under the other filters.
  function makeFilter(f) {
    const menu = el("details", "db-filter");
    const summary = el("summary");
    const panel = el("div", "db-panel");
    const options = el("div", "db-choices");
    const find = el("input");
    const empty = el("span", "db-missing", tr("未找到匹配项", "No matches"));
    const items = new Map();
    find.type = "search";
    find.placeholder = tr("搜索", "Search") + " · " + f.title;
    find.setAttribute("aria-label", find.placeholder);
    function limit() {
      const term = normalize(find.value);
      let visible = 0;
      for (const [v, item] of items) {
        item.row.hidden = !f.match(v).includes(term);
        if (!item.row.hidden) visible++;
      }
      empty.hidden = visible > 0;
    }
    find.addEventListener("input", limit);
    if (f.options.length > 7) panel.append(find);
    for (const v of f.options) {
      const row = el("label");
      const input = el("input");
      input.type = "checkbox";
      input.value = v;
      const n = el("span", "db-n");
      input.addEventListener("change", () => {
        if (input.checked) f.selected.add(v);
        else f.selected.delete(v);
        if (f === authors && !members.has(v)) membersOnly.checked = false;
        update();
      });
      row.append(input, el("span", null, f.name(v)), n);
      options.append(row);
      items.set(v, { row, input, n });
    }
    const clear = button(tr("清除", "Clear"), "", () => { f.selected.clear(); update(); });
    const done = button(tr("完成", "Done"), "", () => { menu.open = false; summary.focus(); });
    const footer = el("div", "db-panel-actions");
    footer.append(clear, done);
    panel.append(options, empty, footer);
    menu.append(summary, panel);
    menu.addEventListener("toggle", () => {
      if (!menu.open) return;
      closeMenus(menu);
      find.value = "";
      limit();
      options.scrollTop = 0;
      if (find.isConnected && window.matchMedia("(pointer: fine)").matches) find.focus();
    });
    menu.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { menu.open = false; summary.focus(); }
    });
    $("#pub-filters").append(menu);
    f.refresh = (tokens) => {
      const totals = new Map();
      for (const p of papers) {
        if (!matchPaper(p, f, tokens)) continue;
        for (const v of f.values(p)) totals.set(v, (totals.get(v) || 0) + 1);
      }
      summary.textContent = f.title + (f.selected.size ? " (" + f.selected.size + ")" : "");
      summary.classList.toggle("active", f.selected.size > 0);
      clear.disabled = !f.selected.size;
      for (const [v, item] of items) {
        item.input.checked = f.selected.has(v);
        item.input.disabled = !item.input.checked && !totals.has(v);
        item.n.textContent = totals.get(v) || 0;
      }
      limit();
    };
  }
  function closeMenus(keep) {
    for (const open of document.querySelectorAll(".db-filter[open]")) {
      if (open !== keep) open.open = false;
    }
  }
  function clearFilters() {
    for (const f of facets) f.selected.clear();
    hasPdf.checked = membersOnly.checked = false;
    query.value = "";
    update();
    query.focus();
  }
  function renderFilters(tokens) {
    const applied = $("#applied");
    applied.replaceChildren();
    for (const f of facets) {
      f.refresh?.(tokens);
      for (const value of f.selected) {
        const chip = button(f.name(value) + " ×", "db-chip", () => {
          f.selected.delete(value);
          update();
        });
        chip.setAttribute("aria-label", tr("移除 ", "Remove ") + f.name(value));
        applied.append(chip);
      }
    }
    applied.hidden = !applied.childElementCount && !query.value.trim() && !hasPdf.checked && !membersOnly.checked;
    if (!applied.hidden) applied.append(button(tr("全部清除", "Clear all"), "db-clear", clearFilters));
  }

  // The author view repeats coauthored papers only for display. Exports use the original result set.
  function groupsFor(list) {
    const buckets = new Map();
    for (const p of list) {
      const keys = group === "author" ? p.authors : [p[group]];
      for (const key of keys) {
        if (group === "author") {
          if (membersOnly.checked && !members.has(key)) continue;
          if (authors.selected.size && !authors.selected.has(key)) continue;
        }
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(p);
      }
    }
    const groups = [...buckets];
    if (group === "author") groups.sort(([a, x], [b, y]) => y.length - x.length || sortText(a, b));
    return groups;
  }

  function authorLinks(p) {
    const cell = el("td", "db-authors");
    p.authors.forEach((author, idx) => {
      if (idx) cell.append(", ");
      const a = el("a", "", author);
      a.href = currentUrl(author).href;
      a.title = tr("查看该作者的论文", "View papers by this author") + " · " + authorName(author);
      if (authors.selected.has(author)) a.className = "chosen";
      cell.append(a);
    });
    return cell;
  }
  function venueCell(p) {
    const cell = el("td", "db-venue");
    cell.append(el("span", null, p.venue.includes(p.year) ? p.venue : p.venue + " · " + p.year));
    const year = p.publicationYear && String(p.publicationYear) !== p.year
      ? tr(p.publicationYear + " 年出版", "Published " + p.publicationYear) : "";
    const meta = [typeNames[p.type] || p.type, pagesText(p), year];
    if (p.status !== "published") meta.push(statusNames[p.status] || p.status);
    cell.append(el("small", null, meta.filter(Boolean).join(" · ")));
    if (p.publisher) cell.title = p.publisher;
    return cell;
  }

  function sourcePanel(p, row, toggle, format) {
    const existing = row.nextElementSibling;
    const wasOpen = toggle.getAttribute("aria-expanded") === "true";
    if (existing?.classList.contains("db-source")) existing.remove();
    row.querySelectorAll("[aria-expanded]").forEach(b => b.setAttribute("aria-expanded", "false"));
    if (wasOpen) return;
    const content = format === "BibTeX" ? p.bibtex.trim() : reference(p, true);
    const panel = el("tr", "db-source");
    const cell = el("td");
    cell.colSpan = row.cells.length;
    const head = el("div", "db-source-head");
    const filename = p.id + (format === "BibTeX" ? ".bib" : ".tex");
    const close = button("×", "db-close", () => {
      panel.remove();
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    });
    close.setAttribute("aria-label", tr("关闭", "Close"));
    head.append(el("strong", null, format),
      button(tr("复制", "Copy"), "", () => copy(content, tr("已复制 ", "Copied ") + format)),
      button(tr("下载", "Download"), "", () => download(content + "\n", filename)), close);
    cell.append(head, el("pre", null, content));
    panel.append(cell);
    toggle.setAttribute("aria-expanded", "true");
    row.after(panel);
  }
  function actions(p, row) {
    const cell = el("td", "db-actions");
    const links = el("div");
    if (p.pdf) links.append(external("PDF", p.pdf));
    if (p.doi) links.append(external("DOI", p.doi));
    else if (p.url) links.append(external(tr("原文", "Link"), p.url));
    const copyCite = button("", "db-copy", () => copy(reference(p), tr("已复制引用", "Citation copied")));
    copyCite.title = tr("复制引用", "Copy citation");
    copyCite.setAttribute("aria-label", copyCite.title + " · " + p.title);
    copyCite.append($("#copy-results svg").cloneNode(true));
    links.append(copyCite);
    const formats = el("div");
    for (const format of ["BibTeX", "LaTeX"]) {
      if (format === "BibTeX" && !p.bibtex) continue;
      const trigger = button(format, "", () => sourcePanel(p, row, trigger, format));
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-label", format + " · " + p.title);
      formats.append(trigger);
    }
    cell.append(links, formats);
    return cell;
  }

  function makeGroup(key, list, assignedIds) {
    const name = group === "author" ? authorName(key) : group === "type" ? typeNames[key] || key : key;
    const section = el("details", "db-group");
    section.open = group !== "author" || authors.selected.size > 0 ||
      (location.hash.startsWith("#pub-") && list.some(p => "#pub-" + p.id === location.hash));
    const header = el("summary");
    header.append(el("span", null, name), el("small", null, count(list.length)));
    section.append(header);
    // Author lists can be long. Build hidden tables only when the reader opens one.
    function openTable() {
      if (!section.open || section.querySelector("table")) return;
      section.append(makeTable(name, list, assignedIds));
    }
    if (section.open) openTable();
    else section.addEventListener("toggle", openTable);
    return section;
  }
  function makeTable(name, list, assignedIds) {
    const table = el("table", classic.checked ? "db-table db-classic" : "db-table");
    table.setAttribute("aria-label", name);
    const headings = classic.checked
      ? ["#", tr("参考文献", "Citation"), tr("资源与引用", "Links & citations")]
      : ["#", tr("论文题目", "Title"), tr("作者", "Authors"), tr("会议 / 期刊", "Venue"), tr("资源与引用", "Links & citations")];
    const labels = table.createTHead().insertRow();
    for (const text of headings) {
      const th = el("th", "", text);
      th.scope = "col";
      labels.append(th);
    }
    const body = table.createTBody();
    list.forEach((p, i) => {
      const row = body.insertRow();
      row.className = "db-paper";
      if (!assignedIds.has(p.id)) {
        row.id = "pub-" + p.id;
        assignedIds.add(p.id);
      }
      row.append(el("td", "db-index", String(i + 1)));
      if (classic.checked) {
        row.append(el("td", "db-citation", reference(p)));
      } else {
        const title = el("td", "db-title");
        const url = p.doi || p.url;
        title.append(url ? external(p.title, url) : p.title);
        row.append(title, authorLinks(p), venueCell(p));
      }
      row.append(actions(p, row));
    });
    return table;
  }
  function render() {
    const tokens = searchTerms(query.value);
    membersOnly.parentElement.hidden = group !== "author";
    if (group !== "author") membersOnly.checked = false;
    const selection = papers.filter(p => matchPaper(p, null, tokens));
    const groups = groupsFor(selection);
    const shown = new Set(groups.flatMap(([, list]) => list.map(p => p.id)));
    matched = selection.filter(p => shown.has(p.id));
    renderFilters(tokens);
    document.querySelectorAll("[data-group]").forEach(b => {
      b.setAttribute("aria-pressed", String(group === b.dataset.group));
    });
    document.querySelectorAll("[data-lang-switch]").forEach(a => {
      a.href = localizedHref(a.dataset.langSwitch);
    });
    $("#pub-count").textContent = tr("共 " + matched.length + " 篇", count(matched.length));
    $("#pub-empty").hidden = matched.length > 0;
    $("#copy-results").disabled = !matched.length;
    $("#export-results").disabled = !matched.some(p => p.bibtex);
    $("#copy-results span").textContent = matched.length === papers.length
      ? tr("复制全部引用", "Copy all citations") : tr("复制结果引用", "Copy citations");
    const ids = new Set();
    results.replaceChildren(...groups.map(([key, list]) => makeGroup(key, list, ids)));
  }

  for (const f of facets) {
    // Only display a status selector once there is more than one publication status.
    if (f.key !== "status" || f.options.length > 1) makeFilter(f);
  }
  document.addEventListener("click", (e) => closeMenus(e.target.closest(".db-filter")));
  document.addEventListener("focusin", (e) => closeMenus(e.target.closest(".db-filter")));
  query.addEventListener("input", update);
  [classic, hasPdf, membersOnly].forEach(input => input.addEventListener("change", update));
  document.querySelectorAll("[data-group]").forEach(b => {
    b.addEventListener("click", () => { group = b.dataset.group; update(); });
  });
  $("[data-clear]").addEventListener("click", clearFilters);
  $("#copy-results").addEventListener("click", () => {
    copy(matched.map(p => reference(p)).join("\n\n"),
      tr("已复制 " + matched.length + " 条引用", "Copied citations for " + count(matched.length)));
  });
  $("#export-results").addEventListener("click", () => {
    const records = matched.filter(p => p.bibtex).map(p => p.bibtex.trim());
    download(records.join("\n\n") + "\n", "ciphermind-" + records.length + ".bib");
  });
  readLocation();
  render();
  if (location.hash.startsWith("#pub-")) {
    const row = document.getElementById(location.hash.slice(1));
    if (row) {
      row.closest("details").open = true;
      row.scrollIntoView({ block: "center" });
    }
  }
})();
