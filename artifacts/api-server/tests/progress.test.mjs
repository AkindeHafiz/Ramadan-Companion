import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import express from 'express';

import {
  GetProgressResponse,
  SaveProgressBody,
  SaveProgressResponse,
} from '../../../lib/api-zod/src/generated/api.ts';
import { createProgressRouter } from '../src/routes/progress-router.ts';

function createMemoryStore() {
  const records = new Map();
  return {
    async get(userId) {
      return records.get(userId) ?? null;
    },
    async save(userId, data, version) {
      const current = records.get(userId) ?? null;
      if (!current && version === 0) {
        const saved = { data, version: 1 };
        records.set(userId, saved);
        return saved;
      }
      if (current && current.version === version) {
        const saved = { data, version: current.version + 1 };
        records.set(userId, saved);
        return saved;
      }
      return null;
    },
  };
}

async function startProgressServer(t) {
  const app = express();
  const store = createMemoryStore();
  app.use(express.json());
  app.use(
    createProgressRouter({
      resolveUserId: (request) => request.header('x-test-user') ?? null,
      store,
      schemas: {
        getProgressResponse: GetProgressResponse,
        saveProgressBody: SaveProgressBody,
        saveProgressResponse: SaveProgressResponse,
      },
    }),
  );

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  return { store, url: `http://127.0.0.1:${address.port}/progress` };
}

test('authenticated progress reads and writes are isolated by account', async (t) => {
  const { url } = await startProgressServer(t);
  const headersFor = (account) => ({
    'content-type': 'application/json',
    'x-test-user': account,
  });

  const firstWrite = await fetch(url, {
    method: 'PUT',
    headers: headersFor('account-a'),
    body: JSON.stringify({ data: { readiness: { health: true } }, version: 0 }),
  });
  assert.equal(firstWrite.status, 200);
  assert.deepEqual(await firstWrite.json(), {
    data: { readiness: { health: true } },
    version: 1,
  });

  const secondAccountRead = await fetch(url, {
    headers: headersFor('account-b'),
  });
  assert.equal(secondAccountRead.status, 200);
  assert.deepEqual(await secondAccountRead.json(), { data: null, version: 0 });

  const secondWrite = await fetch(url, {
    method: 'PUT',
    headers: headersFor('account-b'),
    body: JSON.stringify({ data: { readiness: { meals: true } }, version: 0 }),
  });
  assert.equal(secondWrite.status, 200);

  const firstAccountRead = await fetch(url, {
    headers: headersFor('account-a'),
  });
  assert.deepEqual(await firstAccountRead.json(), {
    data: { readiness: { health: true } },
    version: 1,
  });

  // A second device signed in as the same account reads the same server record.
  const sameAccountSecondDevice = await fetch(url, {
    headers: headersFor('account-a'),
  });
  assert.deepEqual(await sameAccountSecondDevice.json(), {
    data: { readiness: { health: true } },
    version: 1,
  });
});

test('unauthenticated requests cannot read or write progress', async (t) => {
  const { url } = await startProgressServer(t);

  const read = await fetch(url);
  assert.equal(read.status, 401);

  const write = await fetch(url, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ data: { readiness: { health: true } }, version: 0 }),
  });
  assert.equal(write.status, 401);
});
