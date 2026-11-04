// In-memory stand-in for the artifact `db` capability: paths, get/set/update/delete,
// where/orderBy/limit, ordering by document id when no orderBy is given.
// Optional fault injection: `failEvery` makes every n-th call reject with resource_exhausted once.
export function createFakeDb({ failEvery = 0 } = {}) {
  const store = new Map();
  const listeners = new Set();
  let calls = 0;
  // Live listeners: every write notifies all of them on the next tick, like the real store's realtime stream.
  const notify = () => setTimeout(() => { for (const l of [...listeners]) l(); }, 0);
  const maybeFail = () => { calls++; if (failEvery && calls % failEvery === 0) return Promise.reject({ code: "resource_exhausted", message: "busy" }); return null; };
  const segs = p => p.split("/");
  const snap = (path) => { const has = store.has(path); const body = has ? structuredClone(store.get(path)) : undefined; return { id: segs(path).at(-1), exists: has, data: () => body ? structuredClone(body) : undefined, metadata: { fromCache: false, hasPendingWrites: false } }; };
  function docRef(path) {
    if (segs(path).length % 2) throw new TypeError("doc path needs an even segment count: " + path);
    return {
      id: segs(path).at(-1), path,
      get: async () => (maybeFail() || snap(path)),
      set: async (d) => { const f = maybeFail(); if (f) return f; if (!d || typeof d !== "object" || Array.isArray(d)) throw { code: "invalid_argument" }; store.set(path, structuredClone(d)); notify(); },
      update: async (d) => { const f = maybeFail(); if (f) return f; if (!store.has(path)) throw { code: "invalid_argument" }; store.set(path, { ...store.get(path), ...structuredClone(d) }); notify(); },
      delete: async () => { const f = maybeFail(); if (f) return f; store.delete(path); notify(); },
      collection: (sub) => colRef(path + "/" + sub),
      onSnapshot: (next) => { const l = () => next(snap(path)); listeners.add(l); setTimeout(l, 0); return () => listeners.delete(l); },
    };
  }
  function query(path, filters = [], order = null, lim = 1000) {
    const run = () => {
      const depth = segs(path).length + 1;
      let rows = [...store.keys()].filter(k => k.startsWith(path + "/") && segs(k).length === depth).map(k => ({ k, body: store.get(k) }));
      for (const [f, op, v] of filters) rows = rows.filter(r => { const x = r.body[f]; if (x === undefined) return false; return op === ">=" ? x >= v : op === ">" ? x > v : op === "==" ? x === v : op === "<" ? x < v : op === "<=" ? x <= v : true; });
      if (order) rows.sort((a, b) => { const x = a.body[order.f], y = b.body[order.f]; if (x === undefined) return 1; if (y === undefined) return -1; return (x < y ? -1 : x > y ? 1 : 0) * (order.dir === "desc" ? -1 : 1); });
      else rows.sort((a, b) => (a.k < b.k ? -1 : 1));
      rows = rows.slice(0, lim);
      const docs = rows.map(r => snap(r.k));
      return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false } };
    };
    return {
      where: (f, op, v) => query(path, [...filters, [f, op, v]], order, lim),
      orderBy: (f, dir = "asc") => query(path, filters, { f, dir }, lim),
      limit: (n) => { if (n < 1 || n > 1000) throw { code: "invalid_argument" }; return query(path, filters, order, n); },
      get: async () => (maybeFail() || run()),
      onSnapshot: (next) => { const l = () => next(run()); listeners.add(l); setTimeout(l, 0); return () => listeners.delete(l); },
    };
  }
  function colRef(path) {
    if (segs(path).length % 2 === 0) throw new TypeError("collection path needs an odd segment count: " + path);
    return { path, ...query(path), doc: (id) => docRef(path + "/" + (id || Math.random().toString(36).slice(2))), add: async (d) => { const r = docRef(path + "/" + Math.random().toString(36).slice(2)); await r.set(d); return r; } };
  }
  return { doc: docRef, collection: colRef, _store: store, _listeners: listeners };
}
