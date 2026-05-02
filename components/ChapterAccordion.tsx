'use client';
import { useState } from 'react';
import type { Chapter } from '@/types';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatYM(ym: string): string {
  const [year, month] = ym.split('-');
  const m = parseInt(month, 10);
  return `${MONTH_NAMES[m - 1] ?? ''} ${year}`;
}

function TagPill({ label, color }: { label: string; color: string }) {
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${color}`}>{label}</span>
  );
}

// Linkify occurrences of any known video title within a block of text
function linkifyNarrative(text: string, titleIndex: Record<string, string>): React.ReactNode[] {
  if (!Object.keys(titleIndex).length) return [text];

  // Sort by length descending so longer titles match before substrings
  const titles = Object.keys(titleIndex).sort((a, b) => b.length - a.length);
  const escaped = titles.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi');

  const parts = text.split(pattern);
  return parts.map((part, i) => {
    const url = titleIndex[part] ?? titleIndex[part.toLowerCase()];
    if (url) {
      return (
        <a key={i} href={url} target="_blank" rel="noopener noreferrer"
           className="text-red-600 hover:underline font-medium">
          {part}
        </a>
      );
    }
    return part;
  });
}

interface ChapterAccordionProps {
  chapter: Chapter;
  index: number;
  titleIndex: Record<string, string>;
}

export function ChapterAccordion({ chapter, index, titleIndex }: ChapterAccordionProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full text-left px-6 py-5 flex items-start gap-4 hover:bg-gray-50 transition-colors"
      >
        <span className="text-xs font-bold text-red-400 uppercase tracking-widest mt-1 flex-shrink-0 w-16">
          Ch. {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-base font-bold text-gray-900">{chapter.name}</h2>
            <span className="text-xs text-gray-400">
              {formatYM(chapter.dateRange.start)} — {formatYM(chapter.dateRange.end)}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {chapter.dominantThemes?.slice(0, 4).map((t, i) => (
              <TagPill key={i} label={t} color="bg-blue-50 text-blue-700" />
            ))}
            {chapter.obsessions?.slice(0, 2).map((t, i) => (
              <TagPill key={i} label={t} color="bg-red-50 text-red-700" />
            ))}
          </div>
        </div>
        <span className="text-gray-300 text-lg flex-shrink-0 mt-0.5">
          {open ? '▲' : '▼'}
        </span>
      </button>

      {open && (
        <div className="px-6 pb-6 border-t border-gray-100">
          {chapter.narrative && (
            <div className="mt-5 space-y-4">
              {chapter.narrative.split('\n\n').map((para, i) => (
                <p key={i} className="text-gray-700 leading-relaxed text-sm">
                  {linkifyNarrative(para, titleIndex)}
                </p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6 pt-5 border-t border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Themes</p>
              <div className="flex flex-wrap gap-1.5">
                {chapter.dominantThemes?.map((t, i) => <TagPill key={i} label={t} color="bg-blue-50 text-blue-700" />)}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Obsessions</p>
              <div className="flex flex-wrap gap-1.5">
                {chapter.obsessions?.map((t, i) => <TagPill key={i} label={t} color="bg-red-50 text-red-700" />)}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Recurring</p>
              <div className="flex flex-wrap gap-1.5">
                {chapter.recurringInterests?.map((t, i) => <TagPill key={i} label={t} color="bg-green-50 text-green-700" />)}
              </div>
            </div>
          </div>

          {chapter.notableTitles?.length > 0 && (
            <div className="mt-5 pt-5 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Notable Videos</p>
              <ul className="space-y-2">
                {chapter.notableTitles.map((title, i) => {
                  const url = titleIndex[title];
                  return (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-gray-300 flex-shrink-0 mt-0.5">▶</span>
                      {url ? (
                        <a href={url} target="_blank" rel="noopener noreferrer"
                           className="text-red-600 hover:underline">
                          {title}
                        </a>
                      ) : (
                        <span className="text-gray-600">{title}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
