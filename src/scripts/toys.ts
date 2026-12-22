import { calm, clamp, lerp, whileVisible } from "./env";
import { drawMoose } from "./moose-sprite";

// The studio's own colours: paper, spruce, fern and antler
const SNOW = "#edf2f0";
const PAPER = "#f0eee6";
const SPRUCE = "#2e5a3c";
const FERN = "#7fa67a";
const ANTLER = "#d9bf93";
const BARK = "#4a3526";
const NIGHT = "#0a1311";
const SLIME = "#9bd86a";

interface Pointer {
  x: number;
  y: number;
  inside: boolean;
}
interface Toy {
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, t: number): void;
  /** Called with a position for mouse and touch, and without one for the keyboard. */
  press(w: number, h: number, at?: Pointer): void;
  move?(at: Pointer, from: Pointer, w: number, h: number): void;
}
type Say = (text: string) => void;

const triangle = (ctx: CanvasRenderingContext2D, x: number, base: number, w: number, h: number) => {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, base);
  ctx.lineTo(x, base - h);
  ctx.lineTo(x + w / 2, base);
  ctx.fill();
};
const spruce = (ctx: CanvasRenderingContext2D, x: number, base: number, h: number) => {
  for (let i = 0; i < 3; i++) triangle(ctx, x, base - h * 0.1 - h * 0.25 * i, h * (0.46 - i * 0.1), h * 0.42);
  ctx.fillRect(x - h * 0.03, base - h * 0.12, h * 0.06, h * 0.12);
};

// ---------- Game development: run, moose, run ----------
function runner(say: Say): Toy {
  const SPEED = 250;
  let y = 0;
  let vy = 0;
  let stride = 0;
  let travel = 0;
  let logs: { x: number; h: number; done: boolean }[] = [];
  let score = 0;
  let stumble = 0;
  let manualFor = 0; // the moose plays by itself until someone takes over
  const jump = () => {
    if (y === 0) vy = 640;
  };
  return {
    press() {
      if (manualFor <= 0) {
        score = 0;
        say("Go! 0 logs cleared");
      }
      manualFor = 9;
      jump();
    },
    draw(ctx, w, h, dt, t) {
      const ground = h * 0.8;
      const size = clamp(h * 0.34, 84, 120);
      const mooseX = w * 0.16;
      const speed = SPEED * (stumble > 0 ? 0.35 : 1);
      manualFor -= dt;
      stumble -= dt;
      travel += speed * dt;
      stride += dt * (stumble > 0 ? 5 : 13);
      vy -= 1750 * dt;
      y = Math.max(0, y + vy * dt);
      if (y === 0) vy = 0;

      const lastX = logs.length ? logs[logs.length - 1].x : 0;
      if (lastX < w - 330 - 90 * Math.sin(t * 1.7)) logs.push({ x: w + 40, h: 22 + Math.random() * 16, done: false });
      logs = logs.filter((l) => l.x > -60);
      for (const l of logs) {
        l.x -= speed * dt;
        const front = l.x - (mooseX + size * 0.62);
        if (manualFor <= 0 && front > 0 && front < 62) jump();
        if (!l.done && l.x < mooseX + size * 0.55 && l.x > mooseX + size * 0.05 && y < l.h * 0.7) {
          l.done = true;
          stumble = 0.5;
          if (manualFor > 0) {
            say(score ? `Tripped after ${score}. Try again` : "Tripped. Try again");
            score = 0;
          }
        } else if (!l.done && l.x < mooseX) {
          l.done = true;
          score++;
          if (manualFor > 0) say(`${score} ${score === 1 ? "log" : "logs"} cleared`);
        }
      }

      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      // Half a sun, cut on the same line as the logo
      ctx.fillStyle = "#ead9b8";
      ctx.beginPath();
      ctx.arc(w * 0.74, ground * 0.62, h * 0.32, Math.PI / 2, Math.PI * 1.5);
      ctx.fill();
      const layer = (color: string, rate: number, gap: number, draw: (x: number, i: number) => void) => {
        ctx.fillStyle = color;
        const shift = travel * rate;
        for (let i = Math.floor(shift / gap) - 1; i * gap - shift < w + gap; i++) draw(i * gap - shift, i);
      };
      layer("#c6d4cd", 0.06, 210, (x, i) => triangle(ctx, x, ground, 380, h * (0.4 + 0.18 * Math.abs(Math.sin(i * 2.4)))));
      layer("#a7c0a2", 0.2, 74, (x, i) => spruce(ctx, x + 22 * Math.sin(i * 5.1), ground, h * (0.24 + 0.12 * Math.abs(Math.sin(i * 3.7)))));
      layer(FERN, 0.45, 150, (x, i) => spruce(ctx, x + 40 * Math.sin(i * 7.3), ground, h * (0.34 + 0.16 * Math.abs(Math.sin(i * 1.9)))));
      ctx.fillStyle = SPRUCE;
      ctx.fillRect(0, ground, w, h - ground);
      layer("#447753", 1, 96, (x, i) => ctx.fillRect(x, ground + 14 + 12 * Math.abs(Math.sin(i * 4.2)), 44, 4));

      for (const l of logs) {
        ctx.fillStyle = BARK;
        ctx.fillRect(l.x - 13, ground - l.h, 26, l.h);
        ctx.fillStyle = ANTLER;
        ctx.fillRect(l.x - 13, ground - l.h, 26, 6);
      }
      ctx.save();
      if (stumble > 0) ctx.globalAlpha = Math.sin(t * 50) > 0 ? 1 : 0.35;
      drawMoose(ctx, mooseX, ground - y, size, stride, clamp(y / 40, 0, 1), BARK, "#a8854f");
      ctx.restore();
    },
  };
}

// ---------- Music: strings you can sweep ----------
function strings(say: Say): Toy {
  const NOTES = [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392, 440, 523.25, 587.33]; // D minor pentatonic
  const amp = NOTES.map(() => 0);
  const age = NOTES.map(() => 0);
  const grab = NOTES.map(() => 0.5);
  let audio: AudioContext | null = null;
  let out: AudioNode;
  let nextIdle = 0.6;
  let idleAt = 0;
  let touched = -99;
  let clock = 0;

  const unlock = () => {
    if (audio) return void audio.resume();
    audio = new AudioContext();
    const limiter = audio.createDynamicsCompressor();
    const echo = audio.createDelay(1);
    const feedback = audio.createGain();
    echo.delayTime.value = 0.29;
    feedback.gain.value = 0.3;
    limiter.connect(audio.destination);
    limiter.connect(echo).connect(feedback).connect(echo);
    feedback.connect(audio.destination);
    out = limiter;
    say("Sound on");
  };
  const pluck = (i: number, strength: number, sound: boolean, delay = 0) => {
    amp[i] = Math.max(amp[i], strength);
    age[i] = -delay;
    if (!audio || !sound) return;
    const at = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const tone = audio.createBiquadFilter();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.value = NOTES[i];
    tone.type = "lowpass";
    tone.frequency.setValueAtTime(3200, at);
    tone.frequency.exponentialRampToValueAtTime(420, at + 0.7);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.09 + strength * 0.1, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.7);
    osc.connect(tone).connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + 1.8);
  };
  const xOf = (i: number, w: number) => w * (0.1 + (0.8 * i) / (NOTES.length - 1));

  return {
    press(w, h, at) {
      unlock();
      touched = clock;
      if (!at) return void [0, 3, 5, 7, 9].forEach((n, k) => pluck(n, 1, true, k * 0.06));
      const i = NOTES.reduce((b, _, j) => (Math.abs(xOf(j, w) - at.x) < Math.abs(xOf(b, w) - at.x) ? j : b), 0);
      grab[i] = at.y / h;
      pluck(i, 1, true);
    },
    move(at, from, w, h) {
      if (!from.inside) return;
      touched = clock;
      const strength = clamp(Math.abs(at.x - from.x) / 26, 0.35, 1);
      NOTES.forEach((_, i) => {
        const x = xOf(i, w);
        if (at.x > x === from.x > x) return;
        grab[i] = at.y / h;
        pluck(i, strength, true);
      });
    },
    draw(ctx, w, h, dt, t) {
      clock = t;
      // Nobody playing: a silent ripple runs along the strings
      if (t - touched > 5 && t > nextIdle) {
        grab[idleAt] = 0.5;
        pluck(idleAt, 0.45, false);
        idleAt = (idleAt + 1) % NOTES.length;
        nextIdle = t + (idleAt ? 0.13 : 2.4);
      }
      ctx.fillStyle = SPRUCE;
      ctx.fillRect(0, 0, w, h);
      NOTES.forEach((_, i) => {
        const x = xOf(i, w);
        const inset = h * (0.07 + 0.017 * i);
        const top = inset;
        const bottom = h - inset;
        age[i] += dt;
        const a = age[i] < 0 ? 0 : amp[i] * Math.exp(-age[i] * 2.3);
        const swing = Math.sin(age[i] * (34 + i * 3.5)) * a * w * 0.032;
        const peak = lerp(top, bottom, clamp(lerp(grab[i], 0.5, clamp(age[i] * 5, 0, 1)), 0.15, 0.85));
        ctx.lineWidth = lerp(9, 2.5, i / (NOTES.length - 1));
        const glow = clamp(a * 1.6, 0, 1); // antler at rest, white when plucked
        ctx.strokeStyle = ctx.fillStyle = `rgb(${lerp(217, 255, glow)} ${lerp(191, 255, glow)} ${lerp(147, 250, glow)})`;
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.quadraticCurveTo(x + swing * 2, peak, x, bottom);
        ctx.stroke();
        ctx.fillRect(x - 9, top - 6, 18, 6);
        ctx.fillRect(x - 9, bottom, 18, 6);
      });
    },
  };
}

// ---------- Consulting: there is always a way through ----------
function maze(say: Say): Toy {
  let cols = 0;
  let rows = 0;
  let size = 0; // of one cell
  let left = 0;
  let top = 0;
  let built = "";
  let doors: number[][] = []; // for each cell, the neighbours it opens on to
  let hedges: HTMLCanvasElement;
  let ahead: number[] = [];
  let trail: [number, number][] = [];
  let here = 0;
  let goal = 0;
  let at: [number, number] = [0, 0];
  let facing = 1;
  let turn = 1;
  let stride = 0;
  let steps = 0;
  let cheer = 9; // seconds since the last arrival
  let asked = false;
  let hover = -1;

  const centre = (c: number): [number, number] => [left + ((c % cols) + 0.5) * size, top + (Math.floor(c / cols) + 0.5) * size];
  const around = (c: number) => {
    const x = c % cols;
    return [x > 0 ? c - 1 : -1, x < cols - 1 ? c + 1 : -1, c - cols, c + cols].filter((n) => n >= 0 && n < cols * rows);
  };
  const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
  const cellAt = (p: Pointer) => clamp(Math.floor((p.y - top) / size), 0, rows - 1) * cols + clamp(Math.floor((p.x - left) / size), 0, cols - 1);

  const route = (from: number, to: number) => {
    const back = new Map([[from, from]]);
    for (const queue = [from]; queue.length && !back.has(to); ) {
      const c = queue.shift()!;
      for (const n of doors[c]) if (!back.has(n)) back.set(n, c) && queue.push(n);
    }
    const path = [to];
    while (path[0] !== from) path.unshift(back.get(path[0])!);
    return path;
  };

  const build = (w: number, h: number) => {
    rows = h < 300 ? 5 : 6;
    size = h / (rows + 0.35);
    cols = Math.floor(w / size - 0.35);
    left = (w - cols * size) / 2;
    top = (h - rows * size) / 2;
    // Carve one winding path through every cell, then open most dead ends so there are several ways round
    doors = Array.from({ length: cols * rows }, () => []);
    const join = (a: number, b: number) => (doors[a].push(b), doors[b].push(a));
    const seen = new Set([0]);
    for (const stack = [0]; stack.length; ) {
      const c = stack[stack.length - 1];
      const next = around(c).filter((n) => !seen.has(n));
      if (!next.length) stack.pop();
      else {
        const n = pick(next);
        seen.add(n);
        join(c, n);
        stack.push(n);
      }
    }
    doors.forEach((d, c) => {
      if (d.length === 1 && Math.random() < 0.7) join(c, pick(around(c).filter((n) => !d.includes(n))));
    });

    // The hedges never move, so they are drawn once
    const dpr = Math.min(devicePixelRatio, 2);
    hedges = document.createElement("canvas");
    hedges.width = Math.round(w * dpr);
    hedges.height = Math.round(h * dpr);
    const ctx = hedges.getContext("2d")!;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#e4d3ae";
    ctx.fillRect(0, 0, w, h);
    const thick = size * 0.24;
    const walls: [number, number, number, number][] = [
      [0, 0, w, top + thick / 2],
      [0, h - top - thick / 2, w, top + thick / 2],
      [0, 0, left + thick / 2, h],
      [w - left - thick / 2, 0, left + thick / 2, h],
    ];
    for (let c = 0; c < cols * rows; c++) {
      const x = left + (c % cols) * size;
      const y = top + Math.floor(c / cols) * size;
      if (c % cols < cols - 1 && !doors[c].includes(c + 1)) walls.push([x + size - thick / 2, y - thick / 2, thick, size + thick]);
      if (c + cols < cols * rows && !doors[c].includes(c + cols)) walls.push([x - thick / 2, y + size - thick / 2, size + thick, thick]);
    }
    ctx.fillStyle = "#c4ad7f";
    for (const [x, y, a, b] of walls) ctx.fillRect(x, y + thick * 0.45, a, b);
    ctx.fillStyle = SPRUCE;
    for (const [x, y, a, b] of walls) ctx.fillRect(x, y, a, b);
    ctx.fillStyle = "#447753";
    for (const [x, y, a, b] of walls)
      for (let n = 0; n < (a * b) / 70; n++) triangle(ctx, x + 3 + Math.random() * Math.max(0, a - 6), y + 5 + Math.random() * Math.max(0, b - 6), 5, 4);

    here = goal = Math.floor(rows / 2) * cols + 1;
    at = centre(here);
    ahead = [];
    trail = [];
    cheer = 2.4;
    asked = false;
  };

  const send = (to: number) => {
    // Already between two cells: finish that step first
    const from = ahead[0] ?? here;
    const path = route(from, to);
    ahead = ahead.length ? path : path.slice(1);
    steps = path.length - 1;
    trail = [[...at]];
    goal = to;
  };
  const dots = (ctx: CanvasRenderingContext2D, cells: number[], color: string) => {
    ctx.fillStyle = color;
    for (const c of cells) {
      const [x, y] = centre(c);
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
  };

  return {
    press(_w, _h, p) {
      if (!doors.length) return;
      const far = doors.map((_, c) => c).filter((c) => route(here, c).length > cols * 0.7);
      send(p ? cellAt(p) : pick(far));
      asked = true;
      say(steps ? "Finding a way through…" : "Already there");
    },
    move(p) {
      hover = p.inside ? cellAt(p) : -1;
    },
    draw(ctx, w, h, dt) {
      if (built !== `${w}x${h}`) {
        built = `${w}x${h}`;
        build(w, h);
      }
      cheer += dt;
      // Left alone, the moose sets itself a new destination
      if (!ahead.length && cheer > 3) send(pick(doors.map((_, c) => c).filter((c) => route(here, c).length > cols * 0.6)));

      let reach = size * 4.6 * dt;
      while (ahead.length && reach > 0) {
        const [x, y] = centre(ahead[0]);
        const gap = Math.hypot(x - at[0], y - at[1]);
        if (Math.abs(x - at[0]) > 1) facing = Math.sign(x - at[0]);
        const go = Math.min(gap, reach);
        if (gap > 0) at = [at[0] + ((x - at[0]) / gap) * go, at[1] + ((y - at[1]) / gap) * go];
        reach -= go;
        stride += go * 0.2;
        if (go < gap) break;
        here = ahead.shift()!;
        trail.push([x, y]);
        if (ahead.length) continue;
        cheer = 0;
        if (asked) say(`Found it in ${steps} ${steps === 1 ? "step" : "steps"}`);
        asked = false;
      }
      turn = lerp(turn, facing, 1 - Math.exp(-dt * 16));

      ctx.drawImage(hedges, 0, 0, w, h);
      if (trail.length) {
        ctx.strokeStyle = "#bf9f64";
        ctx.lineWidth = 5;
        ctx.lineJoin = "miter";
        ctx.beginPath();
        for (const p of trail) ctx.lineTo(...p);
        ctx.lineTo(...at);
        ctx.stroke();
      }
      if (hover >= 0 && hover !== goal) dots(ctx, route(ahead[0] ?? here, hover).slice(1), "#a98a52");
      dots(ctx, ahead.slice(0, -1), NIGHT);

      // A flag on the destination, and a ring when the moose gets there
      const [gx, gy] = centre(goal);
      if (ahead.length) {
        ctx.fillStyle = NIGHT;
        ctx.fillRect(gx - 2, gy - size * 0.34, 4, size * 0.62);
        ctx.fillStyle = "#c23b3b";
        ctx.beginPath();
        ctx.moveTo(gx + 2, gy - size * 0.34);
        ctx.lineTo(gx + size * 0.34, gy - size * 0.2);
        ctx.lineTo(gx + 2, gy - size * 0.06);
        ctx.fill();
      } else if (cheer < 0.7) {
        const r = size * (0.3 + cheer * 1.1);
        ctx.strokeStyle = SNOW;
        ctx.globalAlpha = 1 - cheer / 0.7;
        ctx.lineWidth = 5;
        ctx.strokeRect(gx - r, gy - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }

      const tall = size * 0.92;
      const hop = cheer < 0.5 ? Math.abs(Math.sin(cheer * 12.6)) * size * 0.16 : 0;
      ctx.translate(at[0], at[1] + size * 0.34 - hop);
      ctx.scale(Math.abs(turn) < 0.08 ? 0.08 : turn, 1);
      drawMoose(ctx, -tall * 0.48, 0, tall, stride, 0, BARK, "#8d6a37");
    },
  };
}

// ---------- Testing and QA: squash them ----------
function bugs(say: Say): Toy {
  const COUNT = 7;
  type Bug = { x: number; y: number; a: number; turn: number; size: number; leg: number; dead: number };
  let list: Bug[] = [];
  let cursor: Pointer = { x: 0, y: 0, inside: false };
  let clearFor = 0;
  let fixed = 0;
  const spawn = (w: number, h: number) => {
    list = Array.from({ length: COUNT }, (_, i) => ({
      x: w * (0.12 + (0.76 * i) / (COUNT - 1)),
      y: h * (0.25 + 0.5 * Math.random()),
      a: Math.random() * 6.28,
      turn: 0,
      size: 12 + Math.random() * 7,
      leg: Math.random() * 6,
      dead: 0,
    }));
    fixed = 0;
  };
  const squash = (b: Bug) => {
    b.dead = 1e-3;
    fixed++;
    if (fixed === COUNT) {
      clearFor = 3.2;
      say("All clear. Ship it!");
    } else say(`${fixed} of ${COUNT} bugs fixed`);
  };
  return {
    press(_w, _h, at) {
      const alive = list.filter((b) => !b.dead);
      if (!at) return void (alive[0] && squash(alive[0]));
      cursor = at;
      const hit = alive.map((b) => ({ b, d: Math.hypot(b.x - at.x, b.y - at.y) })).sort((p, q) => p.d - q.d)[0];
      if (hit && hit.d < 38) squash(hit.b);
    },
    move(at) {
      cursor = at;
    },
    draw(ctx, w, h, dt, t) {
      if (!list.length) spawn(w, h);
      if (clearFor > 0 && (clearFor -= dt) <= 0) {
        spawn(w, h);
        say("New build, new bugs");
      }
      ctx.fillStyle = NIGHT;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#17281f";
      for (let x = (w % 40) / 2; x < w; x += 40) for (let y = (h % 40) / 2; y < h; y += 40) ctx.fillRect(x - 1.5, y - 1.5, 3, 3);

      for (const b of [...list].sort((p, q) => q.dead - p.dead)) {
        ctx.save();
        if (b.dead) {
          b.dead += dt;
          const s = clamp(b.dead * 9, 0, 1);
          ctx.translate(b.x, b.y);
          ctx.rotate(b.a);
          ctx.globalAlpha = clamp(2.4 - b.dead, 0.28, 1);
          ctx.fillStyle = SLIME;
          for (let i = 0; i < 9; i++) {
            ctx.rotate(0.7);
            triangle(ctx, 0, 0, b.size * 0.9, -b.size * s * (1.3 + 0.9 * Math.abs(Math.sin(i * 2.7 + b.size))));
          }
          ctx.restore();
          continue;
        }
        b.turn = clamp(b.turn + (Math.random() - 0.5) * 16 * dt, -2.4, 2.4);
        b.a += b.turn * dt;
        // Steer back from the walls, and scatter when the cursor closes in
        const m = 34;
        if (b.x < m || b.x > w - m || b.y < m || b.y > h - m) {
          const home = Math.atan2(h / 2 - b.y, w / 2 - b.x);
          b.a += Math.atan2(Math.sin(home - b.a), Math.cos(home - b.a)) * dt * 5;
        }
        const near = cursor.inside ? Math.hypot(b.x - cursor.x, b.y - cursor.y) : 999;
        const scared = clamp(1 - near / 110, 0, 1);
        if (scared > 0) {
          const away = Math.atan2(b.y - cursor.y, b.x - cursor.x);
          b.a += Math.atan2(Math.sin(away - b.a), Math.cos(away - b.a)) * dt * 4;
        }
        const speed = 34 + scared * 62;
        b.x = clamp(b.x + Math.cos(b.a) * speed * dt, 14, w - 14);
        b.y = clamp(b.y + Math.sin(b.a) * speed * dt, 14, h - 14);
        b.leg += dt * speed * 0.42;

        const s = b.size;
        ctx.translate(b.x, b.y);
        ctx.rotate(b.a);
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = 2;
        for (const side of [-1, 1])
          for (let i = -1; i <= 1; i++) {
            const k = Math.sin(b.leg + i * 2 + (side > 0 ? Math.PI : 0)) * s * 0.28;
            ctx.beginPath();
            ctx.moveTo(i * s * 0.5, 0);
            ctx.lineTo(i * s * 0.62 + k, side * s * 0.95);
            ctx.lineTo(i * s * 0.85 + k * 1.5, side * s * 1.45);
            ctx.stroke();
          }
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        for (const [px, py] of [[-1.1, 0], [-0.7, -0.68], [0.35, -0.72], [0.8, -0.3], [0.8, 0.3], [0.35, 0.72], [-0.7, 0.68]]) ctx.lineTo(px * s, py * s);
        ctx.fill();
        ctx.fillStyle = FERN;
        ctx.beginPath();
        for (const [px, py] of [[0.8, -0.38], [1.3, -0.2], [1.3, 0.2], [0.8, 0.38]]) ctx.lineTo(px * s, py * s);
        ctx.fill();
        ctx.fillStyle = NIGHT;
        ctx.fillRect(-1.1 * s, -1, 1.9 * s, 2);
        ctx.restore();
      }

      if (cursor.inside && clearFor <= 0) {
        const s = 24 + Math.sin(t * 5) * 2;
        ctx.strokeStyle = SLIME;
        ctx.lineWidth = 3;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          ctx.beginPath();
          ctx.moveTo(cursor.x + sx * s, cursor.y + sy * s * 0.5);
          ctx.lineTo(cursor.x + sx * s, cursor.y + sy * s);
          ctx.lineTo(cursor.x + sx * s * 0.5, cursor.y + sy * s);
          ctx.stroke();
        }
      }
    },
  };
}

const toys: Record<string, (say: Say) => Toy> = { runner, strings, maze, bugs };

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-toy]")) {
  const canvas = button.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const caption = document.getElementById(button.dataset.caption!);
  const toy = toys[button.dataset.toy!]((text) => caption && (caption.textContent = text));
  let w = 0;
  let h = 0;
  let at: Pointer = { x: 0, y: 0, inside: false };
  let time = 0;
  let awake = calm ? 0 : Infinity; // with reduced motion, a toy only moves for a while after it is pressed
  const frame = (dt: number) => {
    time += dt;
    awake -= dt;
    ctx.save();
    toy.draw(ctx, w, h, dt, time);
    ctx.restore();
  };
  new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio, 2);
    w = button.clientWidth;
    h = button.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (w) frame(0);
  }).observe(button);
  whileVisible(button, (dt) => {
    if (w && awake > 0) frame(dt);
  });

  const locate = (e: PointerEvent, inside: boolean): Pointer => {
    const r = button.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, inside };
  };
  const wake = () => {
    if (calm) awake = 6;
  };
  button.addEventListener("pointermove", (e) => {
    const now = locate(e, true);
    toy.move?.(now, at, w, h);
    at = now;
  });
  button.addEventListener("pointerleave", (e) => {
    at = locate(e, false);
    toy.move?.(at, at, w, h);
  });
  button.addEventListener("pointerdown", (e) => {
    wake();
    toy.press(w, h, locate(e, true));
  });
  // Enter and Space arrive as a click with no pointer behind it
  button.addEventListener("click", (e) => {
    if (e.detail !== 0) return;
    wake();
    toy.press(w, h);
  });
}
