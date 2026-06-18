// Web Worker：离线生成 LaTeX 字符串，避免主线程卡顿
// 主线程 postMessage(WorkerRequest) → 这里返回 WorkerResponse
import type { WorkerRequest, WorkerResponse } from "../types";
import { pixelsToLatex } from "./latex";

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { pixels, width, height, mode, palette, bgColor, renderId } = e.data;
  try {
    const latex = pixelsToLatex(pixels, width, height, mode, palette, bgColor);
    const res: WorkerResponse = { latex, width, height, renderId };
    (self as unknown as Worker).postMessage(res);
  } catch (err) {
    // 失败也回一个空结果，带 renderId 让主线程能推进状态机
    const res: WorkerResponse = {
      latex: "",
      width,
      height,
      renderId,
    };
    (self as unknown as Worker).postMessage(res);
    console.error("[img2jax worker] 生成 LaTeX 失败:", err);
  }
};
