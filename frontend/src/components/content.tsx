import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Markdown from "react-markdown";
import { href, type Locale } from "@/i18n/config";
import { SITE_URL } from "@/lib/site";
import { asMedia, isPlaceholder, mediaSrc } from "@/lib/cms";

export type Crumb = { label: string; path?: string };

/** Visible breadcrumb trail plus schema.org BreadcrumbList for search engines. */
export function Breadcrumbs({ locale, homeLabel, label, items }: { locale: Locale; homeLabel: string; label: string; items: Crumb[] }) {
  const trail: Crumb[] = [{ label: homeLabel, path: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.path !== undefined ? { item: `${SITE_URL}${href(locale, c.path)}` } : {}),
    })),
  };
  return (
    <nav aria-label={label} className="mb-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-white/70">
        {trail.map((c, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
              {last || c.path === undefined ? (
                <span aria-current={last ? "page" : undefined} className={last ? "text-white" : undefined}>
                  {c.label}
                </span>
              ) : (
                <Link href={href(locale, c.path)} className="underline-offset-4 hover:text-white hover:underline">
                  {c.label}
                </Link>
              )}
              {!last && <ChevronRight size={14} aria-hidden className="text-white/40" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** CMS body text (Markdown) with the site's typography. Raw HTML is not rendered. */
export function RichText({ data, className = "" }: { data: string | null | undefined; className?: string }) {
  if (!data) return null;
  return (
    <div className={`rich ${className}`}>
      <Markdown
        components={{
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {children}
              </a>
            );
          },
          h1: ({ children }) => <h2>{children}</h2>,
        }}
      >
        {data}
      </Markdown>
    </div>
  );
}

type ImgProps = {
  media: unknown;
  sizes: string;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
  alt?: string;
};

/** A CMS upload through next/image (AVIF/WebP, responsive). Renders nothing if missing. */
export function CmsImage({ media, sizes, className, priority, fill, width, height, alt }: ImgProps) {
  const m = asMedia(media);
  const src = mediaSrc(m);
  if (!m || !src) return null;
  const text = alt ?? m.alt ?? "";
  if (fill) return <Image src={src} alt={text} fill sizes={sizes} priority={priority} className={className} />;
  return (
    <Image
      src={src}
      alt={text}
      width={width ?? m.width ?? 1200}
      height={height ?? m.height ?? 900}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="card p-8 text-center text-muted">{children}</p>;
}

/** Text that may still be an "[SGFI to provide: …]" placeholder gets a visible marker. */
export function Maybe({ text, className }: { text?: string | null; className?: string }) {
  if (!text) return null;
  if (isPlaceholder(text)) return <span className={`rounded bg-gold-100 px-1.5 text-gold-600 ${className ?? ""}`}>{text}</span>;
  return <span className={className}>{text}</span>;
}

/** Photographer and licence line for a photo that is not SGFI's own (required by
 *  Creative Commons licences). Renders nothing when the photo has no credit. */
export function PhotoCredit({ media, className = "" }: { media: unknown; className?: string }) {
  const m = asMedia(media);
  if (!m?.credit) return null;
  return m.creditUrl ? (
    <a href={m.creditUrl} target="_blank" rel="noopener noreferrer" className={`underline-offset-2 hover:underline ${className}`}>
      {m.credit}
    </a>
  ) : (
    <span className={className}>{m.credit}</span>
  );
}
