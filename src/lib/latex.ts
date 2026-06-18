// LaTeX 拼串：像素 RGBA → 单条 LaTeX array 表达式（无缝色块网格）
//
// 技术方案（见计划 A 节）：
// - 单列 array{c}：每「像素行」是横向连续的 \rule 序列（不用 &），横向天然无间隙
// - 纵向用 \\[-dim] 负行距压缩；\rule[-lift]{1em}{1em} 负 lift 配合
// - CSS 兜底（.bead-grid）强制清零所有间距，保命层
// - \b 宏压缩：每个色块从 ~40 字符降到 ~12 字符
import type { PaletteColor, PaletteMode } from "../types";
import { quantizePixels } from "./quantize";

/** 色块尺寸（em） */
export const BLOCK_SIZE = 1; // 1em × 1em
/** \rule 的负 lift（em）：让色块向下覆盖基线 */
export const RULE_LIFT = -0.15;
/** 行间负距（em）：\\[-ROW_GAP] 压缩纵向间隙 */
export const ROW_GAP = -0.55;

/**
 * 把「每像素的 hex 二维数组」拼成完整的 MathJax TeX 表达式。
 * hexGrid[y] 是该行所有像素 hex 的数组。
 *
 * 输出形如：
 *   \def\b#1{\textcolor{#1}{\rule[-0.15em]{1em}{1em}}}
 *   \begin{array}{c}
 *   \b{#fff}\b{#000}... \\[-0.55em]
 *   \b{#f00}\b{#0f0}... \\[-0.55em]
 *   ...
 *   \end{array}
 */
export function buildLatex(hexGrid: string[][]): string {
  const rowStrs = hexGrid.map(
    (row) => row.map((hex) => `\\b{${hex}}`).join(""),
  );
  return (
    `\\def\\b#1{\\textcolor{#1}{\\rule[${RULE_LIFT}em]{${BLOCK_SIZE}em}{${BLOCK_SIZE}em}}}` +
    `\\begin{array}{c}` +
    rowStrs.join(`\\\\[-${-ROW_GAP}em]`) +
    `\\end{array}`
  );
}

/**
 * 便捷函数：从原始像素 RGBA 直接生成 LaTeX（供 worker 内部使用）。
 * 全色模式直接转 hex；bead 模式先量化到调色板。
 */
export function pixelsToLatex(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  mode: PaletteMode,
  palette: PaletteColor[],
  bgColor: string,
): string {
  const hexGrid = quantizePixelsToGrid(pixels, width, height, mode, palette, bgColor);
  return buildLatex(hexGrid);
}

/** quantizePixels 返回空格分隔串，这里改为返回 string[][] 供 buildLatex 用 */
function quantizePixelsToGrid(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  mode: PaletteMode,
  palette: PaletteColor[],
  bgColor: string,
): string[][] {
  const rows = quantizePixels(pixels, width, height, mode, palette, bgColor);
  return rows.map((r) => r.split(" "));
}
