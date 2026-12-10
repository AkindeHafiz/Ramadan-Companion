---
name: Main-screen brand header alignment
description: Shared vertical placement for the English brand lockup across mobile app screens.
---

On Home, align the full “RAMADAN / COMPANION” wordmark with the same safe-area level as the Ramadan Readiness header. Do not show the “Rafiq Ramadan” Arabic inscription on app pages. Keep the status bar clear, avoid shifting the full page, and preserve a visible gap before the screen title. On native, don't add the top safe-area inset a second time; preserve the explicit 67px top inset on web.

**Why:** The user compared the Home and Ramadan Readiness headers, asked to remove the Arabic brand inscription from every page, and still wants the English brand lockup aligned consistently.

**How to apply:** Use the same `KeyboardAwareScrollViewCompat` as Ramadan Readiness, account for the native tab's status-bar safe area only once, and compare the two headers on a phone.
