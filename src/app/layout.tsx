import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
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
  title: 'Terrain+ | Sport, santé médicale et performance au Sénégal',
  description:
    'Plateforme de mise en relation sportifs (18+) et médecins du sport vérifiés au Sénégal : suivi médical régulier, visio, dossiers chiffrés et prévention.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Terrain+ | Sport, santé médicale et performance au Sénégal',
    description:
      'Suivi médical sportif sécurisé, téléconsultation et réseau de médecins vérifiés au Sénégal.',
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
        {children}
      </body>
    </html>
  );
}
