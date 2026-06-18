# img2jax

把图片转换成 **MathJax 色块拼豆图** 的纯前端工具。

上传一张图片，工具会把它降采样成像素画，再（可选）量化到固定调色板，最终生成一条可被 MathJax 渲染的 LaTeX 字符串——每个色块是一个 `\textcolor` + `\rule`，整张图是单列 `array` 拼成的无缝色块网格。适合做像素风拼豆设计稿、复古色块画、或直接把 LaTeX 贴到支持 MathJax 的编辑器里展示。

## 功能

- 拖拽 / 点击上传图片（大图自动预缩到 512px 以内，避免内存爆掉）
- 网格尺寸滑块 + 数值输入（8–1024，默认 128，超过 256 有性能警示）
- 两种颜色模式：
  - **全色**：保留降采样后的原始颜色
  - **拼豆调色板**：每像素匹配到固定调色板里最近的色
- 8 套内置调色板：经典拼豆(32色)、GameBoy DMG(4色)、GameBoy Pocket(4色灰)、NES(16色)、EGA(16色)、CGA(4色)、灰阶16级、马卡龙(16色)
- 透明像素可配置背景色
- 实时像素预览（Canvas，固定显示大小，调滑块只改像素数）
- 复制 LaTeX 源码到剪贴板
- 导出 PNG（放大最近邻，保持像素锐利，输出边长上限 4096）

## 技术栈

- React 19 + Vite 8 + TypeScript 6
- Tailwind CSS v4（`@tailwindcss/vite` 插件，CSS-first 配置）
- lucide-react 图标
- better-react-mathjax（MathJax v3，已本地化到 `public/mathjax`，不依赖 CDN）
- Web Worker 离线生成 LaTeX（300ms 防抖 + renderId 防竞态，主线程不卡）

## 关键技术决策

### 无缝色块渲染
MathJax 默认渲染色块之间有间隙。本项目用三层保障消除间隙：
1. **单列 `array{c}`**：每像素行是横向连续的 `\rule` 序列（不用 `&`），横向天然紧贴
2. **负行距 `\\[-0.55em]`** + `\rule[-0.15em]{1em}{1em}` 负 lift 压缩纵向间隙
3. **CSS 兜底**（`.bead-grid`）：强制 `line-height:0` / `padding:0` / `border-spacing:0`

> ⚠️ `\arraystretch=0` 在 MathJax v3 **不生效**（实测验证），不能用。

### 防爆架构
单条 LaTeX 表达式 + 单 `<MathJax>` 组件（非每色块一组件）；Web Worker 离线计算；300ms 防抖；网格上限 1024（安全阈值 256）；renderId 防竞态。

## 开发

```bash
npm install          # 已配 .npmrc 指向 npmmirror，国内网络可用
npm run dev          # 启动 Vite dev server
npm run build        # 类型检查 + 生产构建
```

## 项目结构

```
src/
├─ App.tsx                 # 布局 + 复制/导出逻辑
├─ lib/
│  ├─ pixelize.ts          # Canvas 降采样 + 大图预缩 + fitGridSize
│  ├─ quantize.ts          # 颜色量化（hex 供 LaTeX / RGBA 供预览）
│  ├─ palettes.ts          # 8 套调色板数据
│  ├─ latex.ts             # LaTeX 拼串核心（ROW_GAP/RULE_LIFT 常量在此）
│  └─ worker.ts            # Web Worker 离线生成 LaTeX
├─ hooks/
│  └─ useImageProcessor.ts # 管线编排（防抖+竞态+预览量化）
├─ components/
│  ├─ ControlsPanel.tsx    # 左侧控制栏
│  ├─ Uploader.tsx         # 拖拽上传
│  ├─ PaletteSelector.tsx  # 调色板下拉 + 色卡
│  └─ PixelPreview.tsx     # 像素预览 canvas（固定大小，object-fit:contain）
└─ index.css               # Tailwind + .bead-grid CSS 兜底
public/mathjax/            # MathJax v3 本地构建（从 mathjax-full/es5 复制）
```

## 调整间隙

如果色块之间还有可见缝隙，改 `src/lib/latex.ts`：
- `ROW_GAP`（默认 -0.55）：负行距，往更负调（如 -0.7）压更紧
- `RULE_LIFT`（默认 -0.15）：`\rule` 负 lift
- CSS 兜底在 `src/index.css` 的 `.bead-grid` 规则
