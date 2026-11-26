import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FokusKeluarga — Sinkronisasi Fokus Pelajar & Orang Tua',
    short_name: 'FokusKeluarga',
    description:
      'Aplikasi sinkronisasi status fokus pelajar dan antrean suruhan orang tua secara real-time.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F9FC',
    theme_color: '#2563EB',
    lang: 'id',
    icons: [
      {
        src: '/images/apple-icon-180.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/images/pwa-icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
