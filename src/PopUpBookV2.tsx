import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * PopUpBookV2 — Motion Face 立体书 Remotion 复刻 v2
 * 原片：https://motionface.cc/?recording=ad1b3f0a-1770-4743-a28f-9a7ad9c378af
 * 《立体书：约束越多，作品越能脱颖而出》，38 秒、1920×1080、30fps
 * 逐帧核对见 ../视频分镜表.md（f01=0 秒 … f38=37 秒）
 *
 * 写法例外说明：立体书后封立起、前页平铺的 3D 透视必须用
 * transform: perspective(...) rotateX(...)，这是 3D 透视必需，
 * 其余 scale/translate/rotate 仍用 CSS 属性，scale 加
 * output: 'perceptual-scale'。不用 CSS transition/animation。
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
  return interpolate(frame, [start, start + fade, end - fade, end], [0, 1, 1, 0], {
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

const OmniBox: React.FC<{ frame: number; x: number; y: number; s: number; opacity: number }> = ({ frame, x, y, s, opacity }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, scale: s, transformOrigin: "center bottom" }}>
    {/* 顶面 */}
    <div style={{ position: "absolute", left: 30, top: -52, width: 340, height: 70, background: "#c9bfa8", transform: "skewX(-32deg)", transformOrigin: "left bottom", border: "2px solid #8a7f68" }} />
    <div style={{ position: "absolute", left: 52, top: -38, width: 260, height: 10, background: "#222", transform: "skewX(-32deg)" }} />
    {/* 正面 */}
    <div style={{ position: "absolute", left: 0, top: 0, width: 400, height: 260, background: "#b8ad94", border: "3px solid #8a7f68", boxShadow: "18px 24px 40px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: 84, fontWeight: 900, letterSpacing: 14, color: "#2b2419", fontFamily: "monospace" }}>OMNI</div>
      <div style={{ fontSize: 26, letterSpacing: 6, color: "#4a4130", fontFamily: "monospace" }}>AI VIDEO MODEL</div>
      <div style={{ width: 280, height: 14, background: "#222", marginTop: 26 }} />
    </div>
    {/* 摇柄 */}
    <div style={{ position: "absolute", left: 400, top: 60, width: 46, height: 12, background: "#d9a441" }} />
    <div style={{ position: "absolute", left: 436, top: 34, width: 16, height: 40, background: "#c0392b", borderRadius: 4, rotate: `${interpolate(frame % 60, [0, 60], [0, 360])}deg` }} />
  </div>
);

const Girl: React.FC<{ frame: number; x: number; y: number; s: number; opacity: number }> = ({ x, y, s, opacity }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, scale: s, transformOrigin: "center bottom" }}>
    <div style={{ width: 54, height: 54, background: "#1c1c1c", borderRadius: "50% 50% 46% 46%", margin: "0 auto" }} />
    <div style={{ width: 34, height: 26, background: "#f2c9a0", borderRadius: "0 0 14px 14px", margin: "-8px auto 0" }} />
    <div style={{ width: 92, height: 118, background: "#f2c230", clipPath: "polygon(18% 0, 82% 0, 100% 100%, 0 100%)", margin: "-6px auto 0", borderRadius: 6 }} />
    <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 2 }}>
      <div style={{ width: 18, height: 12, background: "#c0392b", borderRadius: 4 }} />
      <div style={{ width: 18, height: 12, background: "#c0392b", borderRadius: 4 }} />
    </div>
  </div>
);

const Train: React.FC<{ s: number; opacity: number }> = ({ s, opacity }) => (
  <div style={{ opacity, scale: s, transformOrigin: "center bottom" }}>
    <div style={{ display: "flex", gap: 6, marginLeft: 30 }}>
      <div style={{ width: 26, height: 26, background: "#fff", borderRadius: "50%", opacity: 0.85 }} />
      <div style={{ width: 18, height: 18, background: "#fff", borderRadius: "50%", opacity: 0.6 }} />
    </div>
    <div style={{ width: 150, height: 64, background: "#1c1c1c", borderRadius: 8, position: "relative" }}>
      <div style={{ position: "absolute", left: 8, top: -26, width: 18, height: 30, background: "#c0392b" }} />
      <div style={{ position: "absolute", left: 100, top: 12, width: 34, height: 26, background: "#f2c230" }} />
      <div style={{ position: "absolute", left: 14, top: 44, width: 122, height: 8, background: "#c0392b" }} />
    </div>
    <div style={{ display: "flex", gap: 12, marginLeft: 16, marginTop: 2 }}>
      {[0, 1, 2].map((i) => (<div key={i} style={{ width: 30, height: 30, background: "#111", borderRadius: "50%", border: "5px solid #555" }} />))}
    </div>
  </div>
);

const Rocket: React.FC<{ s: number; opacity: number }> = ({ s, opacity }) => (
  <div style={{ opacity, scale: s, transformOrigin: "center bottom", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: 46, height: 96, background: "#f5f0e0", clipPath: "polygon(50% 0, 100% 100%, 0 100%)", position: "relative" }}>
      <div style={{ position: "absolute", left: 13, top: 42, width: 20, height: 20, background: "#2b5ea7", borderRadius: "50%" }} />
    </div>
    <div style={{ display: "flex", gap: 26, marginTop: -8 }}>
      <div style={{ width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: "34px solid #c0392b" }} />
      <div style={{ width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: "34px solid #c0392b" }} />
    </div>
    <div style={{ width: 20, height: 34, background: "#f39c12", clipPath: "polygon(50% 100%, 0 0, 100% 0)", marginTop: 2 }} />
  </div>
);

const Computer: React.FC<{ s: number; opacity: number }> = ({ s, opacity }) => (
  <div style={{ opacity, scale: s, transformOrigin: "center bottom", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: 120, height: 88, background: "#d8d2c0", borderRadius: 8, padding: 10 }}>
      <div style={{ width: "100%", height: "100%", background: "#1d4d33", borderRadius: 4, padding: 10 }}>
        <div style={{ width: "80%", height: 7, background: "#7fe0a0", marginBottom: 7 }} />
        <div style={{ width: "60%", height: 7, background: "#7fe0a0", marginBottom: 7 }} />
        <div style={{ width: "70%", height: 7, background: "#7fe0a0" }} />
      </div>
    </div>
    <div style={{ width: 14, height: 22, background: "#b8b09a" }} />
    <div style={{ width: 90, height: 10, background: "#b8b09a", borderRadius: 4 }} />
  </div>
);

/* ---------- 主组件 ---------- */

export const PopUpBookV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 镜头推拉（整场 scale）
  const zoom = interpolate(
    frame,
    [0, 120, 270, 330, 780, 870, 930, 1080, 1140],
    [1.0, 1.12, 1.05, 0.95, 0.92, 0.8, 0.85, 0.9, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const sub = SUBS.find((s) => t >= s.from && t < s.to) ?? SUBS[SUBS.length - 1];

  // 后封立起角度：300 帧前平放 78°，360 帧后立起 16°
  const backAngle = interpolate(frame, [300, 360], [78, 16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 书整体在 28–31 秒右移缩小，36 秒回中央
  const bookX = interpolate(frame, [840, 900, 1080, 1140], [0, 260, 260, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bookScale = interpolate(frame, [840, 900, 1080, 1140], [1, 0.72, 0.72, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bookOpacity = interpolate(frame, [930, 960, 1080, 1110], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 立起的书 10 秒前不存在：285–315 帧淡入（垫板 290 帧已退场，不重叠）
  const bookGate = interpolate(frame, [285, 315], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 女孩：14–16 秒在中央，16 秒后移到右边缘（原片 f17 起在右边缘）
  const girlX = interpolate(frame, [480, 540], [520, 1020], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const beamAngle = interpolate(frame % 120, [0, 120], [-28, 28]);

  const panels = [
    { label: "镜头1", year: "1925", fill: "#e8823a", fillAt: 600, tag: "剪影" },
    { label: "镜头2", year: "1966", fill: "#3a9bc2", fillAt: 630, tag: "网点" },
    { label: "镜头3", year: "1995", fill: "#4a7fc1", fillAt: 660, tag: "像素" },
    { label: "镜头4", year: "2035", fill: "#7a4a9e", fillAt: 690, tag: "霓虹" },
  ];

  const papers = Array.from({ length: 26 }, (_, i) => {
    const seed = i * 137.5;
    return {
      x: 120 + ((seed * 7) % 1680),
      y: 120 + ((seed * 13) % 760),
      r: ((seed * 3) % 70) - 35,
      at: 930 + (i % 8) * 8,
    };
  });

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, scale: zoom, transformOrigin: "50% 55%", output: "perceptual-scale" as never }}>

        {/* ===== 0–4 秒：OMNI 盒（0 帧即完整可见，不从透明起） ===== */}
        <div style={{ opacity: interpolate(frame, [120, 132], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <OmniBox frame={frame} x={760} y={330} s={interpolate(frame, [0, 120], [0.92, 1.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} opacity={1} />
          {/* 卡片：一句提示词 / 海边，女孩，电影感 */}
          <div style={{ position: "absolute", left: 1130, top: 620, width: 400, height: 190, background: CREAM, boxShadow: "12px 16px 30px rgba(0,0,0,0.5)", padding: 22, opacity: fadeIn(frame, 60), rotate: "4deg" }}>
            <div style={{ fontSize: 24, color: "#6b5d43", borderBottom: "2px solid #c9bfa8", paddingBottom: 8 }}>一句提示词</div>
            <div style={{ fontSize: 30, color: "#2b2419", marginTop: 22, fontWeight: 700, whiteSpace: "nowrap" }}>海边，女孩，电影感</div>
            <div style={{ width: 200, height: 3, background: "#8a7f68", marginTop: 20 }} />
            <div style={{ position: "absolute", right: 18, bottom: 14, width: 54, height: 54, border: "6px solid #c0392b", borderRadius: "50%", opacity: fadeIn(frame, 105), display: "flex", alignItems: "center", justifyContent: "center", color: "#c0392b", fontSize: 40, fontWeight: 900 }}>×</div>
          </div>
        </div>

        {/* ===== 4–10 秒：摊开的白书 + 气泡 + 深蓝垫板（290 帧前退场，不与立起的书重叠） ===== */}
        <div style={{ opacity: op(frame, 120, 300) }}>
          {/* 摊开白书（4–8 秒） */}
          <div style={{ position: "absolute", left: 460, top: 300, width: 1000, height: 460, opacity: op(frame, 130, 250), display: "flex", background: PAPER, border: "6px solid #12324a", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ flex: 1, borderRight: "4px solid #12324a" }} />
            <div style={{ flex: 1 }} />
          </div>
          {/* 我 / Gemini 立牌 */}
          <div style={{ position: "absolute", left: 300, top: 640, width: 130, height: 84, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 700, boxShadow: "8px 10px 20px rgba(0,0,0,0.45)", opacity: fadeIn(frame, 140) }}>我</div>
          <div style={{ position: "absolute", right: 300, top: 640, width: 190, height: 84, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 700, color: "#2b3a6e", boxShadow: "8px 10px 20px rgba(0,0,0,0.45)", opacity: fadeIn(frame, 150) }}>✦Gemini</div>
          {/* 彩色气泡 */}
          {[
            { c: "#7a4a9e", x: 250, y: 180, s: "♪", at: 180 },
            { c: "#c0392b", x: 300, y: 280, s: "▤", at: 200 },
            { c: "#2e7d6b", x: 250, y: 380, s: "⊕", at: 220 },
            { c: "#2b5ea7", x: 1560, y: 220, s: "✎", at: 190 },
            { c: "#d98a1f", x: 1600, y: 330, s: "⌛", at: 215 },
          ].map((b, i) => (
            <div key={i} style={{ position: "absolute", left: b.x, top: b.y, width: 96, height: 96, background: b.c, borderRadius: "50% 50% 50% 8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 44, opacity: fadeIn(frame, b.at), scale: pop(frame, b.at), transformOrigin: "center bottom" }}>{b.s}</div>
          ))}
          {/* 深蓝垫板（8–10 秒） */}
          <div style={{ position: "absolute", left: 360, top: 380, width: 1200, height: 300, background: NAVY, border: `4px solid ${GOLD}`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", opacity: op(frame, 245, 290) }}>
            <div style={{ color: GOLD, fontSize: 72, fontWeight: 900, letterSpacing: 10 }}>视频生成提示词</div>
          </div>
          <div style={{ position: "absolute", left: 560, top: 690, display: "flex", gap: 60, opacity: interpolate(frame, [280, 290], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {["#2e7d6b", "#d98a1f", "#c0392b", "#2b5ea7", "#7a4a9e"].map((c, i) => (
              <div key={i} style={{ width: 56, height: 34, background: c }} />
            ))}
          </div>
        </div>

        {/* ===== 10–38 秒：立起的立体书 ===== */}
        <div style={{ position: "absolute", left: 360 + bookX, top: 130, width: 1200, height: 860, opacity: bookOpacity * bookGate, scale: bookScale, transformOrigin: "center center" }}>
          {/* 后封（立起） */}
          <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 470, transform: `perspective(1400px) rotateX(${backAngle}deg)`, transformOrigin: "center bottom", overflow: "hidden", background: frame < 360 ? CREAM : "linear-gradient(180deg,#1e6b5e 0%,#155e63 45%,#0d3f4d 100%)", border: "6px solid #12324a", boxShadow: "0 24px 50px rgba(0,0,0,0.55)" }}>
            {/* 海景（12 秒起） */}
            <div style={{ opacity: fadeIn(frame, 360) }}>
              <div style={{ position: "absolute", left: 130, top: 60, width: 150, height: 150, background: "#f3ead2", borderRadius: "50%" }} />
              <div style={{ position: "absolute", left: 0, top: 190, width: 1200, height: 90, background: "#2e6b62", clipPath: "polygon(0 100%,0 40%,12% 10%,26% 45%,40% 5%,55% 40%,70% 15%,85% 45%,100% 20%,100% 100%)" }} />
              <div style={{ position: "absolute", left: 60, top: 250, display: "flex", gap: 14 }}>
                {["#c0392b", "#d98a1f", "#2e7d6b", "#c0392b", "#7a4a9e", "#d98a1f"].map((c, i) => (
                  <div key={i} style={{ width: 62, height: 66, background: CREAM, position: "relative" }}>
                    <div style={{ position: "absolute", left: -6, top: -22, width: 74, height: 26, background: c, clipPath: "polygon(50% 0,100% 100%,0 100%)" }} />
                  </div>
                ))}
              </div>
              <div style={{ position: "absolute", left: 0, top: 300, width: 1200, height: 170, background: "#0d3f4d" }}>
                <div style={{ position: "absolute", left: 420, top: 20, width: 200, height: 6, background: "rgba(243,234,210,0.5)" }} />
                <div style={{ position: "absolute", left: 460, top: 44, width: 130, height: 6, background: "rgba(243,234,210,0.35)" }} />
              </div>
              {/* 灯塔 */}
              <div style={{ position: "absolute", right: 90, top: 90, width: 74, height: 210, background: "repeating-linear-gradient(180deg,#f3ead2 0 26px,#c0392b 26px 52px)", borderRadius: "8px 8px 0 0" }} />
              <div style={{ position: "absolute", right: 78, top: 66, width: 98, height: 30, background: "#f2c230", borderRadius: 6 }} />
              {/* 光束 */}
              <div style={{ position: "absolute", right: 170, top: 60, width: 260, height: 44, background: "linear-gradient(90deg,rgba(242,194,48,0.65),rgba(242,194,48,0))", transformOrigin: "right center", rotate: `${beamAngle}deg`, opacity: fadeIn(frame, 420) }} />
            </div>
          </div>
          {/* 前页（平铺） */}
          <div style={{ position: "absolute", left: 0, top: 470, width: 1200, height: 390, background: PAPER, border: "6px solid #12324a", borderTop: "none", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", transform: "perspective(1400px) rotateX(8deg)", transformOrigin: "center top" }}>
            {/* 沙滩带 + 女孩（14 秒起） */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, background: "#d9c08a", opacity: fadeIn(frame, 420) }} />
            <div style={{ position: "absolute", left: girlX, top: -40, opacity: fadeIn(frame, 430) }}>
              <Girl frame={frame} x={0} y={0} s={0.62} opacity={1} />
            </div>
            {/* 风格小蓝签：放在纸带上方，不压每格标题 */}
            <div style={{ position: "absolute", left: 60, top: 48, width: 1080, display: "flex", opacity: fadeIn(frame, 600) }}>
              {panels.map((p, i) => (
                <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 20, color: "#fff", background: "#2b5ea7", padding: "3px 0", marginRight: i < 3 ? 2 : 0, opacity: fadeIn(frame, 600 + i * 30) }}>{p.tag}</div>
              ))}
            </div>
            {/* 时间线纸带（16 秒起） */}
            <div style={{ position: "absolute", left: 60, top: 84, width: 1080, height: 210, background: "#fff", border: "3px dashed #b8ad94", display: "flex", opacity: fadeIn(frame, 480) }}>
              {panels.map((p, i) => {
                const fillOp = fadeIn(frame, p.fillAt);
                return (
                  <div key={i} style={{ flex: 1, borderRight: i < 3 ? "2px solid #d8d2c0" : "none", position: "relative", overflow: "hidden", background: `rgba(0,0,0,0)` }}>
                    <div style={{ position: "absolute", inset: 0, background: p.fill, opacity: fillOp * 0.9 }} />
                    <div style={{ position: "absolute", left: 12, top: 8, fontSize: 22, color: "#333", fontWeight: 700 }}>{p.label}</div>
                    <div style={{ position: "absolute", right: 12, top: 8, fontSize: 26, color: "#c0392b", fontWeight: 900 }}>{p.year}</div>
                    {/* 线稿（18 秒起，填色前可见） */}
                    <div style={{ position: "absolute", left: 30, top: 80, right: 30, height: 60, border: "2px solid rgba(60,60,60,0.4)", opacity: interpolate(frame, [540, 570, p.fillAt, p.fillAt + 20], [0, 0.7, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
                  </div>
                );
              })}
            </div>
            {/* 3D 道具（18 秒起） */}
            <div style={{ position: "absolute", left: 120, top: 250, opacity: fadeIn(frame, 545), scale: pop(frame, 545) }}><Train s={0.85} opacity={1} /></div>
            <div style={{ position: "absolute", left: 470, top: 210, opacity: fadeIn(frame, 565), scale: pop(frame, 565) }}><Rocket s={0.8} opacity={1} /></div>
            <div style={{ position: "absolute", left: 760, top: 240, opacity: fadeIn(frame, 585), scale: pop(frame, 585) }}><Computer s={0.85} opacity={1} /></div>
            {/* 留声机（24 秒起） */}
            <div style={{ position: "absolute", left: 40, top: 300, opacity: fadeIn(frame, 730) }}>
              <div style={{ width: 0, height: 0, borderLeft: "34px solid transparent", borderRight: "34px solid transparent", borderBottom: "64px solid #7a4a9e" }} />
              <div style={{ width: 70, height: 22, background: "#5b3a1e", marginTop: 2 }} />
            </div>
            {/* 小红旗（24 秒起） */}
            <div style={{ position: "absolute", left: 620, top: 200, opacity: fadeIn(frame, 750) }}>
              <div style={{ width: 4, height: 60, background: "#333" }} />
              <div style={{ position: "absolute", left: 4, top: 0, width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: "44px solid #c0392b" }} />
            </div>
          </div>
          {/* 底部 5 标签 */}
          <div style={{ position: "absolute", left: -80, top: 800, display: "flex", gap: 90, opacity: fadeIn(frame, 320) }}>
            {TAGS.map((tg, i) => (
              <div key={i} style={{ width: 190, height: 62, background: CREAM, borderTop: `8px solid ${TAG_COLORS[i]}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 700, color: "#2b2419", boxShadow: "6px 8px 18px rgba(0,0,0,0.4)", position: "relative" }}>
                {tg}
                <span style={{ position: "absolute", right: -14, top: -22, color: "#c0392b", fontSize: 44, fontWeight: 900, opacity: fadeIn(frame, 780 + i * 12) }}>✓</span>
              </div>
            ))}
          </div>
        </div>

        {/* ===== 28–31 秒：OMNI 盒 + ≠ ===== */}
        <div style={{ opacity: op(frame, 840, 935) }}>
          <OmniBox frame={frame} x={180} y={420} s={0.9} opacity={1} />
          <div style={{ position: "absolute", left: 300, top: 700, width: 240, height: 76, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, boxShadow: "8px 10px 20px rgba(0,0,0,0.45)", opacity: fadeIn(frame, 895) }}>平均水平</div>
          <div style={{ position: "absolute", left: 760, top: 480, color: "#e74c3c", fontSize: 180, fontWeight: 900, opacity: fadeIn(frame, 880), scale: pop(frame, 880), textShadow: "6px 8px 0 rgba(0,0,0,0.35)" }}>≠</div>
        </div>

        {/* ===== 31–36 秒：散落纸张 + 深蓝垫板 ===== */}
        <div style={{ opacity: op(frame, 930, 1085) }}>
          <div style={{ position: "absolute", left: 360, top: 400, width: 1200, height: 300, background: NAVY, border: `4px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: fadeIn(frame, 950) }}>
            <div style={{ color: GOLD, fontSize: 72, fontWeight: 900, letterSpacing: 10 }}>视频生成提示词</div>
          </div>
          {papers.map((p, i) => (
            <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: 150, height: 100, background: "#e8e0cc", border: "1px solid #b8ad94", boxShadow: "4px 6px 14px rgba(0,0,0,0.4)", rotate: `${p.r}deg`, opacity: fadeIn(frame, p.at) }} />
          ))}
          <div style={{ position: "absolute", left: 420, top: 730, display: "flex", gap: 90, opacity: fadeIn(frame, 1000) }}>
            {TAGS.slice(0, 3).map((tg, i) => (
              <div key={i} style={{ width: 190, height: 62, background: CREAM, borderTop: `8px solid ${TAG_COLORS[i]}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 700, position: "relative" }}>
                {tg}
                <span style={{ position: "absolute", right: -14, top: -22, color: "#c0392b", fontSize: 44, fontWeight: 900 }}>✓</span>
              </div>
            ))}
          </div>
        </div>

        {/* ===== 36–38 秒：书回中央，纸张留在四周 ===== */}
        <div style={{ opacity: fadeIn(frame, 1080) }}>
          {papers.filter((p) => p.x < 280 || p.x > 1580).slice(0, 10).map((p, i) => (
            <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: 150, height: 100, background: "#e8e0cc", border: "1px solid #b8ad94", rotate: `${p.r}deg`, opacity: 0.9 }} />
          ))}
        </div>

        {/* ===== 底部字幕条（全程） ===== */}
        <div style={{ position: "absolute", left: "50%", bottom: 20, transform: "translateX(-50%)", background: "#fdfbf4", color: "#111", fontSize: 34, fontWeight: 700, padding: "10px 28px", borderRadius: 999, boxShadow: "0 6px 20px rgba(0,0,0,0.45)", whiteSpace: "nowrap" }}>
          {sub.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
