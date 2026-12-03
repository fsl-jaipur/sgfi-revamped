"use client";

import Image from "next/image";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Photo = { src: string; alt: string; credit?: { text: string; url: string | null } | null };

/** Horizontal photo strip: native scroll-snap (swipe on phones), arrow buttons on desktop. */
export function Gallery({ photos, prevLabel, nextLabel }: { photos: readonly Photo[]; prevLabel: string; nextLabel: string }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <ul ref={track} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:thin]">
        {photos.map((p) => (
          <li key={p.src} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[32%]">
            <Image src={p.src} alt={p.alt} width={640} height={480} sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 78vw" className="aspect-[4/3] w-full rounded-[14px] bg-navy-800 object-cover" />
            {p.credit && (
              <p className="mt-2 text-xs text-white/75">
                {p.credit.url ? <a href={p.credit.url} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{p.credit.text}</a> : p.credit.text}
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-2 hidden justify-end gap-2 md:flex">
        <button type="button" onClick={() => scroll(-1)} aria-label={prevLabel} className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10">
          <ChevronLeft size={20} aria-hidden />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label={nextLabel} className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10">
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>
    </div>
  );
}
