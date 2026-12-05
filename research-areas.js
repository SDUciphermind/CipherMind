/**
 * CipherMind — the six research directions. One entry per team page; the research menu,
 * the home page accordion, the footer and every team page are built from this list.
 * Names and introductions come from the lab's team-introduction site (content as given).
 *
 *   hue   tint of the team's row and intro box on the home page
 */
window.CM_AREAS = [
  {
    id: "symmetric",
    href: "symmetric.html",
    hue: 344,
    title: { zh: "对称密码设计与分析", en: "Symmetric Cryptography Design and Analysis" },
    desc: {
      zh: "面向分组密码、流密码与杂凑函数等对称密码原语，研究算法设计与安全性分析。围绕密码结构与分析方法，开展自动化分析与设计，探索安全裕量与实现效率之间的权衡。",
      en: "Studies the design and security analysis of symmetric primitives, including block ciphers, stream ciphers, and hash functions. Develops automated analysis and design methods, exploring trade-offs between security margins and implementation efficiency.",
    },
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><path d="M8 10.5h5M10.5 8v5"/></svg>',
  },
  {
    id: "geometry",
    href: "geometry.html",
    hue: 350,
    title: { zh: "几何方法与密码分析", en: "Geometric Methods and Cryptanalysis" },
    desc: {
      zh: "围绕几何方法与混合基，研究密码分析问题的统一几何刻画。探索不同分析方法之间的联系，开展攻击算法构造与复杂度分析，拓展几何方法在密码分析中的应用。",
      en: "Studies unified geometric representations of cryptanalytic problems using geometric methods and mixed bases. Explores connections among analysis methods, develops attack algorithms, and analyzes their complexity to extend the use of geometric methods in cryptanalysis.",
    },
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 21 19H3z"/><path d="M12 3v16M7.5 11h9"/></svg>',
  },
  {
    id: "post-quantum",
    href: "post-quantum.html",
    hue: 356,
    title: { zh: "后量子密码实现与隐私计算", en: "Post-Quantum Cryptography Implementation and Privacy-Preserving Computation" },
    desc: {
      zh: "围绕后量子密码的高效实现与隐私计算两个方向开展研究。面向核心运算与协议实现，探索算法优化和软硬件协同方法，评估计算、存储与通信开销。",
      en: "Pursues two research directions: efficient implementations of post-quantum cryptography and privacy-preserving computation. Explores algorithm optimization and hardware-software co-design for core operations and protocol implementations, evaluating computation, storage, and communication costs.",
    },
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="5" r="1.5"/><circle cx="12" cy="5" r="1.5"/><circle cx="19" cy="5" r="1.5"/><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="19" r="1.5"/><circle cx="12" cy="19" r="1.5"/><circle cx="19" cy="19" r="1.5"/><path d="m5 19 7-7 7-7"/></svg>',
  },
  {
    id: "hardware",
    href: "hardware.html",
    hue: 2,
    title: { zh: "密码硬件实现与侧信道安全", en: "Cryptographic Hardware Implementation and Side-Channel Security" },
    desc: {
      zh: "面向嵌入式处理器与 FPGA 等平台，研究密码算法的高效实现与侧信道安全。围绕硬件架构优化、泄漏分析与防护机制，开展攻击验证，评估性能、资源开销与防护效果。",
      en: "Studies efficient cryptographic implementations and side-channel security on embedded processors and FPGAs. Investigates hardware architecture optimization, leakage analysis, and countermeasures through attack validation and evaluation of performance, resource costs, and protection effectiveness.",
    },
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M8.5 12h2l1-2.5 1.5 5 1-2.5h1.5"/><path d="M9.5 2.5V6M14.5 2.5V6M9.5 18v3.5M14.5 18v3.5M2.5 9.5H6M2.5 14.5H6M18 9.5h3.5M18 14.5h3.5"/></svg>',
  },
  {
    id: "quantum",
    href: "quantum.html",
    hue: 8,
    title: { zh: "对称密码量子安全分析", en: "Quantum Security Analysis of Symmetric Cryptography" },
    desc: {
      zh: "聚焦量子计算环境下的对称密码安全，研究量子攻击算法与经典—量子混合分析方法。围绕自动化搜索与量子资源评估，开展安全性分析，为参数选择与抗量子设计提供依据。",
      en: "Studies the security of symmetric cryptography in quantum computing settings, including quantum attacks and hybrid classical-quantum analysis. Uses automated search and quantum resource estimation to inform security evaluation, parameter selection, and quantum-resistant design.",
    },
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/></svg>',
  },
  {
    id: "ai",
    href: "ai.html",
    hue: 14,
    title: { zh: "人工智能模型安全与密码分析", en: "Artificial Intelligence Model Security and Cryptanalysis" },
    desc: {
      zh: "以密码分析为核心方法，研究人工智能模型的安全风险。围绕不同模型的网络结构与计算机制，开展安全性刻画、攻击方法构造与风险评估。",
      en: "Uses cryptanalytic methods to study security risks in AI models. Examines network architectures and computational mechanisms to characterize security properties, develop attacks, and assess risks.",
    },
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="7" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="19" cy="17" r="2"/><path d="m7 7.8 3.2 3M7 16.2l3.2-3M13.8 10.8 17 7.8M13.8 13.2l3.2 3"/></svg>',
  },
];
