import { useEffect, useRef } from "react";

interface PixelPreviewProps {
  /** 降采样后的像素 RGBA（与 width/height 对应）；为 null 时显示占位 */
  pixels: Uint8ClampedArray | null;
  width: number;
  height: number;
  className?: string;
}

/**
 * Canvas 像素预览。
 * - canvas 内部分辨率 = 真实像素尺寸（pixelWidth × pixelHeight），由降采样结果决定
 * - CSS 显示尺寸固定填满容器（width/height:100%），用 object-fit:contain 按图片宽高比居中
 * - 这样调网格尺寸只改内部像素数（清晰度/块度），显示大小不变
 * - image-rendering: pixelated 保证放大不模糊
 */
export default function PixelPreview({
  pixels,
  width,
  height,
  className,
}: PixelPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (pixels) {
      const imgData = new ImageData(pixels.slice(), width, height);
      ctx.putImageData(imgData, 0, 0);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
  }, [pixels, width, height]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        imageRendering: "pixelated",
        display: "block",
      }}
    />
  );
}
