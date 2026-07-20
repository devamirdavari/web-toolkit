/**
 * Shared type definitions used across the entire extension.
 */

/** Every module (plugin) in Web Toolkit must implement this contract. */
export interface ExtensionModule {
  /** Unique, stable identifier. Must match the folder name under src/modules/. */
  id: string;
  /** Human readable name shown in the popup / settings UI. */
  name: string;
  /** Short description shown under the module name. */
  description: string;
  /** Semver string. */
  version: string;
  /** Whether the module is currently active. Managed by the ModuleManager. */
  enabled: boolean;
  /** Optional Chrome permissions the module needs beyond the base manifest permissions. */
  permissions?: string[];
  /** Icon identifier (lucide-style name) used in the dashboard card. */
  icon?: string;
  /**
   * Called once when the module is enabled (on extension start if already
   * enabled, or immediately after the user toggles it on).
   * Should be idempotent-safe: calling initialize twice without destroy
   * in between should not create duplicate listeners.
   */
  initialize(): void | Promise<void>;
  /**
   * Called when the module is disabled or the extension is torn down.
   * Must remove all listeners/DOM nodes/timers created in initialize().
   */
  destroy(): void | Promise<void>;
}

/** Persisted per-module settings, stored in chrome.storage.local. */
export interface ModuleSettings {
  enabled: boolean;
  /** Arbitrary module-specific config blob. */
  config?: Record<string, unknown>;
}

/** Shape of the full settings object persisted to chrome.storage.local. */
export interface WebToolkitStorage {
  modules: Record<string, ModuleSettings>;
  theme: "dark" | "light" | "system";
  shortcuts: Record<string, string>;
}

/** Runtime message envelope used for background <-> content-script <-> popup communication. */
export interface RuntimeMessage<T = unknown> {
  type: string;
  moduleId?: string;
  payload?: T;
}

export const STORAGE_KEY = "web-toolkit:settings" as const;
