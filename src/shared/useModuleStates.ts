import { useCallback, useEffect, useState } from "react";
import { moduleCatalog } from "@/modules/catalog";
import { getStorage, setModuleEnabled, onStorageChanged } from "@/core/storage";

export interface ModuleState {
  id: string;
  name: string;
  description: string;
  version: string;
  icon?: string;
  enabled: boolean;
}

/** Reads module enabled/disabled state from chrome.storage.local and stays in sync. */
export function useModuleStates() {
  const [states, setStates] = useState<ModuleState[]>(
    moduleCatalog.map((m) => ({ ...m, enabled: true }))
  );
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const storage = await getStorage();
    setStates(
      moduleCatalog.map((m) => ({
        ...m,
        enabled: storage.modules[m.id]?.enabled ?? true
      }))
    );
    setLoaded(true);
  }, []);

  useEffect(() => {
    void refresh();
    return onStorageChanged(() => void refresh());
  }, [refresh]);

  const toggle = useCallback(async (id: string) => {
    const current = states.find((s) => s.id === id);
    if (!current) return;
    await setModuleEnabled(id, !current.enabled);
  }, [states]);

  return { states, loaded, toggle };
}
