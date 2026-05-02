import type { WatchEntry } from '@/types';

export function formatEntriesForPrompt(entries: WatchEntry[]): string {
  return entries
    .map((e) => {
      const rewatch = e.rewatchCount > 1 ? ` (x${e.rewatchCount})` : '';
      return `[${e.date}] "${e.title}" — ${e.channel}${rewatch}`;
    })
    .join('\n');
}
