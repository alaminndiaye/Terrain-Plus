import React from 'react';
import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { LandingPageView } from '@/components/landing/LandingPageView';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-landing-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-landing-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Terrain Plus — Se soigner et reprendre le sport, sans repartir de zéro',
  description:
    'Trouvez un soignant vérifié, consultez et suivez votre reprise sportive au Sénégal. Inscription gratuite.',
};

export default function HomeLandingPage() {
  return <LandingPageView fontClassName={`${spaceGrotesk.variable} ${inter.variable}`} />;
}
