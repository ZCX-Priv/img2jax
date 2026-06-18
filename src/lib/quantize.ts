// 颜色量化：像素 RGBA → 每像素的 hex 颜色字符串（供 LaTeX）/ 量化 RGBA（供预览）
// - full 模式：直接转 #rrggbb（保留原色）
// - bead 模式：在调色板里找最近色（纯欧氏 RGB 距离）
// - 透明像素 (alpha < 128) → 映射到背景色
import type { PaletteColor, PaletteMode } from "../types";
import { hexToRgb } from "./palettes";

/** RGB → #rrggbb（小写） */
export function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) => n.toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

type PaletteRgb = { hex: string; r: number; g: number; b: number };

/** 预解析调色板为 RGB 数组，加速最近色查找 */
function buildPaletteRgb(palette: PaletteColor[]): PaletteRgb[] {
  return palette.map((p) => {
    const { r, g, b } = hexToRgb(p.hex);
    return { hex: p.hex.toLowerCase(), r, g, b };
  });
}

/** 单像素最近色匹配 */
function nearest(r: number, g: number, b: number, paletteRgb: PaletteRgb[]): PaletteRgb {
  let best = paletteRgb[0];
  let bestDist = Infinity;
  for (const p of paletteRgb) {
    const dr = r - p.r;
    const dg = g - p.g;
    const db = b - p.b;
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  return best;
}

/**
 * 把 RGBA 像素数组量化为「每行的 hex 字符串」（空格分隔），供 latex.ts 包装成 \b{} 序列。
 */
export function quantizePixels(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  mode: PaletteMode,
  palette: PaletteColor[],
  bgColor: string,
): string[] {
  const bgHex = bgColor.toLowerCase();
  const paletteRgb = mode === "bead" ? buildPaletteRgb(palette) : null;

  const rows: string[] = new Array(height);
  for (let y = 0; y < height; y++) {
    const rowHexes: string[] = new Array(width);
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const a = pixels[i + 3];
      let hex: string;
      if (a < 128) {
        hex = bgHex;
      } else {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        if (mode === "full") {
          hex = rgbToHex(r, g, b);
        } else {
          hex = nearest(r, g, b, paletteRgb!).hex;
        }
      }
      rowHexes[x] = hex;
    }
    rows[y] = rowHexes.join(" ");
  }
  return rows;
}

/**
 * 把 RGBA 像素数组量化为新的 RGBA（供像素预览 canvas 直接 putImageData）。
 * full 模式：保留原色（仅把透明像素填成背景色）。
 * bead 模式：每像素替换为调色板最近色。
 * 这是 bead 模式能在预览里生效的关键——之前预览只用了原始降采样 RGBA，bead 模式看不到效果。
 */
export function quantizeRgba(
  pixels: Uint8ClampedArray,
  mode: PaletteMode,
  palette: PaletteColor[],
  bgColor: string,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(pixels.length);
  const bg = hexToRgb(bgColor);
  const paletteRgb = mode === "bead" ? buildPaletteRgb(palette) : null;

  for (let i = 0; i < pixels.length; i += 4) {
    const a = pixels[i + 3];
    if (a < 128) {
      out[i] = bg.r;
      out[i + 1] = bg.g;
      out[i + 2] = bg.b;
      out[i + 3] = 255;
    } else if (mode === "full") {
      out[i] = pixels[i];
      out[i + 1] = pixels[i + 1];
      out[i + 2] = pixels[i + 2];
      out[i + 3] = 255;
    } else {
      const best = nearest(pixels[i], pixels[i + 1], pixels[i + 2], paletteRgb!);
      out[i] = best.r;
      out[i + 1] = best.g;
      out[i + 2] = best.b;
      out[i + 3] = 255;
    }
  }
  return out;
}
