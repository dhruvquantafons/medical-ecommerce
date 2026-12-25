"use client";

/* eslint-disable @next/next/no-img-element -- small, already compressed layers that must line up exactly */
import { useEffect, useRef, type CSSProperties } from 'react';

/** Where a layer sits, as x, y, width, height in the 2700 x 1500 picture all layers were cut from. */
const at = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `${(x / 27).toFixed(3)}%`,
  top: `${(y / 15).toFixed(3)}%`,
  width: `${(w / 27).toFixed(3)}%`,
  aspectRatio: `${w} / ${h}`,
});

/** depth: how far it follows the pointer and the scroll. bob: seconds for one float up and down. */
const GELS = [
  { src: 'gel-far', box: at(1505, 520, 118, 100), depth: 0.5, bob: 11, turn: -10, delay: 900 },
  { src: 'gel-1', box: at(2124, 813, 116, 86), depth: 1.1, bob: 8, turn: 9, delay: 620 },
  { src: 'gel-2', box: at(1589, 1069, 130, 105), depth: 1.5, bob: 9.5, turn: -8, delay: 760 },
  { src: 'gel-3', box: at(2029, 843, 100, 75), depth: 0.8, bob: 7, turn: 7, delay: 540 },
  { src: 'gel-near', box: at(2290, 470, 238, 201), depth: 2.6, bob: 12, turn: 12, delay: 1000 },
];

/** Specks of pollen in the light: x, y, size (px), seconds, delay. */
const MOTES = [
  [1540, 700, 3, 15, 0], [1600, 980, 4, 18, -6], [2210, 640, 3, 14, -3], [2260, 900, 5, 19, -11],
  [2330, 420, 3, 16, -8], [2130, 300, 2, 13, -5], [1500, 480, 2, 17, -12], [2400, 760, 4, 20, -15],
];

/**
 * The jar on mossy stone, in layers: light, stones, jar, the moss in front of its base, floating softgels.
 * All movement is CSS (.moss-scene in stage.css). The script only reports where the pointer is, and pauses
 * the scene once it is off screen.
 */
export function MossScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const hero = el?.parentElement;
    if (!el || !hero) return;

    const seen = new IntersectionObserver(([e]) => el.toggleAttribute('data-paused', !e.isIntersecting));
    seen.observe(hero);

    let raf = 0;
    let x = 0;
    let y = 0;
    const write = () => {
      raf = 0;
      el.style.setProperty('--sx', x.toFixed(3));
      el.style.setProperty('--sy', y.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = (e.clientX / window.innerWidth) * 2 - 1;
      y = (e.clientY / window.innerHeight) * 2 - 1;
      raf ||= requestAnimationFrame(write);
    };
    const leave = () => {
      x = y = 0;
      raf ||= requestAnimationFrame(write);
    };
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    return () => {
      seen.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="moss-scene">
      <div className="moss-canvas">
        <div className="moss-light" aria-hidden="true" />
        <picture>
          <source media="(max-width: 1023px)" srcSet="/images/scene/stones-phone.webp" />
          <img src="/images/scene/stones-wide.webp" alt="" className="moss-stones" fetchPriority="high" />
        </picture>
        <div className="moss-jar" style={at(1651, 74, 508, 805)}>
          <div className="moss-settle">
            <img src="/images/scene/jar.webp" alt="A jar of LYCOTIUM softgels standing on mossy stones" fetchPriority="high" />
            <span className="moss-glint" aria-hidden="true"><i /></span>
          </div>
        </div>
        <img src="/images/scene/front.webp" alt="" className="moss-front" style={at(1663, 640, 550, 500)} />
        {MOTES.map(([x, y, s, t, d]) => (
          <i key={`${x}-${y}`} className="moss-mote" aria-hidden="true" style={{ left: `${x / 27}%`, top: `${y / 15}%`, width: s, height: s, animationDuration: `${t}s`, animationDelay: `${d}s` }} />
        ))}
        {GELS.map(g => (
          <span key={g.src} className="moss-gel" style={{ ...g.box, '--depth': g.depth, '--bob': `${g.bob}s`, '--turn': `${g.turn}deg`, '--wait': `${g.delay}ms` } as CSSProperties}>
            <span><img src={`/images/scene/${g.src}.webp`} alt="" /></span>
          </span>
        ))}
      </div>
    </div>
  );
}
