import type { ExtensionModule } from "@/shared/types";
import { getStorage, setModuleEnabled, onStorageChanged } from "@/core/storage";
import { globalEventBus } from "@/core/events";

/**
 * Central registry for all Web Toolkit modules.
 *
 * Design goals:
 * - Modules are self-contained (src/modules/<id>/index.ts) and register
 *   themselves with `moduleManager.register(module)`.
 * - The manager NEVER hardcodes a module id. It only knows about modules
 *   that have called register(). Adding a new module = creating a new
 *   folder + adding one import line to src/modules/registry.ts.
 * - Enabled state is persisted in chrome.storage.local and is the single
 *   source of truth; the in-memory `module.enabled` flag is kept in sync.
 */
export class ModuleManager {
  private modules = new Map<string, ExtensionModule>();
  private initialized = new Set<string>();
  private ready: Promise<void> | null = null;

  /** Registers a module definition. Does not initialize it yet. */
  register(module: ExtensionModule): void {
    if (this.modules.has(module.id)) {
      console.warn(`[ModuleManager] Module "${module.id}" is already registered. Skipping.`);
      return;
    }
    this.modules.set(module.id, module);
  }

  getAll(): ExtensionModule[] {
    return Array.from(this.modules.values());
  }

  get(id: string): ExtensionModule | undefined {
    return this.modules.get(id);
  }

  /**
   * Loads persisted enable/disable state from chrome.storage.local and
   * initializes every module that is enabled (or has never been
   * configured, in which case it defaults to enabled). Safe to call
   * multiple times; only runs once.
   */
  async bootstrap(): Promise<void> {
    if (this.ready) return this.ready;
    this.ready = this.doBootstrap();
    return this.ready;
  }

  private async doBootstrap(): Promise<void> {
    const storage = await getStorage();

    for (const module of this.modules.values()) {
      const saved = storage.modules[module.id];
      const enabled = saved ? saved.enabled : module.enabled;
      module.enabled = enabled;
      if (enabled) {
        await this.initializeModule(module);
      }
    }

    onStorageChanged((next) => {
      for (const module of this.modules.values()) {
        const saved = next.modules[module.id];
        const shouldBeEnabled = saved ? saved.enabled : module.enabled;
        if (shouldBeEnabled && !this.initialized.has(module.id)) {
          module.enabled = true;
          void this.initializeModule(module);
        } else if (!shouldBeEnabled && this.initialized.has(module.id)) {
          module.enabled = false;
          void this.destroyModule(module);
        }
      }
    });
  }

  private async initializeModule(module: ExtensionModule): Promise<void> {
    if (this.initialized.has(module.id)) return;
    try {
      await module.initialize();
      this.initialized.add(module.id);
      globalEventBus.emit("module:initialized", { id: module.id });
    } catch (error) {
      console.error(`[ModuleManager] Failed to initialize module "${module.id}":`, error);
    }
  }

  private async destroyModule(module: ExtensionModule): Promise<void> {
    if (!this.initialized.has(module.id)) return;
    try {
      await module.destroy();
    } catch (error) {
      console.error(`[ModuleManager] Failed to destroy module "${module.id}":`, error);
    } finally {
      this.initialized.delete(module.id);
      globalEventBus.emit("module:destroyed", { id: module.id });
    }
  }

  /** Enables a module: persists the flag and (in this context) initializes it. */
  async enable(id: string): Promise<void> {
    const module = this.modules.get(id);
    if (!module) throw new Error(`Unknown module: ${id}`);
    await setModuleEnabled(id, true);
    module.enabled = true;
    await this.initializeModule(module);
  }

  /** Disables a module: persists the flag and (in this context) tears it down. */
  async disable(id: string): Promise<void> {
    const module = this.modules.get(id);
    if (!module) throw new Error(`Unknown module: ${id}`);
    await setModuleEnabled(id, false);
    module.enabled = false;
    await this.destroyModule(module);
  }

  async toggle(id: string): Promise<boolean> {
    const module = this.modules.get(id);
    if (!module) throw new Error(`Unknown module: ${id}`);
    if (module.enabled) {
      await this.disable(id);
    } else {
      await this.enable(id);
    }
    return module.enabled;
  }

  isInitialized(id: string): boolean {
    return this.initialized.has(id);
  }
}

/** Singleton used across background / content-script / UI contexts that import it. */
export const moduleManager = new ModuleManager();
