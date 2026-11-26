import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import './globals.css';

const fredoka = Fredoka({
  variable: '--font-fredoka',
  subsets: ['latin'],
  weight: ['600', '700'],
});

const nunito = Nunito({
  variable: '--font-nunito',
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'FokusKeluarga — Sinkronisasi Fokus Pelajar & Orang Tua',
  description:
    'Aplikasi sinkronisasi status fokus belajar, pemecah tugas kecil, dan antrean suruhan orang tua secara real-time.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/mascot-kancil.jpg',
    apple: '/mascot-kancil.jpg',
  },
};

export const viewport: Viewport = {
  themeColor: '#658ABB',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#D5DAE1] text-[#162221] font-sans">
        {children}
      </body>
    </html>
  );
}
