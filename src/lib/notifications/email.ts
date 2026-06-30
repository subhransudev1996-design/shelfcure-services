import { Resend } from 'resend';

/** Thin wrapper over Resend — code ships regardless, but sends are inert until RESEND_API_KEY/EMAIL_FROM are set. */
export async function sendEmail({ to, subject, html }: { to: string[]; subject: string; html: string }): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.warn(`[notifications] Skipped sending "${subject}" to ${to.join(', ')} — RESEND_API_KEY/EMAIL_FROM not configured.`);
    return;
  }
  if (to.length === 0) return;
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({ from, to, subject, html });
  if (error) console.error('[notifications] Resend error:', error);
}
