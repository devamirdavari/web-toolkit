const SHORTCUTS = [
  { command: "toggle-page-palette", label: "Toggle Page Palette panel", defaultKey: "Alt+Shift+P" },
  { command: "clean-current-url", label: "Copy current tab URL, cleaned", defaultKey: "Alt+Shift+U" }
];

export function ShortcutsSection() {
  const openChromeShortcuts = () => {
    chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
  };

  return (
    <section id="shortcuts" className="space-y-3">
      <h2 className="text-lg font-semibold text-devtool-text">Keyboard shortcuts</h2>
      <p className="text-sm text-devtool-muted">
        Chrome manages shortcut keys centrally. Click below to customize them in Chrome's own settings page.
      </p>

      <div className="rounded-lg border border-devtool-border bg-devtool-panel divide-y divide-devtool-border">
        {SHORTCUTS.map((s) => (
          <div key={s.command} className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-devtool-text">{s.label}</span>
            <kbd className="text-xs font-mono px-2 py-1 rounded bg-devtool-bg border border-devtool-border text-devtool-muted">
              {s.defaultKey}
            </kbd>
          </div>
        ))}
      </div>

      <button
        onClick={openChromeShortcuts}
        className="text-xs rounded-md border border-devtool-border px-3 py-1.5 hover:border-devtool-accent hover:text-devtool-accent"
      >
        Open chrome://extensions/shortcuts
      </button>
    </section>
  );
}
