/**
 * CipherMind — shared renderers for lab honours, publications, news, members and
 * research areas. The home page calls them with a limit (summary + "view all"
 * link); the standalone section pages call them without one (full list).
 *
 * Load order: i18n.js → site.js → render.js → home.js | page.js
 */
(function () {
  "use strict";
  const S = window.YISHAN_SITE;
  const { t, pick, el, svgFromMarkup } = S;

  const extLink = (cls, href, text) => {
    const a = el("a", cls, text);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  };

  // ---------- Lab honours (home-honors.js), newest first ----------
  function honorItem(h) {
    const li = el("li", "honor-row");
    li.append(el("time", "honor-date", h.date));
    const body = el("div", "honor-body");
    body.append(el("h3", "honor-title", pick(h.title)), el("p", "honor-award", pick(h.award)));
    const meta = pick(h.meta);
    if (meta) body.append(el("p", "honor-meta", meta));
    if (h.href) body.append(extLink("honor-link", h.href, t("honorReport")));
    li.append(body);
    return li;
  }
  function renderHonors(container, opts = {}) {
    const items = window.CM_HONORS || [];
    const shown = opts.limit ? items.slice(0, opts.limit) : items;
    container.replaceChildren(...shown.map(honorItem));
    return { total: items.length, shown: shown.length };
  }

  // ---------- Publications (home-publications.js), grouped by year ----------
  function pubCard(p) {
    const card = el("article", "pub-card");
    card.id = `pub-${p.id}`;
    const title = el("h4", "pub-title");
    const href = p.doi || p.url;
    title.append(href ? extLink(null, href, p.title) : document.createTextNode(p.title));
    let venue = [p.venue, p.pages].filter(Boolean).join(" · ");
    if (p.publicationYear && p.publicationYear !== p.year) venue += ` · ${t("publishedIn", p.publicationYear)}`;
    const links = el("div", "pub-links");
    if (p.pdf) links.append(extLink("pub-btn", p.pdf, "PDF"));
    if (p.doi) links.append(extLink("pub-btn", p.doi, "DOI"));
    if (p.bibtex) {
      const cite = el("button", "pub-btn", t("citeLabel"));
      cite.type = "button";
      cite.dataset.cite = p.id;
      cite.setAttribute("aria-label", t("citeAria", p.title));
      links.append(cite);
    }
    card.append(title, el("p", "pub-authors", (p.authors || []).join(", ")), el("p", "pub-venue", venue), links);
    return card;
  }
  function renderPublications(container, opts = {}) {
    const papers = window.CM_PUBLICATIONS || [];
    const list = opts.limit ? papers.slice(0, opts.limit) : papers;
    const groups = [];
    list.forEach((p) => {
      const last = groups[groups.length - 1];
      if (last && last.year === p.year) last.papers.push(p);
      else groups.push({ year: p.year, papers: [p] });
    });
    container.replaceChildren(
      ...groups.flatMap((g) => {
        const grid = el("div", "pub-grid");
        grid.append(...g.papers.map(pubCard));
        return [el("h3", "pub-year", String(g.year)), grid];
      })
    );
    return { total: papers.length, shown: list.length };
  }
  // One citation dialog per page. Any [data-cite] button opens it (event
  // delegation, so cards rendered later or on the full page work too).
  function initCiteDialog() {
    const dialog = document.getElementById("cite-dialog");
    if (!dialog || typeof dialog.showModal !== "function" || dialog.dataset.ready) return;
    dialog.dataset.ready = "1";
    const paperEl = dialog.querySelector("[data-cite-paper]");
    const text = dialog.querySelector("[data-cite-text]");
    const status = dialog.querySelector("[data-cite-status]");
    const download = dialog.querySelector("[data-cite-download]");
    let trigger = null;
    document.addEventListener("click", (e) => {
      const btn = e.target instanceof Element ? e.target.closest("[data-cite]") : null;
      if (!btn) return;
      const p = (window.CM_PUBLICATIONS || []).find((x) => x.id === btn.dataset.cite);
      if (!p) return;
      trigger = btn;
      paperEl.textContent = p.title;
      text.value = p.bibtex;
      download.href = p.bibFile || "assets/publications/ciphermind.bib";
      download.hidden = !p.bibFile;
      status.textContent = "";
      dialog.showModal();
      dialog.querySelector("[data-cite-copy]").focus();
    });
    dialog.querySelector("[data-cite-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close(); // click on the backdrop
    });
    dialog.addEventListener("close", () => trigger && trigger.focus());
    dialog.querySelector("[data-cite-copy]").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text.value);
        status.textContent = t("citeCopied");
      } catch {
        text.focus();
        text.select();
        status.textContent = t("citeSelect");
      }
    });
  }

  // ---------- Lab news (home-news.js), newest first ----------
  const NEWS_ORIGINAL = { zh: "阅读原文 ↗", en: "Read the original ↗" };

  function newsItem(n, opts = {}) {
    const li = el("li", "news-row");
    const meta = pick(n.tag) || pick(n.date);
    if (meta) li.append(el(n.tag ? "span" : "time", n.tag ? "news-tag" : "news-date", meta));
    const title = pick(n.title);
    // Research briefs may link to an in-site report, an in-site page anchor or
    // an external URL; lab news uses a plain href. (2026-12-06 merge)
    const href = n.report ? S.reportHref(n.report)
      : n.page ? S.pageHref(n.page, n.hash)
      : n.href || "";
    if (href) {
      const a = el("a", "news-title", title);
      a.href = href;
      if (/^https?:/i.test(href) || /\.(jpe?g|png|webp|pdf)$/i.test(href)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      li.append(a);
    } else {
      li.append(el("span", "news-title", title));
    }
    // The home page shows a plain list; abstracts and original links live on news.html.
    if (opts.summary) {
      const s = pick(n.summary);
      if (s) li.append(el("p", "news-summary", s));
      if (n.href) li.append(extLink("news-original", n.href, pick(NEWS_ORIGINAL)));
    }
    return li;
  }
  // ---------- Rotating hero cards (home-news.js): one card per major story ----------
  function headlineCard(h) {
    const link = document.createElement("a");
    link.className = `headline-link headline-tone-${h.tone || "cool"}`;
    link.href = h.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    // Left: the photograph alone. The two arrow buttons and the dark frame
    // that existed only to hold them were removed (Kai, 2026-12-06), so the
    // card now fills the container edge to edge; the left/right split stays.
    // Only a very light shade blends the photo into the dark copy panel.
    const media = el("div", "headline-media");
    const photo = el("div", "headline-photo");
    photo.style.backgroundImage = `url("${encodeURI(h.photo)}")`;
    photo.setAttribute("role", "img");
    photo.setAttribute("aria-label", pick(h.alt));
    const shade = el("div", "headline-shade");
    shade.setAttribute("aria-hidden", "true");
    media.append(photo, shade);

    // Right: the news copy itself.
    const copy = el("div", "headline-copy");
    const kicker = el("div", "headline-kicker");
    kicker.append(
      el("span", "headline-tag", pick(h.tag)),
      el("span", "headline-meta", `${pick(h.date)} · ${pick(h.source)}`)
    );
    const heading = el("h2", "headline-title", pick(h.title));
    heading.id = "headline-title";
    const more = el("span", "headline-more");
    more.append(
      el("span", null, pick(h.more)),
      svgFromMarkup('<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M6 14 14 6M7 6h7v7"/></svg>')
    );
    copy.append(kicker, heading, el("p", "headline-summary", pick(h.summary)), more);
    link.append(media, copy);
    return link;
  }
  // Rotating hero carousel: two full-width cards, auto-advance every 7s;
  // pauses on hover/focus, off with reduced motion or a hidden tab.
  function renderHeadlines(container) {
    const cards = window.CM_HEADLINES || [];
    if (!cards.length || !container) return;
    const carousel = el("div", "headline-carousel");
    const track = el("div", "headline-track");
    track.append(...cards.map((h) => {
      const slide = el("div", "headline-slide");
      slide.append(headlineCard(h));
      return slide;
    }));
    const dots = el("div", "headline-dots");
    const dotEls = cards.map((_, i) => {
      const d = el("button", "headline-dot");
      d.type = "button";
      d.setAttribute("aria-label", `Headline ${i + 1}`);
      return d;
    });
    dots.append(...dotEls);
    // The dots are the only visible control: Kai asked for the two arrow buttons
    // to be removed. Keyboard arrows and the dots still switch cards.
    carousel.append(track);
    container.replaceChildren(carousel, dots);

    let index = 0;
    let timer = null;
    let paused = false;
    function go(k) {
      index = (k + cards.length) % cards.length;
      track.style.transform = `translateX(${-100 * index}%)`;
      // The frame follows the visible card's colour family so the dark margin
      // around the card never fights the photograph.
      container.dataset.tone = cards[index].tone || "cool";
      // Off-screen cards must not be reachable by keyboard or screen readers.
      [...track.children].forEach((s, i) => {
        const on = i === index;
        s.setAttribute("aria-hidden", String(!on));
        s.inert = !on;
        const a = s.querySelector(".headline-link");
        if (a) a.tabIndex = on ? 0 : -1;
      });
      dotEls.forEach((d, i) => d.setAttribute("aria-current", i === index ? "true" : "false"));
    }
    function stop() { window.clearInterval(timer); timer = null; }
    function restart() {
      stop();
      if (S.reduceMotion || paused || cards.length < 2 || document.hidden) return;
      timer = window.setInterval(() => go(index + 1), 7000);
    }
    dotEls.forEach((d, i) => d.addEventListener("click", () => { go(i); restart(); }));
    container.addEventListener("mouseenter", () => { paused = true; restart(); });
    container.addEventListener("mouseleave", () => { paused = false; restart(); });
    container.addEventListener("focusin", () => { paused = true; restart(); });
    container.addEventListener("focusout", (e) => {
      if (!container.contains(e.relatedTarget)) { paused = false; restart(); }
    });
    container.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { go(index - 1); restart(); }
      else if (e.key === "ArrowRight") { go(index + 1); restart(); }
    });
    document.addEventListener("visibilitychange", restart);
    go(0);
    restart();
  }

  function renderNews(container, opts = {}) {
    const items = window.CM_NEWS || [];
    const shown = opts.limit ? items.slice(0, opts.limit) : items;
    container.replaceChildren(...shown.map((n) => newsItem(n, opts)));
    return { total: items.length, shown: shown.length };
  }
  // ---------- Research briefs (home-news.js): results beside lab news ----------
  // Same row renderer, but a separate data source. Items can link to an
  // in-site report, an in-site page anchor or an external URL.
  function renderResearch(container, opts = {}) {
    const items = window.CM_RESEARCH || [];
    const shown = opts.limit ? items.slice(0, opts.limit) : items;
    container.replaceChildren(...shown.map((n) => newsItem(n, opts)));
    return { total: items.length, shown: shown.length };
  }
  // ---------- Members (home-members.js): faculty, postdocs, PhD students, master's students ----------
  function memberGroups() {
    const data = window.CM_MEMBERS || {};
    return [
      { key: "faculty", label: t("memberFaculty"), people: data.faculty || [] },
      { key: "postdocs", label: t("memberPostdocs"), people: data.postdocs || [] },
      { key: "phd", label: t("memberPhd"), people: (data.students || []).filter((m) => m.degree === "phd") },
      { key: "masters", label: t("memberMasters"), people: (data.students || []).filter((m) => m.degree !== "phd") },
    ].filter((g) => g.people.length);
  }
  function memberCard(m, role) {
    const ext = (cls, href, text) => {
      const a = el("a", cls, text);
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      return a;
    };
    const article = el("article", "member-card");
    const photo = m.homepage ? ext("member-photo", m.homepage) : el("div", "member-photo");
    if (m.homepage) photo.tabIndex = -1;
    if (m.photo) {
      if (m.photoBackground) photo.style.backgroundColor = m.photoBackground;
      if (m.photoBackdrop) photo.style.backgroundImage = `url("${m.photoBackdrop}")`;
      const img = el("img");
      img.src = m.photoDisplay || m.photo;
      img.alt = pick(m.name);
      img.width = m.photoDisplayWidth || m.photoWidth || 1200;
      img.height = m.photoDisplayHeight || m.photoHeight || 720;
      img.loading = "lazy";
      img.decoding = "async";
      photo.append(img);
    } else {
      photo.classList.add("is-pending");
      photo.append(el("span", "member-initials", pick(m.name)), el("em", null, t("memberPhotoPending")));
    }
    const body = el("div", "member-body");
    article.tabIndex = 0;
    const name = m.homepage ? ext("member-name", m.homepage, pick(m.name)) : el("span", "member-name", pick(m.name));
    const head = el("h3", "member-heading");
    head.append(name);
    const meta = role === "phd" || role === "masters" ? t("memberStudentMeta", m.degree, m.enrollmentYear) : pick(m.position);
    body.append(head);
    if (meta) body.append(el("p", "member-meta", meta));
    if (m.keywords) body.append(el("p", "member-topic", pick(m.keywords)));
    if (m.bio) body.append(el("p", "member-bio", pick(m.bio)));
    const contact = el("div", "member-contact");
    if (m.email) {
      const mail = el("a", null, m.email);
      mail.href = `mailto:${m.email}`;
      contact.append(mail);
    }
    if (m.homepage) contact.append(ext(null, m.homepage, t("memberHomepage")));
    (m.links || []).forEach((l) => contact.append(ext(null, l.url, pick(l.label))));
    if (contact.childElementCount) body.append(contact);
    article.append(photo, body);
    return article;
  }
  // Full page: every group laid out as a grid, no carousel.
  function renderMembersGrid(container) {
    const groups = memberGroups();
    container.replaceChildren(
      ...groups.map((g) => {
        const sec = el("section", "members-group");
        sec.id = `members-${g.key}`;
        sec.setAttribute("aria-labelledby", `members-${g.key}-title`);
        const heading = el("h2", "block-title", t("memberGroupHeading", g.label, g.people.length));
        heading.id = `members-${g.key}-title`;
        const grid = el("div", "members-grid");
        grid.append(...g.people.map((m) => memberCard(m, g.key)));
        sec.append(heading, grid);
        return sec;
      })
    );
    return groups.reduce((n, g) => n + g.people.length, 0);
  }

  // ---------- Research areas (research-areas.js) ----------
  function renderAreas(container) {
    const areas = S.AREAS || window.CM_AREAS || [];
    const grid = el("div", "areas-grid");
    areas.forEach((a) => {
      const card = el("article", "area-card");
      const icon = el("span", "area-card-icon");
      icon.append(svgFromMarkup(a.icon));
      const head = el("h3", "area-card-title");
      const link = el("a", null, pick(a.title));
      link.href = S.pageHref(a.href);
      head.append(link);
      card.append(icon, head, el("p", "area-card-desc", pick(a.desc)));
      grid.append(card);
    });
    container.replaceChildren(grid);
    return areas.length;
  }

  window.CM_RENDER = {
    renderHonors,
    renderPublications,
    initCiteDialog,
    renderHeadlines,
    renderNews,
    renderResearch,
    memberGroups,
    memberCard,
    renderMembersGrid,
    renderAreas,
  };
})();
