import type { Metadata } from "next";
import "../fonts";
import "../globals.css";

// The admin panel: a client app that talks to the backend through /backend.
export const metadata: Metadata = {
  title: { default: "SGFI CMS", template: "%s — SGFI CMS" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper">{children}</body>
    </html>
  );
}
