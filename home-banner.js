/**
 * CipherMind — home page poster carousel. One entry per slide, shown in this order.
 *
 *   image    path to the poster, e.g. "banners/poster-1.jpg" (leave "" to show the solid colour)
 *   color    background colour shown when there is no image (and while an image loads)
 *   caption  text over the bottom of the slide; leave both languages "" for no caption
 *   href     optional link opened when the slide is clicked
 *
 * One slide for now: the lab group photo (Chris, 2026-12-05). With a single slide the arrows
 * and dots are hidden and nothing auto-advances.
 */
window.CM_BANNER = [
  {
    image: "assets/news/lab-group.jpg",
    color: "#ffffff",
    caption: { en: "The CipherMind Family", zh: "团队大家庭" },
    href: "",
  },
];
