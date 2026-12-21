import type { CSSProperties } from 'react';
import type { CropBox } from '@/config/site';

export type CardPose = [x: number, y: number, rotationDeg: number, scale: number, opacity: number];

export interface ViewportMetrics {
  W: number;
  H: number;
  isMobile: boolean;
  u: number;
  n: number;
  hfs: number;
  ic: number;
  pfs: number;
  sfs: number;
  mfs: number;
  camw: number;
  cw: number;
}

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const eOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

export const eInOut = (t: number) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const eBackOut = (t: number, overshoot = 1.15) => {
  const x = clamp(t, 0, 1);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
};

function createCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sampleX = (t: number) => ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
  const sampleY = (t: number) => ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;
  const sampleDX = (t: number) => (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;

  return (x: number) => {
    const cx = clamp(x, 0, 1);
    if (cx === 0 || cx === 1) return cx;
    let t = cx;
    for (let i = 0; i < 6; i++) {
      const dx = sampleDX(t);
      if (Math.abs(dx) < 1e-6) break;
      t = clamp(t - (sampleX(t) - cx) / dx, 0, 1);
    }
    return sampleY(t);
  };
}

export const eGlide = createCubicBezier(0.25, 0.75, 0.2, 1);

export function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

export function spriteStyle(url: string, box: CropBox): CSSProperties {
  const [x0, y0, x1, y1] = box;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const px = dx === 1 ? 0 : (x0 / (1 - dx)) * 100;
  const py = dy === 1 ? 0 : (y0 / (1 - dy)) * 100;
  return {
    backgroundImage: `url("${url}")`,
    backgroundSize: `${100 / dx}% ${100 / dy}%`,
    backgroundPosition: `${px}% ${py}%`,
    backgroundRepeat: 'no-repeat',
    aspectRatio: `${dx / dy}`,
  };
}

export function computeMetrics(W: number, H: number): ViewportMetrics {
  const isMobile = W < 820 && W < H * 1.1;
  const u = Math.min(W / 1440, H / 800);
  const n = isMobile ? clamp(W / 560, 0.76, 1) : clamp(W / 1440, 0.65, 1.25);
  const hfs = isMobile ? Math.min(W * 0.12, H * 0.09) : Math.min(W * 0.074, H * 0.135);
  const ic = hfs * 0.62;
  const pfs = isMobile ? clamp(W * 0.085, 26, 40) : clamp(Math.min(W * 0.0335, H * 0.062), 24, 56);
  const sfs = isMobile ? clamp(W * 0.088, 26, 44) : clamp(Math.min(W * 0.042, H * 0.078), 26, 68);
  const mfs = isMobile ? clamp(W * 0.105, 30, H * 0.075) : clamp(Math.min(W * 0.05, H * 0.1), 32, 84);
  const camw = isMobile ? Math.min(W * 0.58, H * 0.32) : Math.min(W * 0.19, H * 0.36);
  const cw = isMobile ? Math.min(W * 0.31, H * 0.21) : Math.min(W / 1440, H / 780) * 218;

  return { W, H, isMobile, u, n, hfs, ic, pfs, sfs, mfs, camw, cw };
}

/* ─── Card Pose Geometry ─── */
function cardStep(cw: number, R: number) {
  return 2 * Math.asin(Math.min(0.99, (1.05 * cw) / (2 * R)));
}

export function poseFan(i: number, m: ViewportMetrics): CardPose {
  const { W, H, cw, isMobile } = m;
  if (i >= 6) return [W * 0.5, H * 1.4, 0, 1, 0];
  if (isMobile) {
    const R = W * 1.35;
    const th = (i - 2.5) * cardStep(cw, R);
    const cx = W * 0.5;
    const cy = H * 0.86 + R;
    return [cx + R * Math.sin(th), cy - R * Math.cos(th) + cw * 0.2, (th * 180) / Math.PI, 1, 1];
  }
  const R = (1250 * W) / 1440;
  const th = (i - 2.5) * cardStep(cw, R);
  const cx = W * 0.55;
  const cy = H * 0.86 + R;
  return [cx + R * Math.sin(th) - W * 0.02, cy - R * Math.cos(th), (th * 180) / Math.PI, 1, 1];
}

const SCATTER_DESKTOP: ReadonlyArray<readonly [number, number, number]> = [
  [0.08, 0.46, -20],
  [0.2, 0.86, -12],
  [0.8, 0.84, 14],
  [0.38, 1.04, -8],
  [0.92, 0.42, 16],
  [0.62, 1.04, 9],
];

const SCATTER_MOBILE: ReadonlyArray<readonly [number, number, number]> = [
  [0.06, 0.6, -20],
  [0.45, 0.66, 12],
  [0.94, 0.6, 16],
  [0.22, 0.93, -14],
  [0.72, 0.96, 9],
  [0.5, 1.3, 0],
];

export function poseScatter(i: number, m: ViewportMetrics): CardPose {
  const { W, H, isMobile } = m;
  if (i >= 6) return [W * 0.5, H * 1.4, 0, 1, 0];
  const table = isMobile ? SCATTER_MOBILE : SCATTER_DESKTOP;
  const [fx, rawFy, rot] = table[i];
  const fy = H < 500 && rawFy < 0.1 ? rawFy + 0.08 : rawFy;
  return [W * fx, H * fy, rot, 1, 1];
}

export function posePile(i: number, m: ViewportMetrics): CardPose {
  const { W, H, cw } = m;
  const x = W * 0.5 + ((i % 3) - 1) * cw * 0.08;
  const y = H * 0.62 + (((i * 7) % 5) - 2) * cw * 0.04;
  const rot = (i % 2 === 0 ? 1 : -1) * (4 + i * 1.3);
  return [x, y, rot, 1, 1];
}

export function poseWheel(i: number, wheelProg: number, m: ViewportMetrics): CardPose {
  const { W, H, cw, isMobile } = m;
  const rotSlots = -3 * wheelProg;
  const slot = ((((i + rotSlots) % 12) + 12) % 12) - 5.5;
  const R = isMobile ? W * 1.2 : (900 * W) / 1440;
  const ang = slot * cardStep(cw, R);
  const angDeg = (ang * 180) / Math.PI;
  const cx = W * 0.5;
  const cy = (isMobile ? H * 0.76 : H * 0.82) + R;
  const op = Math.abs(angDeg) < 62 ? 1 : 0;
  return [cx + R * Math.sin(ang), cy - R * Math.cos(ang), angDeg, 1, op];
}

export function blendPose(a: CardPose, b: CardPose, t: number): CardPose {
  return [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
    lerp(a[3], b[3], t),
    lerp(a[4], b[4], t),
  ];
}

export function getTargetCardPose(i: number, p: number, m: ViewportMetrics): CardPose {
  if (p <= 0.004) return poseFan(i, m);
  if (p < 0.085) return blendPose(poseFan(i, m), poseScatter(i, m), eInOut((p - 0.004) / 0.081));
  if (p < 0.21) return poseScatter(i, m);
  if (p < 0.31) return blendPose(poseScatter(i, m), posePile(i, m), eInOut((p - 0.21) / 0.1));
  if (p < 0.41) return blendPose(posePile(i, m), poseWheel(i, 0, m), eGlide((p - 0.31) / 0.1));
  if (p < 0.57) return poseWheel(i, eInOut((p - 0.41) / 0.16), m);
  return poseWheel(i, 1, m);
}

/* ─── Paper Plane Flight ─── */
const PLANE_WAYPOINTS: ReadonlyArray<readonly [number, number, number]> = [
  [0.33, -3, 73],
  [0.45, 4, 71],
  [0.6, 13, 65],
  [0.7, 22, 55],
  [0.8, 31, 44],
  [0.87, 32.5, 47.5],
  [0.93, 26, 48],
  [1.0, 21.5, 45],
  [1.07, 22.5, 51.5],
  [1.15, 27, 52],
];

export function samplePlane(
  t: number,
  slot0X: number,
  slot0Y: number,
  W: number,
  H: number
): [number, number] {
  const pts: Array<[number, number, number]> = PLANE_WAYPOINTS.map(([wt, xp, yp]) => [
    wt,
    (xp / 100) * W,
    (yp / 100) * H,
  ]);
  pts.push([1.27, slot0X, slot0Y]);

  let seg = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    if (t >= pts[i][0]) seg = i;
  }
  const p1 = pts[seg];
  const p2 = pts[Math.min(pts.length - 1, seg + 1)];
  const p0 = pts[Math.max(0, seg - 1)];
  const p3 = pts[Math.min(pts.length - 1, seg + 2)];
  const u = clamp((t - p1[0]) / Math.max(1e-5, p2[0] - p1[0]), 0, 1);

  return [
    catmullRom(p0[1], p1[1], p2[1], p3[1], u),
    catmullRom(p0[2], p1[2], p2[2], p3[2], u),
  ];
}

export const CARD_RISE_START: ReadonlyArray<number> = (() => {
  const order = [5, 2, 0, 1, 3, 4];
  const times = [0.53, 0.6, 0.63, 0.7, 0.8, 0.86];
  const starts = new Array<number>(12).fill(0);
  order.forEach((cardIdx, idx) => {
    starts[cardIdx] = times[idx];
  });
  return starts;
})();
