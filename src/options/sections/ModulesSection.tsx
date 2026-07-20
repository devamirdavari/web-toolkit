import { useModuleStates } from "@/shared/useModuleStates";
import { ModuleIcon } from "@/shared/ModuleIcon";

export function ModulesSection() {
  const { states, loaded, toggle } = useModuleStates();

  return (
    <section id="modules" className="space-y-3">
      <h2 className="text-lg font-semibold text-devtool-text">Modules</h2>
      <p className="text-sm text-devtool-muted">
        Enable or disable individual tools. Disabled modules run no code and add no listeners.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {states.map((m) => (
          <div
            key={m.id}
            className="flex items-start gap-3 rounded-lg border border-devtool-border bg-devtool-panel p-4"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-devtool-bg border border-devtool-border text-devtool-accent">
              <ModuleIcon name={m.icon} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-devtool-text">{m.name}</p>
                <label className="relative inline-flex cursor-pointer items-center shrink-0">
                  <input
                    type="checkbox"
                    checked={m.enabled}
                    onChange={() => toggle(m.id)}
                    className="peer sr-only"
                  />
                  <div className="h-5 w-9 rounded-full bg-devtool-border peer-checked:bg-devtool-accent transition-colors" />
                  <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
                </label>
              </div>
              <p className="text-xs text-devtool-muted mt-1">{m.description}</p>
              <p className="text-[10px] text-devtool-muted mt-2 font-mono">v{m.version} · {m.id}</p>
            </div>
          </div>
        ))}
        {!loaded && <p className="text-sm text-devtool-muted">Loading modules…</p>}
      </div>
    </section>
  );
}
