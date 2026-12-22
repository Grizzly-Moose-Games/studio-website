import { calm, clamp, lerp } from "./env";

// Colour fills the crew from left to right as the strip scrolls up the screen, and drains as it scrolls back down.
// With reduced motion the script leaves it alone, and it stays in full colour.
if (!calm)
  for (const el of document.querySelectorAll<HTMLElement>("[data-cut]")) {
    let target = 0;
    let raf = 0;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const start = innerHeight * 0.88; // where the top edge is when the colour sets off
      const end = innerHeight * 0.56 - r.height / 2; // and when it arrives: the strip is mid-screen
      target = clamp((start - r.top) / (start - end), 0, 1) * 100;
    };
    const show = (cut: number) => {
      el.style.setProperty("--cut", `${cut}%`);
      el.classList.toggle("is-cutting", cut > 0 && cut < 100);
    };
    measure();
    let now = target;
    show(now);

    const step = () => {
      now = lerp(now, target, 0.18);
      if (Math.abs(now - target) < 0.1) now = target;
      show(now);
      raf = now === target ? 0 : requestAnimationFrame(step);
    };
    const follow = () => {
      measure();
      if (!raf && now !== target) raf = requestAnimationFrame(step);
    };
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
  }
