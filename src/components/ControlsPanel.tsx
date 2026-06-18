import { Grid3x3 } from "lucide-react";
import type { PaletteColor, PaletteMode } from "../types";
import Uploader from "./Uploader";
import PaletteSelector from "./PaletteSelector";
import type { SourceImage } from "../hooks/useImageProcessor";

interface ControlsPanelProps {
  onUpload: (img: SourceImage | null) => void;
  currentName: string | null;
  gridSize: number;
  onGridSize: (n: number) => void;
  mode: PaletteMode;
  onMode: (m: PaletteMode) => void;
  paletteId: string;
  onPaletteId: (id: string) => void;
  paletteColors: PaletteColor[];
  bgColor: string;
  onBgColor: (c: string) => void;
  disabled?: boolean;
}

const MIN_GRID = 8;
const MAX_GRID = 1024;
// 超过此值可能明显卡顿甚至浏览器崩溃（色块数 = size²，MathJax 单表达式 typeset 成本随规模剧增）
const SAFE_GRID = 256;

export default function ControlsPanel(props: ControlsPanelProps) {
  const {
    onUpload,
    currentName,
    gridSize,
    onGridSize,
    mode,
    onMode,
    paletteId,
    onPaletteId,
    paletteColors,
    bgColor,
    onBgColor,
    disabled,
  } = props;

  return (
    <aside className="w-[280px] shrink-0 flex flex-col gap-5 p-4 border-r border-neutral-800 bg-neutral-950 overflow-y-auto">
      <div className="flex items-center gap-2">
        <Grid3x3 className="w-5 h-5 text-violet-400" />
        <h1 className="text-lg font-bold text-neutral-100">img2jax</h1>
      </div>
      <p className="text-xs text-neutral-500 -mt-3 leading-relaxed">
        把图片转换成 MathJax 色块拼豆图
      </p>

      <Uploader onUpload={onUpload} currentName={currentName} disabled={disabled} />

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-neutral-400">网格尺寸</label>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={MIN_GRID}
              max={MAX_GRID}
              value={gridSize}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (!Number.isNaN(n)) onGridSize(Math.max(MIN_GRID, Math.min(MAX_GRID, Math.round(n))));
              }}
              disabled={disabled}
              className="w-16 px-1.5 py-0.5 text-xs text-right rounded border border-neutral-700 bg-neutral-900 text-neutral-200 tabular-nums disabled:opacity-40"
            />
            {gridSize > SAFE_GRID && (
              <span className="text-[10px] text-amber-400" title={`超过 ${SAFE_GRID} 可能卡顿或崩溃`}>
                ⚠
              </span>
            )}
          </div>
        </div>
        <input
          type="range"
          min={MIN_GRID}
          max={MAX_GRID}
          step={1}
          value={gridSize}
          onChange={(e) => onGridSize(Number(e.target.value))}
          disabled={disabled}
          className="w-full accent-violet-500 disabled:opacity-40"
        />
        <div className="flex justify-between text-[10px] text-neutral-600 mt-0.5">
          <span>{MIN_GRID}</span>
          <span>{MAX_GRID}</span>
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-neutral-400 mb-2 block">颜色模式</label>
        <div className="grid grid-cols-2 gap-1.5">
          {(["full", "bead"] as PaletteMode[]).map((m) => (
            <button
              key={m}
              onClick={() => onMode(m)}
              disabled={disabled}
              className={`px-2 py-1.5 text-xs rounded border transition-colors ${
                mode === m
                  ? "border-violet-500 bg-violet-500/15 text-violet-200"
                  : "border-neutral-700 text-neutral-400 hover:bg-neutral-800"
              } disabled:opacity-40`}
            >
              {m === "full" ? "全色" : "拼豆调色板"}
            </button>
          ))}
        </div>
      </div>

      {mode === "bead" && (
        <PaletteSelector
          value={paletteId}
          onChange={onPaletteId}
          colors={paletteColors}
          disabled={disabled}
        />
      )}

      <div>
        <label className="text-xs font-medium text-neutral-400 mb-2 block">
          背景色（透明像素）
        </label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={bgColor}
            onChange={(e) => onBgColor(e.target.value)}
            disabled={disabled}
            className="w-9 h-8 rounded border border-neutral-700 bg-transparent cursor-pointer disabled:opacity-40"
          />
          <input
            type="text"
            value={bgColor}
            onChange={(e) => onBgColor(e.target.value)}
            disabled={disabled}
            className="flex-1 px-2 py-1 text-xs rounded border border-neutral-700 bg-neutral-900 text-neutral-300 font-mono disabled:opacity-40"
          />
        </div>
      </div>

      <div className="mt-auto pt-3 border-t border-neutral-800 text-[10px] text-neutral-600 leading-relaxed">
        网格范围 {MIN_GRID}–{MAX_GRID}。≤{SAFE_GRID} 较安全；超过 {SAFE_GRID} 色块数激增（{MAX_GRID}×{MAX_GRID}={MAX_GRID * MAX_GRID}），可能卡顿或崩溃。
        像素预览实时响应，MathJax 渲染有 300ms 防抖。
      </div>
    </aside>
  );
}
