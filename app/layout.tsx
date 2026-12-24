import type { Metadata, Viewport } from "next";
import { Geologica, Golos_Text } from "next/font/google";
import { SITE } from "@/lib/site";
import { organizationJsonLd, websiteJsonLd, jsonLdScript } from "@/lib/seo";
import { Analytics } from "@/components/Analytics";
import "./globals.css";

// Заголовки и цены. cyrillic-ext нужен для казахских букв (Ө, ү, қ, ғ).
const geologica = Geologica({
  variable: "--font-display",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
});

const golos = Golos_Text({
  variable: "--font-text",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  generator: "Next.js",
  keywords: [
    "AVRON",
    "Алматы",
    "Казахстан",
    "магазин техники",
    "офисная мебель",
    "электронные книги",
    "мониторы",
    "массажёры",
    "Kaspi магазин",
    "рассрочка Kaspi",
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  category: "shopping",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: SITE.locale,
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: ["/products/logo/logo.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: ["/products/logo/logo.png"],
  },
  // Paste your codes into .env.local to verify ownership and speed up indexing:
  //   NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=...  (Google Search Console)
  //   NEXT_PUBLIC_YANDEX_VERIFICATION=...       (Yandex Webmaster)
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    email: true,
    address: true,
    telephone: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${geologica.variable} ${golos.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd()) }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
