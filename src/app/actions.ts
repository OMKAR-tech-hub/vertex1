'use server';

import { analyzeNews, type AnalyzeNewsOutput } from '@/ai/flows/analyze-news-with-llm';
import { transcribeAndAnalyze, TranscribeAndAnalyzeInput } from '@/ai/flows/transcribe-and-analyze';
import { z } from 'zod';

type FormState = {
  data: AnalyzeNewsOutput | null;
  error: string | null;
};

// A simple scraper. In a real app, use a robust library like Cheerio or Puppeteer.
async function scrapeUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
       // In a real app, you might need a proxy to avoid CORS/IP blocks
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch URL with status: ${response.status}`);
    }
    const text = await response.text();
    // The LLM is generally good at parsing HTML, but for better results,
    // you would extract the main content text.
    return text;
  } catch (error) {
    console.error('Scraping error:', error);
    throw new Error(`Could not scrape content from URL. Please check if the link is accessible.`);
  }
}

export async function getAnalysis(formData: FormData): Promise<FormState> {
  const schema = z.object({
    inputType: z.enum(['text', 'url', 'voice']),
    text: z.string(),
    url: z.string(),
    audio: z.string(),
  });

  const rawData = {
    inputType: formData.get('inputType'),
    text: formData.get('text'),
    url: formData.get('url'),
    audio: formData.get('audio'),
  };

  if (rawData.inputType !== 'text' && rawData.inputType !== 'url' && rawData.inputType !== 'voice') {
    return { data: null, error: 'Invalid input type specified.' };
  }


  try {
    if (rawData.inputType === 'voice') {
      const audioResult = z.string().min(1, 'No audio recorded.').safeParse(rawData.audio);
      if (!audioResult.success) {
        return { data: null, error: audioResult.error.issues[0].message };
      }
      const result = await transcribeAndAnalyze({ audio: audioResult.data as TranscribeAndAnalyzeInput['audio'] });
      return { data: result, error: null };
    }

    let contentToAnalyze: string;
    if (rawData.inputType === 'url') {
      const urlResult = z.string().url('Please enter a valid URL.').safeParse(rawData.url);
      if (!urlResult.success) {
        return { data: null, error: urlResult.error.issues[0].message };
      }
      contentToAnalyze = await scrapeUrl(urlResult.data);
    } else {
      contentToAnalyze = rawData.text as string;
    }

    if (!contentToAnalyze || contentToAnalyze.trim().length < 50) {
      return { data: null, error: 'Content is too short. Please provide a substantial news article for accurate analysis.' };
    }

    const result = await analyzeNews({ newsContent: contentToAnalyze });
    return { data: result, error: null };
  } catch (e) {
     const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
     console.error(e);
     return { data: null, error: `Analysis failed: ${errorMessage}` };
  }
}
