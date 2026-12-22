import { calm, lerp, whileVisible } from "./env";
import { scenes } from "./scenes";

const VERTEX = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";
const ZOOM = 1.04; // a little spare art around the edges for the parallax to move into
const MAX_PIXELS = 2_600_000;
const JELLIES = [0.06, 0.26, 0.87]; // horizontal centres, matching the wobble areas in the shader

function compile(gl: WebGLRenderingContext, fragment: string) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader failed");
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
  return program;
}

/** Resizing or rotating mid-load makes the browser swap to another image size, which cancels the decode: try again. */
async function decoded(img: HTMLImageElement, tries = 5): Promise<void> {
  try {
    await img.decode();
  } catch (e) {
    if (tries <= 1) throw e;
    await new Promise((r) => setTimeout(r, 300));
    return decoded(img, tries - 1);
  }
}

/** Draws the artwork through a shader. Without WebGL, or with reduced motion, the plain image stays. */
class LivingArt extends HTMLElement {
  connectedCallback() {
    if (calm) return;
    const img = this.querySelector("img");
    if (img) decoded(img).then(() => this.start(img)).catch((e) => console.warn("Showing the still artwork instead:", e));
  }

  private start(img: HTMLImageElement) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) return;
    const program = compile(gl, scenes[this.dataset.scene!]);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uni = { res: u("uRes"), time: u("uTime"), look: u("uLook"), ptr: u("uPtr"), wave: u("uWave"), jig: u("uJig") };
    const aspect = img.naturalWidth / img.naturalHeight;
    const focus = this.dataset.focus!.split(",").map((n) => Number(n) / 100);
    gl.uniform1f(u("uImg"), aspect);
    gl.uniform2f(u("uFocus"), focus[0], focus[1]);
    gl.uniform1f(u("uZoom"), ZOOM);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = this;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uni.res, canvas.width, canvas.height);
    };
    new ResizeObserver(resize).observe(this);
    resize();

    // Screen position -> artwork position, the same mapping as cover() in the shader
    const toArt = (x: number, y: number) => {
      const r = this.getBoundingClientRect();
      const ca = r.width / r.height;
      const k = [(ca > aspect ? 1 : ca / aspect) / ZOOM, (ca > aspect ? aspect / ca : 1) / ZOOM];
      const s = [(x - r.left) / r.width, (y - r.top) / r.height];
      return [(1 - k[0]) * focus[0] + s[0] * k[0], (1 - k[1]) * focus[1] + s[1] * k[1]];
    };

    const pointer = { x: 0.5, y: 0.5, lookX: 0, lookY: 0, inside: 0, seen: false };
    const smooth = { x: 0.5, y: 0.5, lookX: 0, lookY: 0, inside: 0 };
    const waves = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    const jig = JELLIES.map(() => ({ at: 0, speed: 0 }));
    let next = 0;
    const burst = (x: number, y: number, strength = 1) => {
      waves[next] = [x, y, 0, strength];
      next = (next + 1) % waves.length;
    };
    const nearestJelly = (x: number) => {
      const i = JELLIES.reduce((best, c, j) => (Math.abs(c - x) < Math.abs(JELLIES[best] - x) ? j : best), 0);
      return Math.abs(JELLIES[i] - x) < 0.17 ? jig[i] : null;
    };

    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const r = this.getBoundingClientRect();
        const [x, y] = toArt(e.clientX, e.clientY);
        const inside = e.clientY > r.top && e.clientY < r.bottom;
        if (inside && pointer.inside) {
          const jelly = nearestJelly(x);
          if (jelly) jelly.speed += (x - pointer.x) * 60;
        }
        Object.assign(pointer, { x, y, seen: true, inside: inside ? 1 : 0 });
        pointer.lookX = (e.clientX / innerWidth) * 2 - 1;
        pointer.lookY = (e.clientY / innerHeight) * 2 - 1;
      },
      { passive: true },
    );
    this.addEventListener("pointerdown", (e) => {
      const [x, y] = toArt(e.clientX, e.clientY);
      burst(x, y);
      const jelly = nearestJelly(x);
      if (jelly) jelly.speed += x < 0.5 ? 9 : -9;
    });

    canvas.addEventListener("webglcontextlost", () => canvas.remove());
    let live = false;
    const started = performance.now() / 1000;
    whileVisible(this, (dt, now) => {
      const t = now - started;
      if (!pointer.seen) {
        // No mouse yet, or a touch screen: drift gently so the depth still shows
        pointer.lookX = Math.sin(t * 0.35) * 0.7;
        pointer.lookY = Math.sin(t * 0.27 + 1) * 0.5;
      }
      const ease = 1 - Math.exp(-dt * 5);
      for (const k of ["x", "y", "lookX", "lookY", "inside"] as const) smooth[k] = lerp(smooth[k], pointer[k], ease);
      for (const w of waves) if (w[3] > 0 && (w[2] += dt) > 3) w[3] = 0;
      for (const j of jig) {
        j.speed += (-j.at * 190 - j.speed * 5) * dt;
        j.at += j.speed * dt;
        j.at = Math.max(-1, Math.min(1, j.at));
      }
      gl.uniform1f(uni.time, t);
      gl.uniform2f(uni.look, smooth.lookX, smooth.lookY);
      gl.uniform3f(uni.ptr, smooth.x, smooth.y, smooth.inside);
      gl.uniform4fv(uni.wave, waves.flat());
      gl.uniform3f(uni.jig, jig[0].at, jig[1].at, jig[2].at);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!live) {
        live = true;
        this.append(canvas);
        requestAnimationFrame(() => this.classList.add("is-live"));
        // The first shockwave comes from the glowing arm, and hints that the art responds
        if (this.dataset.scene === "biorogue") setTimeout(() => burst(0.402, 0.655, 1.2), 900);
      }
    });
  }
}

customElements.define("living-art", LivingArt);
