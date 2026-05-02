'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AnalysisResult } from '@/types';
import { OverviewStats } from '@/components/OverviewStats';
import { ChapterAccordion } from '@/components/ChapterAccordion';
import { encodeResult, decodeResult, exportJSON, exportMarkdown } from '@/lib/share';

export default function Results() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [titleIndex, setTitleIndex] = useState<Record<string, string>>({});
  const [shareStatus, setShareStatus] = useState<'idle' | 'copying' | 'copied'>('idle');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      // 1. URL hash — someone opened a share link
      const hash = window.location.hash;
      if (hash.startsWith('#s=')) {
        try {
          const decoded = await decodeResult(hash.slice(3));
          setResult(decoded);
          return;
        } catch { /* fall through */ }
      }
      // 2. sessionStorage — fresh analysis in this tab
      const stored = sessionStorage.getItem('analysis');
      const indexStored = sessionStorage.getItem('titleIndex');
      if (stored) {
        setResult(JSON.parse(stored));
        if (indexStored) setTitleIndex(JSON.parse(indexStored));
        return;
      }
      // 3. localStorage — returning to the page after closing browser
      const cached = localStorage.getItem('yt-life-story');
      const cachedIndex = localStorage.getItem('yt-life-story-index');
      if (cached) {
        setResult(JSON.parse(cached));
        if (cachedIndex) setTitleIndex(JSON.parse(cachedIndex));
        return;
      }
      router.replace('/');
    }
    load();
  }, [router]);

  async function handleShare() {
    if (!result) return;
    setShareStatus('copying');
    try {
      const encoded = await encodeResult(result);
      const url = `${window.location.origin}/results#s=${encoded}`;
      await navigator.clipboard.writeText(url);
      setShareStatus('copied');
      setTimeout(() => setShareStatus('idle'), 2500);
    } catch {
      setShareStatus('idle');
    }
  }

  if (!result) return null;

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-6 py-16">

        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Your YouTube Life Story</h1>
          <p className="text-gray-400 text-sm">
            {result.overview.dateRange.start?.slice(0, 4)} — {result.overview.dateRange.end?.slice(0, 4)}
          </p>
        </div>

        <OverviewStats {...result.overview} />

        {result.recurringThemes?.length > 0 && (
          <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm mb-8">
            <h3 className="text-base font-bold text-gray-900 mb-1">Threads Through Your Story</h3>
            <p className="text-xs text-gray-400 mb-4">Interests that span your entire watch history</p>
            <div className="flex flex-wrap gap-2">
              {result.recurringThemes.map((theme, i) => (
                <span key={i} className="bg-purple-50 text-purple-700 text-sm font-medium px-3 py-1.5 rounded-full">
                  {theme}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 mb-12">
          {result.chapters.map((chapter, i) => (
            <ChapterAccordion key={i} chapter={chapter} index={i} titleIndex={titleIndex} />
          ))}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4">Save or Share</h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => result && exportJSON(result)}
              className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              ↓ Download JSON
            </button>
            <button
              onClick={() => result && exportMarkdown(result)}
              className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              ↓ Download Markdown
            </button>
            <button
              onClick={handleShare}
              className="text-sm px-4 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors"
            >
              {shareStatus === 'copied' ? '✓ Link copied!' : shareStatus === 'copying' ? '...' : '🔗 Copy share link'}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Your story is auto-saved in this browser. The share link encodes everything in the URL — no server, no account.
          </p>
        </div>

        <div className="text-center mt-10">
          <button
            onClick={() => { sessionStorage.removeItem('analysis'); router.push('/'); }}
            className="text-sm text-gray-400 hover:text-gray-600 underline"
          >
            Analyze another file
          </button>
        </div>

      </div>
    </main>
  );
}
