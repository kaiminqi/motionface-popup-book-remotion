// v4 Canvas 贴图：全部程序化绘制（自己写的绘画代码）。
// 绘画清单照原片作者 nolangz 的 art.js 思路：海景、OMNI 三面、四格年代画、
// 女孩立牌、木桌、纸纹；风格按原片帧定：扁平纸艺、青绿暮色海景、米白纸。
// 不要用 AI 照片贴图（v3 海景跑偏成写实油画就是这个原因）。
import { CanvasTexture, SRGBColorSpace } from 'three';
import { mulberry32 } from './anim';

const SERIF = '"Noto Serif CJK SC", "Noto Serif SC", serif';
const SANS = '"Noto Sans CJK SC", "Noto Sans SC", sans-serif';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  return [c, ctx];
}

function toTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** 米白纸底 + 纤维斑点（纸纹）。 */
export function paperTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#f5eeda';
  ctx.fillRect(0, 0, 512, 512);
  const rnd = mulberry32(7);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(120,95,60,0.05)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, 1 + rnd() * 2, 1);
  }
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = 'rgba(120,95,60,0.06)';
    ctx.beginPath();
    const x = rnd() * 512;
    const y = rnd() * 512;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8 + rnd() * 20, y + (rnd() - 0.5) * 6);
    ctx.stroke();
  }
  return toTexture(c);
}

/** 深棕木桌：横向木板 + 木纹 + 暖色光斑。 */
export function woodTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 1024);
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(0, 0, 1024, 1024);
  const rnd = mulberry32(21);
  for (let p = 0; p < 6; p++) {
    const y0 = p * 172;
    ctx.fillStyle = p % 2 === 0 ? '#3d2716' : '#38220f';
    ctx.fillRect(0, y0, 1024, 172);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, y0 + 168, 1024, 4);
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = `rgba(20,10,4,${0.05 + rnd() * 0.07})`;
      ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath();
      const y = y0 + 12 + rnd() * 148;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(300, y + (rnd() - 0.5) * 14, 700, y + (rnd() - 0.5) * 14, 1024, y + (rnd() - 0.5) * 8);
      ctx.stroke();
    }
  }
  const glow = ctx.createRadialGradient(512, 420, 60, 512, 420, 620);
  glow.addColorStop(0, 'rgba(255,190,110,0.14)');
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 1024);
  return toTexture(c);
}

/** 深蓝书封：藏青底 + 细金线内框。 */
export function navyCoverTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 512);
  ctx.fillStyle = '#16283f';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = 'rgba(212,175,105,0.75)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 988, 476);
  ctx.strokeStyle = 'rgba(212,175,105,0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, 964, 452);
  const rnd = mulberry32(33);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    ctx.fillRect(rnd() * 1024, rnd() * 512, 2, 2);
  }
  return toTexture(c);
}

/**
 * 海景背景板（1024×512）：青绿暮色天空、星星、大月亮、远山、
 * 深青海面 + 月光倒影、左岸彩顶小屋、右岸红白灯塔 + 棕色峭壁。
 * 按原片 f13 帧的构图画。
 */
export function seascapeTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 512);
  // 天空：深青绿 → 暖黄地平线
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#0d4f4a');
  sky.addColorStop(0.55, '#1a6b5e');
  sky.addColorStop(0.85, '#c98f4e');
  sky.addColorStop(1, '#e8b96a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 300);
  // 星星
  const rnd = mulberry32(11);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(255,255,230,${0.25 + rnd() * 0.6})`;
    const r = 0.8 + rnd() * 1.6;
    ctx.beginPath();
    ctx.arc(rnd() * 1024, rnd() * 190, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // 月亮（左上大圆，月海斑很淡、偏在左下，避免三点构成“人脸”）
  ctx.fillStyle = '#f2ead6';
  ctx.beginPath();
  ctx.arc(330, 118, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,175,150,0.12)';
  ctx.beginPath();
  ctx.arc(300, 150, 13, 0, Math.PI * 2);
  ctx.arc(340, 158, 9, 0, Math.PI * 2);
  ctx.fill();
  // 远山：两层
  ctx.fillStyle = '#3f7d74';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = 0; x <= 1024; x += 64) {
    ctx.lineTo(x, 218 + Math.sin(x * 0.011) * 26 + (x % 128 === 0 ? -14 : 0));
  }
  ctx.lineTo(1024, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c5f5c';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = 0; x <= 1024; x += 64) {
    ctx.lineTo(x, 252 + Math.sin(x * 0.017 + 2) * 18);
  }
  ctx.lineTo(1024, 300);
  ctx.closePath();
  ctx.fill();
  // 海面
  ctx.fillStyle = '#123f4c';
  ctx.fillRect(0, 300, 1024, 212);
  // 月光倒影：月亮下方的碎光带
  for (let i = 0; i < 26; i++) {
    const y = 306 + i * 8;
    const w = 26 + rnd() * 60;
    ctx.fillStyle = `rgba(242,234,214,${0.28 - i * 0.009})`;
    ctx.fillRect(330 - w / 2 + (rnd() - 0.5) * 20, y, w, 3);
  }
  // 海面细波纹
  ctx.strokeStyle = 'rgba(120,200,190,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const y = 320 + rnd() * 170;
    const x = rnd() * 900;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 30 + rnd() * 60, y);
    ctx.stroke();
  }
  // 左岸彩顶小屋（7 间）
  const roofs = ['#d94f3d', '#e8a13c', '#3f8f7a', '#d94f3d', '#7a5fc0', '#e8a13c', '#d94f3d'];
  let hx = 28;
  for (let i = 0; i < 7; i++) {
    const w = 52 + rnd() * 14;
    const h = 46 + rnd() * 14;
    const yBase = 306;
    ctx.fillStyle = '#f5eeda';
    ctx.fillRect(hx, yBase - h, w, h);
    ctx.fillStyle = roofs[i % roofs.length];
    ctx.beginPath();
    ctx.moveTo(hx - 4, yBase - h);
    ctx.lineTo(hx + w / 2, yBase - h - 26);
    ctx.lineTo(hx + w + 4, yBase - h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#33302a';
    ctx.fillRect(hx + w / 2 - 5, yBase - 24, 10, 24);
    hx += w + 8;
  }
  // 右岸峭壁 + 灯塔
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(830, 512);
  ctx.lineTo(830, 330);
  ctx.quadraticCurveTo(900, 300, 1024, 322);
  ctx.lineTo(1024, 512);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6d8f5a';
  ctx.beginPath();
  ctx.moveTo(830, 332);
  ctx.quadraticCurveTo(900, 300, 1024, 322);
  ctx.lineTo(1024, 336);
  ctx.quadraticCurveTo(920, 316, 830, 346);
  ctx.closePath();
  ctx.fill();
  // 灯塔：红白相间塔身 + 黄色灯室
  const lx = 905;
  ctx.fillStyle = '#f5eeda';
  ctx.fillRect(lx, 150, 54, 180);
  ctx.fillStyle = '#c23b2e';
  ctx.fillRect(lx, 195, 54, 34);
  ctx.fillRect(lx, 263, 54, 34);
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath();
  ctx.arc(lx + 27, 138, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(lx - 2, 138, 58, 14);
  ctx.fillStyle = '#3a2c1a';
  ctx.fillRect(lx + 18, 118, 18, 22);
  return toTexture(c);
}

/** 海浪条（透明底，青白浪花）。 */
export function waveStripTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 96);
  ctx.clearRect(0, 0, 1024, 96);
  ctx.fillStyle = '#7fc4bd';
  ctx.beginPath();
  ctx.moveTo(0, 60);
  for (let x = 0; x <= 1024; x += 32) {
    ctx.quadraticCurveTo(x + 16, 34 + Math.sin(x * 0.05) * 8, x + 32, 60);
  }
  ctx.lineTo(1024, 96);
  ctx.lineTo(0, 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let x = 0; x < 1024; x += 64) {
    ctx.beginPath();
    ctx.arc(x + 20, 52, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

/** 沙滩条（透明底，米黄沙地 + 贝壳点）。 */
export function sandStripTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 72);
  ctx.clearRect(0, 0, 1024, 72);
  ctx.fillStyle = '#e9d9a4';
  ctx.fillRect(0, 10, 1024, 62);
  ctx.fillStyle = '#d9c48a';
  ctx.fillRect(0, 10, 1024, 8);
  const rnd = mulberry32(41);
  const shellColors = ['#e8a13c', '#c23b2e', '#7a5fc0', '#3f8f7a'];
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = shellColors[i % shellColors.length];
    ctx.beginPath();
    ctx.arc(20 + rnd() * 980, 28 + rnd() * 34, 3 + rnd() * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

/** OMNI 机正面：灰米纸面 + OMNI 大字 + AI VIDEO MODEL + 投纸口 + 螺丝钉。 */
export function omniFrontTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = '#d8d2c2';
  ctx.fillRect(0, 0, 512, 384);
  const rnd = mulberry32(53);
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = 'rgba(120,100,70,0.05)';
    ctx.fillRect(rnd() * 512, rnd() * 384, 2, 2);
  }
  ctx.fillStyle = '#2b2b26';
  ctx.font = `700 92px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('OMNI', 256, 168);
  ctx.font = `400 26px ${SANS}`;
  ctx.fillStyle = '#5a564a';
  ctx.fillText('A I   V I D E O   M O D E L', 256, 212);
  // 投纸口
  ctx.fillStyle = '#241f18';
  ctx.fillRect(96, 268, 320, 14);
  // 四角螺丝
  ctx.fillStyle = '#8a8474';
  for (const [x, y] of [[24, 24], [488, 24], [24, 360], [488, 360]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

/** OMNI 机顶面：投纸口 + 螺丝。 */
export function omniTopTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = '#cfc8b6';
  ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = '#241f18';
  ctx.fillRect(76, 170, 360, 18);
  ctx.fillStyle = '#8a8474';
  for (const [x, y] of [[24, 24], [488, 24], [24, 360], [488, 360]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

/** OMNI 机侧面：淡灰纸面 + 摇柄圆孔。 */
export function omniSideTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = '#c9c2b0';
  ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = '#6a6355';
  ctx.beginPath();
  ctx.arc(256, 130, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a352c';
  ctx.beginPath();
  ctx.arc(256, 130, 12, 0, Math.PI * 2);
  ctx.fill();
  return toTexture(c);
}

/** 深蓝垫板：藏青底 + 金线框 + 金字“视频生成提示词”。 */
export function matTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 448);
  ctx.fillStyle = '#12294a';
  ctx.fillRect(0, 0, 1024, 448);
  ctx.strokeStyle = '#d4af69';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, 992, 416);
  ctx.strokeStyle = 'rgba(212,175,105,0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(28, 28, 968, 392);
  ctx.fillStyle = '#e8c87a';
  ctx.font = `700 92px ${SERIF}`;
  ctx.textAlign = 'center';
  // 文字放在垫板偏上处（基线 200/448），收尾镜头里字幕条不压住它
  ctx.fillText('视频生成提示词', 512, 200);
  return toTexture(c);
}

export type PanelStage = 'blank' | 'sketch' | 'styled';

const PANEL_YEARS = ['1925', '1966', '1995', '2035'] as const;

/** 四格胶片条：每格上方“镜头N + 年份”，下方按年代画场景。 */
export function panelTexture(index: number, stage: PanelStage): CanvasTexture {
  const [c, ctx] = makeCanvas(512, 448);
  // 米白纸底 + 锯齿孔边
  ctx.fillStyle = '#f7f1de';
  ctx.fillRect(0, 0, 512, 448);
  ctx.fillStyle = '#e5dcc2';
  for (let x = 8; x < 512; x += 20) {
    ctx.beginPath();
    ctx.arc(x, 10, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, 438, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 24, 500, 400);
  // 顶栏
  ctx.fillStyle = '#3a352c';
  ctx.font = `600 34px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(`镜头${index + 1}`, 26, 78);
  ctx.fillStyle = '#c23b2e';
  ctx.font = `700 40px ${SERIF}`;
  ctx.textAlign = 'right';
  ctx.fillText(PANEL_YEARS[index] ?? '', 486, 80);
  ctx.strokeStyle = '#b09a6a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 96);
  ctx.lineTo(492, 96);
  ctx.stroke();
  if (stage === 'blank') return toTexture(c);

  const draw = (
    ink: string,
    fill: (x: number, y: number, w: number, h: number) => void,
  ) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(20, 110, 472, 300);
    ctx.clip();
    fill(20, 110, 472, 300);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (index === 0) drawTrain(ctx);
    if (index === 1) drawRocket(ctx);
    if (index === 2) drawCity(ctx);
    if (index === 3) drawTurbines(ctx);
    ctx.restore();
  };

  if (stage === 'sketch') {
    draw('#3a352c', () => {
      ctx.fillStyle = '#f7f1de';
      ctx.fillRect(20, 110, 472, 300);
    });
  } else {
    const fills: Array<(x: number, y: number, w: number, h: number) => void> = [
      (_x, _y, _w, _h) => {
        const g = ctx.createLinearGradient(0, 110, 0, 410);
        g.addColorStop(0, '#f2a65a');
        g.addColorStop(0.6, '#e07840');
        g.addColorStop(1, '#8a4a2a');
        ctx.fillStyle = g;
        ctx.fillRect(20, 110, 472, 300);
        ctx.fillStyle = '#f7d774';
        ctx.beginPath();
        ctx.arc(400, 180, 42, 0, Math.PI * 2);
        ctx.fill();
      },
      (_x, _y, _w, _h) => {
        const g = ctx.createLinearGradient(0, 110, 0, 410);
        g.addColorStop(0, '#7ec8e8');
        g.addColorStop(1, '#2a6db0');
        ctx.fillStyle = g;
        ctx.fillRect(20, 110, 472, 300);
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 14; i++) {
          ctx.beginPath();
          ctx.arc(50 + ((i * 67) % 420), 140 + ((i * 53) % 130), 10 + (i % 3) * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      (_x, _y, _w, _h) => {
        const g = ctx.createLinearGradient(0, 110, 0, 410);
        g.addColorStop(0, '#3a5a8a');
        g.addColorStop(1, '#1a2a4a');
        ctx.fillStyle = g;
        ctx.fillRect(20, 110, 472, 300);
        ctx.fillStyle = '#f7d774';
        for (let i = 0; i < 20; i++) {
          ctx.fillRect(40 + ((i * 83) % 430), 130 + ((i * 37) % 120), 3, 3);
        }
      },
      (_x, _y, _w, _h) => {
        const g = ctx.createLinearGradient(0, 110, 0, 410);
        g.addColorStop(0, '#2a1a5e');
        g.addColorStop(0.6, '#6a2a8a');
        g.addColorStop(1, '#c23b8a');
        ctx.fillStyle = g;
        ctx.fillRect(20, 110, 472, 300);
        ctx.fillStyle = '#e8f7ff';
        ctx.beginPath();
        ctx.arc(400, 170, 34, 0, Math.PI * 2);
        ctx.fill();
      },
    ];
    draw('#f7f1de', fills[index] ?? fills[0]);
  }
  return toTexture(c);
}

function drawTrain(ctx: CanvasRenderingContext2D): void {
  // 蒸汽火车线稿：车头 + 烟囱 + 车轮 + 铁轨 + 太阳
  ctx.beginPath();
  ctx.arc(400, 170, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(90, 210, 240, 110);
  ctx.strokeRect(330, 240, 90, 80);
  ctx.fillRect(110, 150, 26, 62);
  ctx.beginPath();
  ctx.arc(150, 340, 26, 0, Math.PI * 2);
  ctx.arc(240, 340, 26, 0, Math.PI * 2);
  ctx.arc(330, 340, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(40, 372);
  ctx.lineTo(480, 372);
  ctx.moveTo(40, 392);
  ctx.lineTo(480, 392);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(123, 150);
  ctx.quadraticCurveTo(150, 110, 135, 90);
  ctx.moveTo(140, 150);
  ctx.quadraticCurveTo(170, 105, 150, 85);
  ctx.stroke();
}

function drawRocket(ctx: CanvasRenderingContext2D): void {
  // 火箭线稿：箭体 + 尾翼 + 轨迹弧 + 发射塔
  ctx.beginPath();
  ctx.moveTo(256, 130);
  ctx.quadraticCurveTo(300, 190, 292, 250);
  ctx.lineTo(220, 250);
  ctx.quadraticCurveTo(212, 190, 256, 130);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(220, 250);
  ctx.lineTo(190, 310);
  ctx.lineTo(228, 290);
  ctx.closePath();
  ctx.moveTo(292, 250);
  ctx.lineTo(322, 310);
  ctx.lineTo(284, 290);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 200, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(256, 310);
  ctx.quadraticCurveTo(256, 350, 230, 380);
  ctx.moveTo(256, 310);
  ctx.quadraticCurveTo(256, 350, 282, 380);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(340, 380);
  ctx.quadraticCurveTo(420, 300, 440, 180);
  ctx.stroke();
  ctx.strokeRect(380, 300, 60, 90);
}

function drawCity(ctx: CanvasRenderingContext2D): void {
  // 城市天际线线稿：楼群 + 太阳
  ctx.beginPath();
  ctx.arc(420, 170, 28, 0, Math.PI * 2);
  ctx.stroke();
  const buildings: Array<[number, number, number]> = [
    [50, 180, 60],
    [120, 130, 70],
    [200, 210, 55],
    [265, 150, 80],
    [355, 200, 60],
    [425, 160, 55],
  ];
  for (const [x, h, w] of buildings) {
    ctx.strokeRect(x, 380 - h, w, h);
    for (let wy = 380 - h + 18; wy < 360; wy += 26) {
      for (let wx = x + 10; wx < x + w - 8; wx += 18) {
        ctx.strokeRect(wx, wy, 8, 10);
      }
    }
  }
  ctx.beginPath();
  ctx.moveTo(40, 380);
  ctx.lineTo(480, 380);
  ctx.stroke();
}

function drawTurbines(ctx: CanvasRenderingContext2D): void {
  // 风力发电机线稿：三台
  for (const x of [120, 256, 392]) {
    ctx.beginPath();
    ctx.moveTo(x, 380);
    ctx.lineTo(x, 210);
    ctx.stroke();
    for (let a = 0; a < 3; a++) {
      const ang = (a * Math.PI * 2) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(x, 210);
      ctx.lineTo(x + Math.cos(ang) * 52, 210 + Math.sin(ang) * 52);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, 210, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(40, 380);
  ctx.lineTo(480, 380);
  ctx.stroke();
}

/** 女孩立牌（透明底）：黄衣、黑短发、红围巾、圆脸。 */
export function girlTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(512, 768);
  ctx.clearRect(0, 0, 512, 768);
  // 头发：黑色短发包住脸
  ctx.fillStyle = '#26221e';
  ctx.beginPath();
  ctx.arc(256, 168, 96, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(160, 168, 30, 90);
  ctx.fillRect(322, 168, 30, 90);
  // 脸
  ctx.fillStyle = '#f7d9b0';
  ctx.beginPath();
  ctx.arc(256, 190, 74, 0, Math.PI * 2);
  ctx.fill();
  // 头发盖住额头
  ctx.fillStyle = '#26221e';
  ctx.beginPath();
  ctx.arc(256, 158, 76, Math.PI, 0);
  ctx.fill();
  // 眼睛 + 腮红 + 嘴
  ctx.fillStyle = '#26221e';
  ctx.beginPath();
  ctx.arc(228, 196, 8, 0, Math.PI * 2);
  ctx.arc(284, 196, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,90,80,0.5)';
  ctx.beginPath();
  ctx.arc(208, 224, 12, 0, Math.PI * 2);
  ctx.arc(304, 224, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 226, 16, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // 红围巾
  ctx.fillStyle = '#c23b2e';
  ctx.fillRect(196, 268, 120, 26);
  ctx.fillRect(286, 268, 26, 70);
  // 黄大衣
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.moveTo(196, 296);
  ctx.lineTo(316, 296);
  ctx.lineTo(348, 560);
  ctx.lineTo(164, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a520';
  ctx.fillRect(250, 296, 12, 264);
  ctx.fillStyle = '#26221e';
  ctx.beginPath();
  ctx.arc(256, 330, 10, 0, Math.PI * 2);
  ctx.arc(256, 380, 10, 0, Math.PI * 2);
  ctx.arc(256, 430, 10, 0, Math.PI * 2);
  ctx.fill();
  // 手臂
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(200, 330);
  ctx.lineTo(168, 470);
  ctx.moveTo(312, 330);
  ctx.lineTo(344, 470);
  ctx.stroke();
  // 腿 + 红鞋
  ctx.fillStyle = '#3a3a4a';
  ctx.fillRect(216, 560, 28, 110);
  ctx.fillRect(268, 560, 28, 110);
  ctx.fillStyle = '#c23b2e';
  ctx.fillRect(206, 660, 48, 26);
  ctx.fillRect(258, 660, 48, 26);
  return toTexture(c);
}

/** 前缘小标签：米白卡 + 彩色顶边 + 图标 + 文字。 */
export function labelTexture(text: string, color: string, icon: 'globe' | 'clock' | 'grid' | 'pen' | 'note'): CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#f7f1de';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 18);
  ctx.strokeStyle = '#b09a6a';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 248);
  // 图标（手绘简单形）
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  const cx = 74;
  const cy = 128;
  if (icon === 'globe') {
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 44, cy);
    ctx.lineTo(cx + 44, cy);
    ctx.ellipse(cx, cy, 20, 44, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (icon === 'clock') {
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - 30);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 24, cy + 12);
    ctx.stroke();
  } else if (icon === 'grid') {
    ctx.strokeRect(cx - 38, cy - 38, 76, 76);
    ctx.beginPath();
    ctx.moveTo(cx, cy - 38);
    ctx.lineTo(cx, cy + 38);
    ctx.moveTo(cx - 38, cy);
    ctx.lineTo(cx + 38, cy);
    ctx.stroke();
  } else if (icon === 'pen') {
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy + 30);
    ctx.lineTo(cx + 26, cy - 26);
    ctx.lineTo(cx + 38, cy - 14);
    ctx.lineTo(cx - 18, cy + 42);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 34);
    ctx.quadraticCurveTo(cx - 40, cy - 6, cx - 26, cy + 6);
    ctx.quadraticCurveTo(cx - 12, cy + 18, cx + 2, cy + 2);
    ctx.quadraticCurveTo(cx + 18, cy - 14, cx + 30, cy - 30);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 34, cy - 32, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.font = `700 56px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(text, 140, 148);
  return toTexture(c);
}

/** 对话气泡：彩色圆 + 白色手绘图标（不用 emoji）。 */
export function bubbleTexture(kind: 'music' | 'grid' | 'globe' | 'clock' | 'hourglass'): CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  const colors: Record<string, string> = {
    music: '#8a4fc0',
    grid: '#c23b2e',
    globe: '#2a8a6a',
    clock: '#2a6db0',
    hourglass: '#e8a13c',
  };
  ctx.fillStyle = colors[kind] ?? '#888';
  ctx.beginPath();
  ctx.arc(128, 118, 96, 0, Math.PI * 2);
  ctx.fill();
  // 气泡小尾巴
  ctx.beginPath();
  ctx.moveTo(70, 190);
  ctx.lineTo(52, 240);
  ctx.lineTo(104, 204);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  if (kind === 'music') {
    ctx.beginPath();
    ctx.moveTo(150, 70);
    ctx.lineTo(150, 150);
    ctx.moveTo(150, 70);
    ctx.quadraticCurveTo(180, 84, 178, 108);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(138, 152, 16, 11, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'grid') {
    ctx.strokeRect(84, 74, 88, 88);
    ctx.beginPath();
    ctx.moveTo(128, 74);
    ctx.lineTo(128, 162);
    ctx.moveTo(84, 118);
    ctx.lineTo(172, 118);
    ctx.stroke();
  } else if (kind === 'globe') {
    ctx.beginPath();
    ctx.arc(128, 118, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(82, 118);
    ctx.lineTo(174, 118);
    ctx.ellipse(128, 118, 20, 46, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'clock') {
    ctx.beginPath();
    ctx.arc(128, 118, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128, 118);
    ctx.lineTo(128, 84);
    ctx.moveTo(128, 118);
    ctx.lineTo(152, 132);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(92, 72);
    ctx.lineTo(164, 72);
    ctx.lineTo(128, 118);
    ctx.lineTo(164, 164);
    ctx.lineTo(92, 164);
    ctx.lineTo(128, 118);
    ctx.closePath();
    ctx.stroke();
  }
  return toTexture(c);
}

/** 红色 ≠ 符号（透明底）。 */
export function notEqualTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = '#d92b1f';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(52, 92);
  ctx.lineTo(204, 92);
  ctx.moveTo(52, 164);
  ctx.lineTo(204, 164);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(58, 200);
  ctx.lineTo(198, 56);
  ctx.stroke();
  return toTexture(c);
}

/** “平均水平”小标签。 */
export function avgTagTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = '#f7f1de';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 184);
  ctx.fillStyle = '#2b2b26';
  ctx.font = `700 72px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('平均水平', 256, 124);
  return toTexture(c);
}

/** 散纸：带横线和涂鸦文字行的白纸。 */
export function paperCardTexture(seed: number): CanvasTexture {
  const [c, ctx] = makeCanvas(256, 176);
  const rnd = mulberry32(seed);
  ctx.fillStyle = '#f2ecdc';
  ctx.fillRect(0, 0, 256, 176);
  ctx.strokeStyle = 'rgba(90,110,140,0.55)';
  ctx.lineWidth = 2;
  for (let y = 44; y < 170; y += 26) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(236, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60,60,60,0.6)';
  ctx.lineWidth = 3;
  for (let y = 36; y < 160; y += 26) {
    let x = 24;
    while (x < 220) {
      const len = 14 + rnd() * 40;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(Math.min(x + len, 232), y + (rnd() - 0.5) * 4);
      ctx.stroke();
      x += len + 10;
    }
  }
  return toTexture(c);
}

/** 红色 ✓（标签上的勾）。 */
export function checkTexture(): CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = '#d92b1f';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 66);
  ctx.lineTo(52, 96);
  ctx.lineTo(106, 30);
  ctx.stroke();
  return toTexture(c);
}
