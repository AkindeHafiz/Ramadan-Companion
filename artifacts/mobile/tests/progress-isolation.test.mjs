import assert from 'node:assert/strict';
import test from 'node:test';

import { selectAccountScopedState } from '../lib/account-scoped-state.ts';
import {
  claimLegacyProgressForAccount,
  persistClaimedLegacyProgress,
} from '../lib/legacy-progress-claim.ts';
import { startProgressRetryTimer } from '../lib/progress-retry.ts';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  const operations = [];
  return {
    values,
    operations,
    async getItem(key) {
      operations.push(`get:${key}`);
      return values.get(key) ?? null;
    },
    async setItem(key, value) {
      operations.push(`set:${key}`);
      values.set(key, value);
    },
    async removeItem(key) {
      operations.push(`remove:${key}`);
      values.delete(key);
    },
  };
}

test('only the first account can claim legacy progress on a device', async () => {
  const legacy = '{"readiness":{"health":true}}';
  const storage = memoryStorage({ legacy, 'legacy-owner': null });

  const [first, second] = await Promise.all([
    claimLegacyProgressForAccount(storage, 'legacy', 'legacy-owner', 'account-a'),
    claimLegacyProgressForAccount(storage, 'legacy', 'legacy-owner', 'account-b'),
  ]);

  assert.equal(first.isOwner, true);
  assert.equal(first.legacyRaw, legacy);
  assert.deepEqual(second, { legacyRaw: null, isOwner: false });
  assert.equal(storage.values.get('legacy-owner'), 'account-a');

  await persistClaimedLegacyProgress(
    storage,
    {
      legacyKey: 'legacy',
      ownerKey: 'legacy-owner',
      accountId: 'account-a',
      claim: first,
    },
    async () => {
      assert.equal(storage.values.get('legacy'), legacy);
      await storage.setItem('account:account-a', first.legacyRaw);
    },
  );

  assert.equal(storage.values.get('account:account-a'), legacy);
  assert.equal(storage.values.has('legacy'), false);
  assert.equal(storage.operations.indexOf('set:account:account-a') < storage.operations.indexOf('remove:legacy'), true);
});

test('an interrupted account write leaves legacy data for its owner to retry', async () => {
  const legacy = '{"readiness":{"health":true}}';
  const storage = memoryStorage({ legacy });
  const claim = await claimLegacyProgressForAccount(
    storage,
    'legacy',
    'legacy-owner',
    'account-a',
  );

  await assert.rejects(
    persistClaimedLegacyProgress(
      storage,
      {
        legacyKey: 'legacy',
        ownerKey: 'legacy-owner',
        accountId: 'account-a',
        claim,
      },
      async () => {
        throw new Error('temporary storage interruption');
      },
    ),
    /temporary storage interruption/,
  );
  assert.equal(storage.values.get('legacy'), legacy);

  const retry = await claimLegacyProgressForAccount(
    storage,
    'legacy',
    'legacy-owner',
    'account-a',
  );
  assert.equal(retry.isOwner, true);
  assert.equal(retry.legacyRaw, legacy);
});

test('account switching renders empty state until the new account is hydrated', () => {
  const accountA = { readiness: { health: true } };
  const accountB = { readiness: { meals: true } };
  const empty = { readiness: {} };

  assert.equal(selectAccountScopedState(accountA, 'account-b', 'account-a', empty), empty);
  assert.equal(selectAccountScopedState(accountB, 'account-b', 'account-b', empty), accountB);
  assert.equal(selectAccountScopedState(accountA, null, 'account-a', empty), empty);
});

test('offline progress retries the correct account request after connectivity returns', async (t) => {
  let activeAccountId = 'account-a';
  let cloudReady = false;
  let online = false;
  let fetchAttempts = 0;
  let saveAttempts = 0;

  const stop = startProgressRetryTimer({
    accountId: 'account-a',
    intervalMs: 5,
    getActiveAccountId: () => activeAccountId,
    isCloudReady: () => cloudReady,
    refetchProgress: () => {
      fetchAttempts += 1;
      if (online) cloudReady = true;
    },
    retryPendingSave: () => {
      saveAttempts += 1;
    },
  });
  t.after(stop);

  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.ok(fetchAttempts > 0);
  online = true;
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.ok(saveAttempts > 0);

  const savedAttempts = saveAttempts;
  activeAccountId = 'account-b';
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(saveAttempts, savedAttempts);
});
