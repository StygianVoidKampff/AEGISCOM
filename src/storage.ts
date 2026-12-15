import { prefix, readAll, schema, type Campaign } from "./base";

const campaigns = "campaigns";
const settings = "settings";
export type BaseIdentity = { name: string; designation: string };
let db: IDBDatabase;
export class SaveConflict extends Error {}
class UpgradeBlocked extends Error {}

export function storageMessage(reason: unknown, opening = false) {
  const name = reason instanceof Error ? reason.name : "UnknownError";
  const cause =
    reason instanceof UpgradeBlocked
      ? "Another AEGISCOM tab is blocking the database update."
      : name === "QuotaExceededError"
        ? "The browser's storage quota is full."
        : name === "SecurityError" || name === "NotAllowedError"
          ? "The browser denied database access."
          : name === "ZodError"
            ? "A saved campaign failed validation."
            : opening
              ? "Could not open campaign storage (" + name + ")."
              : "Could not save campaign changes (" + name + ").";
  return cause + " Export before leaving.";
}

function finished(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("Save aborted"));
  });
}
export async function loadCampaigns(): Promise<Campaign[]> {
  const tx = db.transaction(campaigns);
  const request = tx.objectStore(campaigns).getAll();
  await finished(tx);
  return request.result
    .filter((value) => value.revision !== "deleted")
    .map((value) => schema.parse(value));
}
export async function initialize() {
  if (!globalThis.indexedDB)
    throw new DOMException("IndexedDB unavailable", "NotAllowedError");
  db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("aegiscom", 2);
    let blocked = false;
    request.onupgradeneeded = () => {
      const database = request.result;
      const old = database.objectStoreNames.contains(campaigns)
        ? request.transaction!.objectStore(campaigns)
        : undefined;
      // Two layouts shipped as v1. Preserve the original ID-only store and
      // copy it inside the upgrade transaction before importing localStorage.
      if (old?.keyPath === "id") old.name = "campaigns-v1";
      const store =
        old?.name === campaigns
          ? old
          : database.createObjectStore(campaigns, {
              keyPath: ["id", "revision"],
            });
      if (!store.indexNames.contains("byId"))
        store.createIndex("byId", "id", { unique: true });
      if (old && old !== store) {
        const cursor = old.openCursor();
        cursor.onsuccess = () => {
          if (!cursor.result) return;
          store.add(cursor.result.value);
          cursor.result.continue();
        };
      }
      if (!database.objectStoreNames.contains(settings))
        database.createObjectStore(settings);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new UpgradeBlocked());
    };
    request.onsuccess = () =>
      blocked ? request.result.close() : resolve(request.result);
  });
  db.onversionchange = () => db.close();
  // Keep the original localStorage saves intact. A migrated campaign always wins.
  let legacy: Campaign[] = [];
  let legacyLast: string | null = null;
  try {
    legacy = readAll();
    legacyLast = localStorage.getItem("aegiscom:last");
  } catch {
    // Browser access to the old storage is independent of IndexedDB.
  }
  const tx = db.transaction([campaigns, settings], "readwrite");
  const store = tx.objectStore(campaigns);
  for (const save of legacy) {
    const existing = store.index("byId").getKey(save.id);
    existing.onsuccess = () => {
      if (existing.result === undefined) store.add(save);
    };
  }
  const last = tx.objectStore(settings).get("last");
  const base = tx.objectStore(settings).get("baseIdentity");
  await finished(tx);
  return {
    saves: await loadCampaigns(),
    last: last.result ?? legacyLast,
    identity: base.result as BaseIdentity | undefined,
  };
}
export async function saveIdentity(identity: BaseIdentity) {
  const tx = db.transaction(settings, "readwrite");
  tx.objectStore(settings).put(identity, "baseIdentity");
  tx.commit?.();
  await finished(tx);
}
export async function remember(id: string) {
  const tx = db.transaction(settings, "readwrite");
  tx.objectStore(settings).put(id, "last");
  tx.commit?.();
  await finished(tx);
}
export async function persist(snapshot: Campaign, previous?: string) {
  // Delete only the expected revision. If another tab has advanced it, the
  // unique campaign ID rejects the add and the entire transaction rolls back.
  // Queue every request before returning so an immediate reload is safe.
  const tx = db.transaction([campaigns, settings], "readwrite");
  const store = tx.objectStore(campaigns);
  if (previous) store.delete([snapshot.id, previous]);
  store.add(snapshot);
  tx.objectStore(settings).put(snapshot.id, "last");
  await commitSave(tx);
}

export async function removeCampaign(
  id: string,
  revision: string,
  next: Campaign,
  create: boolean,
) {
  const legacy = "campaigns-v1";
  const stores = [campaigns, settings];
  if (db.objectStoreNames.contains(legacy)) stores.push(legacy);
  const tx = db.transaction(stores, "readwrite");
  const store = tx.objectStore(campaigns);
  store.delete([id, revision]);
  // Keep only the ID so stale tabs and legacy imports cannot restore deleted data.
  // A mismatched revision trips the unique byId index and rolls back deletion.
  store.add({ id, revision: "deleted" });
  if (stores.includes(legacy)) tx.objectStore(legacy).delete(id);
  if (create) store.add(next);
  tx.objectStore(settings).put(next.id, "last");
  await commitSave(tx);
  try {
    localStorage.removeItem(prefix + id);
    if (localStorage.getItem("aegiscom:last") === id)
      localStorage.removeItem("aegiscom:last");
  } catch {
    // The ID marker still prevents migration if localStorage becomes available later.
  }
}

async function commitSave(tx: IDBTransaction) {
  tx.commit?.();
  try {
    await finished(tx);
  } catch (error) {
    if (error instanceof DOMException && error.name === "ConstraintError")
      throw new SaveConflict();
    throw error;
  }
}
