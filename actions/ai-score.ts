'use server';

import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { Lead } from '@/types';

// Define the schema for the AI response
const leadScoreSchema = z.object({
    score: z.number().min(0).max(100).describe('The win probability score from 0 to 100'),
    reasoning: z.string().describe('A brief explanation of why this score was given, highlighting pros and cons'),
    suggestion: z.string().describe('The single most important next action to take with this lead'),
});

export async function scoreLead(lead: Lead) {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    // Mock response if no API key is present
    if (!apiKey) {
        console.log('No Google API Key found. Returning mock score.');
        await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate delay

        // Simple mock logic based on status and value
        let baseScore = 50;
        if (lead.stage === 'closed_won') baseScore = 100;
        else if (lead.stage === 'closed_lost') baseScore = 0;
        else if (lead.stage === 'negotiation') baseScore = 80;
        else if (lead.stage === 'qualified') baseScore = 60;
        else if (lead.stage === 'contacted') baseScore = 40;
        else if (lead.stage === 'new') baseScore = 20;

        // Add some random variation
        const score = Math.min(100, Math.max(0, baseScore + Math.floor(Math.random() * 20 - 10)));

        return {
            score,
            reasoning: `(Mock AI) Lead is in ${lead.stage} stage with value $${lead.value.toLocaleString()}. Engagement seems ${score > 50 ? 'promising' : 'low'}.`,
            suggestion: score > 70 ? 'Close the deal now!' : 'Schedule a follow-up meeting immediately.',
        };
    }

    try {
        const { object } = await generateObject({
            model: google('models/gemini-1.5-flash-latest'),
            schema: leadScoreSchema,
            prompt: `
        Analyze this sales lead and provide a win probability score (0-100), reasoning, and a next action suggestion.
        
        Lead Data:
        - Name: ${lead.contact}
        - Company: ${lead.company}
        - Value: $${lead.value}
        - Stage: ${lead.stage}
        - Last Activity: ${lead.updatedAt}
        
        Context:
        - "new": Just entered system.
        - "contacted": Contacted.
        - "qualified": Matches criteria.
        - "negotiation": Discussing terms.
        - "closed_won": Closed deal.
        - "closed_lost": Deal failed.
      `,
        });

        return object;
    } catch (error) {
        console.error('Error scoring lead:', error);
        throw new Error('Failed to score lead');
    }
}
