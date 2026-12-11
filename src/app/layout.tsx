import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { MotionProvider } from '@/components/MotionProvider';
import './globals.css';

const plusJakarta = localFont({
  src: '../fonts/plus-jakarta-sans-latin.woff2',
  weight: '200 800',
  variable: '--font-jakarta',
  display: 'swap',
});

const dmSans = localFont({
  src: '../fonts/dm-sans-latin.woff2',
  weight: '100 1000',
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = localFont({
  src: '../fonts/jetbrains-mono-latin.woff2',
  weight: '100 800',
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Terrain Plus | Défis 2 — Sport, santé et performance',
  description:
    'Dossier de présentation de Terrain Plus (Ndeye Amy Kambaye et Mouhamadou Al Amin Ndiaye, Université Iba Der Thiam) — projet en conception au Sénégal autour du basketball.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Terrain Plus | Défis 2 — Sport, santé et performance',
    description:
      'Dossier de conception et maquette interactive sans inscription — Université Iba Der Thiam, Sénégal (basketball).',
    type: 'website',
    locale: 'fr_SN',
  },
};

export const viewport: Viewport = {
  themeColor: '#F7F3EA',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}>
      <body className={`${dmSans.className} min-h-screen antialiased tp-ambient`}>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
