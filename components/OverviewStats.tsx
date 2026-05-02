interface OverviewStatsProps {
  totalRawEntries: number;
  uniqueVideos: number;
  dateRange: { start: string; end: string };
  chapterCount: number;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm text-center">
      <div className="text-3xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-400 mt-1 uppercase tracking-wider">{label}</div>
    </div>
  );
}

export function OverviewStats({ totalRawEntries, uniqueVideos, dateRange, chapterCount }: OverviewStatsProps) {
  const startYear = dateRange.start?.slice(0, 4) ?? '';
  const endYear = dateRange.end?.slice(0, 4) ?? '';
  const yearSpan = startYear && endYear && startYear !== endYear
    ? `${parseInt(endYear) - parseInt(startYear)}+`
    : '< 1';

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
      <Stat label="Total Watches" value={totalRawEntries.toLocaleString()} />
      <Stat label="Unique Videos" value={uniqueVideos.toLocaleString()} />
      <Stat label="Years of History" value={yearSpan} />
      <Stat label="Life Chapters" value={String(chapterCount)} />
    </div>
  );
}
