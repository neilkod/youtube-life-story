import type { Chapter } from '@/types';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatYearMonth(ym: string): string {
  const [year, month] = ym.split('-');
  const m = parseInt(month, 10);
  return `${MONTH_NAMES[m - 1] ?? ''} ${year}`;
}

function TagPill({ label, color }: { label: string; color: string }) {
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${color}`}>
      {label}
    </span>
  );
}

function TagGroup({ heading, tags, color }: { heading: string; tags: string[]; color: string }) {
  if (!tags?.length) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{heading}</p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((t, i) => <TagPill key={i} label={t} color={color} />)}
      </div>
    </div>
  );
}

export function StoryChapter({ chapter, index }: { chapter: Chapter; index: number }) {
  return (
    <article className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
      <header className="mb-6">
        <span className="text-xs font-bold text-red-500 uppercase tracking-widest">
          Chapter {index + 1}
        </span>
        <h2 className="text-2xl font-bold text-gray-900 mt-1">{chapter.name}</h2>
        <p className="text-sm text-gray-400 mt-1">
          {formatYearMonth(chapter.dateRange.start)} — {formatYearMonth(chapter.dateRange.end)}
        </p>
      </header>

      {chapter.narrative && (
        <div className="mb-8 space-y-4">
          {chapter.narrative.split('\n\n').map((para, i) => (
            <p key={i} className="text-gray-700 leading-relaxed">{para}</p>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-gray-100">
        <TagGroup heading="Themes" tags={chapter.dominantThemes} color="bg-blue-50 text-blue-700" />
        <TagGroup heading="Obsessions" tags={chapter.obsessions} color="bg-red-50 text-red-700" />
        <TagGroup heading="Recurring" tags={chapter.recurringInterests} color="bg-green-50 text-green-700" />
      </div>

      {chapter.notableTitles?.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Notable Videos
          </p>
          <ul className="space-y-2">
            {chapter.notableTitles.map((title, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="text-gray-300 mt-0.5 flex-shrink-0">▶</span>
                <span>{title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
