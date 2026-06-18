import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
  visible: boolean;
  text?: string;
}

export default function LoadingOverlay({ visible, text = "渲染中…" }: LoadingOverlayProps) {
  if (!visible) return null;
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-neutral-950/60 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-2 text-neutral-300">
        <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
        <span className="text-sm">{text}</span>
      </div>
    </div>
  );
}
