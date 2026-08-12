import { supabase } from '@/lib/supabase/client';
import type { AiDraft, Conversation, InboxMessage, WaTemplate } from './types';

/**
 * Every template with its status — approved and not.
 *
 * Deliberately unfiltered. Hiding the pending ones would leave the picker
 * empty with no explanation, when the real answer is "these exist but Meta
 * has not approved them yet".
 */
export async function fetchTemplates(): Promise<WaTemplate[]> {
  const { data, error } = await supabase
    .from('v_templates')
    .select('*')
    .order('status', { ascending: true })
    .order('name', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as WaTemplate[];
}

/** All threads the signed-in user may see, newest activity first. */
export async function fetchConversations(): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from('v_conversations')
    .select('*')
    .order('last_message_at', { ascending: false, nullsFirst: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Conversation[];
}

export async function fetchMessages(leadId: string): Promise<InboxMessage[]> {
  const { data, error } = await supabase
    .from('v_messages')
    .select('*')
    .eq('leadId', leadId)
    .order('createdAt', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as InboxMessage[];
}

export async function fetchDrafts(leadId: string): Promise<AiDraft[]> {
  const { data, error } = await supabase
    .from('v_ai_drafts')
    .select('*')
    .eq('leadId', leadId)
    .order('createdAt', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AiDraft[];
}

export interface SendResult {
  ok: boolean;
  reason?: string;
  messageId?: string;
}

/**
 * Send a WhatsApp message via the deployed `whatsapp-send` edge function.
 *
 * Two things here are load-bearing and easy to get wrong:
 *
 * 1. This runs in the BROWSER, not a server route, so supabase-js attaches the
 *    signed-in user's JWT. whatsapp-send derives `sent_by` from that token and
 *    ignores the request body. Routing this through a service-role server route
 *    would set sent_by = null, and v_response_times would then classify every
 *    human reply as automation — quietly destroying the first-response metric.
 *
 * 2. The function answers a refusal with HTTP 422 and a useful `{ok:false,
 *    reason}` body. supabase-js THROWS on non-2xx before you ever see that
 *    body, so the reason has to be dug out of the thrown error's context.
 *    Without this the user just sees "Edge Function returned a non-2xx status
 *    code" instead of "24h window closed — use a template".
 */
export async function sendMessage(input: {
  leadId: string;
  kind: 'text' | 'template';
  body?: string;
  template?: string;
  params?: string[];
}): Promise<SendResult> {
  try {
    const { data, error } = await supabase.functions.invoke('whatsapp-send', {
      body: {
        lead_id: input.leadId,
        kind: input.kind,
        body: input.body,
        template: input.template,
        params: input.params,
      },
    });

    if (error) return { ok: false, reason: await extractReason(error) };
    if (data && typeof data === 'object' && 'ok' in data) {
      const d = data as { ok: boolean; reason?: string; message_id?: string };
      return { ok: d.ok, reason: d.reason, messageId: d.message_id };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: await extractReason(e) };
  }
}

/** Pull the server's own `reason` out of a thrown FunctionsHttpError. */
async function extractReason(err: unknown): Promise<string> {
  const ctx = (err as { context?: unknown })?.context;

  // supabase-js v2 attaches the original Response as `context`.
  if (ctx instanceof Response) {
    try {
      const parsed = await ctx.clone().json();
      if (parsed?.reason) return String(parsed.reason);
      if (parsed?.error) return String(parsed.error);
    } catch {
      /* fall through to the generic message below */
    }
  }

  // Some versions attach a plain object instead.
  if (ctx && typeof ctx === 'object') {
    const c = ctx as { reason?: string; error?: string };
    if (c.reason) return c.reason;
    if (c.error) return c.error;
  }

  const msg = (err as Error)?.message ?? 'Send failed';
  return msg.includes('non-2xx')
    ? 'The server refused the message but gave no reason. Check the whatsapp-send logs.'
    : msg;
}
