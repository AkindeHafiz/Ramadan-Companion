---
name: Main-screen brand header alignment
description: Shared vertical placement for the Arabic and English brand block across mobile app screens.
---

On Home, align the “رَفِيقُ رَمَضَان / RAMADAN COMPANION” brand block with the same safe-area level as the Ramadan Readiness header. Keep the status bar clear, avoid shifting the full page, and preserve a visible gap before the screen title. Use the same scroll container as Ramadan Readiness rather than a one-off text transform.

**Why:** The user compared the Home and Ramadan Readiness headers side by side and asked for the brand block to match their vertical level; their scroll containers had different top-inset behavior.

**How to apply:** When adjusting the mobile screen header, use `KeyboardAwareScrollViewCompat` consistently and compare Home against Ramadan Readiness, especially around the native status bar.
