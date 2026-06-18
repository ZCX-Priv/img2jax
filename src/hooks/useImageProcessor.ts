import { useEffect, useRef, useState } from "react";
import type { PaletteColor, PaletteMode } from "../types";
import { fitGridSize, pixelize, type SourceImage } from "../lib/pixelize";
import { quantizeRgba } from "../lib/quantize";

export type { SourceImage };

export interface ProcessInput {
  source: SourceImage | null;
  gridSize: number;
  mode: PaletteMode;
  palette: PaletteColor[];
  bgColor: string;
}

export interface ProcessOutput {
  /** 降采样像素 RGBA（供 PixelPreview 实时显示） */
  pixels: Uint8ClampedArray | null;
  pixelWidth: number;
  pixelHeight: number;
  latex: string;
  rendering: boolean;
}

export function useImageProcessor(input: ProcessInput): ProcessOutput {
  const { source, gridSize, mode, palette, bgColor } = input;
  const [pixels, setPixels] = useState<Uint8ClampedArray | null>(null);
  const [pixelW, setPixelW] = useState(0);
  const [pixelH, setPixelH] = useState(0);
  const [latex, setLatex] = useState("");
  const [rendering, setRendering] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const renderIdRef = useRef(0);

  // 初始化 worker
  useEffect(() => {
    const worker = new Worker(new URL("../lib/worker.ts", import.meta.url), {
      type: "module",
    });
    workerRef.current = worker;
    worker.onmessage = (e: MessageEvent) => {
      const { latex: lx, renderId } = e.data;
      // 防竞态：只接受最新 renderId 的结果
      if (renderId !== renderIdRef.current) return;
      setLatex(lx);
      setRendering(false);
    };
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  // 输入变化时处理。像素预览同步更新；LaTeX 走 300ms 防抖 worker
  useEffect(() => {
    if (!source) {
      setPixels(null);
      setPixelW(0);
      setPixelH(0);
      setLatex("");
      setRendering(false);
      return;
    }
    // 像素预览：同步降采样 + 量化（让 bead 模式在预览里也能看到效果）
    const { width, height } = fitGridSize(source.width, source.height, gridSize);
    const rawPx = pixelize(source.bitmap, width, height);
    const px = quantizeRgba(rawPx, mode, palette, bgColor);
    setPixels(px);
    setPixelW(width);
    setPixelH(height);

    // LaTeX：防抖触发 worker（worker 内部也会量化，但供 latex 用）
    setRendering(true);
    const t = setTimeout(() => {
      renderIdRef.current += 1;
      const id = renderIdRef.current;
      workerRef.current?.postMessage({
        pixels: rawPx.slice(), // 传原始像素，worker 内部按 mode 量化
        width,
        height,
        mode,
        palette,
        bgColor,
        renderId: id,
      });
    }, 300);
    return () => clearTimeout(t);
  }, [source, gridSize, mode, palette, bgColor]);

  return {
    pixels,
    pixelWidth: pixelW,
    pixelHeight: pixelH,
    latex,
    rendering,
  };
}
