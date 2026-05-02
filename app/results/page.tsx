'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AnalysisResult } from '@/types';
import { OverviewStats } from '@/components/OverviewStats';
import { StoryChapter } from '@/components/StoryChapter';

export default function Results() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = sessionStorage.getItem('analysis');
    if (!stored) {
      router.replace('/');
      return;
    }
    setResult(JSON.parse(stored));
  }, [router]);

  if (!result) return null;

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Your YouTube Life Story</h1>
          <p className="text-gray-400 text-sm">
            {result.overview.dateRange.start?.slice(0, 4)} — {result.overview.dateRange.end?.slice(0, 4)}
          </p>
        </div>

        <OverviewStats {...result.overview} />

        <div className="space-y-8 mb-12">
          {result.chapters.map((chapter, i) => (
            <StoryChapter key={i} chapter={chapter} index={i} />
          ))}
        </div>

        {result.recurringThemes?.length > 0 && (
          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm mb-12">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Threads Through Your Story</h3>
            <p className="text-sm text-gray-400 mb-4">
              These interests have shown up across your entire watch history:
            </p>
            <div className="flex flex-wrap gap-2">
              {result.recurringThemes.map((theme, i) => (
                <span
                  key={i}
                  className="bg-purple-50 text-purple-700 text-sm font-medium px-3 py-1.5 rounded-full"
                >
                  {theme}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="text-center">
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
