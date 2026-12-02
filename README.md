# 立体书：约束越多，作品越能脱颖而出 — Remotion 复刻

Remotion 复刻 of the Motion Face 片段
**《立体书：约束越多，作品越能脱颖而出》**（作者 nolangz）。

- 原片：https://motionface.cc/?recording=ad1b3f0a-1770-4743-a28f-9a7ad9c378af
- 片段 ID：`ad1b3f0a-1770-4743-a28f-9a7ad9c378af`
- 原片规格：38 秒、1920×1080、30fps，无语音（只有音乐）
- 本复刻：全程 Remotion 代码动画，未使用 AI 视频生成，未使用原片任何素材、截图或代码

## 讲的是什么

一套创作方法：不给 Omni 模型直接写提示词，而是反复和 Gemini 对话，
先定世界观、时间跨度、时代背景、画面风格、音乐声音，再让每个镜头按各自的
时代背景分别应用，产出不同于平均水平的内容。视觉载体是一本深棕背景上的
3D 立体书：从 OMNI 包装盒开始，书页翻开，后封立起成海景，时间线四格
（1925 / 1966 / 1995 / 2035）依次填色，最后散纸、书回中央收尾。

逐秒字幕与分镜对位见 [`SHOTLIST.md`](SHOTLIST.md)
（按原片 1fps 抽帧逐帧核对，f01 = 0 秒 … f38 = 37 秒）。

## 运行

```bash
npm install
npx remotion studio          # 预览
npx remotion compositions src/index.ts   # 列出 Composition
```

## 渲染

```bash
npx remotion render src/index.ts PopUpBookV2 \
  --output=./motionface-popup-book-v2.mp4 \
  --codec=h264 --overwrite --is-production=false
```

- `PopUpBookV2`：38 秒、1920×1080、30fps、1140 帧（原片 38.2 秒，按 38 秒做）
- `PopUpBookV1`：第一版（扁平米色纸艺，已被否决，保留作对比）

## 浏览器说明

`remotion.config.ts` 指向本地的 headless-shell：

```
./.browser/chrome-headless-shell-linux64/chrome-headless-shell
```

`.browser/` 不进仓库（见 `.gitignore`）。首次渲染前二选一：

1. 让 Remotion 自己下载浏览器（删掉 `remotion.config.ts` 里的
   `Config.setBrowserExecutable(...)` 这一行即可），或
2. 自行下载 chromium-headless-shell 放到 `.browser/` 对应路径。

## 写法要点

- `fps` 一律从 `useVideoConfig()` 取；动画只用 `useCurrentFrame()` +
  `interpolate()`，内联在 `style` 里；`scale` 动画加
  `output: 'perceptual-scale'`；不用 CSS `transition` / `animation`。
- 例外：立体书后封立起、前页平铺的 3D 透视必须用
  `transform: perspective(...) rotateX(...)`，见 `src/PopUpBookV2.tsx`
  顶部注释。
- 底部字幕条全程在：白底圆角 pill、黑字、底部居中，按逐帧核对的字幕逐秒切换。

## 依赖

- `@remotion/cli` 4.0.547、`remotion` 4.0.547、`@remotion/effects` 4.0.547
- React 18.3.1、TypeScript 5.5.4
- v4 新增：`@remotion/three` 4.0.547、`@react-three/fiber` 8.17.10、`three` 0.170.0、`@types/three` 0.170.0

## v4（Remotion + Three.js 真 3D，路线 A）

- 渲染：`npm run render:v4`（`npx remotion render src/index.ts PopUpBookV4 --output=./motionface-popup-book-v4.mp4 --codec=h264 --overwrite --is-production=false --timeout=120000`）
- 架构：`src/PopUpBookV4.tsx` + `src/v4/`（`anim.ts` 动画工具、`camera.ts` 相机关键帧、`textures.ts` Canvas 贴图）。
  - `ThreeCanvas`（fov 36、开阴影）+ `CameraRig`（`useThree` 取相机，每帧按关键帧表设置位置/视点）+ 场景组件（木桌、OMNI 机、对话台、书体、海景、胶片条、年代道具、女孩、约束标签、对比 ≠、散纸、桌面垫板）。
  - 书是真几何体（Box 封面底板 + Plane 书页），后封绕书脊合页立起（-π → -π×0.505）；立牌/标签/女孩/海景/胶片条绕底边从平躺（rotation.x = π/2）立到 0°；时间线是折叠纸带（四格 yaw ±0.22 交替）；海景立在书脊处、胶片条立在前页上——海景退场让位给时间线，不是上下两栏幻灯片。
  - 贴图全部 Canvas 程序化绘制（`src/v4/textures.ts`）：青绿暮色海景、OMNI 三面、四格年代画（空白 → 线稿 → 上色三阶段）、女孩立牌、木桌、纸纹；不用 AI 照片贴图。
  - 相机关键帧换算自原片作者 nolangz 公开仓库 `src/timeline.js` 的 SHOTS 表（目标点/距离/仰角/方位角）；取景按原片逐秒核对重调（书占画面 80–95% 宽，见 `src/v4/camera.ts` 顶部注释），对话段向垫板推近；书体与对话台在 90 帧前不出现、OMNI 盒在 95–780 帧不出画；封面合上 244–268 帧、立起 272–330 帧（原片 8–9 秒合、9–11 秒立）。
  - 12fps 定格感：纸片弹出动画用量化帧（`quantizeFrame`，2.5 帧一格）驱动；相机保持平滑。
  - 字幕留在 DOM 层叠加（白底 pill 黑字底部居中，46px，16 句与分镜表一致）。
- 参考仓库与版权：学习对象是 `chaoyrax/motion-popup-book-constraints`（Remotion + Three.js 架子）和 `nolangz/popup-book-constraints`（原片作者的 HyperFrames + Three.js 工程，只学相机与结构数据）；两者均无 LICENSE，因此 v4 是自己写的实现，没有复制粘贴它们的代码。只读参考用的克隆在 `reference/repos/`，不在本工程内、不进仓库。
- WebGL 说明：本机 headless-shell 需加 `Config.setChromiumFlags({ "enable-unsafe-swiftshader": true })` 才能创建 WebGL 上下文（Chrome 128+ 的软件 GL 限制），已写进 `remotion.config.ts`；没有它会报 `Error creating WebGL context`。
- 已知问题：开场飞进纸片在 1 秒时仍在盒子上方半空；10 秒立封中途内页是亮米色（原片该刻因背光呈深橄榄色）；四格线稿比原片简略；无音乐（与 v2/v3 相同，原片只有音乐）。
- 注意：`npx tsc --noEmit` 会报一处 `src/PopUpBookV2.tsx` 的旧错误（`output: 'perceptual-scale'` 写法），是 v2 遗留、与 v4 无关，v1–v3 文件按要求保留不动。

## v3（混合办法）

- 渲染：`npx remotion render src/index.ts PopUpBookV3 --output=<path> --codec=h264 --overwrite --is-production=false --timeout=120000`
- 贴图在 `public/`（`omni-box.jpg`、`seascape.jpg`、`panel-train.jpg`、`panel-rocket.jpg`、`panel-computer.jpg`、`panel-city.jpg`），均为 AI 生成静帧、非原片素材；图内无文字。
- 写法要点修正：**不要用独立 `scale` CSS 属性**——本机 headless-shell Chrome 会静默忽略它，实测导致书的缩小、女孩放大、镜头推拉全部失效；一律改写成 `transform: scale(...)`（与 `transform: perspective(...) rotateX(...)` 不在同一元素上时无冲突）。其余仍按 v2 规则：`fps` 从 `useVideoConfig()` 取，动画只用 `useCurrentFrame()` + `interpolate()` 内联在 `style` 里，不用 CSS `transition` / `animation`。
