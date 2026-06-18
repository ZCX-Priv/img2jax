import { useCallback, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { fileToSourceBitmap, type SourceImage } from "../lib/pixelize";

interface UploaderProps {
  onUpload: (img: SourceImage | null) => void;
  currentName: string | null;
  disabled?: boolean;
}

export default function Uploader({ onUpload, currentName, disabled }: UploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      if (!file.type.startsWith("image/")) {
        setError("请选择图片文件");
        return;
      }
      setLoading(true);
      try {
        const { bitmap, width, height } = await fileToSourceBitmap(file);
        onUpload({ bitmap, width, height, name: file.name });
      } catch (err) {
        console.error(err);
        setError("图片读取失败，请换一张试试");
      } finally {
        setLoading(false);
      }
    },
    [onUpload],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (disabled) return;
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile, disabled],
  );

  return (
    <div>
      <div className="text-xs font-medium text-neutral-400 mb-2">图片</div>
      {currentName ? (
        <div className="flex items-center gap-2 px-2.5 py-2 rounded border border-neutral-700 bg-neutral-900">
          <span className="flex-1 truncate text-xs text-neutral-300" title={currentName}>
            {currentName}
          </span>
          <button
            onClick={() => onUpload(null)}
            disabled={disabled}
            className="text-neutral-500 hover:text-red-400 disabled:opacity-40"
            title="移除"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          disabled={disabled || loading}
          className={`w-full flex flex-col items-center gap-1.5 px-3 py-6 rounded border-2 border-dashed transition-colors ${
            dragOver
              ? "border-violet-500 bg-violet-500/10"
              : "border-neutral-700 hover:border-neutral-600"
          } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
        >
          {loading ? (
            <div className="text-xs text-neutral-400">读取中…</div>
          ) : (
            <>
              <Upload className="w-5 h-5 text-neutral-500" />
              <div className="text-xs text-neutral-400">点击或拖拽上传</div>
            </>
          )}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
      {error && <div className="mt-1.5 text-xs text-red-400">{error}</div>}
    </div>
  );
}
