import React from 'react';
import { MotionProvider } from '@/components/MotionProvider';
import { PlatformShowcaseView } from '@/components/showcase/PlatformShowcaseView';

export default function PresentationPage() {
  return (
    <MotionProvider>
      <PlatformShowcaseView />
    </MotionProvider>
  );
}
