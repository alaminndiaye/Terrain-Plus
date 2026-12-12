import React from 'react';
import { MotionProvider } from '@/components/MotionProvider';
import { PlatformShowcaseView } from '@/components/showcase/PlatformShowcaseView';

export default function DossierPage() {
  return (
    <MotionProvider>
      <PlatformShowcaseView />
    </MotionProvider>
  );
}
