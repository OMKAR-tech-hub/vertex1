'use server';
/**
 * @fileOverview Transcribes audio and analyzes the resulting text for misinformation.
 *
 * - transcribeAndAnalyze - A function that takes audio, transcribes it, and analyzes the text.
 * - TranscribeAndAnalyzeInput - The input type for the transcribeAndAnalyze function.
 * - AnalyzeNewsOutput - The return type, shared with the text analysis flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { analyzeNews, type AnalyzeNewsOutput } from './analyze-news-with-llm';

const TranscribeAndAnalyzeInputSchema = z.object({
  audio: z.string().describe("Audio data as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type TranscribeAndAnalyzeInput = z.infer<typeof TranscribeAndAnalyzeInputSchema>;

const AnalyzeNewsOutputSchema = z.object({
  classification: z.enum(['true', 'fake']),
  confidenceScore: z.number(),
  explanation: z.string(),
});

export async function transcribeAndAnalyze(input: TranscribeAndAnalyzeInput): Promise<AnalyzeNewsOutput> {
  return transcribeAndAnalyzeFlow(input);
}

const transcribeAndAnalyzeFlow = ai.defineFlow(
  {
    name: 'transcribeAndAnalyzeFlow',
    inputSchema: TranscribeAndAnalyzeInputSchema,
    outputSchema: AnalyzeNewsOutputSchema,
  },
  async (input) => {
    // 1. Transcribe Audio to Text
    const { text } = await ai.generate({
      model: 'googleai/gemini-2.5-flash', // Using a model capable of understanding audio
      prompt: [
        { media: { url: input.audio } },
        { text: 'Transcribe the audio.' },
      ],
    });

    if (!text) {
      throw new Error('Transcription failed. No text was generated from the audio.');
    }
    
    // 2. Analyze the transcribed text
    return await analyzeNews({ newsContent: text });
  }
);
