// v4 动画小工具：纯数学函数，自己写的（不依赖任何参考仓库的代码）。
// 12fps 定格感：立体件的弹出动画用 qFrame（量化到 2.5 帧一格）驱动，相机保持平滑。

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  if (c < 0.5) return 4 * c * c * c;
  return 1 - Math.pow(-2 * c + 2, 3) / 2;
}

// 带轻微回弹的弹出缓动（纸片立起来时的 overshoot）
export function easeOutBack(t: number): number {
  const c = clamp(t, 0, 1);
  const s = 1.70158;
  const u = c - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
}

export function progressInRange(
  frame: number,
  startFrame: number,
  duration: number,
): number {
  if (duration <= 0) return frame >= startFrame ? 1 : 0;
  return clamp((frame - startFrame) / duration, 0, 1);
}

/** 量化到约 12fps 的定格帧（30fps / 2.5），只用于纸片弹出类动画。 */
export function quantizeFrame(frame: number): number {
  return Math.round(frame / 2.5) * 2.5;
}

/**
 * 立体件弹出进度：从平躺（angle=0，rotation.x=PI/2）到立起（angle=PI/2，rotation.x=0）。
 * 返回 progress（0..1，带回弹可略超 1）和 angle（弧度）。
 */
export function popUpProgress(
  frame: number,
  startFrame: number,
  duration: number,
): { progress: number; angle: number } {
  const raw = progressInRange(frame, startFrame, duration);
  if (raw <= 0) return { progress: 0, angle: 0 };
  const eased = easeOutBack(raw);
  return { progress: clamp(eased, 0, 1.08), angle: eased * (Math.PI / 2) };
}

/** 确定性伪随机（mulberry32），飞行散纸等需要稳定随机时用。 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
