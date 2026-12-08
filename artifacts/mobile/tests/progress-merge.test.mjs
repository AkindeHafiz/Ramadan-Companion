import assert from 'node:assert/strict';
import test from 'node:test';

import { equalProgress, mergeProgress } from '../lib/progress-merge.ts';

test('combines independent nested edits from both devices', () => {
  const base = {
    readiness: { health: false },
    notes: {},
  };
  const local = {
    readiness: { health: true },
    notes: { local: { goal: 'Read each day' } },
  };
  const remote = {
    readiness: { health: false, meals: true },
    notes: { remote: { goal: 'Rest earlier' } },
  };

  assert.deepEqual(mergeProgress(base, local, remote), {
    readiness: { health: true, meals: true },
    notes: {
      local: { goal: 'Read each day' },
      remote: { goal: 'Rest earlier' },
    },
  });
});

test('keeps the local device value when both devices change the same value', () => {
  const base = { gender: 'male', readiness: { health: false } };
  const local = { gender: 'female', readiness: { health: true } };
  const remote = { gender: 'male', readiness: { health: false } };

  assert.deepEqual(mergeProgress(base, local, remote), local);
});

test('keeps a remote edit when the local device did not change that value', () => {
  const base = { reminders: { hour: 19 }, khatms: 0 };
  const local = { reminders: { hour: 19 }, khatms: 1 };
  const remote = { reminders: { hour: 21 }, khatms: 0 };

  assert.deepEqual(mergeProgress(base, local, remote), {
    reminders: { hour: 21 },
    khatms: 1,
  });
});

test('applies local deletion if the remote copy did not change the key', () => {
  const base = { notes: { goal: { current: 'Read' } } };
  const local = { notes: {} };
  const remote = { notes: { goal: { current: 'Read' } } };

  assert.deepEqual(mergeProgress(base, local, remote), { notes: {} });
});

test('combines separate custom deeds and counter increments', () => {
  const base = {
    customDeeds: [{ id: 'existing', text: 'Read' }],
    khatms: 2,
    makeupsDone: 1,
  };
  const local = {
    customDeeds: [
      { id: 'existing', text: 'Read' },
      { id: 'local', text: 'Give charity' },
    ],
    khatms: 3,
    makeupsDone: 2,
  };
  const remote = {
    customDeeds: [
      { id: 'existing', text: 'Read' },
      { id: 'remote', text: 'Call family' },
    ],
    khatms: 3,
    makeupsDone: 2,
  };

  assert.deepEqual(mergeProgress(base, local, remote), {
    customDeeds: [
      { id: 'existing', text: 'Read' },
      { id: 'remote', text: 'Call family' },
      { id: 'local', text: 'Give charity' },
    ],
    khatms: 4,
    makeupsDone: 3,
  });
});

test('compares JSON records without relying on property order', () => {
  assert.equal(equalProgress({ first: 1, second: 2 }, { second: 2, first: 1 }), true);
});
