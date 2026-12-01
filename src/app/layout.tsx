import type { Metadata, Viewport } from "next";
import { Fraunces, Work_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WhatsAppFab } from "@/components/ui";
import { JsonLd, legalServiceSchema, webSiteSchema } from "@/lib/jsonld";
import { site } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz"], display: "swap" });
const workSans = Work_Sans({ variable: "--font-work-sans", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.styling} in Nairobi, Kenya`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "law firm Nairobi",
    "advocates Kenya",
    "lawyers in Nairobi",
    "investment lawyer Kenya",
    "commercial lawyer Kenya",
    "conveyancing Nairobi",
    "family lawyer Kenya",
    "employment lawyer Nairobi",
  ],
  authors: [{ name: site.legalName, url: site.url }],
  creator: site.legalName,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: site.name,
    title: `${site.name} | ${site.styling}`,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
  category: "legal",
};

export const viewport: Viewport = { themeColor: "#0E1A2B" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script below adds "js" to this element before React hydrates, so
    // the server and client class lists differ by design; suppressHydrationWarning
    // applies to this element's own attributes only, not to anything inside it.
    <html lang="en-KE" className={`${fraunces.variable} ${workSans.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Marks the page as JS-capable before first paint, so scroll-reveal
            elements can start hidden without a flash — and stay visible if JS is off. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js")` }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <JsonLd data={[legalServiceSchema(), webSiteSchema()]} />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <WhatsAppFab />
      </body>
    </html>
  );
}
