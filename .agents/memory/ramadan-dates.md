---
name: Ramadan date table
description: How the app knows when Ramadan starts, and what to update yearly
---
Ramadan start dates are a hardcoded table (astronomical calendar, 1447–1451 AH), not fetched from an API. Each season is treated as 30 days.
**Why:** app is frontend-only with no backend; moon sighting can shift dates by a day.
**How to apply:** extend the table before 2030; countdown, fasting log, dashboard Ramadan mode and summary all derive from it.
