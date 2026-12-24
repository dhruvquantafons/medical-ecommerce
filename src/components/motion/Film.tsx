"use client";

import { useEffect, useRef } from "react";
import { CellFilm, type CellScene } from "./CellFilm";

export interface Clip {
  /** 1920x1080 H.264 MP4, 8 to 12 seconds, silent, clean loop, about 3 MB. */
  src: string;
  /** Smaller version for phones. */
  srcPhone?: string;
  /** Sharp WebP of the first frame. */
  poster: string;
}

/** A chapter's background: the supplied clip if there is one, otherwise the drawn cell film. */
export function Film({ clip, scene, eager }: { clip?: Clip; scene: CellScene; eager?: boolean }) {
  return clip ? <ClipFilm clip={clip} eager={eager} /> : <CellFilm scene={scene} />;
}

function ClipFilm({ clip, eager }: { clip: Clip; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (es) => {
        // If playback is refused, the poster stays.
        if (es[es.length - 1].isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.05 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} className="film" muted loop playsInline poster={clip.poster} preload={eager ? "auto" : "none"} data-on="">
      {clip.srcPhone && <source src={clip.srcPhone} media="(max-width: 767px)" type="video/mp4" />}
      <source src={clip.src} type="video/mp4" />
    </video>
  );
}
