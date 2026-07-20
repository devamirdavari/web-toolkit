import { useModuleStates } from "@/shared/useModuleStates";
import { ModuleCard } from "@/popup/ModuleCard";

export function App() {
  const { states, loaded, toggle } = useModuleStates();
  const enabledCount = states.filter((s) => s.enabled).length;

  const openOptions = () => chrome.runtime.openOptionsPage();
  const openModuleSettings = (id: string) => {
    chrome.runtime.openOptionsPage(() => {
      // Options page reads the hash to deep-link to a module's settings section.
      chrome.tabs.query({ active: true, lastFocusedWindow: true }, () => {
        // openOptionsPage doesn't return the tab id synchronously across all
        // Chrome versions, so we broadcast instead and let options listen.
        chrome.runtime.sendMessage({ type: "web-toolkit/open-module-settings", moduleId: id }).catch(() => {});
      });
    });
  };

  return (
    <div className="min-h-[420px] bg-devtool-bg text-devtool-text">
      <header className="px-4 py-3 border-b border-devtool-border flex items-center justify-between">
        <div>
          <h1 className="text-sm font-semibold">Web Toolkit</h1>
          <p className="text-[11px] text-devtool-muted">
            {loaded ? `${enabledCount}/${states.length} modules active` : "Loading…"}
          </p>
        </div>
        <button
          onClick={openOptions}
          className="text-xs rounded-md border border-devtool-border px-2 py-1 hover:border-devtool-accent hover:text-devtool-accent"
        >
          Settings
        </button>
      </header>

      <main className="p-3 space-y-2">
        {states.map((m) => (
          <ModuleCard key={m.id} module={m} onToggle={toggle} onOpenSettings={openModuleSettings} />
        ))}
      </main>

      <footer className="px-4 py-2 border-t border-devtool-border text-center">
        <p className="text-[10px] text-devtool-muted">100% local · no analytics · no external servers</p>
      </footer>
    </div>
  );
}
