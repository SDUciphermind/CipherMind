/**
 * CipherMind — news data for the home page and news.html.
 *
 * CM_HEADLINES: two full-width hero cards that rotate on the home page —
 *   ASIACRYPT 2026 (5 accepted papers) and Prof. Meiqin Wang's 4th National
 *   Innovation Pioneer Award. Each card links to its original college article.
 *   NOTE (2026-12-06): Kai asked for the text layer over the photos to be
 *   removed ("let the image speak"). The left-side fact fields below
 *   (org/conf/stat/papers/footerNote/mark/deepShade) are therefore no longer
 *   rendered; they are kept in place so the layer can be restored quickly.
 *
 * CM_NEWS: lab and college news, newest first. Fields:
 *   date    shown above the title; use "" for no date
 *   tag     optional short label shown instead of a date
 *   title   headline
 *   page    local article (keeps the reader's language)
 *   href    link to the original article (opens in a new tab)
 *   summary one-line abstract condensed from the article body, shown on
 *           news.html only — the home page shows a plain list of the 5 newest
 *   headline marks the award story that also has its own hero card
 *
 * All facts are taken from the linked sources; nothing is invented.
 */
// Sources: https://asiacrypt.iacr.org/2026/ (official venue/dates/IACR),
//          https://asiacrypt.iacr.org/2026/acceptedpapers.php (official paper
//          numbers 022/049/143/165/191 and titles),
//          https://cst.qd.sdu.edu.cn/info/1037/4176.htm (college news, 197
//          accepted / 25.2% rate, publication date 2026-09-03).
// Five CipherMind papers; the other two papers in the college news item are
// NOT ours (per Kai). The left visual uses the conference's official Hong Kong
// night banner plus real conference facts — the old hand-drawn poster had too
// much empty space on its left half.
// Two rotating hero cards: ASIACRYPT 2026 (conference) and Prof. Wang's award.
// Both use real sources; see comments above each card.
window.CM_HEADLINES = [
  {
  href: "https://cst.qd.sdu.edu.cn/info/1037/4176.htm",
  photo: "assets/hero/asiacrypt-hongkong.jpg",
  // tone picks the copy panel / frame colours: "cool" for the blue night
  // skyline, "warm" for the red-and-gold award backdrop. Left and right
  // then share one colour family (Kai, 2026-12-06).
  tone: "cool",
  alt: { zh: "ASIACRYPT 2026 举办地中国香港夜景", en: "Night view of Hong Kong, China, host city of ASIACRYPT 2026" },
  org: "IACR",
  conf: {
    name: "ASIACRYPT 2026",
    full: {
      zh: "第 32 届密码学与信息安全理论与应用国际会议",
      en: "32nd International Conference on the Theory and Application of Cryptology and Information Security",
    },
    venue: { zh: "中国香港 · 2026 年 12 月 7–11 日", en: "Hong Kong, China · 7–11 December 2026" },
    site: "asiacrypt.iacr.org/2026",
  },
  stat: {
    number: "5",
    label: { zh: "篇论文被接收", en: "PAPERS ACCEPTED" },
    sub: { zh: "PAPERS ACCEPTED", en: "AT ASIACRYPT 2026" },
  },
  // Official numbers are the paper IDs in the accepted-papers list.
  papers: [
    { id: "143", topic: { zh: "量子周期函数与密钥恢复", en: "Quantum periodic functions & key recovery" }, author: { zh: "刘群", en: "Qun Liu" } },
    { id: "165", topic: { zh: "差分-线性分析 · Walsh 视角", en: "Differential-linear cryptanalysis (Walsh)" }, author: { zh: "何家辉", en: "Jiahui He" } },
    { id: "191", topic: { zh: "Dixon 结式与多项式求解", en: "Dixon resultants & polynomial solving" }, author: { zh: "索浩海", en: "Haohai Suo" } },
    { id: "022", topic: { zh: "MDS 矩阵碰撞攻击", en: "MDS matrix collision attacks" }, author: { zh: "崔佳敏", en: "Jiamin Cui" } },
    { id: "049", topic: { zh: "中间相遇单色初始结构", en: "Meet-in-the-middle initial structure" }, author: { zh: "陈师尧", en: "Shiyao Chen" } },
  ],
  footerNote: { zh: "官方接收论文 197 篇", en: "197 papers accepted in total" },
  tag: { zh: "头条", en: "HEADLINE" },
  date: { zh: "2026-09-03", en: "2026-09-03" },
  source: { zh: "来源：山东大学网络空间安全学院", en: "Source: School of Cyber Science and Technology, SDU" },
  title: {
    zh: "我实验室 5 篇论文被 ASIACRYPT 2026 接收",
    en: "Five CipherMind Papers Accepted at ASIACRYPT 2026",
  },
  summary: {
    zh: "5 篇成果聚焦对称密码设计与分析；本届共接收 197 篇论文，录用率 25.2%。",
    en: "Five papers on symmetric-key design and analysis; 197 accepted in total this year (25.2%).",
  },
  more: { zh: "阅读原文", en: "Read the full story" },
  mark: "grid",
  },
  // ---------------------------------------------------------------------------
  // Card 2: Prof. Meiqin Wang, 4th National Innovation Pioneer Award (4099).
  // Sources: https://cst.qd.sdu.edu.cn/info/1037/4099.htm (college news, photo,
  // facts about the award and Prof. Wang). Photo: the article's own image.
  // ---------------------------------------------------------------------------
  {
    href: "https://cst.qd.sdu.edu.cn/info/1037/4099.htm",
    photo: "assets/hero/award-meiqin-wang.jpg",
    tone: "warm",
    alt: { zh: "王美琴教授在第四届全国创新争先奖表彰大会", en: "Prof. Meiqin Wang at the 4th National Innovation Pioneer Award ceremony" },
    org: { zh: "第四届", en: "4TH" },
    conf: {
      name: { zh: "全国创新争先奖章", en: "NATIONAL INNOVATION PIONEER AWARD" },
      full: {
        zh: "王美琴教授 · 山东大学副校长、青岛校区校长、网络空间安全学院常务副院长",
        en: "Prof. Meiqin Wang · Vice President of SDU and President of the Qingdao Campus",
      },
      venue: { zh: "2026 年 5 月 30 日 · 中国第十个全国科技工作者日", en: "30 May 2026 · China's 10th National Science & Technology Workers' Day" },
      site: "cst.qd.sdu.edu.cn",
    },
    stat: {
      number: "1",
      label: { zh: "人荣获全国创新争先奖章", en: "LAUREATE" },
      sub: { zh: "王美琴教授", en: "NATIONAL INNOVATION PIONEER AWARD" },
    },
    // Five facts condensed from the article body; the right-hand column is a
    // short category label instead of an author name.
    papers: [
      { id: "01", topic: { zh: "建立多维零相关等密码攻击新理论", en: "Multidimensional zero-correlation cryptanalysis" }, author: { zh: "理论", en: "Theory" } },
      { id: "02", topic: { zh: "国际密码五大顶会发表论文 55 篇", en: "55 papers at the top-five crypto conferences" }, author: { zh: "论文", en: "Papers" } },
      { id: "03", topic: { zh: "ASIACRYPT 2025 领域主席 · FSE 2023 共同主席", en: "ASIACRYPT 2025 area chair · FSE 2023 co-chair" }, author: { zh: "任职", en: "Service" } },
      { id: "04", topic: { zh: "中国密码学会会士 · 国家级领军人才", en: "CACR Fellow · national-leading talent" }, author: { zh: "荣誉", en: "Honour" } },
      { id: "05", topic: { zh: "国家科技进步一等奖 · 山东省技术发明一等奖", en: "National S&T Progress Award · Shandong Technology Invention Award" }, author: { zh: "奖项", en: "Awards" } },
    ],
    footerNote: { zh: "该奖每三年评选表彰一次", en: "Awarded once every three years" },
    tag: { zh: "头条", en: "HEADLINE" },
    date: { zh: "2026-05-30", en: "2026-05-30" },
    source: { zh: "来源：山东大学网络空间安全学院", en: "Source: School of Cyber Science and Technology, SDU" },
    title: { zh: "王美琴教授荣获第四届全国创新争先奖章", en: "Prof. Meiqin Wang Receives the 4th National Innovation Pioneer Award" },
    summary: {
      zh: "王美琴教授长期从事对称密码分析与设计，建立多维零相关等攻击理论，在国际密码五大顶会发表论文 55 篇。",
      en: "Honoured for her work on symmetric-key cryptanalysis, including multidimensional zero-correlation attacks and 55 papers at the top-five crypto conferences.",
    },
    more: { zh: "阅读原文", en: "Read the full story" },
    mark: "medal",
    deepShade: true,
  },
];

window.CM_NEWS = [
  {
    date: { zh: "2026-12-11", en: "2026-12-11" },
    title: {
      zh: "CipherMind 实验室 5 名师生赴港参加亚密会并作学术报告",
      en: "Five CipherMind Researchers Present at ASIACRYPT 2026 in Hong Kong",
    },
    summary: {
      zh: "陈师尧、崔佳敏、索浩海、何家辉和李博韫分别在大会的 4 场对称密码分析分会上报告了实验室与合作者的 5 篇论文。",
      en: "Shiyao Chen, Jiamin Cui, Haohai Suo, Jiahui He and Boyun Li presented five papers across all four sessions on symmetric-key cryptanalysis.",
    },
    page: "2026-12-11-asiacrypt.html",
  },
  {
    date: { zh: "2026-10-29", en: "2026-10-29" },
    title: { zh: "网络空间安全学院举办第二期鳌山密码学国际研讨会", en: "The 2nd AoshanCrypt International Workshop Held at SDU" },
    summary: {
      zh: "10 月 26 日举行，Bart Preneel、Pierre-Alain Fouque、Steven Galbraith 等国际专家与会，围绕密码方案安全性、侧信道分析与后量子实现安全交流。",
      en: "Held on 26 October with IACR fellows Bart Preneel, Pierre-Alain Fouque and Steven Galbraith; talks on cipher security, side-channel analysis and post-quantum implementation.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4294.htm",
  },
  {
    date: { zh: "2026-09-29", en: "2026-09-29" },
    title: { zh: "两大国际密码标准设计者 Joan Daemen 教授和 Lejla Batina 教授做客网络空间安全名家讲坛", en: "AES & SHA-3 Designers Joan Daemen and Lejla Batina Visit SDU" },
    summary: {
      zh: "9 月 18–27 日访问学院，Joan Daemen 受聘山东大学名誉教授；两人分别作简洁对称密码设计与 AI 驱动的侧信道安全报告。",
      en: "18–27 September visit: Joan Daemen received an honorary professorship at SDU; talks on simpler symmetric cryptography and AI-powered side-channel security.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4276.htm",
  },
  {
    date: { zh: "2026-09-03", en: "2026-09-03" },
    title: { zh: "网络空间安全学院七篇论文被亚密会（ASIACRYPT）录用", en: "Seven SDU Papers Accepted at ASIACRYPT 2026" },
    summary: {
      zh: "本届亚密会共接收 197 篇、录用率 25.2%；学院 7 篇被录用，第一单位均为山东大学，其中 5 篇为第一作者。",
      en: "197 papers accepted this year (25.2%). Seven papers from the school, all with SDU as the primary affiliation, five of them first-authored at SDU.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4176.htm",
  },
  {
    date: { zh: "2026-08-22", en: "2026-08-22" },
    title: { zh: "特等奖！学院学生团队斩获第十一届全国高校密码数学挑战赛总决赛最高荣誉", en: "Top Prize at the 11th National Crypto-Math Challenge" },
    summary: {
      zh: "学生团队获特等奖 1 项、二等奖 1 项，王美琴教授获评优秀指导教师；本届共 135 所高校、331 支队伍参赛。",
      en: "Student teams took one grand prize and one second prize; Prof. Meiqin Wang was named outstanding advisor. 331 teams from 135 universities competed.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4162.htm",
  },
  {
    date: { zh: "2026-08-04", en: "2026-08-04" },
    title: { zh: "第九届难解问题的理论、算法与应用研讨会在山东大学举行", en: "The 9th Workshop on Hard Computational Problems (HCP 2026) Held at SDU" },
    summary: {
      zh: "7 月 31 日至 8 月 2 日在青岛校区举行，47 家单位 100 余名代表参会，设 4 场主旨报告与 12 场专题报告。",
      en: "31 July–2 August in Qingdao: over 100 attendees from 47 institutions, with four keynotes and twelve invited talks.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4161.htm",
  },
  {
    date: { zh: "2026-08-02", en: "2026-08-02" },
    title: { zh: "Christian Rechberger 教授做客名家讲坛，讲解新型对称密码研究", en: "Christian Rechberger Lectures on ZK/MPC-Friendly Symmetric Ciphers" },
    summary: {
      zh: "报告面向零知识证明与安全多方计算的新型对称密码，梳理其发展脉络、设计思路及安全性与效率之间的权衡。",
      en: "A survey of symmetric ciphers friendly to zero-knowledge proofs and secure multi-party computation, covering design ideas and the security–efficiency trade-off.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4160.htm",
  },
  {
    date: { zh: "2026-07-20", en: "2026-07-20" },
    title: { zh: "第二届面向场景的密码算法设计与工程实现学术会议在山东大学举行", en: "The 2nd SCOPE 2026 Conference Held at SDU" },
    summary: {
      zh: "7 月 17–19 日举行，45 所高校、科研院所与企业 170 余名代表参会，含 3 场主旨、13 场邀请报告及 AI 算力圆桌论坛。",
      en: "17–19 July: 170+ delegates from 45 institutions, three keynotes, thirteen invited talks and a roundtable on AI computing and cipher design.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4146.htm",
  },
  {
    date: { zh: "2026-07-13", en: "2026-07-13" },
    title: { zh: "陈利群教授做客鳌山讲坛，阐述后量子密码标准化发展路径", en: "Prof. Liqun Chen Maps the Post-Quantum Standards Landscape" },
    summary: {
      zh: "系统梳理密钥封装、数字签名等基础原语的标准化现状，以及 NIST、ISO/IEC 在后量子与高级密码原语方向的布局。",
      en: "A review of standardisation for KEMs and signatures, plus NIST and ISO/IEC work on post-quantum and advanced cryptographic primitives.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4140.htm",
  },
  {
    date: { zh: "2026-06-15", en: "2026-06-15" },
    title: { zh: "国际密码研究协会理事郭建做客鳌山讲坛，解读密码分析与人工智能融合新方向", en: "IACR Director Jian Guo on the Interplay of Cryptanalysis and AI" },
    summary: {
      zh: "介绍 AI 在经典密码分析中的应用，并探讨用密码分析思想研究模型提取等人工智能安全前沿方向。",
      en: "On applying AI to classical cryptanalysis, and using cryptanalytic thinking to study AI security problems such as model extraction.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4117.htm",
  },
  {
    date: { zh: "2026-05-30", en: "2026-05-30" },
    title: { zh: "网络空间安全学院王美琴教授荣获第四届全国创新争先奖章", en: "Prof. Meiqin Wang Receives the 4th National Innovation Pioneer Award" },
    summary: {
      zh: "王美琴教授长期从事对称密码分析与设计，建立多维零相关等攻击理论，在国际密码五大顶会发表论文 55 篇；该奖每三年评选一次。",
      en: "Prof. Meiqin Wang was honoured for her work on symmetric-key cryptanalysis, including multidimensional zero-correlation attacks and 55 papers at the top-five crypto conferences.",
    },
    href: "https://cst.qd.sdu.edu.cn/info/1037/4099.htm",
    headline: true,
  },
];

// ---------- Research briefs (pulled from origin/main, 陈浩佳, 2026-12-05) ----------
// Shown in the "科研速递 / Research Express" panel to the right of 实验室动态.
// Unlike CM_NEWS these are cryptanalysis results, not college announcements.
// A link is one of: report (→ report.html?id=…), page + hash (→ in-site anchor),
// or href (external URL). Kai (2026-12-06): keep lab news and results as two
// separate panels side by side.
window.CM_RESEARCH = [
  {
    date: { zh: "2026-12-05", en: "2026-12-05" },
    title: {
      zh: "实验室找到全轮 RIPEMD-128 首个实际半自由起始碰撞",
      en: "First practical semi-free-start collision on full-round RIPEMD-128",
    },
    report: "ripemd128-64s-sfs",
  },
  {
    date: { zh: "2026-12-01", en: "2026-12-01" },
    title: {
      zh: "UOV 代数攻击新结果：uov-Ip 的 F4 攻击代价比规范估计低 9.95 比特",
      en: "New F4 algebraic attack cost for UOV: uov-Ip 9.95 bits below the specification estimate",
    },
    report: "uov-ip-f4",
  },
  {
    date: { zh: "2026-11-30", en: "2026-11-30" },
    title: {
      zh: "全轮 PRESENT 密钥恢复攻击新结果：谱打孔多维线性分析",
      en: "Key recovery on full-round PRESENT with spectral puncturing",
    },
    href: "https://eprint.iacr.org/2026/3128",
  },
  {
    date: { zh: "2026-11-28", en: "2026-11-28" },
    title: {
      zh: "实验室找到多个 Ascon、SHA-3 实际碰撞",
      en: "Lab finds multiple practical collisions on Ascon and SHA-3",
    },
    page: "symmetric.html",
    hash: "#results",
  },
];
