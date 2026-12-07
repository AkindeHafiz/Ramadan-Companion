/**
 * Semantic design tokens for Ramadan Companion.
 *
 * Charcoal surfaces with four soft pastel accents: sage green, terracotta
 * clay, blush pink and periwinkle purple. Pastel cards carry dark ink
 * text; plain surfaces carry the accents as highlights.
 */

// Shared pastel accents
const sage = '#8cc68b';
const clay = '#e9b19c';
const terracotta = '#c0705a';
const terracottaBright = '#e0907a';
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

    accent: terracotta,
    accentSoft: '#f6e4dd',
    accentForeground: '#7a3a28',

    success: '#6fb46e',
    successSoft: '#e3f2e2',
    successForeground: '#2f6a2f',
    checkedSurface: '#f3f9f2',
    checkedBorder: '#d3eacf',

    warm: terracotta,
    warmSoft: '#f3dcd3',
    warmSurface: '#fbf1ec',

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
    heroCompleteStart: clay,
    heroCompleteEnd: '#f0c4b4',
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

    accent: terracottaBright,
    accentSoft: '#3d2c27',
    accentForeground: '#f0b19f',

    success: sage,
    successSoft: '#2a3a2b',
    successForeground: '#a9d8a8',
    checkedSurface: '#262e28',
    checkedBorder: '#344636',

    warm: terracottaBright,
    warmSoft: '#3d2c27',
    warmSurface: '#2f2724',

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
    heroCompleteStart: clay,
    heroCompleteEnd: '#f0c4b4',
    onHero: ink,
    onHeroMuted: '#3a3a42',

    shadow: '#000000',
  },

  radius: 22,
};

// "Monochrome": ink black and paper white with soft lavender, mint and
// oat-beige cards, inspired by minimal finance apps.
const lavender = '#e3dcf1';
const mint = '#d2e6e1';
const oat = '#ebe6de';
const black = '#0f0f11';

type Palette = typeof colors.light;

const mono: { light: Palette; dark: Palette } = {
  light: {
    text: black,
    tint: black,

    background: '#f5f3f0',
    foreground: black,
    card: '#ffffff',
    cardForeground: black,

    primary: black,
    primaryForeground: '#ffffff',

    secondary: '#efebf6',
    secondaryForeground: '#3d3456',

    muted: '#f3f1ee',
    mutedForeground: '#76747c',

    accent: '#8c80b8',
    accentSoft: '#eee9f7',
    accentForeground: '#4a4070',

    success: black,
    successSoft: '#e3efec',
    successForeground: '#2c4a43',
    checkedSurface: '#fafaf9',
    checkedBorder: '#e2e0dc',

    warm: '#8c80b8',
    warmSoft: '#e9e4f3',
    warmSurface: '#f6f3fa',

    pink: '#d9b8c6',
    pinkSoft: '#f6ecf0',
    pinkForeground: '#7a4a5c',

    destructive: '#c2545f',
    destructiveForeground: '#ffffff',

    border: '#ebe8e3',
    input: '#dedad4',

    gradientStart: '#f5f3f0',
    gradientMid: '#f5f3f0',
    gradientEnd: '#f5f3f0',

    heroStart: lavender,
    heroEnd: lavender,
    heroCoolStart: mint,
    heroCoolEnd: mint,
    heroCompleteStart: oat,
    heroCompleteEnd: oat,
    onHero: black,
    onHeroMuted: '#4a4850',

    shadow: black,
  },

  dark: {
    text: '#f4f3f1',
    tint: '#ffffff',

    background: '#0b0b0d',
    foreground: '#f4f3f1',
    card: '#18181b',
    cardForeground: '#f4f3f1',

    primary: '#ffffff',
    primaryForeground: black,

    secondary: '#24232a',
    secondaryForeground: '#d9d1ef',

    muted: '#1d1d21',
    mutedForeground: '#8f8d96',

    accent: '#c9bdf0',
    accentSoft: '#2a2636',
    accentForeground: '#d9d1ef',

    success: '#ffffff',
    successSoft: '#1f2b28',
    successForeground: '#b9dad2',
    checkedSurface: '#141417',
    checkedBorder: '#2a2a2f',

    warm: '#c9bdf0',
    warmSoft: '#2a2636',
    warmSurface: '#1c1a22',

    pink: '#d9b8c6',
    pinkSoft: '#33262c',
    pinkForeground: '#ecc9d6',

    destructive: '#ec8a94',
    destructiveForeground: black,

    border: '#2a2a2f',
    input: '#333339',

    gradientStart: '#0b0b0d',
    gradientMid: '#0b0b0d',
    gradientEnd: '#0b0b0d',

    heroStart: lavender,
    heroEnd: lavender,
    heroCoolStart: mint,
    heroCoolEnd: mint,
    heroCompleteStart: oat,
    heroCompleteEnd: oat,
    onHero: black,
    onHeroMuted: '#4a4850',

    shadow: '#000000',
  },
};

export type PaletteName = 'pastel' | 'mono';

export const palettes: Record<PaletteName, { label: string; light: Palette; dark: Palette }> = {
  pastel: { label: 'Pastel', light: colors.light, dark: colors.dark },
  mono: { label: 'Monochrome', ...mono },
};

export default colors;
