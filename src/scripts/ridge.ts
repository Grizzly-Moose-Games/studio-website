import { calm, clamp, lerp, whileVisible } from "./env";
import { drawMoose } from "./moose-sprite";

// The studio's mountains and spruce, recut as flat facets. Layers slide apart with the cursor and scroll.
const LAYERS = [
  { color: "#d3e0dc", base: 0.62, rough: 0.17, step: 150, shift: 6, tree: 0 },
  { color: "#adc5bd", base: 0.69, rough: 0.13, step: 120, shift: 14, tree: 0 },
  { color: "#6f9689", base: 0.77, rough: 0.08, step: 90, shift: 26, tree: 0.09 },
  { color: "#2f5b4e", base: 0.84, rough: 0.05, step: 110, shift: 44, tree: 0.17 },
  { color: "#0a1311", base: 0.93, rough: 0.025, step: 150, shift: 70, tree: 0 },
];
const PAD = 90;
const TREETOPS = 0.56; // the highest the dark spruce reach, as a fraction of the scenery's height
const SUN = "#d9bf93";

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const canvas = document.querySelector<HTMLCanvasElement>("[data-ridge]");
if (canvas) {
  const ctx = canvas.getContext("2d")!;
  let w = 0;
  let h = 0;
  let land = 0; // height of the scenery, which shrinks towards the bottom to stay clear of the text
  const text = document.querySelector<HTMLElement>("[data-ridge-text]")!;
  let ridges: { pts: [number, number][]; trees: [number, number][] }[] = [];
  let flakes: { x: number; y: number; z: number; s: number }[] = [];
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let walk = 0;

  const heightAt = (pts: [number, number][], x: number) => {
    const i = clamp(pts.findIndex((p) => p[0] > x), 1, pts.length - 1);
    const [a, b] = [pts[i - 1], pts[i]];
    return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1));
  };

  const build = () => {
    const textEnd = text.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 20;
    land = h * clamp((1 - textEnd / h) / (1 - TREETOPS), 0.5, 1);
    const scale = clamp(w / 1300, 0.55, 1.2);
    ridges = LAYERS.map((l, n) => {
      const r = seeded(90 + n * 17);
      const pts: [number, number][] = [];
      let up = true;
      for (let x = -PAD; x < w + PAD * 2; x += l.step * scale * (0.5 + r() * 0.7)) {
        pts.push([x, land * (l.base + (up ? -1 : 0.55) * l.rough * (0.35 + r() * 0.75))]);
        up = !up;
      }
      const trees: [number, number][] = [];
      if (l.tree) for (let x = -PAD; x < w + PAD; x += land * l.tree * (0.28 + r() * 0.75)) trees.push([x, land * l.tree * (0.6 + r() * 0.7)]);
      return { pts, trees };
    });
    const r = seeded(7);
    flakes = Array.from({ length: Math.round(w / 9) }, () => ({ x: r() * w, y: r() * h, z: 0.35 + r() * 0.65, s: 1.5 + r() * 2.5 }));
  };

  const frame = (dt: number, t: number) => {
    look.x = lerp(look.x, look.tx, 1 - Math.exp(-dt * 4));
    look.y = lerp(look.y, look.ty, 1 - Math.exp(-dt * 4));
    const scrolled = calm ? 0 : clamp(scrollY / h, 0, 1);
    ctx.clearRect(0, 0, w, h);

    // Half a sun, cut on the same line as the logo. Phones have no clear sky to put it in
    if (w >= 700) {
      ctx.fillStyle = SUN;
      ctx.beginPath();
      ctx.arc(w * 0.78 - look.x * 3, h - land * 0.5 + scrolled * h * 0.16, Math.min(w * 0.16, land * 0.3), Math.PI / 2, Math.PI * 1.5);
      ctx.fill();
    }

    LAYERS.forEach((l, n) => {
      const { pts, trees } = ridges[n];
      const dx = -look.x * l.shift;
      const dy = h - land - look.y * l.shift * 0.14 + scrolled * h * 0.22 * (1 - n / (LAYERS.length - 1));
      ctx.save();
      ctx.translate(dx, dy);
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.moveTo(-PAD, land + PAD);
      for (const p of pts) ctx.lineTo(...p);
      ctx.lineTo(w + PAD * 2, land + PAD);
      ctx.fill();
      for (const [x, size] of trees) {
        const y = heightAt(pts, x) + size * 0.12;
        for (let i = 0; i < 4; i++) {
          const half = size * (0.21 - i * 0.04);
          const foot = y - size * (0.08 + i * 0.2);
          ctx.beginPath();
          ctx.moveTo(x - half, foot);
          ctx.lineTo(x, foot - size * 0.34);
          ctx.lineTo(x + half, foot);
          ctx.fill();
        }
      }
      if (n === LAYERS.length - 1) {
        const size = clamp(h * 0.13, 62, 110);
        const x = ((walk + w * 0.3) % (w + size * 3)) - size * 1.5;
        drawMoose(ctx, x, heightAt(pts, x + size * 0.36) + 3, size, walk * 0.085 * (90 / size), 0, l.color, l.color);
      }
      ctx.restore();
      if (n >= 1 && n <= 3) {
        ctx.fillStyle = "#ffffff";
        flakes.forEach((f, i) => {
          if (i % 3 !== n - 1) return;
          const y = (f.y + t * 42 * f.z) % h;
          const x = (((f.x + Math.sin(t * 0.6 + i) * 16 + t * 14 * f.z - look.x * 40 * f.z) % w) + w) % w;
          ctx.fillRect(x, y, f.s * f.z * 1.4, f.s * f.z * 1.4);
        });
      }
    });
    walk += dt * 26;
  };

  const watch = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    frame(0, 0);
  });
  watch.observe(canvas);
  watch.observe(text);
  if (!calm) {
    addEventListener(
      "pointermove",
      (e) => {
        look.tx = (e.clientX / innerWidth) * 2 - 1;
        look.ty = (e.clientY / innerHeight) * 2 - 1;
      },
      { passive: true },
    );
    whileVisible(canvas, frame);
  }
}
