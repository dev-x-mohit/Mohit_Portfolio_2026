import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Space_Grotesk, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeToggle } from "@/components/ThemeToggle";
import Navbar from "@/components/Navbar";
import { GlobalProvider } from "@/context/GlobalContext";
import SmoothScroll from "@/components/SmoothScroll";
import Footer from "@/components/Footer";
import Script from "next/script";

const GlobeBackground = dynamic(() => import("@/components/GlobeBackground"), {
  ssr: false,
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-display",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Mohit Lakhara | Full Stack Developer",
  description: "Portfolio of Mohit Lakhara — Full Stack Developer based in Jaipur, building for the world. SaaS products, open-source tools like OptiKit, and high-performance web experiences.",
  authors: [{ name: "Mohit Lakhara" }],
  creator: "Mohit Lakhara",
  metadataBase: new URL('https://mohitlakhara.vercel.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Mohit Lakhara | Full Stack Developer",
    description: "Full Stack Developer based in Jaipur, building for the world. SaaS products, open-source tools like OptiKit, and high-performance web experiences.",
    url: 'https://mohitlakhara.vercel.app/',
    siteName: 'Mohit Lakhara Portfolio',
    images: [
      {
        url: 'https://res.cloudinary.com/dhjkbcdfm/image/upload/v1782579876/portfolio/og-home.webp',
        width: 1200,
        height: 630,
        alt: 'Mohit Lakhara — Full Stack Developer',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mohit Lakhara | Full Stack Developer',
    description: "Full Stack Developer based in Jaipur, building for the world. SaaS products, open-source tools, and high-performance web experiences.",
    images: ['https://res.cloudinary.com/dhjkbcdfm/image/upload/v1782579876/portfolio/og-home.webp'],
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
    "@type": "Person",
    "name": "Mohit Lakhara",
    "url": "https://mohitlakhara.vercel.app/",
    "sameAs": [
      "https://github.com/dev-x-mohit",
      "https://linkedin.com/in/dev-x-mohit"
    ],
    "jobTitle": "Full Stack Developer",
    "worksFor": {
      "@type": "Organization",
      "name": "Freelance & Open Source"
    },
    "description": "Mohit Lakhara is a Full Stack Developer based in Jaipur, building for the world. Creator of OptiKit, an open-source utility library on NPM."
  };

  return (
    <html lang="en" data-theme="dark" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}if(!t)t='dark';document.documentElement.dataset.theme=t;if(t==='dark'){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}})();`,
          }}
        />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} antialiased transition-colors duration-200 overflow-x-hidden`}
      >
        <Script
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=G-D9MHVXCNQ2`}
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

        {/* Global 3D Wireframe Globe Background mounted once */}
        <GlobeBackground />

        <SmoothScroll>
          <Navbar />
          <GlobalProvider>
            {children}
            <Footer />
          </GlobalProvider>
        </SmoothScroll>

        <ThemeToggle />
      </body>
    </html>
  );
}
