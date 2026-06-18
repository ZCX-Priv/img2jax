import { useRef, useState } from "react";
import { MathJax } from "better-react-mathjax";
import { toPng } from "html-to-image";
import { Copy, Download, Check, Loader2 } from "lucide-react";

interface MathJaxOutputProps {
  latex: string;
  rendering: boolean;
}

/** 简易字符串哈希，用作 React key 避免内容不变时重渲染 */
function simpleHash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return h.toString(36);
}

export default function MathJaxOutput({ latex, rendering }: MathJaxOutputProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(latex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // 忽略剪贴板失败
    }
  };

  const handleExportPng = async () => {
    const node = wrapRef.current?.querySelector("mjx-container") as HTMLElement | null;
    if (!node) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(node, {
        pixelRatio: 4,
        backgroundColor: "#ffffff",
        // 缓存样式避免外部 CSS 丢失
        cacheBust: true,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `img2jax-${Date.now()}.png`;
      a.click();
    } catch (err) {
      console.error("导出 PNG 失败:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-neutral-800">
        <span className="text-sm font-medium text-neutral-300">MathJax 渲染输出</span>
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
          disabled={!latex || exporting}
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

      <div
        ref={wrapRef}
        className="flex-1 overflow-auto p-4 bg-neutral-900 flex items-start justify-center"
      >
        {latex ? (
          <div
            className="bead-grid inline-block bg-white p-1 rounded shadow-lg"
            style={{ fontSize: "12px" }}
          >
            <MathJax
              key={simpleHash(latex)}
              dynamic
              hideUntilTypeset="first"
              text={latex}
              inline={false}
            />
          </div>
        ) : (
          <div className="text-neutral-600 text-sm self-center">
            上传图片后将在此显示 MathJax 色块图
          </div>
        )}
      </div>
    </div>
  );
}
