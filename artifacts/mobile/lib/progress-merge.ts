type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function equalJson(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((value, index) => equalJson(value, right[index]))
    );
  }
  if (!isRecord(left) || !isRecord(right)) return false;
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every((key) => key in right && equalJson(left[key], right[key]))
  );
}

/**
 * Merge two device snapshots against the last shared snapshot.
 * Independent edits are combined; if both devices changed the same value,
 * the local device wins deterministically.
 */
export function mergeProgress<T>(base: T, local: T, remote: T): T {
  return mergeValue(base, local, remote) as T;
}

function mergeValue(
  base: unknown,
  local: unknown,
  remote: unknown,
  field?: string,
): unknown {
  if (equalJson(local, base)) return remote;

  if (
    (field === "makeupsDone" || field === "khatms") &&
    typeof base === "number" &&
    typeof local === "number" &&
    typeof remote === "number" &&
    local !== base &&
    remote !== base
  ) {
    return Math.max(0, base + (local - base) + (remote - base));
  }

  if (equalJson(remote, base) || equalJson(local, remote)) return local;

  if (isRecord(base) && isRecord(local) && isRecord(remote)) {
    const merged: JsonRecord = {};
    const keys = new Set([
      ...Object.keys(base),
      ...Object.keys(local),
      ...Object.keys(remote),
    ]);
    for (const key of keys) {
      const value = mergeValue(base[key], local[key], remote[key], key);
      if (value !== undefined) merged[key] = value;
    }
    return merged;
  }

  if (
    Array.isArray(base) &&
    Array.isArray(local) &&
    Array.isArray(remote) &&
    [...base, ...local, ...remote].every(
      (item) => isRecord(item) && typeof item.id === "string",
    )
  ) {
    const toRecord = (items: unknown[]) =>
      Object.fromEntries(
        items.map((item) => {
          const record = item as JsonRecord;
          return [record.id as string, record];
        }),
      );
    const merged = mergeValue(toRecord(base), toRecord(local), toRecord(remote));
    if (!isRecord(merged)) return local;
    const order = [
      ...base.map((item) => (item as JsonRecord).id as string),
      ...remote.map((item) => (item as JsonRecord).id as string),
      ...local.map((item) => (item as JsonRecord).id as string),
    ];
    return [...new Set(order)].flatMap((id) =>
      id in merged ? [merged[id]] : [],
    );
  }

  return local;
}

export { equalJson as equalProgress };
