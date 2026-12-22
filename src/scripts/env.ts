export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Runs `frame` on every animation frame, but only while `el` is on screen and the tab is visible. */
export function whileVisible(el: Element, frame: (dt: number, time: number) => void) {
  let raf = 0;
  let last = 0;
  let onScreen = false;
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt, now / 1000);
    raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    const run = onScreen && !document.hidden;
    if (run && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  }).observe(el);
  document.addEventListener("visibilitychange", sync);
}
