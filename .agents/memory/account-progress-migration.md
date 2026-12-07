---
name: Progress ownership migration
description: The ownership rule for migrating pre-account tracker data
---
Unscoped tracker data from before sign-in belongs to the first authenticated account that migrates it. Persist that data under the account key before removing the legacy device key, and do not offer that legacy value to subsequent accounts on the same device.

**Why:** the pre-sign-in data has no owner identity, so assigning it more than once could expose one person's progress to another account.

**How to apply:** preserve the one-time claim behavior whenever local storage or account-switch migration is changed.
