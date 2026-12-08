---
name: Main-screen brand header alignment
description: Shared vertical placement for the Arabic and English brand block across mobile app screens.
---

On Home, align the “رَفِيقُ رَمَضَان / RAMADAN COMPANION” brand block with the same safe-area level as the Ramadan Readiness header. Keep the status bar clear, avoid shifting the full page, and preserve a visible gap before the screen title. On native, don't add the top safe-area inset a second time; preserve the explicit 67px top inset on web.

**Why:** The user compared the Home and Ramadan Readiness headers side by side and showed a large blank band above Home's brand.

**How to apply:** Use the same `KeyboardAwareScrollViewCompat` as Ramadan Readiness, account for the native tab's status-bar safe area only once, and compare the two headers on a phone.
