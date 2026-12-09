import React from 'react';
import { Image, Text, View } from 'react-native';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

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

/** Complete app wordmark: the companion mark with its two-line name. */
export function BrandLockup({
  size = 44,
  compact = false,
}: {
  size?: number;
  compact?: boolean;
}) {
  const colors = useColors();

  return (
    <View
      accessible
      accessibilityLabel="Ramadan Companion"
      style={{ flexDirection: 'row', alignItems: 'center', gap: compact ? 7 : 9 }}
    >
      <BrandMark size={size} />
      <View style={{ justifyContent: 'center', gap: 1 }}>
        <Text
          style={{
            color: colors.foreground,
            fontFamily: fonts.bodyBold,
            fontSize: compact ? 8 : 9.5,
            lineHeight: compact ? 10 : 12,
            letterSpacing: compact ? 0.6 : 1.1,
          }}
        >
          RAMADAN
        </Text>
        <Text
          style={{
            color: colors.foreground,
            fontFamily: fonts.bodyBold,
            fontSize: compact ? 8 : 9.5,
            lineHeight: compact ? 10 : 12,
            letterSpacing: compact ? 0.6 : 1.1,
          }}
        >
          COMPANION
        </Text>
      </View>
    </View>
  );
}
