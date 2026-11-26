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
        src: '/mascot-kancil.jpg',
        sizes: '1024x1024',
        type: 'image/jpeg',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
