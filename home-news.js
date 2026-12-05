/**
 * CipherMind — lab news list on the home page (right of the poster carousel), newest first.
 *
 *   date    shown above the title; use "" for no date
 *   tag     optional short label shown instead of a date
 *   title   headline
 *   report  optional result id: links to that result's report page (keeps the language)
 *   page    optional site page, with optional `hash`: links there (keeps the language)
 *   href    optional other link (external page, file); opens in a new tab
 */
window.CM_NEWS = [
  {
    date: "2026-12-05",
    title: {
      zh: "实验室找到全轮 RIPEMD-128 首个实际半自由起始碰撞",
      en: "First practical semi-free-start collision on full-round RIPEMD-128",
    },
    report: "ripemd128-64s-sfs",
  },
  {
    date: "2026-12-01",
    title: {
      zh: "UOV 代数攻击新结果：uov-Ip 的 F4 攻击代价比规范估计低 9.95 比特",
      en: "New F4 algebraic attack cost for UOV: uov-Ip 9.95 bits below the specification estimate",
    },
    report: "uov-ip-f4",
  },
  {
    date: "2026-11-30",
    title: {
      zh: "全轮 PRESENT 密钥恢复攻击新结果：谱打孔多维线性分析",
      en: "Key recovery on full-round PRESENT with spectral puncturing",
    },
    href: "https://eprint.iacr.org/2026/3128",
  },
  {
    date: "2026-11-28",
    title: {
      zh: "实验室找到多个 Ascon、SHA-3 实际碰撞",
      en: "Lab finds multiple practical collisions on Ascon and SHA-3",
    },
    page: "symmetric.html",
    hash: "#results",
  },
];
