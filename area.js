/**
 * CipherMind — research-area pages: fills the page header (title, breadcrumb; no description under the title, per Chris)
 * from research-areas.js using the page's <body data-area="...">.
 */
(function () {
  "use strict";

  const S = window.YISHAN_SITE;
  const { pick, el, svgFromMarkup } = S;
  const area = (S.AREAS || []).find((a) => a.id === document.body.dataset.area);
  if (!area) return;

  document.title = `${pick(area.title)} · CipherMind`;
  const icon = document.getElementById("area-icon");
  if (icon) icon.replaceChildren(svgFromMarkup(area.icon));
  document.getElementById("area-title").textContent = pick(area.title);
  document.getElementById("crumb-current").textContent = pick(area.title);

  // Neighbouring areas at the foot of the page
  const list = document.getElementById("area-others");
  if (list) {
    list.replaceChildren(
      ...S.AREAS.filter((a) => a.id !== area.id).map((a) => {
        const link = el("a", "area-chip");
        link.href = S.pageHref(a.href);
        const i = el("span", "area-chip-icon");
        i.append(svgFromMarkup(a.icon));
        link.append(i, el("span", null, pick(a.title)));
        return link;
      })
    );
  }
})();
