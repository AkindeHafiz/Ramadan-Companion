export interface ProgressRetryOptions {
  accountId: string;
  intervalMs?: number;
  getActiveAccountId: () => string | null;
  isCloudReady: () => boolean;
  refetchProgress: () => void;
  retryPendingSave: () => void;
}

export function retryProgressForCurrentPhase(
  accountId: string,
  activeAccountId: string | null,
  cloudReady: boolean,
  refetchProgress: () => void,
  retryPendingSave: () => void,
): boolean {
  if (activeAccountId !== accountId) return false;
  if (cloudReady) retryPendingSave();
  else refetchProgress();
  return true;
}

export function startProgressRetryTimer({
  accountId,
  intervalMs = 30_000,
  getActiveAccountId,
  isCloudReady,
  refetchProgress,
  retryPendingSave,
}: ProgressRetryOptions): () => void {
  const timer = setInterval(() => {
    retryProgressForCurrentPhase(
      accountId,
      getActiveAccountId(),
      isCloudReady(),
      refetchProgress,
      retryPendingSave,
    );
  }, intervalMs);
  return () => clearInterval(timer);
}
