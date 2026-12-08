/**
 * CipherMind Lab — standalone section pages: about / team / research / news /
 * publications / honors. <body data-page="..."> selects the page; the content
 * itself is rendered through window.CM_RENDER so it matches the home summaries.
 */
(function () {
  "use strict";
  const S = window.YISHAN_SITE;
  const R = window.CM_RENDER;
  if (!R) return;
  const { t } = S;

  const page = document.body.dataset.page || "";
  const TITLE_KEYS = {
    about: "introTitle",
    team: "membersTitle",
    research: "researchTitle",
    news: "newsTitle",
    publications: "publicationsTitle",
    honors: "honorsTitle",
  };
  if (TITLE_KEYS[page]) document.title = `${t(TITLE_KEYS[page])} · CipherMind Lab`;

  const mount = (id, render) => {
    const node = document.getElementById(id);
    if (node) render(node);
  };
  mount("members-full", (n) => R.renderMembersGrid(n));
  mount("areas-full", (n) => R.renderAreas(n));
  mount("pub-full", (n) => R.renderPublications(n));
  mount("honors-full", (n) => R.renderHonors(n));
  mount("news-full", (n) => R.renderNews(n, { summary: true }));
  R.initCiteDialog();
})();
