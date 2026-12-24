/**
 * The torn sheet behind the site footer: a seeded ridge with flaps, drawn as SVG paths.
 * Adapted from the "Pushpin Tear Footer" component. The shape is in units of `k` pixels and is
 * placed from the measured content, so the tear never crosses the words above or below it.
 */
type Flap = { at: number; span: number; len: number; skew: number; dir: number; jag: number[] };
type Tear = { ys: number[]; rim: number[]; lag: number[]; flaps: Flap[] };

const POINTS = 84;
export const FLAPS = 6;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const n1 = (v: number) => Math.round(v * 10) / 10;

/** mulberry32: small and seedable, the same tear for the same seed everywhere. */
function rng(seed: number) {
  let a = Math.floor(seed) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ridge x positions, shared by every seed so one tear can morph into another. */
const XS = (() => {
  const r = rng(911);
  return Array.from({ length: POINTS }, (_, i) => {
    const jitter = i > 0 && i < POINTS - 1 ? (r() - 0.5) * (0.8 / POINTS) : 0;
    return -0.02 + (i / (POINTS - 1)) * 1.04 + jitter;
  });
})();

/** Distance from the pin, 0 in the middle to 1 at the edges. */
const spread = (x: number) => Math.min(1, Math.abs(x - 0.5) * 2);
/** A mountain: highest at the pin, falling away to both edges. */
const slope = (d: number) => 0.3 * Math.pow(d, 1.35);
/** The highest any tear, or a flap curling up from it, can reach at distance `d`. */
const ceiling = (d: number) => slope(d) - 0.048 * (0.45 + 0.55 * d) - 0.026 - (d > 0.2 && d < 0.8 ? 0.045 : 0);

function makeTear(seed: number): Tear {
  const r = rng(seed);
  const ph = [r() * 6.283, r() * 6.283, r() * 6.283];
  const ys: number[] = [];
  const rim: number[] = [];
  const lag: number[] = [];
  for (const x of XS) {
    const d = spread(x);
    const wander = (0.022 * Math.sin(x * 7 + ph[0]) + 0.016 * Math.sin(x * 13 + ph[1]) + 0.01 * Math.sin(x * 29 + ph[2])) * (0.45 + 0.55 * d);
    const spike = r() < 0.16 ? 2.3 : 1;
    ys.push(slope(d) + wander + (r() - 0.5) * 0.022 * spike);
    rim.push(1.2 + r() * 3.6);
    // Rips from the pin outwards.
    lag.push(Math.min(0.48, d * 0.4 + 0.04 + 0.03 * Math.sin(x * 23 + ph[1]) + r() * 0.012));
  }
  // The outer two are big curls, two are mid-sized, two small ones curl back over the sheet.
  const slots = [0.05, 0.19, 0.33, 0.67, 0.81, 0.95];
  const up = r() < 0.5 ? [2, 4] : [1, 3];
  const flaps = slots.map((slot, k) => {
    const x = slot + (r() - 0.5) * 0.05;
    const span = 3 + Math.floor(r() * 5);
    const at = Math.max(0, Math.min(POINTS - 1 - span, Math.round(x * (POINTS - 1))));
    const dir = up.includes(k) ? -1 : 1;
    const outer = k === 0 || k === slots.length - 1;
    const len = dir < 0 ? 0.022 + r() * 0.022 : outer ? 0.085 + r() * 0.04 : 0.045 + r() * 0.05;
    return { at, span, len, skew: (r() - 0.5) * 1.1, dir, jag: [r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5] };
  });
  return { ys, rim, lag, flaps };
}

/** Ease out with a small overshoot: the paper rips a hair too far and settles. */
function easeTear(t: number) {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  return 1 + 1.9 * Math.pow(x - 1, 3) + 0.9 * Math.pow(x - 1, 2);
}
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** A flap: the ridge segment it hangs from, then two jagged free edges meeting at its tip. */
function flapShape(px: number[], py: number[], f: Flap, length: number) {
  const b = f.at + f.span;
  const top: number[][] = [];
  for (let k = f.at; k <= b; k++) top.push([px[k], py[k]]);
  const A = top[0];
  const B = top[top.length - 1];
  const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const tip = [mid[0] + f.skew * length, mid[1] + f.dir * length];
  const side = (P: number[], Q: number[], j0: number, j1: number) => {
    const dx = Q[0] - P[0];
    const dy = Q[1] - P[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * 0.22 * length;
    const ny = (dx / len) * 0.22 * length;
    return [
      [P[0] + dx / 3 + nx * j0, P[1] + dy / 3 + ny * j0],
      [P[0] + (dx * 2) / 3 + nx * j1, P[1] + (dy * 2) / 3 + ny * j1],
    ];
  };
  const pts = [...top, ...side(B, tip, f.jag[0], f.jag[1]), tip, ...side(tip, A, f.jag[2], f.jag[3])];
  return { d: "M" + pts.map((p) => n1(p[0]) + " " + n1(p[1])).join("L") + "Z", mid, tip };
}

/** A small tile of noise for the paper grain. */
function grainTile() {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d");
  if (!g) return "";
  const img = g.createImageData(160, 160);
  const r = rng(42);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = img.data[i + 1] = img.data[i + 2] = r() < 0.5 ? 0 : 255;
    img.data[i + 3] = Math.floor(r() * 46);
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}

/**
 * Runs the tear on a footer element. Expects the markup of PushpinTearFooter:
 * [data-tear=stage|sheet|rim|flap|flap-shade|grain|pin|paper], and [data-keep] on sheet content.
 * `calm` skips every movement and shows the finished tear (checkout, reduced motion).
 */
export function runPaperTear(root: HTMLElement, { seed, calm }: { seed: number; calm: boolean }) {
  const all = <T extends Element>(name: string) => [...root.querySelectorAll<T>(`[data-tear="${name}"]`)];
  const svg = all<SVGSVGElement>("stage")[0];
  const sheet = all("sheet")[0];
  const rim = all("rim")[0];
  const flapEls = all("flap");
  const shades = all("flap-shade");
  const pin = all<HTMLButtonElement>("pin")[0];
  const paper = all<HTMLElement>("paper")[0];
  const grain = all("grain")[0];

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => calm || reduced.matches;

  let tear = makeTear(seed);
  let old: Tear | null = null;
  let from: number[] = [];
  let ys: number[] = [];
  let mode: "wait" | "intro" | "morph" | "rest" = "wait";
  let W = 0;
  let H = 0;
  let k = 0;
  let top = 0;
  let t0 = 0;
  let duration = 1;
  let raf = 0;
  let busy = false;
  let pointer = [-1e4, -1e4];
  const lift = new Array<number>(FLAPS).fill(0);
  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => void timers.push(window.setTimeout(fn, ms));

  function frame(now: number) {
    raf = 0;
    if (!W || !H) return;
    const p = Math.min(1, (now - t0) / duration);
    const whole = (H + 40 - top) / k; // the ridge starts below the bottom edge, so the sheet is whole
    const open = new Array<number>(FLAPS).fill(1);
    const openOld = new Array<number>(FLAPS).fill(0);
    let moving = false;
    if (mode === "wait") {
      ys = tear.ys.map(() => whole);
      open.fill(0);
    } else if (mode === "intro") {
      ys = tear.ys.map((y, i) => whole + (y - whole) * easeTear((p - tear.lag[i]) / 0.5));
      tear.flaps.forEach((f, i) => (open[i] = easeTear((p - tear.lag[f.at] - 0.18) / 0.32)));
    } else if (mode === "morph") {
      ys = tear.ys.map((y, i) => from[i] + (y - from[i]) * easeInOut((p - tear.lag[i] * 0.6) / 0.6));
      open.fill(easeTear((p - 0.5) / 0.5));
      openOld.fill(1 - easeInOut(p / 0.35));
    } else ys = tear.ys;
    if (mode === "intro" || mode === "morph") {
      if (p >= 1) mode = "rest";
      else moving = true;
    }

    const px = XS.map((x) => x * W);
    const py = ys.map((y) => top + y * k);
    // Flaps lift towards a nearby pointer.
    tear.flaps.forEach((f, i) => {
      const b = f.at + f.span;
      const near = Math.hypot(pointer[0] - (px[f.at] + px[b]) / 2, pointer[1] - (py[f.at] + py[b]) / 2);
      const goal = still() ? 0 : clamp01(1 - near / (0.2 * Math.max(W, 520)));
      lift[i] += (goal - lift[i]) * 0.14;
      if (Math.abs(goal - lift[i]) > 0.003) moving = true;
      open[i] *= 1 + 0.32 * lift[i];
    });

    const edge = (off?: number[]) => {
      let d = `M-20 -20L${W + 20} -20`;
      for (let i = POINTS - 1; i >= 0; i--) d += `L${n1(px[i])} ${n1(py[i] - (off ? off[i] : 0))}`;
      return d + "Z";
    };
    sheet.setAttribute("d", edge(tear.rim));
    rim.setAttribute("d", edge());
    const draw = (i: number, f: Flap | undefined, amount: number) => {
      if (!f || amount < 0.01) return flapEls[i].setAttribute("d", "");
      const { d, mid, tip } = flapShape(px, py, f, f.len * k * amount);
      flapEls[i].setAttribute("d", d);
      shades[i].setAttribute("x1", String(mid[0]));
      shades[i].setAttribute("y1", String(mid[1]));
      shades[i].setAttribute("x2", String(tip[0]));
      shades[i].setAttribute("y2", String(tip[1]));
    };
    for (let i = 0; i < FLAPS; i++) {
      draw(i, tear.flaps[i], open[i]);
      draw(FLAPS + i, old?.flaps[i], openOld[i]);
    }
    if (moving) raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  /** Puts the ridge just under the sheet's content, and the paper's content just under the pin. */
  function measure() {
    const box = root.getBoundingClientRect();
    W = root.clientWidth;
    k = Math.max(380, Math.min(760, W * 0.5));
    top = 0;
    for (const el of root.querySelectorAll("[data-keep]")) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const a = (r.left - box.left) / W;
      const b = (r.right - box.left) / W;
      const d = a <= 0.5 && b >= 0.5 ? 0 : Math.min(spread(a), spread(b));
      top = Math.max(top, r.bottom - box.top + 20 - ceiling(d) * k);
    }
    root.style.setProperty("--k", `${k}px`);
    root.style.setProperty("--pin-y", `${top + k * 0.21}px`);
    paper.style.paddingTop = `${Math.max(0, top + k * 0.24 - paper.offsetTop)}px`;
    H = root.clientHeight;
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(H));
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    kick();
  }

  function finish() {
    root.dataset.step = "3";
    mode = "rest";
    kick();
  }
  function begin() {
    if (still()) return finish();
    root.dataset.step = "1";
    later(() => (root.dataset.step = "2"), 640);
    later(() => {
      root.dataset.step = "3";
      mode = "intro";
      t0 = performance.now();
      duration = 1550;
      kick();
    }, 1140);
  }

  /** Pull the pin, tear a new edge, pin it again. */
  function repin() {
    if (busy || root.dataset.step !== "3" || mode !== "rest") return;
    const swap = () => {
      old = tear;
      from = ys;
      tear = makeTear(++seed);
    };
    if (still()) {
      swap();
      return kick();
    }
    busy = true;
    pin.dataset.pin = "lift";
    later(() => {
      swap();
      mode = "morph";
      t0 = performance.now();
      duration = 1150;
      kick();
    }, 300);
    later(() => (pin.dataset.pin = "stab"), 1280);
    later(() => {
      pin.dataset.pin = "idle";
      busy = false;
    }, 1720);
  }

  function onMove(e: PointerEvent) {
    if (still() || e.pointerType === "touch") return;
    const r = root.getBoundingClientRect();
    pointer = [e.clientX - r.left, e.clientY - r.top];
    pin.style.setProperty("--tilt", `${(clamp01(pointer[0] / r.width) * 18 - 9).toFixed(2)}deg`);
    kick();
  }
  function onLeave() {
    pointer = [-1e4, -1e4];
    pin.style.setProperty("--tilt", "0deg");
    kick();
  }

  grain.setAttribute("href", grainTile());
  root.dataset.step = "0";
  const resize = new ResizeObserver(measure);
  resize.observe(root);
  const seen = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      begin();
    },
    { rootMargin: "0px 0px -18% 0px" },
  );
  if (calm) finish();
  else seen.observe(root);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  pin.addEventListener("click", repin);

  return () => {
    resize.disconnect();
    seen.disconnect();
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", onLeave);
    pin.removeEventListener("click", repin);
  };
}
