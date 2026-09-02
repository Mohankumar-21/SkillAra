/**
 * Share in-flight promises so React StrictMode remounts (and sibling callers)
 * do not fire duplicate network requests. No result cache — callers always get
 * fresh data once the shared request settles.
 */
export function createInflightDedupe(fetcher) {
  const inflight = new Map();

  return function deduped(key = "default", ...args) {
    if (inflight.has(key)) return inflight.get(key);

    const request = Promise.resolve()
      .then(() => fetcher(...args))
      .finally(() => {
        inflight.delete(key);
      });

    inflight.set(key, request);
    return request;
  };
}
