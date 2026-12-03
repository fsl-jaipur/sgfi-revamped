"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/** Extract the 11-character video id from any common YouTube URL. */
export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/**
 * Thumbnail first; the YouTube iframe (≈ 1 MB of script) loads only after a
 * click, and from youtube-nocookie.com.
 */
export function LiteYouTube({ id, title, playLabel }: { id: string; title: string; playLabel: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[12px] bg-navy-900">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={playLabel} className="group absolute inset-0 size-full">
          {/* External thumbnail: next/image would need a remote pattern for one small JPEG. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" className="size-full object-cover opacity-90" />
          <span className="absolute left-1/2 top-1/2 inline-flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold-500 text-navy-950 shadow-lg transition-transform group-hover:scale-105">
            <Play size={28} aria-hidden className="ml-1" fill="currentColor" />
          </span>
        </button>
      )}
    </div>
  );
}
