import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE = "https://kanbersauto.com";
const TITLE = "PPF, Seramik Kaplama & Pasta Cila İzmit | Kanber's Auto";
const DESCRIPTION =
  "İzmit'te PPF kaplama, seramik kaplama, pasta cila, cam filmi ve VIP oto yıkama. Kanber's Auto – Kocaeli'nin araç bakım merkezi. Hemen ara: 0537 226 07 55";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  authors: [{ name: "Kanber's Auto" }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: `${SITE}/`,
    siteName: "Kanber's Auto",
    locale: "tr_TR",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: `${SITE}/og-image.jpg`,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Kanber's Auto – İzmit PPF Kaplama, Seramik Kaplama ve Araç Bakım Merkezi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [`${SITE}/og-image.jpg`],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  other: {
    "geo.region": "TR-41",
    "geo.placename": "İzmit, Kocaeli",
    "geo.position": "40.7654;29.9408",
    ICBM: "40.7654, 29.9408",
  },
};

export const viewport: Viewport = {
  themeColor: "#080808",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <head>
        {/*
          Runs before the document body is parsed, which is the only moment
          early enough to stop the browser restoring a scroll offset on reload.
          Doing it from React was too late: Chrome retries the restore as the
          document grows, and this page grows twice after hydration (the pin
          spacers, then PlaneOutro's pin once its GLB resolves), so the restore
          landed after any reset the components performed and the hero opened
          part-way through its timeline with the window already enlarged.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{history.scrollRestoration='manual';window.scrollTo(0,0)}catch(e){}",
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
