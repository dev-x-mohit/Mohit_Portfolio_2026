import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mohit Lakhara — Portfolio',
    short_name: 'dev × Mohit',
    description:
      'Portfolio of Mohit Lakhara — Full Stack & UI/UX Engineer based in Jaipur.',
    start_url: '/',
    display: 'standalone',
    background_color: '#090D22',
    theme_color: '#090D22',
    icons: [
      {
        src: '/web-app-manifest-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/web-app-manifest-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
