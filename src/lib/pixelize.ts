// 图像像素化（降采样）：源图 → 目标 W×H 的 RGBA 数据
// - imageSmoothingEnabled = false：最近邻，保留锐利像素
// - 大源图先预缩到 ≤MAX_SOURCE_PX，避免 getImageData 拉爆内存
import type { PaletteMode, PaletteColor } from "../types";

/** 已加载的源图（预缩后的 ImageBitmap + 尺寸 + 文件名） */
export interface SourceImage {
  bitmap: ImageBitmap;
  width: number;
  height: number;
  name: string;
}

/** 源图预缩上限（任一边超过此值先缩放） */
export const MAX_SOURCE_PX = 512;

/**
 * 把一张图片（ImageBitmap 或 HTMLImageElement）降采样到 width×height，返回 RGBA。
 */
export function pixelize(
  source: ImageBitmap | HTMLImageElement,
  width: number,
  height: number,
): Uint8ClampedArray {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D context 不可用");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height).data;
}

/**
 * 把上传的 File 转成 ImageBitmap，并预缩到 ≤MAX_SOURCE_PX（保持宽高比）。
 * 返回预缩后的 ImageBitmap 与原始尺寸。
 */
export async function fileToSourceBitmap(
  file: File,
): Promise<{ bitmap: ImageBitmap; width: number; height: number }> {
  // 用 createImageBitmap 的 resizeWidth/resizeHeight 选项直接预缩，省一次 canvas
  let bmp = await createImageBitmap(file);
  const ow = bmp.width;
  const oh = bmp.height;
  const longest = Math.max(ow, oh);
  if (longest <= MAX_SOURCE_PX) {
    return { bitmap: bmp, width: ow, height: oh };
  }
  const scale = MAX_SOURCE_PX / longest;
  const nw = Math.round(ow * scale);
  const nh = Math.round(oh * scale);
  const resized = await createImageBitmap(bmp, {
    resizeWidth: nw,
    resizeHeight: nh,
    resizeQuality: "high",
  });
  bmp.close();
  return { bitmap: resized, width: nw, height: nh };
}

/**
 * 根据源图宽高比与目标网格边长，计算保持比例的目标宽高（不超过 gridSize×gridSize）。
 */
export function fitGridSize(
  srcW: number,
  srcH: number,
  gridSize: number,
): { width: number; height: number } {
  if (srcW >= srcH) {
    const width = gridSize;
    const height = Math.max(1, Math.round((srcH / srcW) * gridSize));
    return { width, height };
  } else {
    const height = gridSize;
    const width = Math.max(1, Math.round((srcW / srcH) * gridSize));
    return { width, height };
  }
}

/** 占位导出，避免未使用类型告警 */
export type { PaletteMode, PaletteColor };
