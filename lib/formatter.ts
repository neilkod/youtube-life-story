import type { WatchEntry } from '@/types';

const MAX_ENTRIES = 12000;

export function formatEntriesForPrompt(entries: WatchEntry[]): string {
  // If over the cap, sample evenly across the full time range to preserve temporal shape
  const source = entries.length > MAX_ENTRIES
    ? sampleEvenly(entries, MAX_ENTRIES)
    : entries;

  return source
    .map((e) => {
      const rewatch = e.rewatchCount > 1 ? ` (x${e.rewatchCount})` : '';
      return `[${e.date}] "${e.title}" — ${e.channel}${rewatch}`;
    })
    .join('\n');
}

function sampleEvenly<T>(arr: T[], count: number): T[] {
  if (arr.length <= count) return arr;
  const step = arr.length / count;
  return Array.from({ length: count }, (_, i) => arr[Math.floor(i * step)]);
}
