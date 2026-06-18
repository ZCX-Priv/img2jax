// MathJax v3 配置（better-react-mathjax）
import type { MathJax3Config } from "better-react-mathjax";

export const MATHJAX_CONFIG: MathJax3Config = {
  loader: { load: ["[tex]/color"] },
  tex: {
    packages: { "[+]": ["color"] },
    // \b 宏：色块。#1 = 颜色 hex。每次 \b{#hex} 展开为一个 \rule 色块。
    // 注意：宏定义也写在 latex 字符串里（\def\b...），这里不重复定义以避免冲突。
    inlineMath: [
      ["$", "$"],
      ["\\(", "\\)"],
    ],
    displayMath: [
      ["$$", "$$"],
      ["\\[", "\\]"],
    ],
  },
  // chtml 输出，便于 html-to-image 截图导出
  options: {
    enableMenu: false,
  },
  chtml: {
    // 避免 fontHref 网络请求问题（本地字体）
    matchFontHeight: false,
  },
};
