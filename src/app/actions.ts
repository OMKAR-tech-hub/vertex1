'use server';

import { analyzeNews, type AnalyzeNewsOutput } from '@/ai/flows/analyze-news-with-llm';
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
    inputType: z.enum(['text', 'url']),
    text: z.string(),
    url: z.string(),
  });

  const rawData = {
    inputType: formData.get('inputType'),
    text: formData.get('text'),
    url: formData.get('url'),
  };

  if (rawData.inputType !== 'text' && rawData.inputType !== 'url') {
    return { data: null, error: 'Invalid input type specified.' };
  }

  let contentToAnalyze: string;

  try {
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
  } catch (e) {
     const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while preparing content.';
     return { data: null, error: errorMessage };
  }


  try {
    const result = await analyzeNews({ newsContent: contentToAnalyze });
    return { data: result, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during analysis.';
    return { data: null, error: `AI analysis failed: ${errorMessage}` };
  }
}
