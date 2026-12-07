/**
 * Semantic design tokens for Ramadan Companion.
 *
 * "Dusk at Maghrib": warm ivory light, muted lavender sky, sand-gold glow,
 * sage and dusty rose. Every tone is low-saturation so the palette blends
 * and nothing competes for attention.
 */

const colors = {
  light: {
    text: '#3e3650',
    tint: '#7d6f97',

    // Surfaces
    background: '#f7f3ee',
    foreground: '#3e3650',
    card: '#fffdfa',
    cardForeground: '#3e3650',

    // Primary: dusty lavender
    primary: '#7d6f97',
    primaryForeground: '#fffdfa',

    secondary: '#efebf3',
    secondaryForeground: '#5d5274',

    muted: '#f4f0ea',
    mutedForeground: '#8d8598',

    // Accent: soft sand gold
    accent: '#d6b98a',
    accentSoft: '#f4ecdd',
    accentForeground: '#7a6040',

    // Success: sage
    success: '#88a893',
    successSoft: '#e8f0ea',
    successForeground: '#466352',
    checkedSurface: '#f6f9f5',
    checkedBorder: '#dbe7de',

    // Warm "in progress" tone used below 50%
    warm: '#c9a774',
    warmSoft: '#f3eadb',
    warmSurface: '#faf5ec',

    // Dusty rose
    pink: '#c79aa8',
    pinkSoft: '#f5e8ec',
    pinkForeground: '#8a5a69',

    destructive: '#b97a7a',
    destructiveForeground: '#fffdfa',

    border: '#ece5dc',
    input: '#e4dcd2',

    // Background wash
    gradientStart: '#f8f4ee',
    gradientMid: '#f2eef4',
    gradientEnd: '#f7f1ea',

    // Soft hero gradients (lavender dusk -> rose, slate -> lavender)
    heroStart: '#9a8cb4',
    heroEnd: '#c39cad',
    heroCoolStart: '#8a9bb4',
    heroCoolEnd: '#a093bb',
    onHero: '#fffdfa',
    onHeroMuted: '#f6f0f4',

    shadow: '#5d5274',
  },

  // Night palette: deep plum-indigo sky after Isha, soft moonlit text,
  // the same sand-gold, sage and rose glowing gently.
  dark: {
    text: '#ece6f0',
    tint: '#b3a5cf',

    background: '#1c1a26',
    foreground: '#ece6f0',
    card: '#25222f',
    cardForeground: '#ece6f0',

    primary: '#b3a5cf',
    primaryForeground: '#1c1a26',

    secondary: '#2f2b3c',
    secondaryForeground: '#d4cbe3',

    muted: '#2a2735',
    mutedForeground: '#9e97ac',

    accent: '#d6b98a',
    accentSoft: '#3a3227',
    accentForeground: '#e8d2aa',

    success: '#8fb39b',
    successSoft: '#26332c',
    successForeground: '#b9d5c1',
    checkedSurface: '#212925',
    checkedBorder: '#30423a',

    warm: '#d1b07c',
    warmSoft: '#3a3227',
    warmSurface: '#2a2520',

    pink: '#c79aa8',
    pinkSoft: '#3a2a31',
    pinkForeground: '#e4bcc8',

    destructive: '#d69a9a',
    destructiveForeground: '#1c1a26',

    border: '#34303f',
    input: '#3b3648',

    gradientStart: '#1c1a26',
    gradientMid: '#221f2e',
    gradientEnd: '#1e1b25',

    heroStart: '#6f6490',
    heroEnd: '#8d6b7d',
    heroCoolStart: '#5f6f8a',
    heroCoolEnd: '#71668f',
    onHero: '#f4eef6',
    onHeroMuted: '#e2d8e6',

    shadow: '#000000',
  },

  radius: 18,
};

export default colors;
