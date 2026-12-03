"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/** Google Maps only loads after the visitor asks for it (no third-party request on page load). */
export function LazyMap({ query, title, loadLabel, note }: { query: string; title: string; loadLabel: string; note: string }) {
  const [on, setOn] = useState(false);
  if (on) {
    return (
      <iframe
        title={title}
        src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="aspect-[4/3] w-full rounded-[12px] border border-line"
      />
    );
  }
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-[12px] border border-line bg-paper text-center">
      <MapPin size={28} aria-hidden className="text-royal-600" />
      <button type="button" className="btn btn-outline" onClick={() => setOn(true)}>{loadLabel}</button>
      <p className="text-sm text-muted">{note}</p>
    </div>
  );
}
