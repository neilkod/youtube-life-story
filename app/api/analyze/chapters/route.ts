import { identifyChapters } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const { formattedEntries } = await request.json();
    if (typeof formattedEntries !== 'string') {
      return Response.json({ error: 'Missing formattedEntries' }, { status: 400 });
    }
    if (formattedEntries.trim().length === 0) {
      return Response.json({ error: 'No watch history entries found in the file. Make sure you uploaded watch-history.html from your Takeout ZIP.' }, { status: 400 });
    }
    const result = await identifyChapters(formattedEntries);
    return Response.json(result);
  } catch (error) {
    console.error('Chapter identification error:', error);
    return Response.json({ error: 'Failed to identify chapters' }, { status: 500 });
  }
}
