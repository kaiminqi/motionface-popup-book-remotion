import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * PopUpBookV3 — Motion Face 立体书 Remotion 复刻 v3
 * 原片：https://motionface.cc/?recording=ad1b3f0a-1770-4743-a28f-9a7ad9c378af
 * 《立体书：约束越多，作品越能脱颖而出》，38 秒、1920×1080、30fps
 * 逐帧核对见 ../视频分镜表.md（f01=0 秒 … f38=37 秒）
 *
 * v3 改动（相对 v2，见并排对比 compare/cmp01…cmp38）：
 * - 书放大到 1640 宽（占画面 ~85%），镜头推近；书页/后封/纸带用梯形透视
 * - 海景、四格改用 AI 生成静帧贴图（public/seascape.jpg、panel-*.jpg），
 *   不再用纯色块；OMNI 盒 0–4 秒用 AI 生成贴图（public/omni-box.jpg）
 * - 字幕放大到 46px；OMNI 盒绝不叠在时间线/四格上；
 *   散纸铺在桌面平面（带透视缩放+阴影+落下动画），不漂在空中；
 *   女孩全身站在前页右侧，不只露头
 * - 贴图均为 AI 生成静帧、非原片素材；图里无文字，所有文字由 Remotion 叠加
 * - v3.1 修订（并排对比后）：0–4 秒盒子改 contain；书 26–28 秒已缩到右侧
 *   （28 秒 ≠ 场景不再盖格子）；女孩 1.6 倍站中央；白书提亮、梯形加强；
 *   散纸 48 张更密；全部 scale: 属性改写为 transform: scale(...)（见下）
 *
 * 写法例外说明：立体书后封立起、前页平铺的 3D 透视必须用
 * transform: perspective(...) rotateX(...)，这是 3D 透视必需。
 * 注意：本机 headless-shell Chrome 会静默忽略独立 scale CSS 属性，
 * 实测导致书缩小/女孩放大/镜头推拉全部失效——缩放一律用
 * transform: scale(...)，不用 scale 属性、不用 output: 'perceptual-scale'。
 * 其余仍用 useCurrentFrame()+interpolate() 内联 style，不用 CSS transition/animation。
 */

const BG = "#33261a";
const CREAM = "#f3ead2";
const PAPER = "#f7f1dd";
const NAVY = "#12324a";
const GOLD = "#d9a441";

const SUBS: { from: number; to: number; text: string }[] = [
  { from: 0, to: 4, text: "我通常不会给Omni模型直接写提示词" },
  { from: 4, to: 6, text: "而是反复和 Gemini 对话" },
  { from: 6, to: 9, text: "产生一套视频生成提示词" },
  { from: 9, to: 12, text: "例如我会从不同的角度进行约束" },
  { from: 12, to: 14, text: "例如世界观和故事背景层面" },
  { from: 14, to: 16, text: "这条片子的时间跨度" },
  { from: 16, to: 19, text: "每个镜头都有哪些特殊的时代背景" },
  { from: 19, to: 21, text: "不同的镜头分别应用" },
  { from: 21, to: 22, text: "什么样的画面风格" },
  { from: 22, to: 24, text: "同时剪辑节奏和声音" },
  { from: 24, to: 26, text: "设计也会一同定义" },
  { from: 26, to: 28, text: "跨模态的约束往往能让AI" },
  { from: 28, to: 31, text: "产出不同于平均水平的内容" },
  { from: 31, to: 33, text: "在内容不再稀缺的今天" },
  { from: 33, to: 36, text: "足够多的约束意味着独特性" },
  { from: 36, to: 38, text: "也能让一条视频脱颖而出" },
];

const TAGS = ["世界观·故事", "时间跨度", "时代背景", "画面风格", "音乐·声音"];
const TAG_COLORS = ["#2e7d6b", "#d98a1f", "#c0392b", "#2b5ea7", "#7a4a9e"];

function op(frame: number, start: number, end: number, fade = 12) {
  const f = Math.min(fade, (end - start) / 2);
  return interpolate(frame, [start, start + f, end - f, end], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
function fadeIn(frame: number, start: number, fade = 15) {
  return interpolate(frame, [start, start + fade], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
function pop(frame: number, start: number) {
  return interpolate(frame, [start, start + 12], [0.6, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/* ---------- 小部件（只收 frame 作 prop，不再调 hook） ---------- */

// v2 的代码盒：只用在 28–31 秒小尺寸分镜，AI 贴图只用于 0–4 秒大特写
const OmniBox: React.FC<{ frame: number; x: number; y: number; s: number; opacity: number }> = ({ frame, x, y, s, opacity }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${s})`, transformOrigin: "center bottom" }}>
    <div style={{ position: "absolute", left: 30, top: -52, width: 340, height: 70, background: "#c9bfa8", transform: "skewX(-32deg)", transformOrigin: "left bottom", border: "2px solid #8a7f68" }} />
    <div style={{ position: "absolute", left: 52, top: -38, width: 260, height: 10, background: "#222", transform: "skewX(-32deg)" }} />
    <div style={{ position: "absolute", left: 0, top: 0, width: 400, height: 260, background: "#b8ad94", border: "3px solid #8a7f68", boxShadow: "18px 24px 40px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: 84, fontWeight: 900, letterSpacing: 14, color: "#2b2419", fontFamily: "monospace" }}>OMNI</div>
      <div style={{ fontSize: 26, letterSpacing: 6, color: "#4a4130", fontFamily: "monospace" }}>AI VIDEO MODEL</div>
      <div style={{ width: 280, height: 14, background: "#222", marginTop: 26 }} />
    </div>
    <div style={{ position: "absolute", left: 400, top: 60, width: 46, height: 12, background: "#d9a441" }} />
    <div style={{ position: "absolute", left: 436, top: 34, width: 16, height: 40, background: "#c0392b", borderRadius: 4, rotate: `${interpolate(frame % 60, [0, 60], [0, 360])}deg` }} />
  </div>
);

// 黄衣女孩：全身（黑短发、黄大衣、红鞋），站在前页右侧
const Girl: React.FC<{ x: number; y: number; s: number; opacity: number }> = ({ x, y, s, opacity }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${s})`, transformOrigin: "center bottom" }}>
    <div style={{ width: 54, height: 54, background: "#1c1c1c", borderRadius: "50% 50% 46% 46%", margin: "0 auto" }} />
    <div style={{ width: 34, height: 26, background: "#f2c9a0", borderRadius: "0 0 14px 14px", margin: "-8px auto 0" }} />
    <div style={{ width: 92, height: 118, background: "#f2c230", clipPath: "polygon(18% 0, 82% 0, 100% 100%, 0 100%)", margin: "-6px auto 0", borderRadius: 6 }} />
    <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 2 }}>
      <div style={{ width: 18, height: 12, background: "#c0392b", borderRadius: 4 }} />
      <div style={{ width: 18, height: 12, background: "#c0392b", borderRadius: 4 }} />
    </div>
  </div>
);

// 散落在桌面上的纸：带横线（像印了字的纸），铺在桌面平面上
const Paper: React.FC<{ x: number; y: number; w: number; h: number; r: number; opacity: number; drop: number }> = ({ x, y, w, h, r, opacity, drop }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "#ece4cf", border: "1px solid #b8ad94", boxShadow: "6px 10px 18px rgba(0,0,0,0.5)", rotate: `${r}deg`, translate: `0 ${drop}px`, opacity, padding: "12px 14px" }}>
    <div style={{ height: 5, background: "#9a8f78", opacity: 0.55, marginBottom: 8 }} />
    <div style={{ height: 5, background: "#9a8f78", opacity: 0.45, marginBottom: 8, width: "85%" }} />
    <div style={{ height: 5, background: "#9a8f78", opacity: 0.35, width: "70%" }} />
  </div>
);

/* ---------- 主组件 ---------- */

export const PopUpBookV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 镜头推拉（整场 scale，比 v2 收敛：书已放大，不再大起大落）
  const zoom = interpolate(
    frame,
    [0, 120, 270, 330, 780, 870, 930, 1080, 1140],
    [1.0, 1.06, 1.0, 0.96, 0.93, 0.84, 0.87, 0.92, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const sub = SUBS.find((s) => t >= s.from && t < s.to) ?? SUBS[SUBS.length - 1];

  // 后封立起角度：300 帧前平放 78°，360 帧后立起 14°
  const backAngle = interpolate(frame, [300, 360], [78, 14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 书在 26–28 秒右移缩小（≠ 对比，原片 28 秒时书已在右侧）
  // 注意：scale 以容器中心为原点，视觉中心 = left+820；要视觉中心落在 ~1460，
  // left 须为 640，即 bookX=500（560 会把书顶出右边缘）
  const bookX = interpolate(frame, [780, 840, 1080, 1140], [0, 500, 500, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bookScale = interpolate(frame, [780, 840, 1080, 1140], [1, 0.6, 0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bookOpacity = interpolate(frame, [930, 960, 1080, 1110], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 立起的书 10 秒前不存在：285–315 帧淡入（垫板 290 帧已退场，不重叠）
  const bookGate = interpolate(frame, [285, 315], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 女孩：14–16 秒在沙滩中央，16 秒后移到前页右边缘（全身，不只露头）
  const girlX = interpolate(frame, [480, 540], [700, 1500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const panels = [
    { label: "镜头1", year: "1925", img: "panel-train.jpg", fillAt: 600, tag: "剪影" },
    { label: "镜头2", year: "1966", img: "panel-rocket.jpg", fillAt: 630, tag: "网点" },
    { label: "镜头3", year: "1995", img: "panel-computer.jpg", fillAt: 660, tag: "像素" },
    { label: "镜头4", year: "2035", img: "panel-city.jpg", fillAt: 690, tag: "霓虹" },
  ];

  // 散纸：铺在桌面平面上——越靠下越大（透视），带落下动画；
  // 48 张，向垫板周围集中，更密、更多重叠，33 秒前基本落定
  const papers = Array.from({ length: 48 }, (_, i) => {
    const seed = i * 137.5;
    const y = 400 + ((seed * 13) % 520);
    const s = 0.68 + ((y - 400) / 520) * 0.5;
    return {
      x: 200 + ((seed * 7) % 1520),
      y,
      w: 120 * s,
      h: 82 * s,
      r: ((seed * 3) % 60) - 30,
      at: 930 + (i % 12) * 5,
    };
  });

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {/* 暖光晕：全程罩在背景上，桌面不是纯色平底 */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 90% 70% at 50% 42%, rgba(214,164,90,0.20), rgba(51,38,26,0) 70%)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 55%" }}>

        {/* ===== 0–4 秒：OMNI 盒大特写（AI 贴图，contain 以免盒子过大） ===== */}
        <div style={{ opacity: interpolate(frame, [120, 132], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${interpolate(frame, [0, 120], [1.0, 1.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`, transformOrigin: "40% 55%" }}>
            <Img src={staticFile("omni-box.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 75% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(20,12,6,0.55) 100%)" }} />
            {/* 盒面文字：叠在贴图盒子正面上（贴图像素内无文字）。
                contain 下图片为 1620×1080 居中，盒面约在 x 513–994、y 363–844 */}
            <div style={{ position: "absolute", left: 540, top: 420, width: 440, textAlign: "center" }}>
              <div style={{ fontSize: 88, fontWeight: 900, letterSpacing: 14, color: "#2b2419", fontFamily: "monospace" }}>OMNI</div>
              <div style={{ fontSize: 26, letterSpacing: 6, color: "#4a4130", fontFamily: "monospace", marginTop: 6 }}>AI VIDEO MODEL</div>
              <div style={{ width: 260, height: 13, background: "#222", margin: "28px auto 0" }} />
            </div>
          </div>
          {/* 卡片：一句提示词 / 海边，女孩，电影感 */}
          <div style={{ position: "absolute", left: 1150, top: 640, width: 420, height: 200, background: CREAM, boxShadow: "12px 16px 30px rgba(0,0,0,0.5)", padding: 22, opacity: fadeIn(frame, 60), rotate: "4deg" }}>
            <div style={{ fontSize: 24, color: "#6b5d43", borderBottom: "2px solid #c9bfa8", paddingBottom: 8 }}>一句提示词</div>
            <div style={{ fontSize: 30, color: "#2b2419", marginTop: 22, fontWeight: 700, whiteSpace: "nowrap" }}>海边，女孩，电影感</div>
            <div style={{ width: 200, height: 3, background: "#8a7f68", marginTop: 20 }} />
            <div style={{ position: "absolute", right: 18, bottom: 14, width: 54, height: 54, border: "6px solid #c0392b", borderRadius: "50%", opacity: fadeIn(frame, 105), display: "flex", alignItems: "center", justifyContent: "center", color: "#c0392b", fontSize: 40, fontWeight: 900 }}>×</div>
          </div>
        </div>

        {/* ===== 4–10 秒：摊开的白书 + 气泡 + 深蓝垫板（290 帧前退场） ===== */}
        <div style={{ opacity: op(frame, 120, 300) }}>
          {/* 摊开白书（4–8 秒），梯形透视更强 */}
          <div style={{ position: "absolute", left: 190, top: 260, width: 1540, height: 480, opacity: op(frame, 130, 250), background: "#fbf6e8", border: "6px solid #12324a", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", transform: "perspective(1600px) rotateX(22deg)", transformOrigin: "center bottom" }}>
            <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 4, background: "#12324a" }} />
          </div>
          {/* 我 / Gemini 立牌 */}
          <div style={{ position: "absolute", left: 70, top: 680, width: 130, height: 84, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 700, boxShadow: "8px 10px 20px rgba(0,0,0,0.45)", opacity: fadeIn(frame, 140) }}>我</div>
          <div style={{ position: "absolute", right: 70, top: 680, width: 190, height: 84, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 700, color: "#2b3a6e", boxShadow: "8px 10px 20px rgba(0,0,0,0.45)", opacity: fadeIn(frame, 150) }}>✦Gemini</div>
          {/* 彩色气泡 */}
          {[
            { c: "#7a4a9e", x: 90, y: 170, s: "♪", at: 180 },
            { c: "#c0392b", x: 140, y: 280, s: "▤", at: 200 },
            { c: "#2e7d6b", x: 90, y: 390, s: "⊕", at: 220 },
            { c: "#2b5ea7", x: 1720, y: 210, s: "✎", at: 190 },
            { c: "#d98a1f", x: 1760, y: 330, s: "⌛", at: 215 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: b.x, top: b.y, width: 96, height: 96, background: b.c, borderRadius: "50% 50% 50% 8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 44, opacity: fadeIn(frame, b.at), transform: `scale(${pop(frame, b.at)})`, transformOrigin: "center bottom" }}>{b.s}</div>
          ))}
          {/* 深蓝垫板（8–10 秒） */}
          <div style={{ position: "absolute", left: 190, top: 340, width: 1540, height: 320, background: NAVY, border: `4px solid ${GOLD}`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", opacity: op(frame, 245, 290) }}>
            <div style={{ color: GOLD, fontSize: 76, fontWeight: 900, letterSpacing: 10 }}>视频生成提示词</div>
          </div>
          <div style={{ position: "absolute", left: 640, top: 680, display: "flex", gap: 60, opacity: interpolate(frame, [280, 290], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {["#2e7d6b", "#d98a1f", "#c0392b", "#2b5ea7", "#7a4a9e"].map((c, i) => (
              <div key={i} style={{ width: 56, height: 34, background: c }} />
            ))}
          </div>
        </div>

        {/* ===== 10–38 秒：立起的立体书（1640 宽，占画面 ~85%） ===== */}
        <div style={{ position: "absolute", left: 140 + bookX, top: 40, width: 1640, height: 960, opacity: bookOpacity * bookGate, transform: `scale(${bookScale})`, transformOrigin: "center center" }}>
          {/* 后封（立起）：AI 海景贴图 */}
          <div style={{ position: "absolute", left: 0, top: 0, width: 1640, height: 470, transform: `perspective(1600px) rotateX(${backAngle}deg)`, transformOrigin: "center bottom", overflow: "hidden", border: "6px solid #12324a", boxShadow: "0 24px 50px rgba(0,0,0,0.55)", background: CREAM }}>
            <Img src={staticFile("seascape.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 40%", opacity: fadeIn(frame, 360) }} />
            {/* 立起时的暖光扫过 */}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg, rgba(255,220,150,0.18) 0%, rgba(255,220,150,0) 45%)", opacity: fadeIn(frame, 360) }} />
          </div>
          {/* 前页（平铺） */}
          <div style={{ position: "absolute", left: 0, top: 470, width: 1640, height: 380, background: PAPER, border: "6px solid #12324a", borderTop: "none", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", transform: "perspective(1600px) rotateX(6deg)", transformOrigin: "center top" }}>
            {/* 沙滩带 */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 54, background: "#d9c08a", opacity: fadeIn(frame, 420) }} />
            {/* 女孩：全身，站在沙滩带上（脚约在前页 top+50 处）；14 秒已可见 */}
            <div style={{ opacity: fadeIn(frame, 400) }}>
              <Girl x={girlX} y={-290} s={1.6} opacity={1} />
            </div>
            {/* 风格小蓝签：放在纸带上方，不压每格标题 */}
            <div style={{ position: "absolute", left: 60, top: 66, width: 1400, display: "flex", opacity: fadeIn(frame, 600) }}>
              {panels.map((p, i) => (
                <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 21, color: "#fff", background: "#2b5ea7", padding: "3px 0", marginRight: i < 3 ? 2 : 0, opacity: fadeIn(frame, 600 + i * 30) }}>{p.tag}</div>
              ))}
            </div>
            {/* 时间线纸带（16 秒起）：4 格 AI 贴图，逐格填入 */}
            <div style={{ position: "absolute", left: 60, top: 100, width: 1400, height: 260, background: "#fff", border: "3px dashed #b8ad94", display: "flex", opacity: fadeIn(frame, 480) }}>
              {panels.map((p, i) => {
                const fillOp = fadeIn(frame, p.fillAt);
                const fillScale = interpolate(frame, [p.fillAt, p.fillAt + 15], [0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                return (
                  <div key={i} style={{ flex: 1, borderRight: i < 3 ? "2px solid #d8d2c0" : "none", position: "relative", overflow: "hidden" }}>
                    {/* 填色前：空白线稿格 */}
                    <div style={{ position: "absolute", inset: 0, background: "#fdfbf4" }} />
                    <div style={{ position: "absolute", left: 40, top: 110, right: 40, height: 70, border: "2px solid rgba(60,60,60,0.35)", opacity: interpolate(frame, [540, 570, p.fillAt, p.fillAt + 20], [0, 0.7, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
                    {/* AI 贴图 */}
                    <Img src={staticFile(p.img)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: fillOp, transform: `scale(${fillScale})`, transformOrigin: "center center" }} />
                    {/* 每格标题 */}
                    <div style={{ position: "absolute", left: 10, top: 8, fontSize: 22, color: "#fff", fontWeight: 700, background: "rgba(20,20,20,0.55)", padding: "2px 10px", borderRadius: 999, opacity: fillOp }}>{p.label} {p.year}</div>
                  </div>
                );
              })}
            </div>
            {/* 留声机（24 秒起，左下角） */}
            <div style={{ position: "absolute", left: 30, top: 300, opacity: fadeIn(frame, 730) }}>
              <div style={{ width: 0, height: 0, borderLeft: "34px solid transparent", borderRight: "34px solid transparent", borderBottom: "64px solid #7a4a9e" }} />
              <div style={{ width: 70, height: 22, background: "#5b3a1e", marginTop: 2 }} />
            </div>
          </div>
          {/* 底部 5 标签 */}
          <div style={{ position: "absolute", left: 0, top: 880, width: 1640, display: "flex", gap: 20, opacity: fadeIn(frame, 320) }}>
            {TAGS.map((tg, i) => (
              <div key={i} style={{ flex: 1, height: 58, background: CREAM, borderTop: `8px solid ${TAG_COLORS[i]}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 27, fontWeight: 700, color: "#2b2419", boxShadow: "6px 8px 18px rgba(0,0,0,0.4)", position: "relative" }}>
                {tg}
                <span style={{ position: "absolute", right: 6, top: -24, color: "#c0392b", fontSize: 44, fontWeight: 900, opacity: fadeIn(frame, 780 + i * 12) }}>✓</span>
              </div>
            ))}
          </div>
        </div>

        {/* ===== 27–31 秒：OMNI 盒（代码盒，小尺寸）+ ≠；书已在右侧缩小 ===== */}
        {/* 注意：OMNI 盒只出现在左侧，绝不叠在时间线/四格上 */}
        <div style={{ opacity: op(frame, 810, 935) }}>
          <OmniBox frame={frame} x={120} y={380} s={0.85} opacity={1} />
          <div style={{ position: "absolute", left: 230, top: 680, width: 240, height: 76, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, boxShadow: "8px 10px 20px rgba(0,0,0,0.45)", opacity: fadeIn(frame, 860) }}>平均水平</div>
          <div style={{ position: "absolute", left: 780, top: 440, color: "#e74c3c", fontSize: 170, fontWeight: 900, opacity: fadeIn(frame, 850), transform: `scale(${pop(frame, 850)})`, textShadow: "6px 8px 0 rgba(0,0,0,0.35)" }}>≠</div>
        </div>

        {/* ===== 31–36 秒：散落纸张（铺在桌面上）+ 深蓝垫板 ===== */}
        <div style={{ opacity: op(frame, 930, 1085) }}>
          <div style={{ position: "absolute", left: 360, top: 400, width: 1200, height: 300, background: NAVY, border: `4px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: fadeIn(frame, 950), boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
            <div style={{ color: GOLD, fontSize: 72, fontWeight: 900, letterSpacing: 10 }}>视频生成提示词</div>
          </div>
          {papers.map((p, i) => (
            <Paper key={i} x={p.x} y={p.y} w={p.w} h={p.h} r={p.r} opacity={fadeIn(frame, p.at)} drop={interpolate(frame, [p.at, p.at + 20], [-50, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
          ))}
          <div style={{ position: "absolute", left: 420, top: 740, display: "flex", gap: 90, opacity: fadeIn(frame, 1000) }}>
            {TAGS.slice(0, 3).map((tg, i) => (
              <div key={i} style={{ width: 190, height: 62, background: CREAM, borderTop: `8px solid ${TAG_COLORS[i]}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 700, position: "relative" }}>
                {tg}
                <span style={{ position: "absolute", right: -14, top: -22, color: "#c0392b", fontSize: 44, fontWeight: 900 }}>✓</span>
              </div>
            ))}
          </div>
        </div>

        {/* ===== 36–38 秒：书回中央，纸张留在四周桌面上 ===== */}
        <div style={{ opacity: fadeIn(frame, 1080) }}>
          {papers.filter((p) => p.x < 300 || p.x > 1620).slice(0, 10).map((p, i) => (
            <Paper key={i} x={p.x} y={p.y} w={p.w} h={p.h} r={p.r} opacity={0.9} drop={0} />
          ))}
        </div>

        {/* ===== 底部字幕条（全程，46px） ===== */}
        <div style={{ position: "absolute", left: "50%", bottom: 16, transform: "translateX(-50%)", background: "#fdfbf4", color: "#111", fontSize: 46, fontWeight: 700, padding: "14px 38px", borderRadius: 999, boxShadow: "0 6px 20px rgba(0,0,0,0.45)", whiteSpace: "nowrap" }}>
          {sub.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
