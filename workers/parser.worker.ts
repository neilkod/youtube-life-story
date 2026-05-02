interface TakeoutEntry {
  title?: string;
  titleUrl?: string;
  subtitles?: Array<{ name: string; url?: string }>;
  time?: string;
}

self.onmessage = (event: MessageEvent<{ type: string; data: string }>) => {
  if (event.data.type !== 'parse') return;
  try {
    const raw: TakeoutEntry[] = JSON.parse(event.data.data);
    self.postMessage({ type: 'success', data: parseWatchHistory(raw) });
  } catch (err) {
    self.postMessage({ type: 'error', error: String(err) });
  }
};

function parseWatchHistory(raw: TakeoutEntry[]) {
  const totalRawEntries = raw.length;

  const valid = raw.filter(
    (e) => e.titleUrl?.includes('youtube.com/watch?v=') && e.title && e.time
  );

  const cleaned = valid
    .map((e) => {
      const title = (e.title ?? '').replace(/^Watched /, '').trim();
      const channel = e.subtitles?.[0]?.name ?? 'Unknown';
      const date = e.time!.split('T')[0];
      const match = e.titleUrl!.match(/[?&]v=([^&]+)/);
      const videoId = match ? match[1] : '';
      return { title, channel, date, videoId };
    })
    .filter((e) => e.title && e.videoId);

  cleaned.sort((a, b) => a.date.localeCompare(b.date));

  const seen = new Map<string, { title: string; channel: string; date: string; videoId: string; rewatchCount: number }>();
  for (const e of cleaned) {
    if (seen.has(e.videoId)) {
      seen.get(e.videoId)!.rewatchCount++;
    } else {
      seen.set(e.videoId, { ...e, rewatchCount: 1 });
    }
  }

  const entries = Array.from(seen.values());
  const dates = entries.map((e) => e.date);

  return {
    entries,
    totalRawEntries,
    uniqueVideos: entries.length,
    dateRange: {
      start: dates[0] ?? '',
      end: dates[dates.length - 1] ?? '',
    },
  };
}
