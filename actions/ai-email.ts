'use server';

import { generateText } from 'ai';
import { google } from '@ai-sdk/google';
import { Lead } from '@/types';

export async function generateEmail(lead: Lead, tone: 'professional' | 'friendly' | 'urgent') {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    // Mock response if no API key is present
    if (!apiKey) {
        console.log('No Google API Key found. Returning mock email.');
        await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate delay

        // Simple mock template
        const templates = {
            professional: `Subject: Partnership Opportunity with ${lead.company}

Dear ${lead.contact},

I hope this email finds you well.

I've been following ${lead.company}'s recent growth and believe there's a significant opportunity for us to collaborate. Our solution aligns perfectly with your current trajectory.

Would you be open to a brief 15-minute call next week to discuss how we can support your goals?

Best regards,
[My Name]`,
            friendly: `Subject: Quick question for ${lead.contact} 👋

Hi ${lead.contact},

Hope you're having a great week!

I noticed what you're doing at ${lead.company} and I'm super impressed. I had a few ideas that might help you scale even faster.

Up for a quick chat? No pressure at all!

Cheers,
[My Name]`,
            urgent: `Subject: Time-sensitive: ${lead.company} strategy

Hi ${lead.contact},

I'm reaching out because I believe we can help you solve [Key Pain Point] immediately. We have a limited-time offer that ends this month.

Let's connect today or tomorrow so you don't miss out.

Best,
[My Name]`
        };

        return templates[tone] || templates.professional;
    }

    try {
        const { text } = await generateText({
            model: google('models/gemini-1.5-flash-latest'),
            prompt: `
        Draft a cold email to a sales lead.
        
        Lead Context:
        - Name: ${lead.contact}
        - Company: ${lead.company}
        - Value: $${lead.value}
        - Stage: ${lead.stage}
        
        Tone: ${tone}
        
        Requirements:
        - Keep it under 200 words.
        - Include a clear call to action.
        - Be personalized based on the company name.
      `,
        });

        return text;
    } catch (error) {
        console.error('Error generating email:', error);
        throw new Error('Failed to generate email');
    }
}
