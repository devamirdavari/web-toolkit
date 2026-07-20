import { useEffect, useState } from "react";
import { ModulesSection } from "@/options/sections/ModulesSection";
import { ShortcutsSection } from "@/options/sections/ShortcutsSection";
import { StorageSection } from "@/options/sections/StorageSection";

type SectionId = "modules" | "shortcuts" | "storage";

const NAV: { id: SectionId; label: string }[] = [
  { id: "modules", label: "Modules" },
  { id: "shortcuts", label: "Keyboard shortcuts" },
  { id: "storage", label: "Storage & backup" }
];

export function App() {
  const [active, setActive] = useState<SectionId>("modules");

  // Deep-link support: popup's "⚙" button sends this message to jump here.
  useEffect(() => {
    const listener = (message: { type?: string; moduleId?: string }) => {
      if (message.type === "web-toolkit/open-module-settings") {
        setActive("modules");
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  return (
    <div className="min-h-screen flex bg-devtool-bg text-devtool-text">
      <aside className="w-56 shrink-0 border-r border-devtool-border p-4 space-y-1">
        <div className="mb-4">
          <h1 className="text-sm font-semibold">Web Toolkit</h1>
          <p className="text-[11px] text-devtool-muted">Settings</p>
        </div>
        {NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setActive(item.id)}
            className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors ${
              active === item.id
                ? "bg-devtool-accent/10 text-devtool-accent"
                : "text-devtool-muted hover:text-devtool-text hover:bg-devtool-panel"
            }`}
          >
            {item.label}
          </button>
        ))}
      </aside>

      <main className="flex-1 max-w-3xl p-8">
        {active === "modules" && <ModulesSection />}
        {active === "shortcuts" && <ShortcutsSection />}
        {active === "storage" && <StorageSection />}
      </main>
    </div>
  );
}
