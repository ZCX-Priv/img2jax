import { useMemo, useRef, useState } from "react";
import {
  Image as ImageIcon,
  Copy,
  Download,
  Check,
  Loader2,
} from "lucide-react";
import { DEFAULT_PALETTE, PALETTES } from "./lib/palettes";
import type { PaletteMode } from "./types";
import { useImageProcessor, type SourceImage } from "./hooks/useImageProcessor";
import ControlsPanel from "./components/ControlsPanel";
import PixelPreview from "./components/PixelPreview";

export default function App() {
  const [source, setSource] = useState<SourceImage | null>(null);
  const [gridSize, setGridSize] = useState(128);
  const [mode, setMode] = useState<PaletteMode>("full");
  const [paletteId, setPaletteId] = useState("default");
  const [bgColor, setBgColor] = useState("#ffffff");

  const paletteColors = useMemo(
    () => PALETTES.find((p) => p.id === paletteId)?.colors ?? DEFAULT_PALETTE,
    [paletteId],
  );

  const { pixels, pixelWidth, pixelHeight, latex, rendering } = useImageProcessor({
    source,
    gridSize,
    mode,
    palette: paletteColors,
    bgColor,
  });

  const previewWrapRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleCopy = async () => {
    if (!latex) return;
    try {
      await navigator.clipboard.writeText(latex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // 忽略剪贴板失败
    }
  };

  const handleExportPng = async () => {
    const srcCanvas = previewWrapRef.current?.querySelector("canvas");
    if (!srcCanvas || !srcCanvas.width || !srcCanvas.height) return;
    setExporting(true);
    try {
      // 放大导出，保持像素锐利（最近邻）。输出边长上限 4096，避免浏览器 canvas 尺寸超限
      const MAX_OUT = 4096;
      const longest = Math.max(srcCanvas.width, srcCanvas.height);
      const scale = Math.max(1, Math.min(32, Math.floor(MAX_OUT / longest)));
      const outW = srcCanvas.width * scale;
      const outH = srcCanvas.height * scale;
      const out = document.createElement("canvas");
      out.width = outW;
      out.height = outH;
      const ctx = out.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(srcCanvas, 0, 0, outW, outH);

      // 用 Promise 包 toBlob，确保 await 到 blob 完成再恢复按钮状态
      const blob: Blob | null = await new Promise((resolve) =>
        out.toBlob((b) => resolve(b), "image/png"),
      );
      if (!blob) {
        console.error("导出 PNG 失败: toBlob 返回 null");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `img2jax-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      // 延迟释放，确保下载已触发
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error("导出 PNG 失败:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-950 text-neutral-200">
      <ControlsPanel
        onUpload={setSource}
        currentName={source?.name ?? null}
        gridSize={gridSize}
        onGridSize={setGridSize}
        mode={mode}
        onMode={setMode}
        paletteId={paletteId}
        onPaletteId={setPaletteId}
        paletteColors={paletteColors}
        bgColor={bgColor}
        onBgColor={setBgColor}
        disabled={rendering}
      />

      <main className="flex-1 flex flex-col min-w-0">
        {/* 像素预览区（占满主区） */}
        <section className="flex-1 flex flex-col min-h-0">
          {/* 标题栏：标题 + 尺寸 + 渲染指示 + 复制/导出按钮 */}
          <div className="px-4 py-2 border-b border-neutral-800 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-neutral-500" />
            <span className="text-sm font-medium text-neutral-300">像素预览</span>
            <span className="text-xs text-neutral-600">
              {pixelWidth > 0 ? `${pixelWidth} × ${pixelHeight}` : ""}
            </span>
            {rendering && (
              <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
            )}
            <div className="flex-1" />
            <button
              onClick={handleCopy}
              disabled={!latex}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-neutral-700 hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? "已复制" : "复制 LaTeX"}
            </button>
            <button
              onClick={handleExportPng}
              disabled={!pixels || exporting}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-neutral-700 hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {exporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              导出 PNG
            </button>
          </div>

          {/* 预览容器：固定填满区域，不滚动；canvas 内部分辨率随像素数变化，显示大小固定 */}
          <div
            ref={previewWrapRef}
            className="flex-1 overflow-hidden bg-[conic-gradient(#333_25%,#222_0_50%,#333_0_75%,#222_0)] bg-[length:16px_16px]"
          >
            {pixels ? (
              <PixelPreview
                pixels={pixels}
                width={pixelWidth}
                height={pixelHeight}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-neutral-600 text-sm">
                上传图片后将在此显示像素预览
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
