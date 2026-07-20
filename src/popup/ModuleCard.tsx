import type { ModuleState } from "@/shared/useModuleStates";
import { ModuleIcon } from "@/shared/ModuleIcon";

interface Props {
  module: ModuleState;
  onToggle: (id: string) => void;
  onOpenSettings: (id: string) => void;
}

export function ModuleCard({ module, onToggle, onOpenSettings }: Props) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-devtool-border bg-devtool-panel p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-devtool-bg border border-devtool-border text-devtool-accent">
        <ModuleIcon name={module.icon} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-devtool-text truncate">{module.name}</p>
        <p className="text-xs text-devtool-muted truncate">{module.description}</p>
      </div>

      <button
        onClick={() => onOpenSettings(module.id)}
        title="Module settings"
        className="text-devtool-muted hover:text-devtool-text text-xs px-1.5 py-1 rounded hover:bg-devtool-bg"
      >
        ⚙
      </button>

      <label className="relative inline-flex cursor-pointer items-center shrink-0">
        <input
          type="checkbox"
          checked={module.enabled}
          onChange={() => onToggle(module.id)}
          className="peer sr-only"
        />
        <div className="h-5 w-9 rounded-full bg-devtool-border peer-checked:bg-devtool-accent transition-colors" />
        <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
      </label>
    </div>
  );
}
