import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SGFI — Student Games Federation of India",
  robots: { index: false },
};

// The site lives under /en/ and /hi/. Static hosting has no server redirect,
// so send visitors on with a meta refresh, a script and a visible link.
/* eslint-disable @next/next/no-html-link-for-pages -- crossing root layouts needs a full page load */
export default function RootPage() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/en/" />
      <script
        dangerouslySetInnerHTML={{
          __html: `try{var l=(navigator.language||"").toLowerCase();location.replace(l.indexOf("hi")===0?"/hi/":"/en/")}catch(e){location.replace("/en/")}`,
        }}
      />
      <main className="container-site py-24 text-center">
        <p>
          <a className="btn btn-primary" href="/en/">Continue to SGFI</a>
        </p>
        <p className="mt-4">
          <a href="/hi/">हिन्दी में देखें</a>
        </p>
      </main>
    </>
  );
}
