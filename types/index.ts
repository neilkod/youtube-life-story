export interface WatchEntry {
  date: string;
  title: string;
  channel: string;
  videoId: string;
  rewatchCount: number;
}

export interface ParsedHistory {
  entries: WatchEntry[];
  totalRawEntries: number;
  uniqueVideos: number;
  dateRange: { start: string; end: string };
}

export interface Chapter {
  name: string;
  dateRange: { start: string; end: string };
  dominantThemes: string[];
  obsessions: string[];
  recurringInterests: string[];
  notableTitles: string[];
  narrative: string;
}

export interface AnalysisResult {
  overview: {
    totalRawEntries: number;
    uniqueVideos: number;
    dateRange: { start: string; end: string };
    chapterCount: number;
  };
  chapters: Chapter[];
  recurringThemes: string[];
}

export type ProcessingStep =
  | 'idle'
  | 'reading'
  | 'parsing'
  | 'chapters'
  | 'narrative'
  | 'done'
  | 'error';
