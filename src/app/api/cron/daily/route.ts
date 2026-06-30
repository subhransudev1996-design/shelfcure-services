import { NextResponse } from 'next/server';
import { fetchDigestData } from '@/lib/notifications/data';
import { buildDailyDigest, buildWeeklyDigest } from '@/lib/notifications/digest';
import { sendEmail } from '@/lib/notifications/email';

/** Triggered by Vercel Cron (see vercel.json) or any external scheduler hitting this URL with the same bearer secret. */
export async function GET(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  const secret = process.env.CRON_SECRET;
  if (!secret || token !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const data = await fetchDigestData();
  const adminEmails = data.staff.filter((s) => s.role === 'admin' && s.active).map((s) => s.email).filter(Boolean);

  const sent: string[] = [];

  const daily = buildDailyDigest(data, data.staff);
  await sendEmail({ to: adminEmails, subject: daily.subject, html: daily.html });
  sent.push('daily');

  const isMonday = new Date().getUTCDay() === 1;
  if (isMonday) {
    const weekly = buildWeeklyDigest(data);
    await sendEmail({ to: adminEmails, subject: weekly.subject, html: weekly.html });
    sent.push('weekly');
  }

  return NextResponse.json({ ok: true, sent, recipients: adminEmails.length });
}
