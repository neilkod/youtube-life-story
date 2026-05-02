import { writeNarratives } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const { chapters } = await request.json();
    if (!chapters || !Array.isArray(chapters)) {
      return Response.json({ error: 'Missing chapters' }, { status: 400 });
    }
    const result = await writeNarratives(chapters);
    return Response.json({ chapters: result });
  } catch (error) {
    console.error('Narrative writing error:', error);
    return Response.json({ error: 'Failed to write narratives' }, { status: 500 });
  }
}
