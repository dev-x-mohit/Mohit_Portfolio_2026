import type { Metadata } from "next";
import { Chakra_Petch, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { RealityBreakProvider } from "@/components/transitions/RealityBreakProvider";
import PortfolioTracker from "@/components/analytics/PortfolioTracker";
import Script from "next/script";

const chakra = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-chakra",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mohit Lakhara | Full Stack & UI/UX Engineer",
    template: "%s | Mohit Lakhara",
  },
  description:
    "Portfolio of Mohit Lakhara — Full Stack & UI/UX Engineer based in Jaipur. Building production SaaS, AI-powered tools, and open-source utilities.",
  authors: [{ name: "Mohit Lakhara" }],
  creator: "Mohit Lakhara",
  metadataBase: new URL("https://mohitlakhara.vercel.app"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/Logo.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/Logo.png",
  },
  openGraph: {
    title: "Mohit Lakhara | Full Stack & UI/UX Engineer",
    description:
      "Full Stack & UI/UX Engineer based in Jaipur. Building production SaaS, AI-powered tools, and open-source utilities.",
    url: "https://mohitlakhara.vercel.app",
    siteName: "Mohit Lakhara Portfolio",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Mohit Lakhara — Full Stack & UI/UX Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohit Lakhara | Full Stack & UI/UX Engineer",
    description:
      "Full Stack & UI/UX Engineer based in Jaipur. Building production SaaS, AI-powered tools, and open-source utilities.",
    creator: "@dev_x_mohit",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://mohitlakhara.vercel.app/#person",
        name: "Mohit Lakhara",
        url: "https://mohitlakhara.vercel.app",
        sameAs: [
          "https://github.com/dev-x-mohit",
          "https://linkedin.com/in/dev-x-mohit",
          "https://x.com/dev_x_mohit",
        ],
        jobTitle: "Full Stack & UI/UX Engineer",
        description:
          "Mohit Lakhara is a Full Stack & UI/UX Engineer based in Jaipur, building production SaaS, AI-powered tools, and open-source utilities.",
      },
      {
        "@type": "WebSite",
        "@id": "https://mohitlakhara.vercel.app/#website",
        url: "https://mohitlakhara.vercel.app",
        name: "Mohit Lakhara",
        alternateName: "Mohit Lakhara Portfolio",
        publisher: { "@id": "https://mohitlakhara.vercel.app/#person" },
        inLanguage: "en-IN",
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${chakra.variable} ${hanken.variable} ${jetbrains.variable}`}
    >
      <body className="antialiased overflow-x-clip">
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-D9MHVXCNQ2"
        />
        <Script
          id="gtag-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-D9MHVXCNQ2', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <SmoothScroll>
          <PortfolioTracker />
          <RealityBreakProvider>{children}</RealityBreakProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
