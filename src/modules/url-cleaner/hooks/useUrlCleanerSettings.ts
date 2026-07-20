import { useCallback, useEffect, useState } from "react";
import { getModuleSettings, setModuleSettings } from "@/core/storage";
import { DEFAULT_TRACKING_PARAMS } from "@/modules/url-cleaner/services/clean-url";
import { urlCleanerManifest } from "@/modules/url-cleaner/manifest";

interface UrlCleanerConfig {
  trackingParams: string[];
  autoCleanClipboard: boolean;
}

const DEFAULT_CONFIG: UrlCleanerConfig = {
  trackingParams: [...DEFAULT_TRACKING_PARAMS],
  autoCleanClipboard: true
};

/** React hook (for use in the options page) to read and persist URL Cleaner config. */
export function useUrlCleanerSettings() {
  const [config, setConfig] = useState<UrlCleanerConfig>(DEFAULT_CONFIG);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getModuleSettings(urlCleanerManifest.id).then((settings) => {
      if (cancelled) return;
      if (settings?.config) {
        setConfig({ ...DEFAULT_CONFIG, ...(settings.config as Partial<UrlCleanerConfig>) });
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback(async (next: Partial<UrlCleanerConfig>) => {
    setConfig((prev) => {
      const merged = { ...prev, ...next };
      void setModuleSettings(urlCleanerManifest.id, { enabled: true, config: merged });
      return merged;
    });
  }, []);

  return { config, loaded, update };
}
