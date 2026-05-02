import type { AnalysisResult } from '@/types';

export async function encodeResult(result: AnalysisResult): Promise<string> {
  const json = JSON.stringify(result);
  const bytes = new TextEncoder().encode(json);
  const stream = new CompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();
  writer.write(bytes);
  writer.close();
  const compressed = await new Response(stream.readable).arrayBuffer();
  const b64 = btoa(String.fromCharCode(...new Uint8Array(compressed)));
  return encodeURIComponent(b64);
}

export async function decodeResult(encoded: string): Promise<AnalysisResult> {
  const b64 = decodeURIComponent(encoded);
  const binary = atob(b64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  const stream = new DecompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();
  writer.write(bytes);
  writer.close();
  const json = await new Response(stream.readable).text();
  return JSON.parse(json);
}

export function exportJSON(result: AnalysisResult): void {
  const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'youtube-life-story.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function exportMarkdown(result: AnalysisResult): void {
  const lines: string[] = [
    '# My YouTube Life Story',
    '',
    `*${result.overview.dateRange.start?.slice(0, 4)} — ${result.overview.dateRange.end?.slice(0, 4)}*`,
    `*${result.overview.uniqueVideos.toLocaleString()} unique videos · ${result.overview.chapterCount} chapters*`,
    '',
  ];

  if (result.recurringThemes?.length) {
    lines.push('## Threads Through My Story', '');
    lines.push(result.recurringThemes.map((t) => `- ${t}`).join('\n'), '');
  }

  result.chapters.forEach((ch, i) => {
    lines.push(`## Chapter ${i + 1}: ${ch.name}`);
    lines.push(`*${ch.dateRange.start} — ${ch.dateRange.end}*`, '');
    if (ch.narrative) lines.push(ch.narrative, '');
    if (ch.dominantThemes?.length) lines.push(`**Themes:** ${ch.dominantThemes.join(', ')}`, '');
    if (ch.obsessions?.length) lines.push(`**Obsessions:** ${ch.obsessions.join(', ')}`, '');
    if (ch.notableTitles?.length) {
      lines.push('**Notable videos:**');
      ch.notableTitles.forEach((t) => lines.push(`- ${t}`));
      lines.push('');
    }
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'youtube-life-story.md';
  a.click();
  URL.revokeObjectURL(url);
}
