"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type LightboxPhoto = { src: string; alt: string; width: number; height: number; caption?: string | null; credit?: { text: string; url: string | null } | null };

type Labels = { open: string; close: string; prev: string; next: string };

/**
 * Album grid with a keyboard-accessible lightbox built on <dialog>:
 * Esc closes, arrow keys move, focus returns to the thumbnail that opened it.
 */
export function Lightbox({ photos, labels }: { photos: LightboxPhoto[]; labels: Labels }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const total = photos.length;

  const open = (i: number, el: HTMLButtonElement) => {
    opener.current = el;
    setIndex(i);
    dialog.current?.showModal();
  };
  const close = useCallback(() => dialog.current?.close(), []);
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + total) % total)), [total]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onClose = () => {
      setIndex(null);
      opener.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    el.addEventListener("close", onClose);
    el.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("close", onClose);
      el.removeEventListener("keydown", onKey);
    };
  }, [step]);

  const photo = index === null ? null : photos[index];
  const label = (tpl: string, i: number) => tpl.replace("{n}", String(i + 1)).replace("{total}", String(total));

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.src}>
            <button
              type="button"
              onClick={(e) => open(i, e.currentTarget)}
              aria-label={label(labels.open, i)}
              className="block w-full overflow-hidden rounded-[12px] bg-navy-800"
            >
              <Image
                src={p.src}
                alt={p.alt}
                width={480}
                height={360}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={photo ? photo.alt : undefined}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-navy-950/95 p-0 text-white backdrop:bg-navy-950/80"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        {photo && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-white/75">{label("{n} / {total}", index!)}</span>
              <button type="button" onClick={close} aria-label={labels.close} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10">
                <X size={24} aria-hidden />
              </button>
            </div>
            <figure className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-2 pb-4 sm:px-16">
              <div className="relative h-full w-full">
                <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
              </div>
              {(photo.caption || photo.credit) && (
                <figcaption className="mt-3 text-center text-white/85">
                  {photo.caption}
                  {photo.credit && (
                    <span className="mt-1 block text-xs text-white/75">
                      {photo.credit.url ? <a href={photo.credit.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{photo.credit.text}</a> : photo.credit.text}
                    </span>
                  )}
                </figcaption>
              )}
            </figure>
            {total > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label={labels.prev} className="absolute left-2 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-navy-900/70 hover:bg-navy-800">
                  <ChevronLeft size={26} aria-hidden />
                </button>
                <button type="button" onClick={() => step(1)} aria-label={labels.next} className="absolute right-2 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-navy-900/70 hover:bg-navy-800">
                  <ChevronRight size={26} aria-hidden />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
