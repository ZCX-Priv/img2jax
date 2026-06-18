import { PALETTES } from "../lib/palettes";
import type { PaletteColor } from "../types";

interface PaletteSelectorProps {
  value: string;
  onChange: (id: string) => void;
  colors: PaletteColor[];
  disabled?: boolean;
}

export default function PaletteSelector({
  value,
  onChange,
  colors,
  disabled,
}: PaletteSelectorProps) {
  return (
    <div>
      <label className="text-xs font-medium text-neutral-400 mb-2 block">调色板</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-2.5 py-1.5 text-xs rounded border border-neutral-700 bg-neutral-900 text-neutral-200 disabled:opacity-40"
      >
        {PALETTES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}（{p.colors.length} 色）
          </option>
        ))}
      </select>
      {/* 调色板色卡预览 */}
      <div className="mt-2 flex flex-wrap gap-0.5 rounded overflow-hidden border border-neutral-800">
        {colors.map((c) => (
          <div
            key={c.hex}
            title={c.name}
            style={{ background: c.hex, width: 12, height: 12 }}
          />
        ))}
      </div>
    </div>
  );
}
