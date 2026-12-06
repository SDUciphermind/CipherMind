/**
 * CipherMind — home page poster area.
 *
 * Each entry is one slide of the banner next to the news list. Fields:
 *
 *   image    path to the image (webp preferred, smaller)
 *   color    background colour shown before the image loads
 *   caption  short text over the bottom of the slide; "" for none
 *            (plain caption slides, for announcements)
 *   overlay  optional { title, lead, cta } — i18n keys; turns the slide into
 *            an entry card with a heading, one lead sentence and a call to action
 *   href     optional link for the whole slide
 *   pageLink true when href is a site page, so ?lang=en is kept on the link
 *
 * 2026-12-05: the single slide is the lab group photo acting as the "About us"
 * entry — click the photo to open about.html. Add more entries to bring the
 * carousel back (arrows and dots appear automatically with 2+ slides).
 */
window.CM_BANNER = [
  {
    image: "assets/news/lab-group.webp",
    color: "#2b0d10",
    caption: { en: "", zh: "" },
    href: "about.html",
    pageLink: true,
    overlay: { title: "introTitle", lead: "introLead", cta: "moreIntro" },
  },
];
