/**
 * Helpers for requesting/removing optional Chrome permissions declared
 * by individual modules (module.permissions). Base permissions that
 * every module can rely on (storage, activeTab, scripting, contextMenus)
 * are already declared in manifest.json and never need to be requested.
 */

export async function hasPermissions(permissions: string[]): Promise<boolean> {
  if (permissions.length === 0) return true;
  return chrome.permissions.contains({ permissions });
}

export async function requestPermissions(permissions: string[]): Promise<boolean> {
  if (permissions.length === 0) return true;
  return chrome.permissions.request({ permissions });
}

export async function removePermissions(permissions: string[]): Promise<boolean> {
  if (permissions.length === 0) return true;
  return chrome.permissions.remove({ permissions });
}
