// 全局类型定义

/** 调色板颜色项 */
export interface PaletteColor {
  name: string;
  hex: string; // #rrggbb
}

/** 颜色处理模式 */
export type PaletteMode = "full" | "bead";

/** Worker 输入：从主线程发给 worker 的请求 */
export interface WorkerRequest {
  /** 降采样后的像素 RGBA 数据 */
  pixels: Uint8ClampedArray;
  width: number;
  height: number;
  mode: PaletteMode;
  /** bead 模式下的调色板；full 模式忽略 */
  palette: PaletteColor[];
  /** 透明像素映射到的背景色 #rrggbb */
  bgColor: string;
  /** 渲染任务 id，用于防竞态 */
  renderId: number;
}

/** Worker 输出：拼好的 LaTeX 字符串 */
export interface WorkerResponse {
  latex: string;
  width: number;
  height: number;
  renderId: number;
}

/** MathJax 渲染输出格式 */
export type OutputFormat = "chtml" | "svg";
