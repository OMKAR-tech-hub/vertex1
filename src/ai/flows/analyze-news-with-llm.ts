'use server';
/**
 * @fileOverview Analyzes news content using an LLM to determine if it's true or fake.
 *
 * - analyzeNews - A function that analyzes news content and returns a classification, confidence score, and explanation.
 * - AnalyzeNewsInput - The input type for the analyzeNews function.
 * - AnalyzeNewsOutput - The return type for the analyzeNews function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeNewsInputSchema = z.object({
  newsContent: z.string().describe('The news content to analyze.'),
});
export type AnalyzeNewsInput = z.infer<typeof AnalyzeNewsInputSchema>;

const AnalyzeNewsOutputSchema = z.object({
  classification: z.enum(['true', 'fake']).describe('The classification of the news (true or fake).'),
  confidenceScore: z.number().describe('The confidence score of the classification (0 to 1).'),
  explanation: z.string().describe('A detailed explanation for the classification, including reference sources.'),
});
export type AnalyzeNewsOutput = z.infer<typeof AnalyzeNewsOutputSchema>;

export async function analyzeNews(input: AnalyzeNewsInput): Promise<AnalyzeNewsOutput> {
  return analyzeNewsFlow(input);
}

const analyzeNewsPrompt = ai.definePrompt({
  name: 'analyzeNewsPrompt',
  input: {schema: AnalyzeNewsInputSchema},
  output: {schema: AnalyzeNewsOutputSchema},
  prompt: `You are an expert in identifying misinformation. Analyze the following news content and determine if it is true or fake. Provide a confidence score (0 to 1) for your classification and a detailed explanation, including reference sources.

News Content: {{{newsContent}}}`,
});

const analyzeNewsFlow = ai.defineFlow(
  {
    name: 'analyzeNewsFlow',
    inputSchema: AnalyzeNewsInputSchema,
    outputSchema: AnalyzeNewsOutputSchema,
  },
  async input => {
    const {output} = await analyzeNewsPrompt(input);
    return output!;
  }
);
