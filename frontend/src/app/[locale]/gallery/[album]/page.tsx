import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDictionary, href, locales, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { SITE_URL } from "@/lib/site";
import { absoluteUrl, asDoc, asMedia, getAlbum, mediaSrc, slugsOf, type Championship } from "@/lib/cms";
import { fill } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, Maybe } from "@/components/content";
import { Lightbox, type LightboxPhoto } from "@/components/Lightbox";

type Props = { params: Promise<{ locale: Locale; album: string }> };

export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await slugsOf("gallery-albums");
  return locales.flatMap((locale) => slugs.map((album) => ({ locale, album })));
}

export async function generateMetadata({ params }: Props) {
  const { locale, album } = await params;
  const a = await getAlbum(album, locale);
  if (!a) return {};
  const t = getDictionary(locale);
  return pageMeta(locale, `/gallery/${album}`, `${a.title} — ${t.gallery.title} — SGFI`, a.event || t.gallery.metaDescription, {
    image: mediaSrc(asMedia(a.images?.[0]?.image)),
  });
}

export default async function AlbumPage({ params }: Props) {
  const { locale, album } = await params;
  const a = await getAlbum(album, locale);
  if (!a) notFound();
  const t = getDictionary(locale);
  const g = t.gallery;
  const champ = asDoc<Championship>(a.championship);

  const photos: LightboxPhoto[] = (a.images ?? []).flatMap((row) => {
    const m = asMedia(row.image);
    const src = mediaSrc(m);
    return m && src ? [{ src, alt: m.alt, width: m.width ?? 1200, height: m.height ?? 900, caption: row.caption, credit: m.credit ? { text: m.credit, url: m.creditUrl ?? null } : null }] : [];
  });

  // schema.org ImageGallery (Blueprint §11)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: a.title,
    url: `${SITE_URL}${href(locale, `/gallery/${album}`)}`,
    image: photos.map((p) => ({ "@type": "ImageObject", contentUrl: absoluteUrl(p.src, SITE_URL), description: p.alt })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader
        eyebrow={[a.year, champ?.name].filter(Boolean).join(" · ") || g.eyebrow}
        title={a.title}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.gallery, path: "/gallery" }, { label: a.title }]} />}
      />
      <section className="py-12 md:py-16">
        <div className="container-site">
          <p className="mb-6 text-muted">
            {a.event && <><Maybe text={a.event} /> · </>}
            {fill(g.photos, { n: photos.length })}
          </p>
          <Lightbox photos={photos} labels={{ open: g.open, close: g.close, prev: g.prev, next: g.next }} />
          <p className="mt-10">
            <Link href={href(locale, "/gallery")} className="inline-flex min-h-11 items-center gap-2 font-semibold text-royal-700 hover:text-royal-600">
              <ArrowLeft size={18} aria-hidden /> {g.back}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
