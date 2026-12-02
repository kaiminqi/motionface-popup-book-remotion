// PopUpBookV4 — Remotion + @remotion/three 真 3D 立体书复刻（路线 A）。
//
// 架构照 chaoyrax 的 Remotion 翻版（ThreeCanvas + CameraRig 关键帧相机 +
// 场景组件拆分），相机参数换算自原片作者 nolangz 公开仓库的 SHOTS 表，
// 贴图全部是 src/v4/textures.ts 里的 Canvas 程序化绘制。
// 两个参考仓库均无 LICENSE，因此这里是自己写的实现，只学了架构、
// 相机参数和手法，没有复制粘贴它们的代码。
//
// 与 v1–v3 的根本区别：书是真几何体（Box/Plane）+ 透视相机（fov 36），
// 后封绕底边合页立起，立牌/标签/女孩绕底边从平躺立到 0°，时间线是
// 折叠纸带；海景立在书脊处，时间线立在前页上（海景退场让位，不是
// 上下两栏幻灯片）。
//
// 12fps 定格感：纸片弹出动画用量化帧（quantizeFrame）驱动；相机保持平滑。
import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import type { CanvasTexture } from 'three';
import { CanvasTexture as ThreeCanvasTexture, SRGBColorSpace } from 'three';
import { interpolateCamera } from './v4/camera';
import type { Vec3 } from './v4/camera';
import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  lerp,
  mulberry32,
  popUpProgress,
  progressInRange,
  quantizeFrame,
} from './v4/anim';
import {
  avgTagTexture,
  bubbleTexture,
  checkTexture,
  girlTexture,
  labelTexture,
  matTexture,
  navyCoverTexture,
  notEqualTexture,
  omniFrontTexture,
  omniSideTexture,
  omniTopTexture,
  panelTexture,
  paperCardTexture,
  paperTexture,
  sandStripTexture,
  seascapeTexture,
  waveStripTexture,
  woodTexture,
  type PanelStage,
} from './v4/textures';

const TOTAL_FRAMES = 1140; // 38 秒；原片 38.2 秒（1146 帧），按分镜表对齐到 1140

// ---------------------------------------------------------------- 场景尺寸
const BOOK_W = 6.2;
const BOOK_HALF_DEPTH = 3.25;
const BOOK_T = 0.07;
const PAGE_W = 5.96;
const PAGE_D = 3.05;
const OMNI_POS: Vec3 = [-7.6, 0, 0];
const BACKDROP_W = 5.94;
const BACKDROP_H = 3.18;
const FILM_Z = 1.35;
const PANEL_W = 1.18;
const PANEL_H = 1.05;
const ERA_X = [-1.72, -0.62, 0.56, 1.66];
const LABEL_X = [-2.15, -1.08, 0, 1.08, 2.15];
const LABEL_Z = 3.5;

// ---------------------------------------------------------------- 时间线（帧）
const T = {
  SHEET_IN_START: 12,
  CRANK_START: 40,
  CRANK_END: 62,
  OUTPUT_START: 46,
  OUTPUT_END: 64,
  STAMP_START: 60,
  STAMP_HIT: 68,
  STAMP_END: 84,
  TAGS_IN_START: 112,
  BUBBLES: [126, 140, 154, 168, 180],
  MERGE_START: 192,
  MERGE_END: 218,
  MAT_IN_START: 192,
  COVER_CLOSE_START: 244,
  COVER_CLOSE_END: 268,
  BOOK_OPEN_START: 272,
  BOOK_OPEN_END: 330,
  LABELS: [296, 306, 316, 326, 336],
  BACKDROP_START: 330,
  WAVE_START: 362,
  SAND_START: 368,
  BEAM_START: 368,
  GIRL_START: 370,
  GIRL_SLIDE_START: 424,
  GIRL_SLIDE_END: 446,
  PANELS: [432, 442, 452, 462],
  ERA: [488, 510, 532, 554],
  STYLE: [584, 600, 616, 632],
  GRAMO_START: 676,
  PLAY_START: 696,
  CHECKS: [728, 736, 744, 752, 760],
  AVG_START: 846,
  NEQ_START: 872,
  RESET_START: 918,
  RESET_END: 944,
  CARDS_START: 920,
  CARDS_END: 985,
  LABELS_AGAIN: [995, 1007, 1019, 1031, 1043],
  BURST_START: 1060,
  BURST_END: 1094,
} as const;

// ---------------------------------------------------------------- 字幕（分镜表逐帧核对，16 句）
const SUBTITLES: Array<{ start: number; end: number; text: string }> = [
  { start: 0, end: 120, text: '我通常不会给Omni模型直接写提示词' },
  { start: 120, end: 180, text: '而是反复和 Gemini 对话' },
  { start: 180, end: 270, text: '产生一套视频生成提示词' },
  { start: 270, end: 360, text: '例如我会从不同的角度进行约束' },
  { start: 360, end: 420, text: '例如世界观和故事背景层面' },
  { start: 420, end: 480, text: '这条片子的时间跨度' },
  { start: 480, end: 570, text: '每个镜头都有哪些特殊的时代背景' },
  { start: 570, end: 630, text: '不同的镜头分别应用' },
  { start: 630, end: 660, text: '什么样的画面风格' },
  { start: 660, end: 720, text: '同时剪辑节奏和声音' },
  { start: 720, end: 780, text: '设计也会一同定义' },
  { start: 780, end: 840, text: '跨模态的约束往往能让AI' },
  { start: 840, end: 930, text: '产出不同于平均水平的内容' },
  { start: 930, end: 990, text: '在内容不再稀缺的今天' },
  { start: 990, end: 1080, text: '足够多的约束意味着独特性' },
  { start: 1080, end: 1140, text: '也能让一条视频脱颖而出' },
];

const CONSTRAINTS = [
  { text: '世界观·故事', color: '#2a8a6a', icon: 'globe' as const },
  { text: '时间跨度', color: '#e8a13c', icon: 'clock' as const },
  { text: '时代背景', color: '#c23b2e', icon: 'grid' as const },
  { text: '画面风格', color: '#2a6db0', icon: 'pen' as const },
  { text: '音乐·声音', color: '#7a5fc0', icon: 'note' as const },
];

const STYLE_LABELS = ['剪影', '网点', '像素', '霓虹'];

// ---------------------------------------------------------------- 小工具
function smallTextTexture(text: string, color: string, w = 256, h = 96): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  ctx.fillStyle = '#f7f1de';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#b09a6a';
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, w - 6, h - 6);
  ctx.fillStyle = color;
  ctx.font = `700 ${Math.round(h * 0.52)}px "Noto Serif CJK SC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new ThreeCanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** 底边合页立牌：group 在底边，mesh 向上偏移 h/2，rotation.x 从 PI/2 立到 0。 */
const Standee: React.FC<{
  position: Vec3;
  size: [number, number];
  tex: CanvasTexture;
  rotX: number;
  opacity?: number;
  yaw?: number;
  castShadow?: boolean;
}> = ({ position, size, tex, rotX, opacity = 1, yaw = 0, castShadow = true }) => (
  <group position={position} rotation={[rotX, yaw, 0]}>
    <mesh position={[0, size[1] / 2, 0]} castShadow={castShadow}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={tex} transparent opacity={opacity} roughness={0.85} />
    </mesh>
  </group>
);

/** Act 9 折叠系数：918–944 收起（→0），1060–1094 重新立起（→1）。 */
function foldMultiplier(frame: number): number {
  if (frame < T.RESET_START) return 1;
  if (frame < T.RESET_END) {
    return 1 - progressInRange(frame, T.RESET_START, T.RESET_END - T.RESET_START);
  }
  if (frame < T.BURST_START) return 0;
  return Math.min(1, easeOutBack(progressInRange(frame, T.BURST_START, T.BURST_END - T.BURST_START)));
}

/** 书封合页角度：-PI=平摊在书脊后，0=盖住前页，-PI*0.505≈立起。 */
function hingeAngle(frame: number): number {
  const OPEN = -Math.PI * 0.505;
  if (frame < T.COVER_CLOSE_START) return -Math.PI;
  if (frame < T.COVER_CLOSE_END) {
    return lerp(-Math.PI, 0, easeInOutCubic(progressInRange(frame, T.COVER_CLOSE_START, T.COVER_CLOSE_END - T.COVER_CLOSE_START)));
  }
  if (frame < T.BOOK_OPEN_START) return 0;
  if (frame < T.BOOK_OPEN_END) {
    return lerp(0, OPEN, Math.min(easeOutBack(progressInRange(frame, T.BOOK_OPEN_START, T.BOOK_OPEN_END - T.BOOK_OPEN_START)), 1.06));
  }
  if (frame < T.RESET_START) return OPEN;
  if (frame < T.RESET_END) {
    return lerp(OPEN, 0, easeInOutCubic(progressInRange(frame, T.RESET_START, T.RESET_END - T.RESET_START)));
  }
  if (frame < T.BURST_START) return 0;
  return lerp(0, OPEN, Math.min(easeOutBack(progressInRange(frame, T.BURST_START, T.BURST_END - T.BURST_START)), 1.08));
}

// ---------------------------------------------------------------- 相机
// 用 useThree 拿到 ThreeCanvas 的默认相机，每帧按关键帧表设置位置与视点
//（chaoyrax 的 CameraRig 也是这个做法）。
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const { position, lookAt } = interpolateCamera(frame);
  camera.position.set(position[0], position[1], position[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  camera.updateProjectionMatrix();
  return null;
};

// ---------------------------------------------------------------- 木桌
const WoodDesk: React.FC = () => {
  const tex = useMemo(() => woodTexture(), []);
  return (
    <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[120, 120]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
  );
};

// ---------------------------------------------------------------- OMNI 机
const OmniMachine: React.FC<{ frame: number }> = ({ frame }) => {
  const frontTex = useMemo(() => omniFrontTexture(), []);
  const topTex = useMemo(() => omniTopTexture(), []);
  const sideTex = useMemo(() => omniSideTexture(), []);
  const crankT = progressInRange(frame, T.CRANK_START, T.CRANK_END - T.CRANK_START);
  // 一句话提示词纸片：从盒子右上方飞进投纸口（12–46 帧），起点贴近盒子，
  // 不横穿整个画面（之前起点 (2.5,5.5,4.5) 太远，1 秒时纸片悬在画面右上角）。
  const sheetTex = useMemo(() => paperCardTexture(99), []);
  const sheetT = easeInOutCubic(progressInRange(frame, T.SHEET_IN_START, 34));
  const sheetX = lerp(-4.0, -7.6, sheetT);
  const sheetY = lerp(6.0, 2.4, sheetT);
  const sheetZ = lerp(3.0, 0.4, sheetT);
  // 输出卡片：从投纸口滑出，落在机器前方桌面（46–64 帧）
  const outT = easeOutBack(progressInRange(frame, T.OUTPUT_START, T.OUTPUT_END - T.OUTPUT_START));
  const outY = lerp(1.4, 0.06, clamp(outT, 0, 1));
  const outZ = lerp(0.6, 2.3, clamp(outT, 0, 1));
  // 红色禁用戳：60–68 落下盖在卡片上，84 抬起消失
  const stampDrop = progressInRange(frame, T.STAMP_START, T.STAMP_HIT - T.STAMP_START);
  const stampLift = progressInRange(frame, T.STAMP_HIT, T.STAMP_END - T.STAMP_HIT);
  const stampY = 1.6 - stampDrop * 1.45 + stampLift * 1.6;
  const stampVisible = frame >= T.STAMP_START && frame < T.STAMP_END + 4;
  const [ox, , oz] = OMNI_POS;
  return (
    <group position={[ox, 0, oz]}>
      {/* 机身：前/顶/侧三面贴图 */}
      <mesh position={[0, 1.075, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.75, 2.15, 1.95]} />
        <meshStandardMaterial attach="material-0" map={sideTex} roughness={0.85} />
        <meshStandardMaterial attach="material-1" map={sideTex} roughness={0.85} />
        <meshStandardMaterial attach="material-2" map={topTex} roughness={0.85} />
        <meshStandardMaterial attach="material-3" color="#8a8474" roughness={0.9} />
        <meshStandardMaterial attach="material-4" map={frontTex} roughness={0.85} />
        <meshStandardMaterial attach="material-5" color="#b0a894" roughness={0.9} />
      </mesh>
      {/* 摇柄 */}
      <group position={[1.42, 1.1, 0.2]} rotation={[0, 0, crankT * Math.PI * 2]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.3, 12]} />
          <meshStandardMaterial color="#c23b2e" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.22, 0.16]}>
          <boxGeometry args={[0.08, 0.34, 0.08]} />
          <meshStandardMaterial color="#8a5a2a" roughness={0.6} />
        </mesh>
      </group>
      {/* 飞进投纸口的“一句话提示词”纸片 */}
      {frame < T.OUTPUT_START && (
        <mesh position={[sheetX - ox, sheetY, sheetZ - oz]} rotation={[-0.5, 0.2, 0.1]}>
          <planeGeometry args={[1.5, 1.0]} />
          <meshStandardMaterial map={sheetTex} roughness={0.9} side={2} />
        </mesh>
      )}
      {/* 输出卡片 */}
      {frame >= T.OUTPUT_START && (
        <group position={[0, outY, outZ]} rotation={[-Math.PI / 2 + (1 - clamp(outT, 0, 1)) * 0.6, 0, 0.08]}>
          <mesh castShadow receiveShadow>
            <planeGeometry args={[1.5, 1.0]} />
            <meshStandardMaterial color="#f7f1de" roughness={0.9} side={2} />
          </mesh>
        </group>
      )}
      {/* 红色禁用戳（圆圈 + 斜杠） */}
      {stampVisible && (
        <group position={[0, stampY, outZ]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[0.32, 0.42, 32]} />
            <meshBasicMaterial color="#d92b1f" transparent opacity={0.9} side={2} />
          </mesh>
          <mesh position={[0, 0, 0.01]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[0.1, 0.8]} />
            <meshBasicMaterial color="#d92b1f" transparent opacity={0.9} side={2} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- 对话台
const BUBBLE_KINDS = ['music', 'grid', 'globe', 'clock', 'hourglass'] as const;
const BUBBLE_POS: Array<Vec3> = [
  [-3.6, 1.6, 1.2],
  [-3.8, 2.6, 0.4],
  [3.6, 1.8, 1.2],
  [3.8, 2.8, 0.2],
  [-3.4, 3.2, -0.6],
];

const DialogueStage: React.FC<{ frame: number }> = ({ frame }) => {
  const bubbleTexs = useMemo(() => BUBBLE_KINDS.map((k) => bubbleTexture(k)), []);
  const meTex = useMemo(() => smallTextTexture('我', '#2a8a6a', 256, 160), []);
  const gemTex = useMemo(() => smallTextTexture('+Gemini', '#2a6db0', 384, 160), []);
  const matTex = useMemo(() => matTexture(), []);
  const qf = quantizeFrame(frame);
  const tagPop = popUpProgress(qf, T.TAGS_IN_START, 12);
  const tagVisible = frame >= T.TAGS_IN_START && frame < T.COVER_CLOSE_START + 6;
  // 气泡逐个弹出，192 帧起向垫板中心汇聚、缩小
  const mergeT = easeInOutCubic(progressInRange(frame, T.MERGE_START, T.MERGE_END - T.MERGE_START));
  const matT = easeOutBack(progressInRange(qf, T.MAT_IN_START, 14));
  const matVisible = frame >= T.MAT_IN_START && frame < T.COVER_CLOSE_END;
  return (
    <group>
      {/* “我” / “+Gemini” 立牌 */}
      {tagVisible && (
        <>
          <Standee
            position={[-3.9, 0, 1.55]}
            size={[1.05, 0.66]}
            tex={meTex}
            rotX={lerp(Math.PI / 2, 0, clamp(tagPop.progress, 0, 1))}
            yaw={0.12}
          />
          <Standee
            position={[3.9, 0, 1.55]}
            size={[1.6, 0.66]}
            tex={gemTex}
            rotX={lerp(Math.PI / 2, 0, clamp(tagPop.progress, 0, 1))}
            yaw={-0.12}
          />
        </>
      )}
      {/* 五个对话气泡 */}
      {BUBBLE_POS.map((pos, i) => {
        const start = T.BUBBLES[i] ?? 126;
        const pop = popUpProgress(qf, start, 12);
        if (pop.progress <= 0.01 || frame >= T.MERGE_END) return null;
        const px = lerp(pos[0], 0, mergeT);
        const py = lerp(pos[1], 0.8, mergeT);
        const pz = lerp(pos[2], 1.6, mergeT);
        const s = clamp(pop.progress, 0, 1) * (1 - mergeT * 0.9);
        return (
          <mesh key={i} position={[px, py, pz]} scale={[s, s, 1]}>
            <planeGeometry args={[0.72, 0.72]} />
            <meshStandardMaterial map={bubbleTexs[i]} transparent roughness={0.8} side={2} />
          </mesh>
        );
      })}
      {/* 深蓝垫板“视频生成提示词”（对话后段盖在前页上） */}
      {matVisible && (
        <mesh
          position={[0, 0.08, 1.6]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[clamp(matT, 0, 1), clamp(matT, 0, 1), 1]}
          receiveShadow
        >
          <planeGeometry args={[5.0, 2.2]} />
          <meshStandardMaterial map={matTex} roughness={0.8} />
        </mesh>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- 书体（底板 + 前页 + 合页后封）
const PopupBookBase: React.FC<{ frame: number; children?: React.ReactNode }> = ({ frame, children }) => {
  const coverTex = useMemo(() => navyCoverTexture(), []);
  const innerTex = useMemo(() => paperTexture(), []);
  const angle = hingeAngle(frame);
  return (
    <group position={[0, 0.02, 0]}>
      {/* 底板（藏青书封） */}
      <mesh position={[0, 0, BOOK_HALF_DEPTH / 2]} castShadow receiveShadow>
        <boxGeometry args={[BOOK_W, BOOK_T, BOOK_HALF_DEPTH]} />
        <meshStandardMaterial color="#16283f" roughness={0.85} />
      </mesh>
      {/* 前页（米白纸面） */}
      <mesh position={[0, BOOK_T / 2 + 0.004, BOOK_HALF_DEPTH / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PAGE_W, PAGE_D]} />
        <meshStandardMaterial map={innerTex} roughness={0.92} />
      </mesh>
      {/* 合页后封：绕书脊（z=0）旋转 */}
      <group position={[0, BOOK_T + 0.005, 0]} rotation={[angle, 0, 0]}>
        <mesh position={[0, BOOK_T / 2, BOOK_HALF_DEPTH / 2]} castShadow receiveShadow>
          <boxGeometry args={[BOOK_W, BOOK_T, BOOK_HALF_DEPTH]} />
          <meshStandardMaterial attach="material-0" color="#16283f" roughness={0.85} />
          <meshStandardMaterial attach="material-1" color="#16283f" roughness={0.85} />
          <meshStandardMaterial attach="material-2" map={coverTex} roughness={0.78} />
          <meshStandardMaterial attach="material-3" color="#16283f" roughness={0.85} />
          <meshStandardMaterial attach="material-4" color="#16283f" roughness={0.85} />
          <meshStandardMaterial attach="material-5" color="#16283f" roughness={0.85} />
        </mesh>
        {/* 封面内页（平摊时朝上、立起时朝向镜头） */}
        <mesh position={[0, -0.004, BOOK_HALF_DEPTH / 2]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[PAGE_W, PAGE_D]} />
          <meshStandardMaterial map={innerTex} roughness={0.92} />
        </mesh>
      </group>
      {/* 前缘 5 色小标签（约 8 秒起出现，见原片 tabsOut） */}
      {frame >= 202 &&
        CONSTRAINTS.map((cItem, idx) => (
          <mesh key={cItem.text} position={[(idx - 2) * 1.24, 0.02, BOOK_HALF_DEPTH + 0.06]} castShadow>
            <boxGeometry args={[0.34, 0.025, 0.24]} />
            <meshStandardMaterial color={cItem.color} roughness={0.75} />
          </mesh>
        ))}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- 海景背景
const WorldBackdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const tex = useMemo(() => seascapeTexture(), []);
  const waveTex = useMemo(() => waveStripTexture(), []);
  const sandTex = useMemo(() => sandStripTexture(), []);
  const qf = quantizeFrame(frame);
  const fold = foldMultiplier(frame);
  const backPop = popUpProgress(qf, T.BACKDROP_START, 16);
  const wavePop = popUpProgress(qf, T.WAVE_START, 12);
  const sandPop = popUpProgress(qf, T.SAND_START, 12);
  const beamT = progressInRange(frame, T.BEAM_START, 14);
  const sweep = Math.sin((frame - T.BEAM_START) * 0.055) * 0.12;
  if (backPop.progress <= 0.01 || fold <= 0.01) return null;
  const backRotX = lerp(Math.PI / 2, 0, clamp(backPop.progress, 0, 1) * fold);
  const waveRotX = lerp(Math.PI / 2, 0, clamp(wavePop.progress, 0, 1) * fold);
  const sandRotX = lerp(Math.PI / 2, 0, clamp(sandPop.progress, 0, 1) * fold);
  return (
    <group>
      {/* 海景背景板（立在书脊处） */}
      <group position={[0, 0.05, 0.15]} rotation={[backRotX, 0, 0]}>
        <mesh position={[0, BACKDROP_H / 2, 0]} castShadow receiveShadow>
          <planeGeometry args={[BACKDROP_W, BACKDROP_H]} />
          <meshStandardMaterial map={tex} roughness={0.88} />
        </mesh>
      </group>
      {/* 灯塔光束（锥形，左右扫动） */}
      {beamT > 0 && fold > 0.05 && (
        <group position={[2.02, 2.3, 0.32]} rotation={[0, sweep, -0.12]}>
          <mesh position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.22, 1.8, 16, 1, true]} />
            <meshBasicMaterial color="#ffe9a8" transparent opacity={0.15 * beamT * fold} depthWrite={false} side={2} />
          </mesh>
        </group>
      )}
      {/* 海浪条 + 沙滩条 */}
      <group position={[0, 0.04, 0.48]} rotation={[waveRotX, 0, 0]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <planeGeometry args={[5.9, 0.56]} />
          <meshStandardMaterial map={waveTex} transparent roughness={0.85} />
        </mesh>
      </group>
      <group position={[0, 0.04, 0.82]} rotation={[sandRotX, 0, 0]}>
        <mesh position={[0, 0.21, 0]} castShadow>
          <planeGeometry args={[5.9, 0.42]} />
          <meshStandardMaterial map={sandTex} transparent roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- 女孩立牌
const Girl: React.FC<{ frame: number }> = ({ frame }) => {
  const tex = useMemo(() => girlTexture(), []);
  const qf = quantizeFrame(frame);
  const fold = foldMultiplier(frame);
  const pop = popUpProgress(qf, T.GIRL_START, 12);
  if (pop.progress <= 0.01 || fold <= 0.01) return null;
  const slideT = easeInOutCubic(progressInRange(frame, T.GIRL_SLIDE_START, T.GIRL_SLIDE_END - T.GIRL_SLIDE_START));
  const x = lerp(1.62, 2.58, slideT);
  const z = lerp(2.25, 2.38, slideT);
  const rotX = lerp(Math.PI / 2, 0, clamp(pop.progress, 0, 1) * fold);
  return <Standee position={[x, 0.04, z]} size={[0.76, 1.22]} tex={tex} rotX={rotX} yaw={-0.06} />;
};

// ---------------------------------------------------------------- 折叠胶片条（四格）
function panelStage(frame: number, index: number): PanelStage {
  if (frame >= T.STYLE[index]) return 'styled';
  if (frame >= T.ERA[index]) return 'sketch';
  return 'blank';
}

const AccordionFilmstrip: React.FC<{ frame: number }> = ({ frame }) => {
  const qf = quantizeFrame(frame);
  const fold = foldMultiplier(frame);
  const texs = useMemo(() => {
    const out: Array<Record<PanelStage, CanvasTexture>> = [];
    for (let i = 0; i < 4; i++) {
      out.push({
        blank: panelTexture(i, 'blank'),
        sketch: panelTexture(i, 'sketch'),
        styled: panelTexture(i, 'styled'),
      });
    }
    return out;
  }, []);
  const badgeTexs = useMemo(
    () =>
      STYLE_LABELS.map((s, i) =>
        smallTextTexture(s, ['#2a8a6a', '#e8a13c', '#c23b2e', '#7a5fc0'][i] ?? '#333', 256, 96),
      ),
    [],
  );
  return (
    <group>
      {[0, 1, 2, 3].map((i) => {
        const pop = popUpProgress(qf, T.PANELS[i] ?? 432, 14);
        if (pop.progress <= 0.01 || fold <= 0.01) return null;
        const yaw = (i % 2 === 0 ? 1 : -1) * 0.22;
        const xPos = (i - 1.5) * (PANEL_W * 0.96);
        const zOffset = i % 2 === 0 ? 0.08 : -0.06;
        const rotX = lerp(Math.PI / 2, 0, clamp(pop.progress, 0, 1) * fold);
        const stage = panelStage(frame, i);
        const stylePop = popUpProgress(qf, T.STYLE[i] ?? 584, 12);
        return (
          <group key={i} position={[xPos, 0.05, FILM_Z + zOffset]} rotation={[rotX, yaw, 0]}>
            <mesh position={[0, PANEL_H / 2, 0]} castShadow receiveShadow>
              <planeGeometry args={[PANEL_W, PANEL_H]} />
              <meshStandardMaterial map={texs[i]?.[stage]} roughness={0.88} />
            </mesh>
            {/* 风格小标签（剪影 / 网点 / 像素 / 霓虹） */}
            {stylePop.progress > 0.02 && (
              <mesh
                position={[0, PANEL_H + 0.14, 0.01]}
                scale={[clamp(stylePop.progress, 0, 1), clamp(stylePop.progress, 0, 1), 1]}
                castShadow
              >
                <planeGeometry args={[0.66, 0.25]} />
                <meshStandardMaterial map={badgeTexs[i]} roughness={0.78} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- 年代道具
function miniLighthouseTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  ctx.fillStyle = '#f5eeda';
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = '#c23b2e';
  ctx.fillRect(0, 52, 128, 42);
  ctx.fillRect(0, 136, 128, 42);
  ctx.fillRect(0, 220, 128, 36);
  const tex = new ThreeCanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

const EraProps: React.FC<{ frame: number }> = ({ frame }) => {
  const qf = quantizeFrame(frame);
  const fold = foldMultiplier(frame);
  const lightTex = useMemo(() => miniLighthouseTexture(), []);
  const pops = T.ERA.map((s) => popUpProgress(qf, s, 16));
  const s = (i: number) => clamp(pops[i]?.progress ?? 0, 0, 1) * fold;
  return (
    <group>
      {/* 0：蒸汽火车 */}
      {s(0) > 0.01 && (
        <group position={[ERA_X[0] ?? -1.72, 0, 2.05]} scale={[s(0), s(0), s(0)]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[0.56, 0.3, 0.3]} />
            <meshStandardMaterial color="#26221e" roughness={0.6} />
          </mesh>
          <mesh position={[0.2, 0.28, 0]} castShadow>
            <boxGeometry args={[0.2, 0.24, 0.32]} />
            <meshStandardMaterial color="#26221e" roughness={0.6} />
          </mesh>
          <mesh position={[-0.14, 0.52, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 0.22, 10]} />
            <meshStandardMaterial color="#3a352c" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.28, 0.16]}>
            <boxGeometry args={[0.56, 0.06, 0.01]} />
            <meshStandardMaterial color="#c23b2e" roughness={0.6} />
          </mesh>
          {[-0.18, 0, 0.18].map((x) => (
            <mesh key={x} position={[x, 0.1, 0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.09, 0.04, 14]} />
              <meshStandardMaterial color="#1a1712" roughness={0.5} />
            </mesh>
          ))}
        </group>
      )}
      {/* 1：火箭 */}
      {s(1) > 0.01 && (
        <group position={[ERA_X[1] ?? -0.62, 0, 2.05]} scale={[s(1), s(1), s(1)]}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.13, 0.5, 16]} />
            <meshStandardMaterial color="#f5f0e2" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.7, 0]} castShadow>
            <coneGeometry args={[0.13, 0.26, 16]} />
            <meshStandardMaterial color="#c23b2e" roughness={0.5} />
          </mesh>
          <mesh position={[-0.15, 0.18, 0]} rotation={[0, 0, 0.5]} castShadow>
            <boxGeometry args={[0.05, 0.26, 0.14]} />
            <meshStandardMaterial color="#c23b2e" roughness={0.5} />
          </mesh>
          <mesh position={[0.15, 0.18, 0]} rotation={[0, 0, -0.5]} castShadow>
            <boxGeometry args={[0.05, 0.26, 0.14]} />
            <meshStandardMaterial color="#c23b2e" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.4, 0.14]}>
            <circleGeometry args={[0.055, 16]} />
            <meshStandardMaterial color="#2a6db0" roughness={0.4} />
          </mesh>
        </group>
      )}
      {/* 2：复古电脑 */}
      {s(2) > 0.01 && (
        <group position={[ERA_X[2] ?? 0.56, 0, 2.05]} scale={[s(2), s(2), s(2)]}>
          <mesh position={[0, 0.44, 0]} rotation={[-0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.44, 0.36, 0.06]} />
            <meshStandardMaterial color="#d8cbb0" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.44, 0.035]} rotation={[-0.08, 0, 0]}>
            <planeGeometry args={[0.34, 0.26]} />
            <meshStandardMaterial color="#2a6b4a" roughness={0.4} emissive="#1a4a30" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 0.2, 0.05]} castShadow>
            <boxGeometry args={[0.2, 0.12, 0.1]} />
            <meshStandardMaterial color="#c9bda0" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.06, 0.22]} castShadow>
            <boxGeometry args={[0.44, 0.04, 0.18]} />
            <meshStandardMaterial color="#cfc2a4" roughness={0.7} />
          </mesh>
        </group>
      )}
      {/* 3：迷你灯塔 */}
      {s(3) > 0.01 && (
        <group position={[ERA_X[3] ?? 1.66, 0, 2.05]} scale={[s(3), s(3), s(3)]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.13, 0.55, 14]} />
            <meshStandardMaterial map={lightTex} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow>
            <sphereGeometry args={[0.08, 12, 10]} />
            <meshStandardMaterial color="#e8b13c" emissive="#e8a13c" emissiveIntensity={0.8} roughness={0.4} />
          </mesh>
        </group>
      )}
      {/* 留声机（22.65 秒，左前） */}
      {(() => {
        const pop = popUpProgress(qf, T.GRAMO_START, 16);
        const gs = clamp(pop.progress, 0, 1) * fold;
        if (gs <= 0.01) return null;
        return (
          <group position={[-2.45, 0.04, 2.28]} scale={[gs, gs, gs]}>
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.26, 0.14, 16]} />
              <meshStandardMaterial color="#3a2c22" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.19, 0.19, 0.02, 24]} />
              <meshStandardMaterial color="#1a1712" roughness={0.4} />
            </mesh>
            <mesh position={[-0.12, 0.42, -0.08]} rotation={[0, 0, -0.9]}>
              <coneGeometry args={[0.22, 0.42, 16, 1, true]} />
              <meshStandardMaterial color="#7a4a9a" roughness={0.5} side={2} />
            </mesh>
          </group>
        );
      })()}
      {/* 红色播放三角（贴在海景板右上） */}
      {(() => {
        const pop = popUpProgress(qf, T.PLAY_START, 14);
        const ps = clamp(pop.progress, 0, 1) * fold;
        if (ps <= 0.01) return null;
        return (
          <group position={[2.15, 1.46, 0.32]} scale={[ps, ps, 1]}>
            <mesh>
              <circleGeometry args={[0.21, 24]} />
              <meshStandardMaterial color="#d92b1f" roughness={0.6} />
            </mesh>
            <mesh position={[0.03, 0, 0.01]} rotation={[0, 0, -Math.PI / 2]}>
              <circleGeometry args={[0.11, 3]} />
              <meshStandardMaterial color="#f7f1de" roughness={0.6} />
            </mesh>
          </group>
        );
      })()}
    </group>
  );
};

// ---------------------------------------------------------------- 前缘约束标签
const ConstraintLabels: React.FC<{ frame: number }> = ({ frame }) => {
  const qf = quantizeFrame(frame);
  const fold = foldMultiplier(frame);
  const texs = useMemo(() => CONSTRAINTS.map((cItem) => labelTexture(cItem.text, cItem.color, cItem.icon)), []);
  const checkTex = useMemo(() => checkTexture(), []);
  return (
    <group>
      {CONSTRAINTS.map((cItem, i) => {
        const pop1 = popUpProgress(qf, T.LABELS[i] ?? 296, 12);
        const pop2 = popUpProgress(qf, T.LABELS_AGAIN[i] ?? 995, 12);
        const eff = clamp(Math.max(pop1.progress, pop2.progress) * fold, 0, 1);
        if (eff <= 0.01) return null;
        const yaw = [0.18, 0.09, 0, -0.09, -0.18][i] ?? 0;
        const checkPop = popUpProgress(qf, T.CHECKS[i] ?? 728, 10);
        const checkS = clamp(checkPop.progress, 0, 1) * fold;
        return (
          <group key={cItem.text}>
            <Standee
              position={[LABEL_X[i] ?? 0, 0.02, LABEL_Z]}
              size={[1.04, 0.52]}
              tex={texs[i] as CanvasTexture}
              rotX={lerp(Math.PI / 2, 0, eff)}
              yaw={yaw}
            />
            {checkS > 0.02 && (
              <mesh position={[(LABEL_X[i] ?? 0) + 0.42, 0.56, LABEL_Z + 0.02]} scale={[checkS, checkS, 1]}>
                <planeGeometry args={[0.24, 0.24]} />
                <meshStandardMaterial map={checkTex} transparent roughness={0.7} side={2} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- 对比符号（≠ 与“平均水平”）
const Comparison: React.FC<{ frame: number }> = ({ frame }) => {
  const qf = quantizeFrame(frame);
  const avgPop = popUpProgress(qf, T.AVG_START, 14);
  const neqPop = popUpProgress(qf, T.NEQ_START, 14);
  const hideT = progressInRange(frame, T.RESET_START, 12);
  const avgTex = useMemo(() => avgTagTexture(), []);
  const neqTex = useMemo(() => notEqualTexture(), []);
  const vis = 1 - hideT;
  if (vis <= 0.01) return null;
  return (
    <group>
      {avgPop.progress > 0.01 && (
        <Standee
          position={[-7.6, 0.02, 1.3]}
          size={[1.5, 0.56]}
          tex={avgTex}
          rotX={lerp(Math.PI / 2, 0, clamp(avgPop.progress, 0, 1))}
          yaw={0.1}
        />
      )}
      {neqPop.progress > 0.01 && (
        <mesh position={[-4.4, 0.92, 0.85]} scale={[clamp(neqPop.progress, 0, 1) * vis, clamp(neqPop.progress, 0, 1) * vis, 1]} rotation={[0, 0, -0.06]}>
          <planeGeometry args={[1.15, 1.15]} />
          <meshStandardMaterial map={neqTex} transparent roughness={0.7} side={2} />
        </mesh>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- 散纸风暴（48 张，铺在桌面上）
const FlyingCards: React.FC<{ frame: number }> = ({ frame }) => {
  const texs = useMemo(() => Array.from({ length: 48 }, (_, i) => paperCardTexture(100 + i)), []);
  const spots = useMemo(() => {
    const rnd = mulberry32(20261126);
    return Array.from({ length: 48 }, () => {
      // 目标点：桌面四周，避开书体中央（|x|<3.4 且 0<z<3.4 时往外推）
      let x = (rnd() - 0.5) * 18;
      let z = -2 + rnd() * 8;
      if (Math.abs(x) < 3.6 && z > -0.5 && z < 3.6) {
        x = x < 0 ? x - 3.6 : x + 3.6;
      }
      // 避开 OMNI 机身（x≈-7.6，z≈0）
      if (Math.abs(x + 7.6) < 2.4 && Math.abs(z) < 1.8) {
        x = x < -7.6 ? x - 2.4 : x + 2.4;
      }
      return {
        x,
        z,
        y0: 5 + rnd() * 4,
        rotZ: (rnd() - 0.5) * 1.6,
        drift: (rnd() - 0.5) * 1.2,
        delay: rnd() * 5,
      };
    });
  }, []);
  return (
    <group>
      {spots.map((sp, i) => {
        const start = T.CARDS_START + i * 0.6 + sp.delay;
        const t = progressInRange(frame, start, 20);
        if (t <= 0) return null;
        const eased = t * t * (3 - 2 * t);
        const y = lerp(sp.y0, 0.06, eased);
        const rotX = lerp(-0.5, -Math.PI / 2, eased);
        const x = sp.x + sp.drift * (1 - eased);
        return (
          // 散纸不投阴影：之前落下的纸片在桌面上投出成片的硬黑菱形阴影
          <mesh key={i} position={[x, y, sp.z]} rotation={[rotX, 0, sp.rotZ]} receiveShadow>
            <planeGeometry args={[0.95, 0.65]} />
            <meshStandardMaterial map={texs[i]} roughness={0.9} side={2} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- Act 9 桌面垫板
const DeskMat: React.FC<{ frame: number }> = ({ frame }) => {
  const tex = useMemo(() => matTexture(), []);
  const t = easeOutBack(progressInRange(frame, T.RESET_START, 14));
  if (t <= 0.01) return null;
  return (
    <mesh position={[0, 0.045, 4.7]} rotation={[-Math.PI / 2, 0, 0]} scale={[clamp(t, 0, 1), clamp(t, 0, 1), 1]} receiveShadow>
      <planeGeometry args={[5.0, 2.2]} />
      <meshStandardMaterial map={tex} roughness={0.8} />
    </mesh>
  );
};

// ---------------------------------------------------------------- 字幕条（DOM 叠加）
const SubtitleBanner: React.FC<{ frame: number }> = ({ frame }) => {
  const seg = SUBTITLES.find((s) => frame >= s.start && frame < s.end);
  if (!seg) return null;
  const fadeIn = clamp((frame - seg.start) / 3, 0, 1);
  const fadeOut = clamp((seg.end - frame) / 3, 0, 1);
  const opacity = Math.min(fadeIn, fadeOut);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 56,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity,
      }}
    >
      <div
        style={{
          backgroundColor: '#f7f1de',
          color: '#1c1a16',
          fontFamily: '"Noto Serif CJK SC", serif',
          fontWeight: 700,
          fontSize: 46,
          lineHeight: 1.25,
          padding: '10px 38px',
          borderRadius: 999,
          boxShadow: '0 4px 18px rgba(0,0,0,0.45)',
          whiteSpace: 'nowrap',
        }}
      >
        {seg.text}
      </div>
    </div>
  );
};

const VIGNETTE =
  'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(12,6,1,0.66) 100%)';

/**
 * 主 Composition：ThreeCanvas（fov 36、开阴影）+ 3D 立体书场景 + 暗角 + 字幕。
 */
export const PopUpBookV4: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: '#241608' }}>
      <ThreeCanvas
        width={1920}
        height={1080}
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 36, near: 0.1, far: 100 }}
      >
        <color attach="background" args={['#2a1c10']} />
        <fog attach="fog" args={['#2a1c10', 20, 46]} />
        <ambientLight intensity={0.65} />
        <hemisphereLight args={['#ffe8c8', '#2a1a10', 0.35]} />
        <directionalLight
          castShadow
          position={[6, 10, 8]}
          intensity={2.4}
          color="#ffe2b8"
          shadow-mapSize={[2048, 2048]}
          shadow-intensity={0.55}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
          shadow-camera-near={1}
          shadow-camera-far={40}
        />
        <directionalLight position={[-6, 6, -6]} intensity={0.5} color="#7fb0ff" />
        <CameraRig />
        <WoodDesk />
        {/* OMNI 盒只在 0–95 帧和 780 帧后出现：中间书体镜头里它应在画外，
            否则会在对话/立封镜头左缘露出一小片盒角（原片没有）。780 帧时
            相机仍对着书，盒子出画，出现瞬间不可见。 */}
        {(frame < 95 || frame >= 780) && <OmniMachine frame={frame} />}
      {/* 书体与对话台在 90 帧（3 秒）前不出现：原片开场只有 OMNI 盒，
          镜头在 95 帧才开始向右摇，书角不能提前露进开场右缘。 */}
      {frame >= 90 && (
        <>
          <DialogueStage frame={frame} />
          <PopupBookBase frame={frame}>
            <WorldBackdrop frame={frame} />
            <AccordionFilmstrip frame={frame} />
            <EraProps frame={frame} />
            <Girl frame={frame} />
            <ConstraintLabels frame={frame} />
          </PopupBookBase>
        </>
      )}
        <Comparison frame={frame} />
        <FlyingCards frame={frame} />
        <DeskMat frame={frame} />
      </ThreeCanvas>
      <AbsoluteFill style={{ pointerEvents: 'none', background: VIGNETTE }} />
      <SubtitleBanner frame={frame} />
    </AbsoluteFill>
  );
};
