export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export interface LegacyProgressClaim {
  legacyRaw: string | null;
  isOwner: boolean;
}

let claimQueue: Promise<void> = Promise.resolve();

async function withClaimLock<T>(operation: () => Promise<T>): Promise<T> {
  const previous = claimQueue;
  let release!: () => void;
  claimQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await operation();
  } finally {
    release();
  }
}

/**
 * Reserve unowned legacy progress for one account before another account can
 * read it. The persisted owner marker also survives an interrupted migration.
 */
export function claimLegacyProgressForAccount(
  storage: KeyValueStorage,
  legacyKey: string,
  ownerKey: string,
  accountId: string,
): Promise<LegacyProgressClaim> {
  return withClaimLock(async () => {
    const owner = await storage.getItem(ownerKey);
    if (owner !== null) {
      if (owner !== accountId) return { legacyRaw: null, isOwner: false };
      return {
        legacyRaw: await storage.getItem(legacyKey),
        isOwner: true,
      };
    }

    const legacyRaw = await storage.getItem(legacyKey);
    if (legacyRaw === null) return { legacyRaw: null, isOwner: false };

    await storage.setItem(ownerKey, accountId);
    return { legacyRaw, isOwner: true };
  });
}

/**
 * Keep the legacy copy until the account-scoped state and sync metadata have
 * both been stored. If persistence fails, the original data remains available
 * to its recorded owner for a later retry.
 */
export async function persistClaimedLegacyProgress(
  storage: KeyValueStorage,
  options: {
    legacyKey: string;
    ownerKey: string;
    accountId: string;
    claim: LegacyProgressClaim;
  },
  persistAccountState: () => Promise<void>,
): Promise<void> {
  await persistAccountState();
  if (!options.claim.isOwner || options.claim.legacyRaw === null) return;

  const owner = await storage.getItem(options.ownerKey);
  if (owner === options.accountId) {
    await storage.removeItem(options.legacyKey);
  }
}
