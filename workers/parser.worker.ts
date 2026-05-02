interface TakeoutEntry {
  title?: string;
  titleUrl?: string;
  subtitles?: Array<{ name: string; url?: string }>;
  time?: string;
}

interface CleanEntry {
  title: string;
  channel: string;
  date: string;
  videoId: string;
}

self.onmessage = (event: MessageEvent<{ type: string; data: string }>) => {
  if (event.data.type !== 'parse') return;
  try {
    const content = event.data.data.trimStart();
    const isJSON = content.startsWith('[') || content.startsWith('{');
    const cleaned = isJSON ? parseJSON(content) : parseHTML(content);
    self.postMessage({ type: 'success', data: dedupAndFinalize(cleaned) });
  } catch (err) {
    self.postMessage({ type: 'error', error: String(err) });
  }
};

function parseJSON(content: string): CleanEntry[] {
  const raw: TakeoutEntry[] = JSON.parse(content);
  return raw
    .filter((e) => e.titleUrl?.includes('youtube.com/watch?v=') && e.title && e.time)
    .map((e) => ({
      title: (e.title ?? '').replace(/^Watched /, '').trim(),
      channel: e.subtitles?.[0]?.name ?? 'Unknown',
      date: e.time!.split('T')[0],
      videoId: (e.titleUrl!.match(/[?&]v=([^&]+)/) ?? [])[1] ?? '',
    }))
    .filter((e) => e.title && e.videoId);
}

function parseHTML(content: string): CleanEntry[] {
  const entries: CleanEntry[] = [];

  // Find every YouTube watch link in the document
  const linkRe = /href="(https?:\/\/www\.youtube\.com\/watch\?[^"]+)"[^>]*>([^<]+)<\/a>([\s\S]{0,300}?)(?=<div|href="https?:\/\/www\.youtube\.com\/watch|$)/gi;

  let match: RegExpExecArray | null;
  while ((match = linkRe.exec(content)) !== null) {
    const url = match[1];
    const linkText = match[2].trim();
    const after = match[3];

    // Only process "Watched" entries — check the 30 chars before this link
    const before = content.slice(Math.max(0, match.index - 30), match.index);
    if (!before.includes('Watched')) continue;

    const videoIdMatch = url.match(/[?&]v=([^&"]+)/);
    const videoId = videoIdMatch ? videoIdMatch[1] : '';
    if (!videoId || !linkText) continue;

    // Channel: first <a> tag in the context after the watch link
    const channelMatch = after.match(/<a[^>]*>([^<]+)<\/a>/);
    const channel = channelMatch ? channelMatch[1].trim() : 'Unknown';

    // Date: look for a pattern like "Jan 1, 2020" or "Jan 01, 2020"
    const dateMatch = after.match(/([A-Z][a-z]{2}\.?\s+\d{1,2},\s+\d{4})/);
    let date = '0000-00-00';
    if (dateMatch) {
      try {
        const parsed = new Date(dateMatch[1].replace('.', ''));
        if (!isNaN(parsed.getTime())) {
          date = parsed.toISOString().split('T')[0];
        }
      } catch { /* skip */ }
    }

    entries.push({ title: linkText, channel, date, videoId });
  }

  return entries;
}

function dedupAndFinalize(cleaned: CleanEntry[]) {
  const totalRawEntries = cleaned.length;
  const valid = cleaned.filter((e) => e.date !== '0000-00-00');
  valid.sort((a, b) => a.date.localeCompare(b.date));

  const seen = new Map<string, CleanEntry & { rewatchCount: number }>();
  for (const e of valid) {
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
