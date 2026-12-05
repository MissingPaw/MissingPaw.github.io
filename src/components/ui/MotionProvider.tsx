'use client';

import { LayoutGroup, MotionConfig } from 'framer-motion';

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id="prism-magic-move">
        {children}
      </LayoutGroup>
    </MotionConfig>
  );
}
