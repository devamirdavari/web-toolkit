import type { WebToolkitStorage, ModuleSettings } from "@/shared/types";
import { STORAGE_KEY } from "@/shared/types";
import { DEFAULT_THEME } from "@/shared/constants";

/**
 * Thin, typed wrapper around chrome.storage.local.
 * All module-enable state and per-module config lives here so that
 * background, content-script and UI surfaces stay in sync via
 * chrome.storage.onChanged.
 */

const DEFAULT_STORAGE: WebToolkitStorage = {
  modules: {},
  theme: DEFAULT_THEME,
  shortcuts: {}
};

export async function getStorage(): Promise<WebToolkitStorage> {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const stored = result[STORAGE_KEY] as WebToolkitStorage | undefined;
  if (!stored) return { ...DEFAULT_STORAGE };
  return {
    ...DEFAULT_STORAGE,
    ...stored,
    modules: { ...stored.modules }
  };
}

export async function setStorage(next: WebToolkitStorage): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: next });
}

export async function getModuleSettings(moduleId: string): Promise<ModuleSettings | undefined> {
  const storage = await getStorage();
  return storage.modules[moduleId];
}

export async function setModuleSettings(moduleId: string, settings: ModuleSettings): Promise<void> {
  const storage = await getStorage();
  storage.modules[moduleId] = settings;
  await setStorage(storage);
}

export async function setModuleEnabled(moduleId: string, enabled: boolean): Promise<void> {
  const storage = await getStorage();
  const existing = storage.modules[moduleId] ?? { enabled };
  storage.modules[moduleId] = { ...existing, enabled };
  await setStorage(storage);
}

/** Subscribes to any change of the settings blob. Returns an unsubscribe function. */
export function onStorageChanged(callback: (next: WebToolkitStorage) => void): () => void {
  const listener = (
    changes: { [key: string]: chrome.storage.StorageChange },
    areaName: string
  ) => {
    if (areaName !== "local") return;
    const change = changes[STORAGE_KEY];
    if (!change) return;
    callback(change.newValue as WebToolkitStorage);
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}

export async function exportSettings(): Promise<string> {
  const storage = await getStorage();
  return JSON.stringify(storage, null, 2);
}

export async function importSettings(json: string): Promise<void> {
  const parsed = JSON.parse(json) as WebToolkitStorage;
  if (typeof parsed !== "object" || parsed === null || !("modules" in parsed)) {
    throw new Error("Invalid settings file: missing 'modules' field.");
  }
  await setStorage({ ...DEFAULT_STORAGE, ...parsed });
}
