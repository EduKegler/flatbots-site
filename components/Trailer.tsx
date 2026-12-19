"use client";

import { useRef, useState } from "react";

/**
 * The trailer, under its name and a big play button until it first plays: a cover of play alone reads as one more
 * screenshot. The video keeps its own controls, which work before the page's script runs.
 */
export function Trailer({ label, play, poster, src }: { label: string; play: string; poster: string; src: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <div className="trailer">
      <video
        aria-label={label}
        controls
        height={960}
        onPlay={() => setStarted(true)}
        playsInline
        poster={poster}
        preload="none"
        ref={video}
        src={src}
        width={540}
      />
      {!started && (
        <>
          <span aria-hidden="true" className="trailer__name">
            {label}
          </span>
          <button aria-label={play} className="trailer__play" onClick={() => void video.current?.play()} type="button" />
        </>
      )}
    </div>
  );
}
