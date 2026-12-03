import type { Viewport } from "next";
import { notFound } from "next/navigation";
import "../fonts";
import "../globals.css";
import { getDictionary, isLocale, locales } from "@/i18n/config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_URL, media } from "@/lib/site";
import { getSettings } from "@/lib/cms";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#061229",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const settings = await getSettings(locale);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: "Student Games Federation of India",
    alternateName: "SGFI",
    url: SITE_URL,
    logo: `${SITE_URL}${media.logo}`,
    email: settings.email,
    telephone: settings.phone,
    sameAs: [settings.facebook, settings.instagram, settings.youtube].filter(
      Boolean,
    ),
  };
  console.log(orgJsonLd.logo);

  return (
    <html lang={locale}>
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <Header locale={locale} t={t} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer locale={locale} t={t} settings={settings} />
      </body>
    </html>
  );
}
