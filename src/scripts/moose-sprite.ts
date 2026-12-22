// A faceted moose in side view, drawn facing right on a 120-unit grid with its hooves at y = 0.
type Pt = [number, number];

const BODY: Pt[] = [[6, -52], [16, -60], [40, -60], [56, -70], [70, -68], [78, -54], [74, -36], [58, -30], [24, -32], [10, -38]];
const HEAD: Pt[] = [[64, -66], [80, -76], [90, -78], [112, -62], [114, -54], [106, -50], [92, -56], [80, -46]];
const DEWLAP: Pt[] = [[86, -56], [90, -42], [80, -50]];
const EAR: Pt[] = [[80, -76], [72, -84], [84, -82]];
const ANTLER: Pt[] = [[86, -77], [78, -88], [64, -90], [56, -100], [66, -98], [64, -110], [74, -101], [77, -114], [84, -102], [92, -114], [94, -100], [106, -106], [101, -93], [94, -86], [91, -77]];
const TAIL: Pt[] = [[8, -54], [2, -46], [10, -44]];
const LEGS = [
  { x: 16, phase: 0 },
  { x: 24, phase: Math.PI },
  { x: 60, phase: Math.PI * 0.55 },
  { x: 68, phase: Math.PI * 1.55 },
];

const poly = (ctx: CanvasRenderingContext2D, pts: Pt[]) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
};

/** `stride` is the running phase in radians; `air` tucks the legs for a jump (0 to 1). */
export function drawMoose(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, stride: number, air: number, coat: string, antler: string) {
  const bob = Math.abs(Math.sin(stride)) * 3 * (1 - air);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 120, size / 120);
  ctx.strokeStyle = ctx.fillStyle = coat;
  ctx.lineJoin = "miter";
  ctx.lineCap = "butt";
  for (const { x: lx, phase } of LEGS) {
    const swing = Math.sin(stride + phase);
    const lift = Math.max(0, Math.cos(stride + phase)) * 9 * (1 - air);
    const front = lx > 40 ? 1 : -1;
    const knee: Pt = [lx + swing * 7 * (1 - air) + front * 9 * air, -17 - lift * 0.4 - air * 5];
    const hoof: Pt = [lx + swing * 14 * (1 - air) + front * 20 * air, -lift - air * 9];
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(lx, -38 - bob);
    ctx.lineTo(...knee);
    ctx.stroke();
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(...knee);
    ctx.lineTo(...hoof);
    ctx.stroke();
  }
  ctx.translate(0, -bob);
  for (const part of [TAIL, BODY, HEAD, DEWLAP, EAR]) poly(ctx, part);
  ctx.fillStyle = antler;
  poly(ctx, ANTLER);
  ctx.restore();
}
