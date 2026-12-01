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
  title: 'Terrain+ | Médecine du sport & suivi terrain',
  description:
    'Consultations vidéo et suivi médical pour sportifs majeurs (18+) au Sénégal : médecins vérifiés ONMSN, journal de charge et prévention.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Terrain+ | Médecine du sport & suivi terrain',
    description:
      'Consultations vidéo avec des médecins vérifiés, journal d’entraînement et suivi de reprise sportive au Sénégal.',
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
