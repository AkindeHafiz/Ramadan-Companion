/**
 * Semantic design tokens for Ramadan Companion.
 *
 * Charcoal surfaces with four soft pastel accents: sage green, butter
 * yellow, blush pink and periwinkle purple. Pastel cards carry dark ink
 * text; plain surfaces carry the accents as highlights.
 */

// Shared pastel accents
const sage = '#8cc68b';
const butter = '#f9d27c';
const blush = '#f5a9c6';
const periwinkle = '#7b6ae0';
const ink = '#1c1c22';

const colors = {
  light: {
    text: '#1e1e24',
    tint: periwinkle,

    background: '#f4f3f0',
    foreground: '#1e1e24',
    card: '#ffffff',
    cardForeground: '#1e1e24',

    primary: periwinkle,
    primaryForeground: '#ffffff',

    secondary: '#ecebf8',
    secondaryForeground: '#4c3fb0',

    muted: '#f2f1ee',
    mutedForeground: '#6f6f7a',

    accent: '#e7b752',
    accentSoft: '#fcf0d2',
    accentForeground: '#7d5a10',

    success: '#6fb46e',
    successSoft: '#e3f2e2',
    successForeground: '#2f6a2f',
    checkedSurface: '#f3f9f2',
    checkedBorder: '#d3eacf',

    warm: '#e7b752',
    warmSoft: '#fbeccb',
    warmSurface: '#fdf6e4',

    pink: blush,
    pinkSoft: '#fde8f0',
    pinkForeground: '#9a3d63',

    destructive: '#d25f6f',
    destructiveForeground: '#ffffff',

    border: '#e7e5e0',
    input: '#dcdad4',

    gradientStart: '#f4f3f0',
    gradientMid: '#f4f3f0',
    gradientEnd: '#f4f3f0',

    // Solid pastel cards with dark ink text
    heroStart: blush,
    heroEnd: '#f7b9d1',
    heroCoolStart: sage,
    heroCoolEnd: '#9dd09b',
    heroCompleteStart: butter,
    heroCompleteEnd: '#fbdc96',
    onHero: ink,
    onHeroMuted: '#3a3a42',

    shadow: '#1c1c22',
  },

  dark: {
    text: '#f5f5f7',
    tint: '#9a8cf0',

    background: '#1e1e24',
    foreground: '#f5f5f7',
    card: '#2a2a31',
    cardForeground: '#f5f5f7',

    primary: '#9a8cf0',
    primaryForeground: '#ffffff',

    secondary: '#33333c',
    secondaryForeground: '#c9c2ff',

    muted: '#26262d',
    mutedForeground: '#8e8e99',

    accent: butter,
    accentSoft: '#3a3427',
    accentForeground: butter,

    success: sage,
    successSoft: '#2a3a2b',
    successForeground: '#a9d8a8',
    checkedSurface: '#262e28',
    checkedBorder: '#344636',

    warm: butter,
    warmSoft: '#3a3427',
    warmSurface: '#2e2b24',

    pink: blush,
    pinkSoft: '#3d2c34',
    pinkForeground: '#f8c1d6',

    destructive: '#ef8a98',
    destructiveForeground: ink,

    border: '#35353d',
    input: '#3d3d46',

    gradientStart: '#1e1e24',
    gradientMid: '#1e1e24',
    gradientEnd: '#1e1e24',

    heroStart: blush,
    heroEnd: '#f7b9d1',
    heroCoolStart: sage,
    heroCoolEnd: '#9dd09b',
    heroCompleteStart: butter,
    heroCompleteEnd: '#fbdc96',
    onHero: ink,
    onHeroMuted: '#3a3a42',

    shadow: '#000000',
  },

  radius: 22,
};

export default colors;
