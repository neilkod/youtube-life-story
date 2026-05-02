import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Chapter } from '@/types';

type ChapterWithoutNarrative = Omit<Chapter, 'narrative'>;

function getModel() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  // gemini-2.5-flash is a thinking model — omit responseMimeType as it
  // can conflict with the internal reasoning output. Use prompt-level JSON
  // instructions instead, with high maxOutputTokens to avoid truncation.
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      maxOutputTokens: 32768,
    },
  });
}

function extractJSON(text: string): unknown {
  // Strip any thinking/preamble text before the first { or [
  const jsonStart = Math.min(
    text.indexOf('{') === -1 ? Infinity : text.indexOf('{'),
    text.indexOf('[') === -1 ? Infinity : text.indexOf('[')
  );
  if (jsonStart !== Infinity) {
    try {
      return JSON.parse(text.slice(jsonStart));
    } catch { /* fall through */ }
  }
  // Try stripping markdown fences
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fenced) {
    try {
      return JSON.parse(fenced[1]);
    } catch { /* fall through */ }
  }
  console.error('Raw Gemini response (first 500 chars):', text.slice(0, 500));
  throw new Error('Could not parse Gemini response as JSON');
}

export async function identifyChapters(formattedEntries: string): Promise<{
  chapters: ChapterWithoutNarrative[];
  recurringThemes: string[];
}> {
  const model = getModel();
  const prompt = `You are analyzing someone's complete YouTube watch history to identify meaningful chapters in their life story.

Each line is formatted as: [DATE] "VIDEO TITLE" — CHANNEL (xN if rewatched N times)

Identify 5-10 distinct life chapters where this person's interests, circumstances, or curiosity noticeably shifted.

For each chapter return:
- name: evocative 2-5 word title for this period
- dateRange: { "start": "YYYY-MM", "end": "YYYY-MM" }
- dominantThemes: array of 3-6 primary topics
- obsessions: array of 2-4 topics consumed intensely in a short burst (high frequency, short window)
- recurringInterests: array of interests appearing consistently throughout this chapter
- notableTitles: array of 3-5 specific video titles that best reveal something meaningful about this person during this period — prioritize titles that suggest what they were going through, not just what they watched most

Also return recurringThemes: topics or interests spanning 3 or more chapters.

Your response must be ONLY a valid JSON object with no other text, no markdown, no explanation:
{
  "chapters": [
    {
      "name": "",
      "dateRange": { "start": "YYYY-MM", "end": "YYYY-MM" },
      "dominantThemes": [],
      "obsessions": [],
      "recurringInterests": [],
      "notableTitles": []
    }
  ],
  "recurringThemes": []
}

WATCH HISTORY:
${formattedEntries}`;

  const result = await model.generateContent(prompt);
  return extractJSON(result.response.text()) as { chapters: ChapterWithoutNarrative[]; recurringThemes: string[] };
}

export async function writeNarratives(chapters: ChapterWithoutNarrative[]): Promise<Chapter[]> {
  const model = getModel();
  const prompt = `You are a perceptive, warm writer crafting someone's YouTube life story based on their viewing patterns.

Here are the chapters identified from their watch history:
${JSON.stringify(chapters, null, 2)}

For EACH chapter, write 2-3 paragraphs of narrative prose. The writing should:
- Have a warm, reflective memoir tone — personal and insightful, not clinical
- Describe what this person was likely experiencing, curious about, or going through during this period
- Reference 2-3 specific titles from notableTitles where they reveal something meaningful about the person's mindset or life
- Show how interests evolved from the previous chapter (for all chapters after the first)
- Capture the emotional texture of the period, not just the topics

Return the exact same JSON structure with a "narrative" string field added to each chapter object. Paragraphs separated by \\n\\n.

Your response must be ONLY a valid JSON object with no other text, no markdown, no explanation:
{ "chapters": [...same structure with narrative field added...] }`;

  const result = await model.generateContent(prompt);
  const data = extractJSON(result.response.text()) as { chapters: Chapter[] };
  return data.chapters;
}
