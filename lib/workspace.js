// Host workspaces in 0.4 have an environment, while 0.3 stores the path directly.
// Keep the original Workspace instance for attachSession and its live sessionIds.
export function mainDirectory(registry, workspace) {
  if (workspace.defaultEnvironmentId == null) return workspace.path
  return registry.environments.mainDirectory(workspace.defaultEnvironmentId)
}

export function restoreTarget(registry, receipt) {
  const items = registry.list()
  const original = items.find(w => w.id === receipt.workspaceId)
  if (original) return mainDirectory(registry, original) === receipt.cwd ? original : undefined
  // Old receipts and reconnected folders may have no matching ID.
  const matches = items.filter(w => mainDirectory(registry, w) === receipt.cwd)
  if (matches.length === 1) return matches[0]
}
