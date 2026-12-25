"use client";

import { useEffect, useRef } from "react";
import { trackProgress } from "@/lib/scroll-progress";
import { ButtonLink } from "@/components/ui/Button";

/** Frames per shot in public/films/pharmacy/{wide,phone}/{a,b,c}-01.webp … (see README, "Scroll film"). */
const FRAMES = 48;
const STEPS = [
  { shot: "a", title: "Know what you take", text: "See the active ingredients of a medicine before you buy it." },
  { shot: "b", title: "Checked by a pharmacist", text: "Prescriptions are reviewed before the medicine is dispatched." },
  { shot: "c", title: "Packed and on its way", text: "Orders ship within 24 hours and arrive in 2–5 days across India." },
];
const TOTAL = FRAMES * STEPS.length;
/** Half the length of the dissolve between two shots, as a share of the whole scroll. */
const BLEND = 0.035;

const src = (size: string, i: number) => `/films/pharmacy/${size}/${STEPS[Math.floor(i / FRAMES)].shot}-${String((i % FRAMES) + 1).padStart(2, "0")}.webp`;
/** Every eighth frame first, then the ones between, so scrubbing works long before all have arrived. */
const loadOrder = [8, 4, 2, 1].flatMap((s) => Array.from({ length: TOTAL }, (_, i) => i).filter((i) => i % s === 0 && (s === 8 || i % (s * 2) !== 0)));

/**
 * Stock footage that plays forwards and backwards with the scroll, pinned behind three short points.
 * Drawn from still frames on a canvas, because seeking a video element stutters on phones.
 * Without JavaScript, with reduced motion or with data saver, the points stand on still pictures.
 */
export function ScrollFilm() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!section || !cv || !ctx || saver) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)");
    let frames: (HTMLImageElement | undefined)[] = [];
    let run = 0; // raised to abandon loads that are no longer wanted
    let p = 0;
    let stop: (() => void) | undefined;

    /** The frame itself, or the closest one of the same shot that has arrived. */
    const nearest = (i: number) => {
      const first = Math.floor(i / FRAMES) * FRAMES;
      for (let d = 0; d < FRAMES; d++) {
        if (i - d >= first && frames[i - d]) return frames[i - d];
        if (i + d < first + FRAMES && frames[i + d]) return frames[i + d];
      }
    };
    const paint = (img: HTMLImageElement | undefined, alpha: number) => {
      if (!img || alpha <= 0) return false;
      const s = Math.max(cv.width / img.naturalWidth, cv.height / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
      return true;
    };
    const shot = (k: number, alpha: number) => {
      const n = STEPS.length;
      const from = k === 0 ? 0 : k / n - BLEND;
      const to = k === n - 1 ? 1 : (k + 1) / n + BLEND;
      const at = Math.min(Math.max((p - from) / (to - from), 0), 1) * (FRAMES - 1);
      const base = k * FRAMES + Math.floor(at);
      const drawn = paint(nearest(base), alpha);
      // Ease between neighbouring frames, so slow scrolling stays smooth.
      const next = frames[base + 1];
      if (drawn && at % 1 > 0.02 && frames[base] && next) paint(next, alpha * (at % 1));
      return drawn;
    };
    const draw = () => {
      const n = STEPS.length;
      const k = Math.min(Math.floor(p * n), n - 1);
      const edge = Math.round(p * n); // closest boundary between two shots
      const off = p - edge / n;
      let drawn: boolean;
      if (edge > 0 && edge < n && Math.abs(off) < BLEND) {
        const a = shot(edge - 1, 1);
        drawn = shot(edge, (off + BLEND) / (2 * BLEND)) || a;
      } else drawn = shot(k, 1);
      if (drawn) section.dataset.live = "";
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(cv.clientWidth * dpr);
      const h = Math.round(cv.clientHeight * dpr);
      if (!w || (w === cv.width && h === cv.height)) return;
      cv.width = w;
      cv.height = h;
      draw();
    };

    const load = () => {
      const mine = ++run;
      const size = portrait.matches ? "phone" : "wide";
      const queue = [...loadOrder];
      frames = [];
      const next = () => {
        const i = queue.shift();
        if (i === undefined || mine !== run) return;
        const img = new Image();
        img.onload = () => {
          if (mine !== run) return;
          frames[i] = img;
          draw();
          next();
        };
        img.onerror = next;
        img.src = src(size, i);
      };
      for (let k = 0; k < 6; k++) next();
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        load();
        portrait.addEventListener("change", load);
      },
      { rootMargin: "150% 0px" },
    );
    const ro = new ResizeObserver(resize);

    const update = () => {
      stop?.();
      stop = undefined;
      if (still.matches) {
        run++;
        delete section.dataset.live;
        io.disconnect();
        ro.disconnect();
        return;
      }
      ro.observe(cv);
      io.observe(section);
      stop = trackProgress(section, "pinned", (v) => {
        p = v;
        draw();
      });
    };
    update();
    still.addEventListener("change", update);
    return () => {
      run++;
      stop?.();
      io.disconnect();
      ro.disconnect();
      still.removeEventListener("change", update);
      portrait.removeEventListener("change", load);
    };
  }, []);

  return (
    <section ref={root} className="scrub" aria-labelledby="scrub-title">
      <div className="scrub-stage">
        <h2 id="scrub-title" className="sr-only">How we look after your order</h2>
        <canvas ref={canvas} className="scrub-canvas" aria-hidden />
        <ol className="scrub-steps">
          {STEPS.map((s, i) => (
            <li key={s.shot} className={`scrub-step scrub-step-${i + 1}`}>
              <picture>
                <source media="(max-aspect-ratio: 1/1)" srcSet={src("phone", i * FRAMES + 12)} />
                <img src={src("wide", i * FRAMES + 12)} alt="" loading="lazy" className="scrub-still" />
              </picture>
              <div className="scrub-words">
                <h3 className="font-display text-[clamp(38px,6.4vw,96px)] leading-[0.98] font-light tracking-[-0.05em] text-balance">{s.title}</h3>
                <p className="mt-4 max-w-[38ch] text-[17px] leading-relaxed md:text-xl">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="scrub-foot">
          <div className="scrub-bar" aria-hidden><i /><i /><i /></div>
          <ButtonLink href="/shop" size="lg" className="!bg-white !text-[#151713] hover:!bg-[#e8efda]">Shop medicines</ButtonLink>
          <p className="scrub-credit">Stock footage: Mixkit</p>
        </div>
      </div>
    </section>
  );
}
