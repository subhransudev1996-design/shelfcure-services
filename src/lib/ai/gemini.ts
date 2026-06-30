import { GoogleGenAI } from '@google/genai';
import type { FollowUp } from '@/lib/admin/types';

export interface FollowUpSuggestionInput {
  name: string;
  company: string;
  status: string;
  source: string;
  serviceInterest: string;
  estimatedValue: number;
  notes: string;
  followUps: FollowUp[];
}

function buildPrompt(lead: FollowUpSuggestionInput): string {
  const history = lead.followUps.length === 0
    ? 'No follow-up attempts logged yet.'
    : [...lead.followUps]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((f) => `- ${f.date}: ${f.outcome}${f.note ? ` — ${f.note}` : ''}`)
      .join('\n');

  return `You are a sales assistant for ShelfCure, a custom software company selling to healthcare businesses (hospitals, pharmacies, clinics, diagnostic labs).

Suggest the single best next action for this lead, in 2-4 short sentences. Be specific to this lead's actual history — reference what's already happened, not generic sales advice. Plain text only, no markdown.

Lead: ${lead.name}${lead.company ? ` (${lead.company})` : ''}
Pipeline stage: ${lead.status}
Source: ${lead.source}
Service interest: ${lead.serviceInterest || 'not specified'}
Estimated deal value: ₹${lead.estimatedValue}
General notes: ${lead.notes || 'none'}

Follow-up history:
${history}`;
}

/** Calls Gemini to suggest the next follow-up action for a lead. Throws if GEMINI_API_KEY isn't set or the call fails. */
export async function suggestNextFollowUp(lead: FollowUpSuggestionInput): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: buildPrompt(lead),
  });
  const text = response.text?.trim();
  if (!text) throw new Error('Gemini returned an empty response.');
  return text;
}
