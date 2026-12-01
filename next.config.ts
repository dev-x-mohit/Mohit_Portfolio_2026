import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'github.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'opengraph.githubassets.com',
      }
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
  async redirects() {
    const alternateDomains = [
      'portfoliomohit.vercel.app',
      'portfolio-mohit.vercel.app',
      'portfoliomohitlakhara.vercel.app',
      'portfolio-mohit-lakhara.vercel.app',
      'lakharamohit.vercel.app',
      'lakhara-mohit.vercel.app',
      'mohit.vercel.app',
      'lakhara.vercel.app',
      'mohit-lakhara.vercel.app',
      'mohitportfolio.vercel.app',
      'mohit-portfolio.vercel.app',
      'mohitlakharaportfolio.vercel.app',
      'mohit-lakhara-portfolio.vercel.app',
      'mlakhara.vercel.app',
      'm-lakhara.vercel.app'
    ];

    return alternateDomains.map(domain => ({
      source: '/:path*',
      has: [
        {
          type: 'host',
          value: domain,
        },
      ],
      destination: 'https://mohitlakhara.vercel.app/:path*',
      permanent: true,
    }));
  },
};

export default nextConfig;
