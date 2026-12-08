/**
 * Hide cached progress while the current account is still being hydrated.
 * A null account represents signed-out local progress, not a prior user.
 */
export function selectAccountScopedState<T>(
  state: T,
  currentAccountId: string | null,
  loadedAccountId: string | null | undefined,
  emptyState: T,
): T {
  return loadedAccountId === currentAccountId ? state : emptyState;
}
