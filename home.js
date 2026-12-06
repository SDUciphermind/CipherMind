/**
 * CipherMind — home page: poster carousel, lab news, research directions, members, publications, lab honours.
 * Every list except the poster is a SUMMARY of its standalone page; the "view all"
 * link in each section header leads to the full list (see render.js / page.js).
 */
(function () {
  "use strict";

  const S = window.YISHAN_SITE;
  const { t, pick, el, svgFromMarkup } = S;
  const R = window.CM_RENDER;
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

  // ---------- Lab honours: the three most recent (full list on honors.html) ----------
  (function setupHonors() {
    const list = document.getElementById("honors-list");
    if (!list || !R) return;
    R.renderHonors(list, { limit: 3 });
  })();

  // ---------- Members: ONE shuffled playlist across ALL members (Kai, 2026-12-06).
  // Auto-play used to be locked to the faculty group; now every teacher,
  // postdoc, PhD and master's student appears in a random order. The left tabs
  // jump to the next member of that category, and highlight the group the
  // currently shown person belongs to. Full grid is on team.html. ----------
  (function setupMembers() {
    const root = document.getElementById("members-panel");
    if (!root || !R) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const groups = R.memberGroups();
    if (!groups.length) return;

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
      tab.addEventListener("click", () => selectGroup(i));
      tabs.append(tab);
      const panel = el("div", "member-viewport");
      panel.id = `member-panel-${g.key}`;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      const track = el("div", "member-track");
      track.append(...g.people.map((m) => R.memberCard(m, g.key)));
      panel.append(track);
      stage.append(panel);
      Object.assign(g, { tab, panel, track, index: 0 });
    });
    root.append(tabs, stage);

    // Flatten all groups into one playlist. Walking a shuffled queue (instead
    // of picking a random member each tick) guarantees everyone appears once
    // before anyone repeats, and the counter reflects the real headcount.
    const all = [];
    groups.forEach((g, gi) => g.people.forEach((_, pi) => all.push({ gi, pi })));
    const total = all.length;
    function shuffled(src) {
      const a = src.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    }
    let queue = shuffled(all);
    let qpos = 0;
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
    }
    function showGroup(i) {
      current = i;
      groups.forEach((g, k) => {
        const on = k === i;
        g.tab.classList.toggle("is-active", on);
        g.tab.setAttribute("aria-selected", String(on));
        g.tab.tabIndex = on ? 0 : -1;
        g.panel.hidden = !on;
      });
    }
    function playAt(k) {
      const item = queue[k];
      showGroup(item.gi);
      setSlide(item.pi);
      counter.textContent = `${k + 1} / ${total}`;
    }
    function advance(step) {
      let k = qpos + step;
      if (k >= total) {
        // New round: reshuffle, but never show the same person twice in a row.
        const last = queue[total - 1];
        queue = shuffled(all);
        if (total > 1 && queue[0].gi === last.gi && queue[0].pi === last.pi) {
          const tmp = queue[0]; queue[0] = queue[1]; queue[1] = tmp;
        }
        k = 0;
      } else if (k < 0) {
        k = total - 1;
      }
      qpos = k;
      playAt(k);
    }
    // Clicking a category jumps to that group's next person in the shuffled
    // queue; auto-play keeps running through the full playlist afterwards.
    function selectGroup(i, focus) {
      let k = qpos;
      for (let s = 1; s <= total; s++) {
        const idx = (qpos + s) % total;
        if (queue[idx].gi === i) { k = idx; break; }
      }
      qpos = k;
      playAt(k);
      if (focus) groups[i].tab.focus();
      restart();
    }
    prev.addEventListener("click", () => { advance(-1); restart(); });
    next.addEventListener("click", () => { advance(1); restart(); });
    tabs.addEventListener("keydown", (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      let i = null;
      if (e.key in keys) i = (current + keys[e.key] + groups.length) % groups.length;
      else if (e.key === "Home") i = 0;
      else if (e.key === "End") i = groups.length - 1;
      if (i === null) return;
      e.preventDefault();
      selectGroup(i, true);
    });

    // Auto-advance through everyone; pauses on hover/focus, off with reduced motion.
    let timer = null;
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() {
      stop();
      if (reduceMotion.matches || document.hidden || root.matches(":hover, :focus-within")) return;
      if (total < 2) return;
      timer = setInterval(() => advance(1), 4600);
    }
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", restart);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", () => setTimeout(restart, 0));
    document.addEventListener("visibilitychange", restart);

    playAt(0);
    restart();
  })();

  // ---------- Publications: the three most recent, plus the citation dialog (full list on publications.html) ----------
  (function setupPublications() {
    const list = document.getElementById("pub-list");
    if (!list || !R) return;
    R.renderPublications(list, { limit: 3 });
    R.initCiteDialog();
  })();

  // ---------- Two rotating hero headlines (ASIACRYPT 2026 + Prof. Wang's award) ----------
  (function setupHeadlines() {
    const root = document.getElementById("news-headlines");
    if (!root || !R) return;
    R.renderHeadlines(root);
  })();

  // ---------- Lab news: the five most recent, chronological (full list on news.html) ----------
  (function setupNews() {
    const list = document.getElementById("news-list");
    if (!list || !R) return;
    R.renderNews(list, { limit: 5 });
  })();

  // ---------- Research briefs: the four latest results, right of lab news ----------
  (function setupBriefs() {
    const list = document.getElementById("briefs-list");
    if (!list || !R) return;
    R.renderResearch(list);
  })();

  // ---------- News switcher: 实验室动态 / 科研速递 alternate like the hero cards ----------
  // Two panels share one column so the row stays a roomy two-column split.
  // Same behaviour as renderHeadlines(): 7s auto-advance, dots only (no
  // arrows), keyboard Left/Right, pause on hover/focus, off with reduced
  // motion or a hidden tab. Off-screen panel is inert and aria-hidden.
  (function setupNewsSwitcher() {
    const root = document.getElementById("news-switcher");
    const track = document.getElementById("news-switcher-track");
    const dotsEl = document.getElementById("news-switcher-dots");
    if (!root || !track || !dotsEl) return;
    const slides = [...track.children];
    if (slides.length < 2) return;

    const dots = slides.map((s, i) => {
      const d = el("button", "news-switcher-dot");
      d.type = "button";
      const heading = s.querySelector("h2");
      d.setAttribute("aria-label", heading ? heading.textContent.trim() : `${t("newsSwitcherLabel")} ${i + 1}`);
      d.addEventListener("click", () => { go(i); restart(); });
      return d;
    });
    dotsEl.replaceChildren(...dots);

    let index = 0;
    let timer = null;
    let paused = false;
    function go(k) {
      index = (k + slides.length) % slides.length;
      track.style.transform = `translateX(${-100 * index}%)`;
      slides.forEach((s, i) => {
        const on = i === index;
        s.setAttribute("aria-hidden", String(!on));
        s.inert = !on;
        s.querySelectorAll("a").forEach((a) => { a.tabIndex = on ? 0 : -1; });
      });
      dots.forEach((d, i) => d.setAttribute("aria-current", i === index ? "true" : "false"));
    }
    function stop() { window.clearInterval(timer); timer = null; }
    function restart() {
      stop();
      if (S.reduceMotion || paused || document.hidden) return;
      timer = window.setInterval(() => go(index + 1), 7000);
    }
    root.addEventListener("mouseenter", () => { paused = true; restart(); });
    root.addEventListener("mouseleave", () => { paused = false; restart(); });
    root.addEventListener("focusin", () => { paused = true; restart(); });
    root.addEventListener("focusout", (e) => {
      if (!root.contains(e.relatedTarget)) { paused = false; restart(); }
    });
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { go(index - 1); restart(); }
      else if (e.key === "ArrowRight") { go(index + 1); restart(); }
    });
    document.addEventListener("visibilitychange", restart);
    go(0);
    restart();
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
      if (s.href) slide.href = s.pageLink ? S.pageHref(s.href) : s.href;
      slide.setAttribute("role", "group");
      slide.setAttribute("aria-roledescription", "slide");
      // An overlay card is named by its heading; plain slides by their position.
      const title = s.overlay && s.overlay.title ? t(s.overlay.title) : "";
      slide.setAttribute("aria-label", title || t("bannerGoTo", i + 1, total));
      slide.style.backgroundColor = s.color || "#0b1430";
      if (s.image) {
        slide.style.setProperty("--slide-image", `url("${encodeURI(s.image)}")`);
        slide.classList.add("has-image");
      }
      if (title) {
        const wrap = el("div", "banner-overlay");
        wrap.append(el("p", "banner-overlay-title", title));
        if (s.overlay.lead) wrap.append(el("p", "banner-overlay-lead", t(s.overlay.lead)));
        if (s.overlay.cta) {
          const cta = el("span", "banner-overlay-cta");
          cta.append(
            el("span", null, t(s.overlay.cta)),
            svgFromMarkup('<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m8 4 6 6-6 6"/></svg>')
          );
          wrap.append(cta);
        }
        slide.append(wrap);
      } else {
        const caption = pick(s.caption);
        if (caption) {
          const wrap = el("div", "banner-caption-wrap");
          wrap.append(el("p", "banner-caption", caption));
          slide.append(wrap);
        }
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
