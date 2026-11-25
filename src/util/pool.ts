/**
 * Run `tasks` with at most `concurrency` in flight; results keep input order.
 * `slot` (0 .. concurrency-1) identifies the pool worker running the item, so
 * that callers can give each worker its own resources.
 */
export async function runPool<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number, slot: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const worker = async (slot: number) => {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i, slot);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, items.length)) }, (_, k) => worker(k)));
  return results;
}
