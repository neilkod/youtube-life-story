'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileUpload } from '@/components/FileUpload';
import { ProcessingProgress } from '@/components/ProcessingProgress';
import { formatEntriesForPrompt } from '@/lib/formatter';
import type { ParsedHistory, ProcessingStep, AnalysisResult } from '@/types';

export default function Home() {
  const [step, setStep] = useState<ProcessingStep>('idle');
  const [stats, setStats] = useState<{ uniqueVideos: number; totalRawEntries: number } | null>(null);
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleFile(content: string) {
    setStep('reading');
    setError('');

    const worker = new Worker(new URL('../workers/parser.worker.ts', import.meta.url));

    worker.onmessage = async (e: MessageEvent) => {
      worker.terminate();

      if (e.data.type === 'error') {
        setError("Couldn't parse this file. Make sure it's your YouTube watch-history.json from Google Takeout.");
        setStep('error');
        return;
      }

      const history: ParsedHistory = e.data.data;
      setStats({ uniqueVideos: history.uniqueVideos, totalRawEntries: history.totalRawEntries });
      setStep('parsing');

      try {
        const formattedEntries = formatEntriesForPrompt(history.entries);

        setStep('chapters');
        const chaptersRes = await fetch('/api/analyze/chapters', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ formattedEntries }),
        });
        if (!chaptersRes.ok) {
          const body = await chaptersRes.json().catch(() => ({}));
          throw new Error(body.error ?? 'Chapter identification failed');
        }
        const { chapters, recurringThemes } = await chaptersRes.json();

        setStep('narrative');
        const narrativeRes = await fetch('/api/analyze/narrative', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chapters }),
        });
        if (!narrativeRes.ok) throw new Error('Narrative writing failed');
        const { chapters: narrativeChapters } = await narrativeRes.json();

        const result: AnalysisResult = {
          overview: {
            totalRawEntries: history.totalRawEntries,
            uniqueVideos: history.uniqueVideos,
            dateRange: history.dateRange,
            chapterCount: narrativeChapters.length,
          },
          chapters: narrativeChapters,
          recurringThemes,
        };

        // Build title → YouTube URL index from parsed entries
        const titleIndex: Record<string, string> = {};
        history.entries.forEach((e) => {
          if (e.videoId) titleIndex[e.title] = `https://www.youtube.com/watch?v=${e.videoId}`;
        });

        sessionStorage.setItem('analysis', JSON.stringify(result));
        sessionStorage.setItem('titleIndex', JSON.stringify(titleIndex));
        localStorage.setItem('yt-life-story', JSON.stringify(result));
        localStorage.setItem('yt-life-story-index', JSON.stringify(titleIndex));
        setStep('done');
        router.push('/results');
      } catch (err) {
        setError(String(err));
        setStep('error');
      }
    };

    worker.postMessage({ type: 'parse', data: content });
  }

  const isProcessing = !['idle', 'done', 'error'].includes(step);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Your YouTube Life Story
          </h1>
          <p className="text-lg text-gray-500 mb-4">
            Upload your watch history and AI will find the chapters of your life hidden in what you watched.
          </p>
          <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-800 text-sm font-medium px-4 py-2 rounded-full">
            <span>🔒</span>
            <span>Your data never leaves your device — only a summary is sent to AI</span>
          </div>
        </div>

        {step === 'idle' && (
          <>
            <FileUpload onFile={handleFile} disabled={false} />

            <div className="mt-8 space-y-4">
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 text-sm text-gray-600">
                <p className="font-semibold text-gray-800 mb-3">How this works</p>
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5">
                    <span className="flex-shrink-0 mt-0.5">①</span>
                    <span><strong>Your file is read on your device.</strong> When you upload your watch history, it's processed entirely in your browser. The file itself is never sent anywhere.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="flex-shrink-0 mt-0.5">②</span>
                    <span><strong>Only a summary reaches the AI.</strong> We extract just the video titles, channel names, and dates — a compact list, like a reading list — and send that to Google's AI for analysis.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="flex-shrink-0 mt-0.5">③</span>
                    <span><strong>Results stay with you.</strong> Your life story is saved in your browser only. We don't store it on any server. You can export it or delete it whenever you like.</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-5 text-sm">
                <p className="font-semibold text-blue-800 mb-2">How to export your watch history</p>
                <ol className="list-decimal list-inside space-y-1.5 text-blue-700">
                  <li>Go to <strong>takeout.google.com</strong></li>
                  <li>Click <strong>Deselect all</strong></li>
                  <li>Scroll down and check <strong>YouTube and YouTube Music</strong> only</li>
                  <li>Click the arrow next to it → <strong>All YouTube data included</strong> → deselect everything, then check <strong>History</strong> only</li>
                  <li>Click <strong>Next step</strong> → <strong>Create export</strong> and download the ZIP</li>
                  <li>Open the ZIP → navigate to <code className="bg-blue-100 px-1 rounded">Takeout / YouTube and YouTube Music / history /</code></li>
                  <li>Upload <code className="bg-blue-100 px-1 rounded">watch-history.json</code> or <code className="bg-blue-100 px-1 rounded">watch-history.html</code> here</li>
                </ol>
              </div>
            </div>
          </>
        )}

        {isProcessing && (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            {stats && (
              <p className="text-sm text-gray-400 mb-6">
                Found <strong className="text-gray-700">{stats.uniqueVideos.toLocaleString()}</strong> unique videos
                across <strong className="text-gray-700">{stats.totalRawEntries.toLocaleString()}</strong> total watches
              </p>
            )}
            <ProcessingProgress step={step} />
            <p className="text-xs text-gray-300 mt-8">
              AI analysis takes 30–60 seconds. Please keep this tab open.
            </p>
          </div>
        )}

        {step === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <p className="font-semibold text-red-700">Something went wrong</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
            <button
              onClick={() => { setStep('idle'); setError(''); setStats(null); }}
              className="mt-4 text-sm text-red-500 underline hover:text-red-700"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
