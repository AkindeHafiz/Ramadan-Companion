import React from 'react';
import { Image } from 'react-native';

/** Shared companion logo used alongside the readable app name. */
export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <Image
      source={require('../assets/images/companion-logo.png')}
      resizeMode="contain"
      accessible
      accessibilityLabel="Ramadan Companion logo"
      style={{ width: size, height: size }}
    />
  );
}
