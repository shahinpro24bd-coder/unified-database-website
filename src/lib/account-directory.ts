export type DirectoryAccount = { id: string; email: string; paused: boolean; removedAt: string | null; bestHunter: boolean };

export function directoryAccounts<T extends DirectoryAccount>(accounts: T[], removed: boolean, search = ''): T[] {
  return accounts.filter(a => Boolean(a.removedAt) === removed && a.email.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => Number(b.bestHunter) - Number(a.bestHunter) || a.email.localeCompare(b.email));
}

// Removed accounts must never appear as filter or dropdown choices anywhere;
// they stay visible only in the Removed accounts folder and past records.
export function selectableAccounts<T extends { id: string; email: string; removedAt?: string | null }>(accounts: T[], excludeId?: string): T[] {
  return accounts.filter(a => !a.removedAt && a.id !== excludeId)
    .sort((a, b) => a.email.localeCompare(b.email));
}