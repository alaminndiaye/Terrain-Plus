import React from 'react';
import type { Metadata } from 'next';
import { LandingPageView } from '@/components/landing/LandingPageView';

export const metadata: Metadata = {
  title: 'Terrain Plus — Se soigner et reprendre le sport, sans repartir de zéro',
  description:
    'Trouvez un soignant vérifié, consultez et suivez votre reprise sportive au Sénégal. Inscription gratuite.',
};

export default function HomeLandingPage() {
  return <LandingPageView fontClassName="" />;
}
