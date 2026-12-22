import { calm, clamp } from "./env";

// The moose watches the cursor and blinks now and then.
for (const svg of document.querySelectorAll<SVGSVGElement>("[data-moose]")) {
  const eye = svg.querySelector<SVGCircleElement>(".moose-eye")!;
  addEventListener(
    "pointermove",
    (e) => {
      const r = eye.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const reach = clamp(d / 60, 0, 1) * 5;
      svg.style.setProperty("--eye-x", `${(dx / d) * reach}px`);
      svg.style.setProperty("--eye-y", `${(dy / d) * reach}px`);
    },
    { passive: true },
  );
  const blink = () => {
    svg.style.setProperty("--lid", "0.08");
    setTimeout(() => svg.style.setProperty("--lid", "1"), 130);
  };
  svg.addEventListener("pointerdown", () => {
    blink();
    if (!calm) svg.animate([{ rotate: "0deg" }, { rotate: "-3deg" }, { rotate: "2deg" }, { rotate: "0deg" }], { duration: 420, easing: "ease-out" });
  });
  if (!calm) {
    const loop = () => {
      blink();
      setTimeout(loop, 2600 + Math.random() * 4200);
    };
    setTimeout(loop, 2000);
  }
}
