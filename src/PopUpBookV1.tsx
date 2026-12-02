import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * PopUpBookV1 — Motion Face 立体书自复刻 v1
 * 1920x1080 / 30fps / 38 秒 = 1140 帧，全程 Remotion 代码动画。
 * 时间点均为估算（见《视频分镜表.md》）：0-4s 书盒、4-10s 翻书+Gemini 对话、
 * 10-30s 四格时间线依次展开、30-38s 全展开拼贴收尾。
 * 硬规矩：fps 从 useVideoConfig() 取；动画只用 useCurrentFrame()+interpolate()
 * 内联在 style 里；用 scale / translate / rotate CSS 属性，不用 transform 字符串，
 * 不用 CSS transition / animation；scale 动画加 output: 'perceptual-scale'。
 */

const INK = "#3a2e22";
const PAGE = "#fff8e7";
const TEAL = "#2f6f6a";
const RED = "#c4503c";
const ORANGE = "#d97b2f";
const NAVY = "#2e4a6b";
const YELLOW = "#f2c14e";

const clamp = (frame: number, range: [number, number]) =>
  interpolate(frame, range, [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/* ---------- 扁平纸艺小造型（全部代码画，无 emoji、无外网图） ---------- */

const Train: React.FC<{ frame: number }> = ({ frame }) => {
  const x = Math.sin(frame / 45) * 110;
  return (
    <div style={{ position: "absolute", left: 90, top: 78, width: 380, height: 110, translate: `${x}px 0px` }}>
      <div style={{ position: "absolute", left: 0, top: 18, width: 300, height: 62, backgroundColor: RED, borderRadius: 10 }} />
      <div style={{ position: "absolute", left: 300, top: 0, width: 80, height: 80, backgroundColor: RED, borderRadius: 10 }} />
      <div style={{ position: "absolute", left: 318, top: 12, width: 44, height: 34, backgroundColor: PAGE, borderRadius: 6 }} />
      {[30, 100, 170, 240].map((l) => (
        <div key={l} style={{ position: "absolute", left: l, top: 32, width: 40, height: 34, backgroundColor: PAGE, borderRadius: 6 }} />
      ))}
      {[60, 140, 220, 320].map((l) => (
        <div key={l} style={{ position: "absolute", left: l, top: 84, width: 34, height: 34, backgroundColor: INK, borderRadius: "50%" }} />
      ))}
      <div style={{ position: "absolute", left: 0, top: 104, width: 380, height: 6, backgroundColor: "#8a6b45", borderRadius: 3 }} />
    </div>
  );
};

const Rocket: React.FC<{ frame: number }> = ({ frame }) => {
  const y = Math.sin(frame / 20) * 14;
  const flame = 0.8 + 0.35 * Math.sin(frame / 3);
  return (
    <div style={{ position: "absolute", left: 210, top: 58, width: 140, height: 190, translate: `0px ${y}px` }}>
      <div style={{ position: "absolute", left: 45, top: 0, width: 50, height: 110, backgroundColor: ORANGE, borderRadius: "50% 50% 12px 12px" }} />
      <div style={{ position: "absolute", left: 62, top: 34, width: 16, height: 16, backgroundColor: "#bfe3ea", borderRadius: "50%", border: `4px solid ${PAGE}` }} />
      <div style={{ position: "absolute", left: 18, top: 78, width: 26, height: 52, backgroundColor: RED, clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }} />
      <div style={{ position: "absolute", left: 96, top: 78, width: 26, height: 52, backgroundColor: RED, clipPath: "polygon(0 0, 0 100%, 100% 100%)" }} />
      <div style={{ position: "absolute", left: 55, top: 112, width: 30, height: 52, backgroundColor: YELLOW, borderRadius: "0 0 15px 15px", scale: `1 ${flame}`, transformOrigin: "top center" }} />
    </div>
  );
};

const Computer: React.FC<{ frame: number }> = ({ frame }) => {
  const cursor = Math.sin(frame / 6) > 0 ? 1 : 0.15;
  const bar = 30 + 40 * (0.5 + 0.5 * Math.sin(frame / 28));
  return (
    <div style={{ position: "absolute", left: 120, top: 92, width: 340, height: 180 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 340, height: 140, backgroundColor: NAVY, borderRadius: 12, border: `8px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 22, top: 18, width: 296, height: 104, backgroundColor: "#bfe3ea", borderRadius: 6, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 16, top: 16, width: bar, height: 14, backgroundColor: TEAL, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 16, top: 44, width: 200, height: 12, backgroundColor: "#7fb3bd", borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 16, top: 68, width: 150, height: 12, backgroundColor: "#7fb3bd", borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 176, top: 66, width: 12, height: 16, backgroundColor: INK, opacity: cursor }} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 140, width: 40, height: 26, backgroundColor: INK }} />
      <div style={{ position: "absolute", left: 110, top: 164, width: 120, height: 12, backgroundColor: INK, borderRadius: 6 }} />
    </div>
  );
};

const LighthouseScene: React.FC<{ frame: number }> = ({ frame }) => {
  const beam = (frame * 1.5) % 360;
  const moonY = Math.sin(frame / 30) * 8;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 560, height: 220 }}>
      <div style={{ position: "absolute", left: 318, top: 30, width: 74, height: 74, backgroundColor: "#f6e3a1", borderRadius: "50%", translate: `0px ${moonY}px` }}>
        <div style={{ position: "absolute", left: 16, top: 18, width: 14, height: 14, backgroundColor: "#e3cd8a", borderRadius: "50%" }} />
        <div style={{ position: "absolute", left: 42, top: 40, width: 10, height: 10, backgroundColor: "#e3cd8a", borderRadius: "50%" }} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 60, width: 34, height: 130, backgroundColor: "#e8e0cc", clipPath: "polygon(22% 0, 78% 0, 100% 100%, 0 100%)" }} />
      <div style={{ position: "absolute", left: 156, top: 66, width: 22, height: 12, backgroundColor: RED }} />
      <div style={{ position: "absolute", left: 156, top: 96, width: 22, height: 12, backgroundColor: RED }} />
      <div style={{ position: "absolute", left: 156, top: 126, width: 22, height: 12, backgroundColor: RED }} />
      <div style={{ position: "absolute", left: 158, top: 44, width: 18, height: 18, backgroundColor: YELLOW, borderRadius: "50%" }} />
      <div
        style={{
          position: "absolute", left: 176, top: 46, width: 200, height: 26,
          backgroundColor: "rgba(242,193,78,0.55)", borderRadius: 13,
          rotate: `${beam}deg`, transformOrigin: "left center",
        }}
      />
      <div style={{ position: "absolute", left: 60, top: 190, width: 440, height: 10, backgroundColor: "#7fb3bd", borderRadius: 5 }} />
      <div style={{ position: "absolute", left: 60, top: 204, width: 440, height: 6, backgroundColor: "#5d97a6", borderRadius: 3 }} />
    </div>
  );
};

const House: React.FC<{ frame: number }> = ({ frame }) => {
  const light = 0.55 + 0.45 * Math.sin(frame / 25);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 320, height: 260 }}>
      <div style={{ position: "absolute", left: 40, top: 80, width: 240, height: 170, backgroundColor: "#e8dcc0", borderRadius: 6, border: `4px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 20, top: 20, width: 280, height: 80, backgroundColor: RED, clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }} />
      <div style={{ position: "absolute", left: 140, top: 160, width: 44, height: 90, backgroundColor: TEAL, borderRadius: "22px 22px 0 0" }} />
      <div style={{ position: "absolute", left: 70, top: 110, width: 44, height: 44, backgroundColor: YELLOW, opacity: light, border: `4px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 210, top: 110, width: 44, height: 44, backgroundColor: "#bfe3ea", border: `4px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 250, top: 30, width: 22, height: 60, backgroundColor: INK }} />
    </div>
  );
};

const Girl: React.FC<{ frame: number }> = ({ frame }) => {
  const bob = Math.sin(frame / 18) * 6;
  const sway = Math.sin(frame / 40) * 8;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 150, height: 280, translate: `${sway}px ${bob}px` }}>
      <div style={{ position: "absolute", left: 48, top: 0, width: 54, height: 54, backgroundColor: "#f6d9b8", borderRadius: "50%" }} />
      <div style={{ position: "absolute", left: 38, top: -6, width: 74, height: 40, backgroundColor: INK, borderRadius: "50% 50% 0 0" }} />
      <div style={{ position: "absolute", left: 52, top: 58, width: 46, height: 60, backgroundColor: YELLOW, clipPath: "polygon(28% 0, 72% 0, 100% 100%, 0 100%)" }} />
      <div style={{ position: "absolute", left: 62, top: 118, width: 26, height: 52, backgroundColor: "#7a9cc6", borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 48, top: 170, width: 18, height: 62, backgroundColor: INK, borderRadius: 9 }} />
      <div style={{ position: "absolute", left: 84, top: 170, width: 18, height: 62, backgroundColor: INK, borderRadius: 9 }} />
    </div>
  );
};

/* ---------- 主组件 ---------- */

export const PopUpBookV1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 全程镜头：缓慢推近 + 呼吸，永不停
  const camScale = interpolate(frame, [0, 38 * fps], [1, 1.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    output: "perceptual-scale",
  });
  const camBreath = 1 + 0.008 * Math.sin(frame / 16);
  const camX = Math.sin(frame / 90) * 10;

  // ---- 单元 1：书盒（0-4 秒估算，120-150 帧淡出） ----
  const boxOpacity = interpolate(frame, [0, 12, 4 * fps, 5 * fps], [0.6, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const boxScale = interpolate(frame, [0, 1 * fps], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    output: "perceptual-scale",
  });
  const boxBob = 1 + 0.012 * Math.sin(frame / 12);
  const boxRotate = Math.sin(frame / 30) * 1.5;
  const cardIn = interpolate(frame, [1 * fps, 3 * fps], [90, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardOpacity =
    clamp(frame, [1 * fps, 1.8 * fps]) *
    interpolate(frame, [4 * fps, 5 * fps], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // ---- 单元 1：翻书（4-10 秒估算） ----
  const bookOpacity = interpolate(frame, [4 * fps, 4.5 * fps, 10 * fps, 12 * fps], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bookScale = interpolate(frame, [4 * fps, 6 * fps], [0.86, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    output: "perceptual-scale",
  });
  const flip = interpolate(frame, [5 * fps, 9 * fps], [0, 1], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bubbleMe = clamp(frame, [5 * fps, 7 * fps]);
  const bubbleGemini = clamp(frame, [7 * fps, 9 * fps]);

  // ---- 单元 2：四格时间线（10-30 秒估算） ----
  const gridOpacity = interpolate(frame, [10 * fps, 11 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineGrow = interpolate(frame, [10 * fps, 28 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const finale = interpolate(frame, [30 * fps, 34 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const gridScale = interpolate(frame, [10 * fps, 11 * fps], [0.96, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    output: "perceptual-scale",
  });
  const gridFinaleScale = 1 + finale * 0.05;

  const panels = [
    { x: 360, y: 220, year: "1925", label: "镜头 1", pop: [10 * fps, 13 * fps] as [number, number], spread: [-34, -26] as [number, number] },
    { x: 1000, y: 220, year: "1966", label: "镜头 2", pop: [15 * fps, 18 * fps] as [number, number], spread: [34, -26] as [number, number] },
    { x: 360, y: 560, year: "1996", label: "镜头 3", pop: [19 * fps, 22 * fps] as [number, number], spread: [-34, 26] as [number, number] },
    { x: 1000, y: 560, year: "2035", label: "镜头 4", pop: [25 * fps, 28 * fps] as [number, number], spread: [34, 26] as [number, number] },
  ];
  const tags = ["世界观和故事", "时间跨度", "时代背景", "画面风格", "音乐声音"];

  // ---- 单元 3：收尾前景（30-38 秒估算） ----
  const housePop = clamp(frame, [30 * fps, 33 * fps]);
  const girlPop = clamp(frame, [32 * fps, 35 * fps]);
  const titleIn = clamp(frame, [34 * fps, 36.5 * fps]);

  // ---- 字幕（按段切换） ----
  const sub = (start: number, end: number) =>
    interpolate(frame, [start, start + 0.5 * fps, end - 0.5 * fps, end], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const subLines = [
    { text: "而是反复和 Gemini 对话", opacity: sub(7 * fps, 14 * fps) },
    { text: "每个镜头都有哪些特殊的时代背景", opacity: sub(14 * fps, 22 * fps) },
    { text: "不同的镜头分别应用", opacity: sub(22 * fps, 30 * fps) },
    { text: "产出不同于平均水平的内容", opacity: sub(30 * fps, 39 * fps) },
  ];

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, backgroundColor: "#efe3c8", overflow: "hidden", fontFamily: "sans-serif" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, scale: camScale * camBreath, translate: `${camX}px 0px` }}>
        {/* 纸屑微粒：全程漂浮 */}
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 120 + ((i * 167) % 1700),
              top: 90 + ((i * 211) % 900),
              width: 10 + (i % 3) * 4,
              height: 10 + (i % 3) * 4,
              backgroundColor: i % 2 === 0 ? "#d9b98a" : "#ffffff",
              borderRadius: "50%",
              opacity: 0.35 + 0.25 * Math.sin(frame / 22 + i * 1.3),
              translate: `0px ${Math.sin(frame / 25 + i) * 12}px`,
            }}
          />
        ))}

        {/* 桌面阴影 */}
        <div style={{ position: "absolute", left: 460, top: 880, width: 1000, height: 60, backgroundColor: "rgba(58,46,34,0.18)", borderRadius: "50%", scale: `${1 + 0.02 * Math.sin(frame / 20)} 1` }} />

        {/* ===== 单元 1：书盒 ===== */}
        <div style={{ position: "absolute", left: 680, top: 330, width: 560, height: 400, opacity: boxOpacity, scale: boxScale * boxBob, rotate: `${boxRotate}deg` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 560, height: 380, backgroundColor: TEAL, borderRadius: 18, boxShadow: "0 24px 48px rgba(58,46,34,0.35)" }} />
          <div style={{ position: "absolute", left: 30, top: 30, width: 500, height: 320, backgroundColor: PAGE, borderRadius: 12 }}>
            <div style={{ position: "absolute", left: 150, top: 40, width: 200, height: 130, backgroundColor: "#e8dcc0", border: `4px solid ${INK}`, borderRadius: 6 }}>
              <div style={{ position: "absolute", left: 20, top: 20, width: 160, height: 8, backgroundColor: INK, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: 20, top: 44, width: 120, height: 8, backgroundColor: INK, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: 20, top: 68, width: 140, height: 8, backgroundColor: INK, borderRadius: 4 }} />
            </div>
            <div style={{ position: "absolute", left: 0, top: 210, width: 500, textAlign: "center", fontSize: 44, fontWeight: 800, color: INK, letterSpacing: 4 }}>
              OMNI AI VIDEO
            </div>
            <div style={{ position: "absolute", left: 0, top: 272, width: 500, textAlign: "center", fontSize: 26, color: "#8a6b45" }}>
              立体书 · 3D POP-UP BOOK
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 1290, top: 400, width: 340, height: 150, backgroundColor: "#ffffff", borderRadius: 12, boxShadow: "0 12px 28px rgba(58,46,34,0.25)", opacity: cardOpacity, translate: `${cardIn}px 0px`, rotate: "4deg" }}>
          <div style={{ position: "absolute", left: 24, top: 26, fontSize: 34, fontWeight: 700, color: INK }}>海边，女孩，电影感</div>
          <div style={{ position: "absolute", left: 24, top: 88, fontSize: 24, color: "#8a6b45" }}>一张卡片 · 一个世界</div>
        </div>

        {/* ===== 单元 1：翻开的书 + Gemini 对话 ===== */}
        <div style={{ position: "absolute", left: 340, top: 190, width: 1240, height: 700, opacity: bookOpacity, scale: bookScale }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 620, height: 700, backgroundColor: PAGE, borderRadius: "16px 4px 4px 16px", boxShadow: "-12px 16px 32px rgba(58,46,34,0.25)" }} />
          <div style={{ position: "absolute", left: 620, top: 0, width: 620, height: 700, backgroundColor: PAGE, borderRadius: "4px 16px 16px 4px", boxShadow: "12px 16px 32px rgba(58,46,34,0.25)" }} />
          <div style={{ position: "absolute", left: 616, top: 0, width: 8, height: 700, backgroundColor: "#d9c9a3" }} />
          {/* 翻过去的封面页：从右页向书脊收起 */}
          <div style={{ position: "absolute", left: 620, top: 0, width: 620, height: 700, backgroundColor: "#e3d3ae", borderRadius: "4px 16px 16px 4px", scale: `${Math.max(0.02, 1 - flip)} 1`, transformOrigin: "left center", opacity: 0.9 }} />
          {/* “我”气泡 */}
          <div style={{ position: "absolute", left: 90, top: 150, width: 440, height: 150, backgroundColor: "#ffffff", borderRadius: 20, boxShadow: "0 10px 24px rgba(58,46,34,0.2)", opacity: bubbleMe, scale: 0.7 + 0.3 * bubbleMe, translate: `0px ${Math.sin(frame / 20) * 5}px` }}>
            <div style={{ position: "absolute", left: 28, top: 22, fontSize: 30, fontWeight: 800, color: INK }}>我</div>
            <div style={{ position: "absolute", left: 28, top: 72, fontSize: 26, color: "#6b5a44" }}>帮我做一本立体书</div>
          </div>
          {/* Gemini 气泡 */}
          <div style={{ position: "absolute", left: 700, top: 380, width: 460, height: 150, backgroundColor: "#eaf4f0", borderRadius: 20, boxShadow: "0 10px 24px rgba(58,46,34,0.2)", opacity: bubbleGemini, scale: 0.7 + 0.3 * bubbleGemini, translate: `0px ${Math.sin(frame / 20 + 1) * 5}px` }}>
            <div style={{ position: "absolute", left: 28, top: 22, fontSize: 30, fontWeight: 800, color: TEAL }}>✦ Gemini</div>
            <div style={{ position: "absolute", left: 28, top: 72, fontSize: 26, color: "#6b5a44" }}>先聊聊你要讲的故事</div>
          </div>
          <div style={{ position: "absolute", left: 0, top: 600, width: 1240, textAlign: "center", fontSize: 28, color: "#8a6b45" }}>
            一页一页，立起来
          </div>
        </div>

        {/* ===== 单元 2：四格时间线 ===== */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: gridOpacity, scale: gridScale * gridFinaleScale }}>
          <div style={{ position: "absolute", left: 360, top: 168, width: 1200, height: 6, backgroundColor: "#b98a4a", borderRadius: 3, scale: `${lineGrow} 1`, transformOrigin: "left center" }} />
          {panels.map((p, i) => {
            const pop = clamp(frame, p.pop);
            const px = p.x + finale * p.spread[0];
            const py = p.y + finale * p.spread[1];
            return (
              <div
                key={p.year}
                style={{
                  position: "absolute", left: px, top: py, width: 560, height: 300,
                  backgroundColor: PAGE, borderRadius: 16, boxShadow: "0 16px 32px rgba(58,46,34,0.28)",
                  overflow: "hidden",
                  opacity: pop, scale: 0.6 + 0.4 * pop,
                  translate: `0px ${(1 - pop) * 50}px`,
                }}
              >
                <div style={{ position: "absolute", left: 28, top: 20, fontSize: 40, fontWeight: 900, color: INK }}>{p.year}</div>
                <div style={{ position: "absolute", right: 28, top: 30, fontSize: 26, color: "#8a6b45" }}>{p.label}</div>
                <div style={{ position: "absolute", left: 28, top: 74, width: 504, height: 2, backgroundColor: "#e3d3ae" }} />
                {i === 0 && <Train frame={frame} />}
                {i === 1 && <Rocket frame={frame} />}
                {i === 2 && <Computer frame={frame} />}
                {i === 3 && <LighthouseScene frame={frame} />}
              </div>
            );
          })}
          {/* 底部五标签 */}
          {tags.map((t, i) => {
            const pop = clamp(frame, [(12 + i * 2) * fps, (13.5 + i * 2) * fps]);
            return (
              <div
                key={t}
                style={{
                  position: "absolute", left: 300 + i * 268, top: 910, width: 240, height: 56,
                  backgroundColor: "#ffffff", borderRadius: 28, border: `3px solid ${INK}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 26, fontWeight: 700, color: INK,
                  opacity: pop, scale: 0.7 + 0.3 * pop,
                  translate: `0px ${Math.sin(frame / 24 + i) * 4}px`,
                }}
              >
                {t}
              </div>
            );
          })}
        </div>

        {/* ===== 单元 3：收尾前景：海边房屋 + 黄衣女孩 + 波浪 ===== */}
        <div style={{ position: "absolute", left: 110, top: 640, width: 320, height: 260, opacity: housePop, scale: 0.7 + 0.3 * housePop }}>
          <House frame={frame} />
        </div>
        <div style={{ position: "absolute", left: 1620, top: 660, width: 150, height: 280, opacity: girlPop, scale: 0.7 + 0.3 * girlPop }}>
          <Girl frame={frame} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 1024, width: 1920, height: 56, opacity: finale }}>
          {[0, 1, 2].map((r) => (
            <div
              key={r}
              style={{
                position: "absolute", left: -80, top: 6 + r * 18, width: 2080, height: 10,
                backgroundColor: r === 1 ? "#5d97a6" : "#7fb3bd", borderRadius: 5,
                translate: `${Math.sin(frame / 30 + r * 2) * 40}px 0px`,
              }}
            />
          ))}
        </div>

        {/* 片名 */}
        <div style={{ position: "absolute", left: 0, top: 52, width: 1920, textAlign: "center", fontSize: 56, fontWeight: 900, color: INK, opacity: titleIn, scale: 0.92 + 0.08 * titleIn, translate: `0px ${(1 - titleIn) * 24}px` }}>
          约束越多，作品越能脱颖而出
        </div>

        {/* 字幕条 */}
        {subLines.map((s) => (
          <div
            key={s.text}
            style={{
              position: "absolute", left: 560, top: 986, width: 800, height: 62,
              backgroundColor: "rgba(58,46,34,0.85)", borderRadius: 31,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 30, color: "#ffffff", opacity: s.opacity,
            }}
          >
            {s.text}
          </div>
        ))}
      </div>
    </div>
  );
};
