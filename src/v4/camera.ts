// v4 相机关键帧。
// 数据来源：原片作者 nolangz 公开仓库 src/timeline.js 的 SHOTS 表
//（目标点 / 距离 / 仰角 / 方位角，属公开的拍摄参数），按下式换算成相机位置：
//   pos = tgt + dist * (cos(elev)·sin(azim), sin(elev), cos(elev)·cos(azim))
// 换算与插值代码是自己写的。相机视场角用 36°（chaoyrax 的 Remotion 做法），
// 比原片的 28° 略宽，适配 1920×1080 的取景。
// 取景（2026-12-02 并排对比后按原片逐秒取景重调）：原片的书体镜头比
// nolangz SHOTS 的距离近得多——书占画面 80–95% 宽（对话 60%、垫板 73%），
// 所以对话 9.5、开书/海景 7.2、时间线 6.0、拉远 13、对比 12、收尾 7.0–7.5；
// 开场 OMNI 盒只占约 30% 宽，距离放回 8.7。另加 6.3/8.2 两个关键帧，
// 相机在对话段向垫板推近（原片 5→8 秒也是推近）。

export type Vec3 = [number, number, number];

interface Shot {
  t: number; // 秒
  tgt: Vec3;
  dist: number;
  elev: number; // 度
  azim: number; // 度
}

const SHOTS: readonly Shot[] = [
  { t: 0.0, tgt: [-7.4, 0.95, 2.05], dist: 8.7, elev: 25, azim: 16 },
  { t: 3.45, tgt: [-7.4, 0.95, 2.05], dist: 8.7, elev: 25, azim: 16 },
  { t: 4.3, tgt: [0.4, 0.95, 1.35], dist: 9.5, elev: 25, azim: 0 },
  { t: 6.3, tgt: [0.4, 0.8, 2.2], dist: 8.0, elev: 24, azim: 0 },
  { t: 8.2, tgt: [0.4, 0.6, 2.9], dist: 6.8, elev: 23, azim: 0 },
  { t: 9.4, tgt: [0, 0.95, 1.35], dist: 9.5, elev: 23, azim: 0 },
  { t: 11.2, tgt: [0, 0.95, 1.35], dist: 8.2, elev: 23, azim: 0 },
  { t: 13.2, tgt: [0, 0.75, 1.8], dist: 7.5, elev: 22, azim: 0 },
  { t: 16.15, tgt: [0, 0.72, 2.05], dist: 7.2, elev: 21, azim: 0 },
  { t: 17.1, tgt: [0, 0.85, 2.05], dist: 6.0, elev: 21, azim: -4 },
  { t: 22.2, tgt: [0, 0.85, 2.05], dist: 6.0, elev: 21, azim: -4 },
  { t: 23.0, tgt: [0, 0.85, 2.05], dist: 7.0, elev: 21, azim: -4 },
  { t: 25.9, tgt: [0, 0.85, 2.05], dist: 7.0, elev: 21, azim: -4 },
  { t: 27.35, tgt: [-3.2, 0.8, 1.9], dist: 13.0, elev: 24, azim: 4 },
  { t: 29.0, tgt: [-4.0, 0.75, 1.9], dist: 12.0, elev: 24, azim: 4 },
  { t: 30.75, tgt: [-4.0, 0.75, 1.9], dist: 12.0, elev: 24, azim: 4 },
  { t: 31.7, tgt: [-1.7, 0.6, 2.1], dist: 16.0, elev: 23, azim: 4 },
  { t: 34.0, tgt: [0.8, 0.8, 2.05], dist: 8.5, elev: 22, azim: 0 },
  { t: 35.9, tgt: [0.8, 0.8, 2.05], dist: 8.5, elev: 22, azim: 0 },
  { t: 37.9, tgt: [0.8, 0.8, 2.05], dist: 9.5, elev: 22, azim: 0 },
];

export interface CameraKeyframe {
  frame: number;
  position: Vec3;
  lookAt: Vec3;
}

function shotToKeyframe(shot: Shot): CameraKeyframe {
  const elev = (shot.elev * Math.PI) / 180;
  const azim = (shot.azim * Math.PI) / 180;
  const [tx, ty, tz] = shot.tgt;
  const d = shot.dist;
  return {
    frame: Math.round(shot.t * 30),
    position: [
      tx + d * Math.cos(elev) * Math.sin(azim),
      ty + d * Math.sin(elev),
      tz + d * Math.cos(elev) * Math.cos(azim),
    ],
    lookAt: shot.tgt,
  };
}

export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = SHOTS.map(shotToKeyframe);

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function easeInOut(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  if (c < 0.5) return 4 * c * c * c;
  return 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/** 按帧在关键帧表之间插值相机位置与视点（关键帧之间 hold，跨段 sine 缓动）。 */
export function interpolateCamera(frame: number): {
  position: Vec3;
  lookAt: Vec3;
} {
  const keys = CAMERA_KEYFRAMES;
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (!first || !last) return { position: [0, 4, 8], lookAt: [0, 0, 0] };
  if (frame <= first.frame) return { position: first.position, lookAt: first.lookAt };
  for (let i = 0; i < keys.length - 1; i++) {
    const curr = keys[i];
    const next = keys[i + 1];
    if (curr && next && frame <= next.frame) {
      const span = Math.max(1, next.frame - curr.frame);
      const t = easeInOut((frame - curr.frame) / span);
      return {
        position: lerpVec3(curr.position, next.position, t),
        lookAt: lerpVec3(curr.lookAt, next.lookAt, t),
      };
    }
  }
  return { position: last.position, lookAt: last.lookAt };
}
