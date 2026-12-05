"use client";

import { useEffect, useRef } from "react";
import type { Replay } from "@/lib/types";

// A short silent replay that loops while it is on screen. React does not write
// `muted` into server-rendered HTML, so a browser would block autoplay: it is
// set on the element after hydration, then play() is called.
export function ReplayVideo({ replay }: { replay: Replay }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    // Anyone who asked for less motion gets the still and the play button.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.controls = true;
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => (v.controls = true));
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [replay.src]);

  return (
    <figure className="m-0 max-w-[920px]">
      <figcaption className="mb-3">
        <h3 className="m-0 font-mono text-[15px] md:text-[16px] font-medium text-fg-0 leading-[1.4]">
          {replay.title}
        </h3>
        {replay.caption && (
          <p className="mt-1 max-w-[760px] font-mono text-[12.5px] leading-[1.6] text-fg-2">
            {replay.caption}
          </p>
        )}
      </figcaption>
      <video
        ref={ref}
        src={replay.src}
        poster={replay.poster}
        width={replay.width}
        height={replay.height}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={replay.title}
        className="block w-full h-auto rounded-[6px] border border-border-0 bg-bg-code"
      />
      <a
        href={replay.src}
        target="_blank"
        rel="noopener"
        className="mt-1.5 inline-block border-none no-underline font-mono text-[11px] text-fg-2 hover:text-fg-0"
      >
        open full size &#8599;
      </a>
    </figure>
  );
}
