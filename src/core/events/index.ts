/**
 * Minimal typed event bus. Used within a single execution context
 * (e.g. inside the content-script world) for modules to talk to each
 * other or to the module manager without tight coupling.
 * For cross-context messaging (popup <-> background <-> content-script)
 * use chrome.runtime.sendMessage / chrome.tabs.sendMessage instead.
 */

type Listener<T = unknown> = (payload: T) => void;

export class EventBus {
  private listeners = new Map<string, Set<Listener>>();

  on<T = unknown>(event: string, listener: Listener<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener as Listener);
    return () => this.off(event, listener as Listener);
  }

  off(event: string, listener: Listener): void {
    this.listeners.get(event)?.delete(listener);
  }

  emit<T = unknown>(event: string, payload?: T): void {
    this.listeners.get(event)?.forEach((listener) => listener(payload));
  }

  clear(): void {
    this.listeners.clear();
  }
}

/** Shared singleton instance for the current execution context. */
export const globalEventBus = new EventBus();
