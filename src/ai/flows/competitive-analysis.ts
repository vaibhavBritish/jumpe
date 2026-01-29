'use server';
/**
 * @fileOverview An AI agent for performing competitive analysis.
 *
 * - analyzeCompetition - A function that analyzes competitors and provides actionable insights.
 * - CompetitiveAnalysisInput - The input type for the analyzeCompetition function.
 * - CompetitiveAnalysisOutput - The return type for the analyzeCompetition function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CompetitiveAnalysisInputSchema = z.object({
  keyword: z.string().describe('The keyword to analyze competition for.'),
  userBusinessName: z.string().describe('The name of the user\u2019s business.'),
  competitorNames: z.array(z.string()).describe('The names of the top competitors.'),
  competitorDescriptions: z.array(z.string()).describe('Descriptions of the top competitors.'),
});
export type CompetitiveAnalysisInput = z.infer<typeof CompetitiveAnalysisInputSchema>;

const CompetitiveAnalysisOutputSchema = z.object({
  commonCharacteristics: z.string().describe('Common characteristics among top competitors.'),
  actionableInsights: z.string().describe('Actionable insights for improving the user\u2019s ranking.'),
});
export type CompetitiveAnalysisOutput = z.infer<typeof CompetitiveAnalysisOutputSchema>;

export async function analyzeCompetition(input: CompetitiveAnalysisInput): Promise<CompetitiveAnalysisOutput> {
  return analyzeCompetitionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'competitiveAnalysisPrompt',
  input: {schema: CompetitiveAnalysisInputSchema},
  output: {schema: CompetitiveAnalysisOutputSchema},
  prompt: `You are an expert in SEO and local search optimization. Your goal is to analyze the top competitors for a given keyword and provide actionable insights for the user to improve their ranking.

  The user's business name is: {{{userBusinessName}}}

  The keyword being analyzed is: {{{keyword}}}

  Here are the top competitors and their descriptions:
  {{#each competitorNames}}
  - {{this}}: {{lookup ../competitorDescriptions @index}}
  {{/each}}

  Identify common characteristics among these competitors that contribute to their high ranking.

  Based on these characteristics, provide actionable insights for the user to improve their ranking. These insights should be specific and directly related to the user's business.

  Format your output as follows:
  Common Characteristics: [list of common characteristics]
  Actionable Insights: [list of actionable insights]
  `,
});

const analyzeCompetitionFlow = ai.defineFlow(
  {
    name: 'analyzeCompetitionFlow',
    inputSchema: CompetitiveAnalysisInputSchema,
    outputSchema: CompetitiveAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
