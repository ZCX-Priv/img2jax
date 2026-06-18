// 调色板数据：多种风格，供 bead 模式选择
import type { PaletteColor } from "../types";

/** 经典拼豆（32 色）：覆盖白/黑/灰阶、红橙黄绿蓝紫棕粉等经典色，近似 Hama/Perler 实色 */
export const DEFAULT_PALETTE: PaletteColor[] = [
  { name: "白", hex: "#ffffff" },
  { name: "奶油", hex: "#f5e6c8" },
  { name: "浅黄", hex: "#ffd900" },
  { name: "橙", hex: "#ff8c00" },
  { name: "红", hex: "#e60012" },
  { name: "深红", hex: "#a01818" },
  { name: "酒红", hex: "#6e1b1b" },
  { name: "粉", hex: "#ff9eb5" },
  { name: "玫红", hex: "#e75480" },
  { name: "浅棕", hex: "#c8965a" },
  { name: "棕", hex: "#8b5a2b" },
  { name: "深棕", hex: "#5d3a1a" },
  { name: "肤色", hex: "#f1c27d" },
  { name: "浅绿", hex: "#9acd32" },
  { name: "绿", hex: "#2e8b3a" },
  { name: "深绿", hex: "#1a5e23" },
  { name: "青绿", hex: "#00a693" },
  { name: "青", hex: "#00bcd4" },
  { name: "浅蓝", hex: "#7fc8e8" },
  { name: "蓝", hex: "#1a6fd9" },
  { name: "深蓝", hex: "#0b3d91" },
  { name: "藏青", hex: "#1b2a4a" },
  { name: "浅紫", hex: "#b39ddb" },
  { name: "紫", hex: "#7b3fb5" },
  { name: "深紫", hex: "#4a1f7a" },
  { name: "浅灰", hex: "#cccccc" },
  { name: "灰", hex: "#888888" },
  { name: "深灰", hex: "#444444" },
  { name: "炭灰", hex: "#2b2b2b" },
  { name: "黑", hex: "#1a1a1a" },
  { name: "橄榄", hex: "#6b6b2a" },
  { name: "米色", hex: "#e8d7a8" },
];

/** GameBoy DMG 经典 4 色（原版绿调） */
export const GAMEBOY_PALETTE: PaletteColor[] = [
  { name: "最亮", hex: "#e0f8d0" },
  { name: "浅", hex: "#88c070" },
  { name: "深", hex: "#346856" },
  { name: "最暗", hex: "#0f380f" },
];

/** GameBoy Pocket 灰度 4 色 */
export const GB_POCKET_PALETTE: PaletteColor[] = [
  { name: "白", hex: "#c4cfa1" },
  { name: "浅灰", hex: "#8b956d" },
  { name: "深灰", hex: "#4d533c" },
  { name: "黑", hex: "#1a1d10" },
];

/** NES 风格精选 16 色 */
export const NES_PALETTE: PaletteColor[] = [
  { name: "黑", hex: "#000000" },
  { name: "白", hex: "#fcfcfc" },
  { name: "浅灰", hex: "#bcbcbc" },
  { name: "深灰", hex: "#7c7c7c" },
  { name: "红", hex: "#a81000" },
  { name: "亮红", hex: "#f83800" },
  { name: "橙", hex: "#f87800" },
  { name: "黄", hex: "#f8b800" },
  { name: "亮绿", hex: "#00b800" },
  { name: "绿", hex: "#008800" },
  { name: "青", hex: "#00a844" },
  { name: "浅蓝", hex: "#3cbcfc" },
  { name: "蓝", hex: "#0000f8" },
  { name: "深蓝", hex: "#0000a8" },
  { name: "紫", hex: "#6844fc" },
  { name: "粉", hex: "#f878f8" },
];

/** 16 级灰阶 */
export const GRAYSCALE_16_PALETTE: PaletteColor[] = Array.from(
  { length: 16 },
  (_, i) => {
    const v = Math.round((i * 255) / 15);
    const hex = `#${v.toString(16).padStart(2, "0").repeat(3)}`;
    return { name: `灰${i + 1}`, hex };
  },
);

/** CGA 4 色（青/品红/白/黑，复古 PC） */
export const CGA_PALETTE: PaletteColor[] = [
  { name: "黑", hex: "#000000" },
  { name: "青", hex: "#55ffff" },
  { name: "品红", hex: "#ff55ff" },
  { name: "白", hex: "#ffffff" },
];

/** EGA 16 色（经典 16 色显卡调色板） */
export const EGA_PALETTE: PaletteColor[] = [
  { name: "黑", hex: "#000000" },
  { name: "蓝", hex: "#0000aa" },
  { name: "绿", hex: "#00aa00" },
  { name: "青", hex: "#00aaaa" },
  { name: "红", hex: "#aa0000" },
  { name: "品红", hex: "#aa00aa" },
  { name: "棕", hex: "#aa5500" },
  { name: "浅灰", hex: "#aaaaaa" },
  { name: "深灰", hex: "#555555" },
  { name: "亮蓝", hex: "#5555ff" },
  { name: "亮绿", hex: "#55ff55" },
  { name: "亮青", hex: "#55ffff" },
  { name: "亮红", hex: "#ff5555" },
  { name: "亮品红", hex: "#ff55ff" },
  { name: "黄", hex: "#ffff55" },
  { name: "白", hex: "#ffffff" },
];

/** 柔和马卡龙调色板（16 色） */
export const PASTEL_PALETTE: PaletteColor[] = [
  { name: "白", hex: "#fdf6f0" },
  { name: "奶黄", hex: "#fce8b3" },
  { name: "蜜桃", hex: "#ffc4b0" },
  { name: "粉", hex: "#ffb3c6" },
  { name: "薰衣草", hex: "#d4b3f5" },
  { name: "浅蓝", hex: "#b3d9f5" },
  { name: "薄荷", hex: "#b3f0d4" },
  { name: "嫩绿", hex: "#d4f5b3" },
  { name: "米色", hex: "#f0e6d2" },
  { name: "驼", hex: "#d9b38c" },
  { name: "浅灰", hex: "#d9d9d9" },
  { name: "中灰", hex: "#a6a6a6" },
  { name: "深灰", hex: "#737373" },
  { name: "红", hex: "#e88a8a" },
  { name: "蓝", hex: "#8aa6e8" },
  { name: "黑", hex: "#3d3d3d" },
];

/** 可选调色板列表 */
export const PALETTES: { id: string; name: string; colors: PaletteColor[] }[] = [
  { id: "default", name: "经典拼豆（32 色）", colors: DEFAULT_PALETTE },
  { id: "gameboy", name: "GameBoy DMG（4 色）", colors: GAMEBOY_PALETTE },
  { id: "gbpocket", name: "GameBoy Pocket（4 色灰）", colors: GB_POCKET_PALETTE },
  { id: "nes", name: "NES 复古（16 色）", colors: NES_PALETTE },
  { id: "ega", name: "EGA 16 色", colors: EGA_PALETTE },
  { id: "cga", name: "CGA 4 色", colors: CGA_PALETTE },
  { id: "grayscale16", name: "灰阶 16 级", colors: GRAYSCALE_16_PALETTE },
  { id: "pastel", name: "马卡龙柔和（16 色）", colors: PASTEL_PALETTE },
];

/** hex → {r,g,b} */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}
