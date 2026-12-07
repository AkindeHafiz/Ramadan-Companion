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

  radius: 18,
};

export default colors;
