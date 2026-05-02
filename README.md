# YouTube Life Story

Analyze your YouTube watch history and discover the chapters of your life — the obsessions, recurring interests, and how your curiosity evolved over time. Powered by Google Gemini AI.

## What it does

Upload your Google Takeout watch history file and the app will:

1. Parse your entire watch history (supports both `.json` and `.html` Takeout formats)
2. Deduplicate and organize entries chronologically
3. Use Gemini AI to identify **life chapters** — distinct periods where your interests shifted
4. Write a **narrative memoir** for each chapter, referencing specific videos you watched
5. Surface your **obsessions** (intense short bursts), **recurring themes**, and **notable videos**
6. Link every referenced video title directly back to YouTube

Results auto-save in your browser and can be exported as JSON or Markdown, or shared via a self-contained URL — no server storage, all data lives in the URL itself.

## Getting your watch history

1. Go to [takeout.google.com](https://takeout.google.com)
2. Click **Deselect all**
3. Scroll down and check **YouTube and YouTube Music** only
4. Click the arrow next to it → **All YouTube data included** → deselect everything, then check **History** only — this is the only data the app needs, and it keeps the export small
5. Click **Next step** → **Create export** and download the ZIP when it's ready
6. Open the ZIP and navigate to `Takeout / YouTube and YouTube Music / history /`
7. Upload `watch-history.json` or `watch-history.html` into the app

## Local setup

**Prerequisites:** Node.js 18+, a Google AI Studio API key with billing enabled

```bash
git clone https://github.com/neilkod/youtube-life-story.git
cd youtube-life-story
npm install
```

Create a `.env.local` file:

```
GEMINI_API_KEY=your_api_key_here
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Getting a Gemini API key

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click **Get API key** → **Create API key in new project**
3. Copy the key into `.env.local`
4. Go to [console.cloud.google.com](https://console.cloud.google.com), find the project, and link a billing account under **Billing** (required to unlock API quota)

**Cost:** ~$0.05–$0.15 per analysis depending on history size, using Gemini 2.5 Flash pricing.

## Deploying to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import this repository
2. Add an environment variable before deploying:
   - Name: `GEMINI_API_KEY`
   - Value: your Gemini API key
3. Click **Deploy**

Vercel handles everything else automatically. No database required.

## Tech stack

| Layer | Tool |
|---|---|
| Framework | Next.js 16 (App Router) |
| Hosting | Vercel (free tier) |
| AI | Google Gemini 2.5 Flash |
| Styling | Tailwind CSS v4 |
| Language | TypeScript |
| File parsing | Web Worker (runs client-side) |

## Privacy

Your raw watch history file is parsed **entirely in your browser** using a Web Worker — it never touches the server. Only a formatted, deduplicated list of video titles, channels, and dates is sent to the Gemini API for analysis.

Results are auto-saved to `localStorage` in your browser. The share link encodes your story directly in the URL — nothing is stored on any server.

## License

MIT
