import type { Metadata, Viewport } from 'next';
import { Fredoka, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const fredoka = Fredoka({
  variable: '--font-fredoka',
  subsets: ['latin'],
  weight: ['600', '700'],
});

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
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
  themeColor: '#2563EB',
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
      className={`${fredoka.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F9FC] text-[#0F172A] font-sans">
        {children}
      </body>
    </html>
  );
}
