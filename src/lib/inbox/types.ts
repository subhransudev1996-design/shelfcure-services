/**
 * WhatsApp inbox types.
 *
 * These map onto the `app.v_conversations`, `app.v_messages` and
 * `app.v_ai_drafts` views, which read the live Cloud API tables in `public`.
 * See supabase/MIGRATION.md for why the panel and the automation share one
 * database but not one schema.
 */

/**
 * Whether free text may legally be sent right now.
 *
 * WhatsApp only allows free-form messages within 24 hours of the customer's
 * last inbound message. Outside that window a business may only send an
 * approved template. The server enforces this too (whatsapp-send refuses with
 * 422) — this exists so the UI can explain *why* the box is disabled instead
 * of letting someone type a reply that gets rejected on send.
 */
export type WindowState =
  /** Inside 24h of their last message — free text allowed. */
  | 'open'
  /** They messaged once, but more than 24h ago — template only. */
  | 'closed'
  /** Lead exists but has never messaged us (manual/CSV import) — template only. */
  | 'never'
  /** They asked to stop. Nothing may be sent, template or otherwise. */
  | 'opted_out'
  /** Panel-created lead with no WhatsApp record at all. */
  | 'no_thread';

export interface Conversation {
  id: string;
  name: string;
  company: string;
  phone: string;
  status: string;
  source: string;
  assignedTo: string;
  opted_out: boolean | null;
  whatsapp_window_expires_at: string | null;
  last_inbound_at: string | null;
  window_state: WindowState;
  window_minutes_left: number | null;
  last_message_at: string | null;
  last_body: string | null;
  last_direction: 'in' | 'out' | null;
  /** Inbound messages received since our last outbound one. */
  unread: number;
  /** AI drafts written but never sent — shadow mode or a guardrail block. */
  pending_drafts: number;
}

export interface InboxMessage {
  id: string;
  leadId: string;
  direction: 'in' | 'out';
  type: string;
  body: string | null;
  templateName: string | null;
  status: string;
  errorMessage: string | null;
  /** null on an outbound message means it was sent by automation, not a person. */
  sentBy: string | null;
  createdAt: string;
  deliveredAt: string | null;
  readAt: string | null;
  /** Object path in the private `wa-media` bucket. Needs a signed URL to view. */
  mediaPath: string | null;
  mediaMime: string | null;
  /**
   * none | pending | stored | failed | too_large.
   * Anything other than `stored` means we hold only a Meta pointer, and Meta
   * expires those — so a `failed` row is a photo on a countdown, not a photo.
   */
  mediaStatus: string | null;
}

export interface WaTemplate {
  name: string;
  category: string;
  language: string;
  /** Meta's review state as this database last recorded it. Only APPROVED can send. */
  status: 'APPROVED' | 'PENDING' | 'REJECTED' | 'PAUSED' | 'DISABLED' | string;
  body: string;
  paramCount: number;
  /** Marketing templates cost roughly 7x utility ones in India. */
  costTier: 'high' | 'low' | 'unknown';
}

/**
 * Substitute {{1}}, {{2}}… in a template body so the sender sees the real
 * message before it goes out.
 *
 * Unfilled slots stay visible as {{n}} rather than collapsing to an empty
 * string — a preview reading "Hi , your design for  is ready" looks like a
 * rendering bug, whereas "Hi {{1}}" plainly shows what still needs filling.
 */
export function renderTemplate(body: string, params: string[]): string {
  return body.replace(/\{\{(\d+)\}\}/g, (match, n: string) => {
    const v = params[Number(n) - 1];
    return v && v.trim() ? v : match;
  });
}

export interface AiDraft {
  id: string;
  leadId: string;
  intent: string;
  confidence: number;
  needsHuman: boolean;
  action: string;
  blockReason: string | null;
  replyText: string | null;
  turnNumber: number;
  createdAt: string;
}

/** Human-readable explanation of a window state, shown above the composer. */
export function windowExplanation(c: Pick<Conversation, 'window_state' | 'window_minutes_left'>): string {
  switch (c.window_state) {
    case 'open': {
      const m = c.window_minutes_left ?? 0;
      if (m < 60) return `Window closes in ${m} min`;
      const h = Math.floor(m / 60);
      return `Window closes in ${h}h ${m % 60}m`;
    }
    case 'closed':
      return 'The 24-hour window has closed. Only an approved template can be sent.';
    case 'never':
      return 'They have not messaged yet — a template opens the conversation.';
    case 'opted_out':
      return 'This person opted out. Nothing can be sent to them.';
    case 'no_thread':
      return 'No WhatsApp conversation yet.';
  }
}

/** True when free-form text may be sent. Mirrors whatsapp-send's own rule. */
export function canSendFreeText(c: Pick<Conversation, 'window_state'>): boolean {
  return c.window_state === 'open';
}
