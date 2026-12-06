/**
 * CipherMind — results on a research-area page (<body data-area>): the categories of that area
 * (symmetric: hash functions, block ciphers; post-quantum), each result against the previous best.
 * Rows with a report open it; a `noReport` row opens its paper (`url`, new tab) if it has one and is
 * plain otherwise. Shared chrome lives in site.js.
 */
(function () {
  "use strict";

  const S = window.YISHAN_SITE;
  const { t, pick, el, setFormattedText, svgFromMarkup, ICONS } = S;
  const algorithms = window.YISHAN_ALGORITHMS || [];
  const results = window.YISHAN_RESULTS || [];
  const algMap = new Map(algorithms.map((a) => [a.id, a]));

  // ---------- 2. Categories: one heading + table each (hash functions, block ciphers) ----------
  const pageArea = document.body.dataset.area || "symmetric";
  const categories = (window.YISHAN_CATEGORIES || [{ id: "hash", title: { en: "", zh: "" } }]).filter(
    (c) => (c.area || "symmetric") === pageArea
  );
  const groupsEl = document.getElementById("result-groups");
  const catOf = (r) => (algMap.get(r.algorithm) || {}).category || "hash";

  // A category may rename a column (`columns: { colTime: { en, zh } }`), e.g. when its costs are not time.
  let colLabels = {};
  const colLabel = (key) => pick(colLabels[key]) || t(key);

  function headCell(key) {
    const th = el("th", null, colLabel(key));
    th.scope = "col";
    return th;
  }

  function buildGroup(cat) {
    const items = results.filter((r) => catOf(r) === cat.id);
    if (!items.length) return null;
    const labels = cat.columns || {};
    colLabels = labels;
    const algs = algorithms.filter((a) => (a.category || "hash") === cat.id && items.some((r) => r.algorithm === a.id));
    let active = "all";

    const block = el("div", "result-group");
    const headId = `results-${cat.id}`;
    const head = el("h3", "result-group-title", pick(cat.title));
    head.id = headId;
    block.append(head);

    // Filter pills only when the category has more than one algorithm
    let pills = null;
    if (algs.length > 1) {
      const toolbar = el("div", "toolbar");
      pills = el("div", "filter-group");
      pills.setAttribute("role", "group");
      pills.setAttribute("aria-label", t("filterAll"));
      const defs = [{ id: "all", label: t("filterAll") }].concat(algs.map((a) => ({ id: a.id, label: a.shortName, tone: a.tone })));
      pills.append(
        ...defs.map((d) => {
          const btn = el("button", "filter-btn");
          btn.type = "button";
          btn.dataset.filterAlg = d.id;
          if (d.tone) btn.dataset.tone = d.tone;
          btn.setAttribute("aria-pressed", String(d.id === active));
          const count = d.id === "all" ? items.length : items.filter((r) => r.algorithm === d.id).length;
          btn.append(el("span", null, d.label), el("span", "filter-count", String(count)));
          btn.addEventListener("click", () => {
            active = d.id;
            for (const b of pills.querySelectorAll("[data-filter-alg]")) b.setAttribute("aria-pressed", String(b.dataset.filterAlg === active));
            render();
          });
          return btn;
        })
      );
      toolbar.append(pills);
      block.append(toolbar);
    }

    const panel = el("div", "list-panel");
    const wrap = el("div", "overview-wrap");
    const table = el("table", "overview-table");
    table.setAttribute("aria-labelledby", headId);
    const thead = el("thead");
    const hr = el("tr");
    hr.append(headCell("colTarget"), headCell("colTime"), headCell("colSota"), headCell("colGain"));
    thead.append(hr);
    const tbody = el("tbody");
    table.append(thead, tbody);
    wrap.append(table);
    panel.append(wrap);
    block.append(panel);

    function render() {
      colLabels = labels; // re-rendering after a filter click must use this category's labels
      tbody.replaceChildren(...items.filter((r) => active === "all" || r.algorithm === active).map(resultRow));
    }
    render();
    return block;
  }

  // ---------- 3. Results table: one row per result, against the previous best ----------
  function dataCell(cls, labelKey) {
    const td = el("td", cls);
    td.dataset.label = colLabel(labelKey); // column label for the stacked phone layout
    return td;
  }

  function resultRow(item) {
    const alg = algMap.get(item.algorithm);
    const ov = item.overview || {};
    const tr = el("tr", "ov-row");
    tr.dataset.tone = alg ? alg.tone : "indigo";

    const name = el("th", "ov-name");
    name.scope = "row";
    let link = null;
    if (item.noReport && item.url) {
      link = el("a", "ov-link"); // no report page: the row opens the paper instead
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.title = t("openPaperHint");
      link.append(el("span", null, pick(ov.name) || pick(item.title)), svgFromMarkup(ICONS.arrow));
    } else if (item.noReport) {
      tr.classList.add("is-static"); // no report page yet: plain text, not clickable
    } else {
      link = el("a", "ov-link");
      link.href = S.reportHref(item.id);
      link.title = t("openReportHint");
      link.append(el("span", null, pick(ov.name) || pick(item.title)), svgFromMarkup(ICONS.arrow));
    }
    const nameWrap = el("div", "ov-name-wrap");
    nameWrap.append(el("span", "ov-dot"), link || el("span", "ov-text", pick(ov.name) || pick(item.title)));
    name.append(nameWrap);

    const time = dataCell("ov-time", "colTime");
    time.append(setFormattedText(el("strong"), pick(ov.time) || "—"));

    const sota = dataCell("ov-sota", "colSota");
    if (ov.sota && Array.isArray(ov.sota.lines)) {
      // Several prior results, one per line (each line may carry its own [KEY] citation).
      for (const line of ov.sota.lines) {
        sota.append(setFormattedText(el("span", "ov-sota-value ov-sota-line"), pick(line)));
      }
    } else if (ov.sota) {
      sota.append(setFormattedText(el("span", "ov-sota-value"), pick(ov.sota.value)));
      if (ov.sota.cite) sota.append(" ", setFormattedText(el("span", "ov-cite"), `[${ov.sota.cite}]`));
    } else {
      sota.append("—");
    }

    const gain = dataCell("ov-gain", "colGain");
    gain.append(pick(ov.gain) ? el("span", "ov-gain-value", pick(ov.gain)) : "—");

    tr.append(name, time, sota, gain);
    if (!link) return tr;
    // A click anywhere on the row opens the report (citation links keep their own target;
    // selecting text does not navigate).
    tr.addEventListener("click", (e) => {
      if (e.target.closest("a") || String(window.getSelection())) return;
      link.click();
    });
    return tr;
  }

  groupsEl.replaceChildren(...categories.map(buildGroup).filter(Boolean));

  S.setupReveal([".section-header", ".result-group"]);
})();
