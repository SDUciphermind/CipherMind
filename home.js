/**
 * CipherMind — home page: poster carousel, lab news, research directions, members, publications, lab honours.
 */
(function () {
  "use strict";

  const S = window.YISHAN_SITE;
  const { t, pick, el, svgFromMarkup } = S;
  document.title = t("pageTitle");

  // ---------- Research: six rows of names on the left, the selected one's intro in a box on the right ----------
  (function setupTeams() {
    const root = document.getElementById("team-board");
    if (!root) return;

    const tabList = el("div", "team-tabs");
    tabList.setAttribute("role", "tablist");
    tabList.setAttribute("aria-orientation", "vertical");
    tabList.setAttribute("aria-labelledby", "research-title");
    const intro = el("div", "team-intro");

    const hueOf = (a) => String(a.hue == null ? 220 : a.hue);
    const teams = S.AREAS.map((a, i) => {
      const tabId = `team-tab-${a.id}`;
      const panelId = `team-intro-${a.id}`;

      const tab = el("button", "team-tab");
      tab.type = "button";
      tab.id = tabId;
      tab.style.setProperty("--h", hueOf(a));
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panelId);
      tab.append(el("span", "team-tab-name", pick(a.title)));

      const item = el("div", "team-intro-item");
      item.id = panelId;
      item.setAttribute("role", "tabpanel");
      item.setAttribute("aria-labelledby", tabId);
      const link = el("a", "team-intro-link");
      link.href = S.pageHref(a.href);
      link.append(
        el("span", null, t("learnMore")),
        svgFromMarkup('<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m8 4 6 6-6 6"/></svg>')
      );
      item.append(el("h3", "team-intro-title", pick(a.title)), el("p", "team-intro-text", pick(a.desc)), link);

      tabList.append(tab);
      intro.append(item);
      return { tab, item, link, hue: hueOf(a) };
    });
    root.replaceChildren(tabList, intro);

    function activate(i) {
      intro.style.setProperty("--h", teams[i].hue);
      teams.forEach((p, k) => {
        const on = k === i;
        p.tab.classList.toggle("is-active", on);
        p.tab.setAttribute("aria-selected", String(on));
        p.tab.tabIndex = on ? 0 : -1;
        p.item.classList.toggle("is-active", on);
        p.item.setAttribute("aria-hidden", String(!on));
        p.link.tabIndex = on ? 0 : -1;
      });
    }
    // Selected by click (or keyboard); hovering only enlarges the row (CSS)
    teams.forEach((p, i) => {
      p.tab.addEventListener("click", () => activate(i));
      p.tab.addEventListener("focus", () => activate(i));
    });
    // Arrow keys move between teams (tab pattern)
    tabList.addEventListener("keydown", (e) => {
      const cur = teams.findIndex((p) => p.tab === document.activeElement);
      if (cur < 0) return;
      let next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (cur + 1) % teams.length;
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (cur - 1 + teams.length) % teams.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = teams.length - 1;
      if (next === null) return;
      e.preventDefault();
      teams[next].tab.focus();
    });
    activate(0); // 对称密码设计与分析 shown by default
  })();

  // ---------- Lab honours (from home-honors.js) ----------
  (function setupHonors() {
    const list = document.getElementById("honors-list");
    const items = window.CM_HONORS || [];
    if (!list) return;
    list.replaceChildren(
      ...items.map((h) => {
        const li = el("li", "honor-row");
        li.append(el("time", "honor-date", h.date));
        const body = el("div", "honor-body");
        body.append(el("h3", "honor-title", pick(h.title)), el("p", "honor-award", pick(h.award)));
        const meta = pick(h.meta);
        if (meta) body.append(el("p", "honor-meta", meta));
        if (h.href) {
          const a = el("a", "honor-link", t("honorReport"));
          a.href = h.href;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          body.append(a);
        }
        li.append(body);
        return li;
      })
    );
  })();

  // ---------- Members (from home-members.js): four groups on the left (students split by degree), a card carousel on the right ----------
  (function setupMembers() {
    const root = document.getElementById("members-panel");
    const data = window.CM_MEMBERS;
    if (!root || !data) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const groups = [
      { key: "faculty", label: t("memberFaculty"), people: data.faculty || [] },
      { key: "postdocs", label: t("memberPostdocs"), people: data.postdocs || [] },
      { key: "phd", label: t("memberPhd"), people: (data.students || []).filter((m) => m.degree === "phd") },
      { key: "masters", label: t("memberMasters"), people: (data.students || []).filter((m) => m.degree !== "phd") },
    ].filter((g) => g.people.length);

    const extLink = (cls, href, text) => {
      const a = el("a", cls, text);
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      return a;
    };

    function card(m, role) {
      const article = el("article", "member-card");
      const photo = m.homepage ? extLink("member-photo", m.homepage) : el("div", "member-photo");
      if (m.homepage) photo.tabIndex = -1;
      if (m.photo) {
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
      article.tabIndex = 0; // the card scrolls; focusable so the keyboard can scroll it
      const name = m.homepage ? extLink("member-name", m.homepage, pick(m.name)) : el("span", "member-name", pick(m.name));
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
      if (m.homepage) contact.append(extLink(null, m.homepage, t("memberHomepage")));
      (m.links || []).forEach((l) => contact.append(extLink(null, l.url, pick(l.label))));
      if (contact.childElementCount) body.append(contact);
      article.append(photo, body);
      return article;
    }

    const tabs = el("div", "member-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-orientation", "vertical");
    tabs.setAttribute("aria-label", t("memberGroupsAria"));

    const stage = el("div", "member-stage");
    const top = el("div", "member-stage-top");
    const prev = el("button", "member-ctrl", "←");
    const next = el("button", "member-ctrl", "→");
    const counter = el("span", "member-counter");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", t("memberPrev"));
    next.setAttribute("aria-label", t("memberNext"));
    counter.setAttribute("aria-live", "polite");
    const controls = el("div", "member-controls");
    controls.append(prev, counter, next);
    top.append(el("h3", "member-stage-title", t("memberCards")), controls);
    stage.append(top);

    groups.forEach((g, i) => {
      const tab = el("button", "member-tab", g.label);
      tab.type = "button";
      tab.id = `member-tab-${g.key}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", `member-panel-${g.key}`);
      tab.addEventListener("click", () => setGroup(i));
      tabs.append(tab);
      const panel = el("div", "member-viewport");
      panel.id = `member-panel-${g.key}`;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      const track = el("div", "member-track");
      track.append(...g.people.map((m) => card(m, g.key)));
      panel.append(track);
      stage.append(panel);
      Object.assign(g, { tab, panel, track, index: 0 });
    });
    root.append(tabs, stage);

    let current = 0;
    function setSlide(n) {
      const g = groups[current];
      const count = g.people.length;
      g.index = ((n % count) + count) % count;
      g.track.style.transform = `translateX(-${g.index * 100}%)`;
      [...g.track.children].forEach((c, k) => {
        c.setAttribute("aria-hidden", String(k !== g.index));
        c.inert = k !== g.index;
      });
      counter.textContent = `${g.index + 1} / ${count}`;
    }
    function setGroup(i, focus) {
      current = i;
      groups.forEach((g, k) => {
        const on = k === i;
        g.tab.classList.toggle("is-active", on);
        g.tab.setAttribute("aria-selected", String(on));
        g.tab.tabIndex = on ? 0 : -1;
        g.panel.hidden = !on;
      });
      setSlide(groups[i].index);
      if (focus) groups[i].tab.focus();
      restart();
    }
    prev.addEventListener("click", () => { setSlide(groups[current].index - 1); restart(); });
    next.addEventListener("click", () => { setSlide(groups[current].index + 1); restart(); });
    tabs.addEventListener("keydown", (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      let i = null;
      if (e.key in keys) i = (current + keys[e.key] + groups.length) % groups.length;
      else if (e.key === "Home") i = 0;
      else if (e.key === "End") i = groups.length - 1;
      if (i === null) return;
      e.preventDefault();
      setGroup(i, true);
    });

    // Auto-advance like the team site; pauses on hover/focus, off with reduced motion.
    let timer = null;
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() {
      stop();
      if (reduceMotion.matches || document.hidden || root.matches(":hover, :focus-within")) return;
      if (groups[current].people.length < 2) return;
      timer = setInterval(() => setSlide(groups[current].index + 1), 4600);
    }
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", restart);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", () => setTimeout(restart, 0));
    document.addEventListener("visibilitychange", restart);

    setGroup(0);
  })();

  // ---------- Publications (from home-publications.js), grouped by year, with a BibTeX dialog ----------
  (function setupPublications() {
    const list = document.getElementById("pub-list");
    const papers = window.CM_PUBLICATIONS || [];
    if (!list) return;

    const extLink = (cls, href, text) => {
      const a = el("a", cls, text);
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      return a;
    };

    const groups = [];
    papers.forEach((p) => {
      const last = groups[groups.length - 1];
      if (last && last.year === p.year) last.papers.push(p);
      else groups.push({ year: p.year, papers: [p] });
    });

    list.replaceChildren(
      ...groups.flatMap((g) => {
        const grid = el("div", "pub-grid");
        grid.append(
          ...g.papers.map((p) => {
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
              cite.setAttribute("aria-label", t("citeAria", p.title));
              cite.addEventListener("click", () => openCite(p, cite));
              links.append(cite);
            }
            card.append(title, el("p", "pub-authors", (p.authors || []).join(", ")), el("p", "pub-venue", venue), links);
            return card;
          })
        );
        return [el("h3", "pub-year", String(g.year)), grid];
      })
    );

    // Citation dialog
    const dialog = document.getElementById("cite-dialog");
    if (!dialog || typeof dialog.showModal !== "function") return;
    const paperEl = dialog.querySelector("[data-cite-paper]");
    const text = dialog.querySelector("[data-cite-text]");
    const status = dialog.querySelector("[data-cite-status]");
    const download = dialog.querySelector("[data-cite-download]");
    let trigger = null;

    function openCite(p, btn) {
      trigger = btn;
      paperEl.textContent = p.title;
      text.value = p.bibtex;
      download.href = p.bibFile || "assets/publications/ciphermind.bib";
      download.hidden = !p.bibFile;
      status.textContent = "";
      dialog.showModal();
      dialog.querySelector("[data-cite-copy]").focus();
    }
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
  })();

  // ---------- Lab news list (from home-news.js) ----------
  (function setupNews() {
    const list = document.getElementById("news-list");
    const items = window.CM_NEWS || [];
    if (!list) return;
    list.replaceChildren(
      ...items.map((n) => {
        const li = el("li", "news-row");
        const meta = pick(n.tag) || pick(n.date);
        if (meta) li.append(el(n.tag ? "span" : "time", n.tag ? "news-tag" : "news-date", meta));
        const title = pick(n.title);
        if (n.report || n.page) {
          const a = el("a", "news-title", title);
          a.href = n.report ? S.reportHref(n.report) : S.pageHref(n.page, n.hash);
          li.append(a);
        } else if (n.href) {
          const a = el("a", "news-title", title);
          a.href = n.href;
          if (/^https?:/i.test(n.href) || /\.(jpe?g|png|webp|pdf)$/i.test(n.href)) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
          li.append(a);
        } else {
          li.append(el("span", "news-title", title));
        }
        return li;
      })
    );
  })();

  // ---------- Poster carousel (slides from home-banner.js) ----------
  (function setupBanner() {
    const root = document.getElementById("banner");
    const track = document.getElementById("banner-track");
    const dotsEl = document.getElementById("banner-dots");
    const slides = window.CM_BANNER || [];
    if (!root || !track || !slides.length) {
      if (root) root.hidden = true;
      return;
    }

    const total = slides.length;
    const DELAY = 6000;
    let index = 0;
    let timer = null;
    let paused = false;

    const slideEls = slides.map((s, i) => {
      const slide = el(s.href ? "a" : "div", "banner-slide");
      if (s.href) slide.href = s.href;
      slide.setAttribute("role", "group");
      slide.setAttribute("aria-roledescription", "slide");
      slide.setAttribute("aria-label", t("bannerGoTo", i + 1, total));
      slide.style.backgroundColor = s.color || "#0b1430";
      if (s.image) slide.style.backgroundImage = `url("${encodeURI(s.image)}")`;
      const caption = pick(s.caption);
      if (caption) {
        const wrap = el("div", "banner-caption-wrap");
        wrap.append(el("p", "banner-caption", caption));
        slide.append(wrap);
        if (s.image) slide.classList.add("has-image");
      }
      return slide;
    });
    track.replaceChildren(...slideEls);

    const dots = slides.map((_, i) => {
      const dot = el("button", "banner-dot");
      dot.type = "button";
      dot.setAttribute("aria-label", t("bannerGoTo", i + 1, total));
      dot.addEventListener("click", () => {
        go(i);
        restart();
      });
      return dot;
    });
    dotsEl.replaceChildren(...dots);

    function go(i) {
      index = (i + total) % total;
      track.style.transform = `translateX(${-100 * index}%)`;
      slideEls.forEach((s, k) => {
        const on = k === index;
        s.setAttribute("aria-hidden", String(!on));
        if (s.tagName === "A") s.tabIndex = on ? 0 : -1;
      });
      dots.forEach((d, k) => d.setAttribute("aria-current", k === index ? "true" : "false"));
    }

    function stop() {
      window.clearInterval(timer);
      timer = null;
    }
    function restart() {
      stop();
      if (S.reduceMotion || paused || total < 2 || document.hidden) return;
      timer = window.setInterval(() => go(index + 1), DELAY);
    }

    root.querySelector(".banner-prev").addEventListener("click", () => {
      go(index - 1);
      restart();
    });
    root.querySelector(".banner-next").addEventListener("click", () => {
      go(index + 1);
      restart();
    });

    // Pause while the pointer or keyboard focus is on the carousel, or the tab is hidden.
    const setPaused = (p) => {
      paused = p;
      restart();
    };
    root.addEventListener("mouseenter", () => setPaused(true));
    root.addEventListener("mouseleave", () => setPaused(false));
    root.addEventListener("focusin", () => setPaused(true));
    root.addEventListener("focusout", (e) => {
      if (!root.contains(e.relatedTarget)) setPaused(false);
    });
    document.addEventListener("visibilitychange", restart);

    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === "ArrowRight") go(index + 1);
    });

    // Swipe on touch screens
    let startX = null;
    let moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      startX = e.clientX;
      moved = false;
    });
    track.addEventListener("pointerup", (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) {
        moved = true;
        go(index + (dx < 0 ? 1 : -1));
        restart();
      }
    });
    track.addEventListener("click", (e) => {
      if (moved) e.preventDefault();
    });

    if (total < 2) root.classList.add("is-single");
    go(0);
    restart();
  })();

  S.setupReveal([".section-header", ".team-board", ".members-panel", ".honors-panel", ".pub-panel"]);
})();
