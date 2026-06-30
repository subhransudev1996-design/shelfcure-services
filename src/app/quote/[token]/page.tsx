'use client';

import React, { use, useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { Quotation } from '@/lib/admin/types';
import { formatINR, formatDate } from '@/lib/admin/types';

type LoadState =
  | { phase: 'loading' }
  | { phase: 'error'; message: string }
  | { phase: 'loaded'; quote: Quotation; leadName: string };

const card: React.CSSProperties = {
  maxWidth: 720,
  margin: '64px auto',
  padding: '40px',
  borderRadius: 18,
  background: 'var(--color-glass-white)',
  border: '1px solid var(--color-glass-border)',
  boxShadow: 'var(--glow-glass)',
  color: '#fff',
  fontFamily: 'var(--font-body)',
};

const rowStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.92rem', color: 'var(--color-silver)' };

export default function ClientQuotePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [state, setState] = useState<LoadState>({ phase: 'loading' });
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    fetch(`/api/quote/${token}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? 'Could not load this quotation.');
        const lead = json.lead as { name: string; company: string } | null;
        setState({ phase: 'loaded', quote: json.quote as Quotation, leadName: lead?.company ?? lead?.name ?? '' });
      })
      .catch((e: Error) => setState({ phase: 'error', message: e.message }));
  }, [token]);

  const respond = async (action: 'accept' | 'reject') => {
    if (state.phase !== 'loaded') return;
    setResponding(true);
    try {
      const res = await fetch(`/api/quote/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Something went wrong.');
      setState({ phase: 'loaded', quote: { ...state.quote, status: json.status }, leadName: state.leadName });
    } catch (e) {
      window.alert((e as Error).message);
    } finally {
      setResponding(false);
    }
  };

  if (state.phase === 'loading') {
    return (
      <div style={{ ...card, textAlign: 'center' }}>
        <Loader2 size={28} />
        <p style={{ marginTop: 14, color: 'var(--color-silver)' }}>Loading your quotation…</p>
      </div>
    );
  }

  if (state.phase === 'error') {
    return (
      <div style={{ ...card, textAlign: 'center' }}>
        <XCircle size={32} color="#FF8FA3" />
        <h2 style={{ marginTop: 14 }}>Quotation unavailable</h2>
        <p style={{ color: 'var(--color-silver)' }}>{state.message}</p>
      </div>
    );
  }

  const { quote, leadName } = state;

  return (
    <div style={card}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-headings)' }}>ShelfCure Services</h1>
        <p style={{ color: 'var(--color-silver)', marginTop: 6 }}>Quotation {quote.quoteNo}{leadName ? ` for ${leadName}` : ''}</p>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20 }}>
        <thead>
          <tr style={{ textAlign: 'left', fontSize: '0.78rem', color: 'var(--color-silver)', textTransform: 'uppercase' }}>
            <th style={{ padding: '6px 4px' }}>Description</th>
            <th style={{ padding: '6px 4px', textAlign: 'right' }}>Qty</th>
            <th style={{ padding: '6px 4px', textAlign: 'right' }}>Unit Price</th>
            <th style={{ padding: '6px 4px', textAlign: 'right' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {quote.items.map((item, idx) => (
            <tr key={idx} style={{ borderTop: '1px solid var(--color-glass-border)' }}>
              <td style={{ padding: '8px 4px' }}>{item.description}</td>
              <td style={{ padding: '8px 4px', textAlign: 'right' }}>{item.qty}</td>
              <td style={{ padding: '8px 4px', textAlign: 'right' }}>{formatINR(item.unitPrice)}</td>
              <td style={{ padding: '8px 4px', textAlign: 'right' }}>{formatINR(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginLeft: 'auto', width: 280 }}>
        <div style={rowStyle}><span>Subtotal</span><span>{formatINR(quote.subtotal)}</span></div>
        {quote.discount > 0 && <div style={rowStyle}><span>Discount</span><span>-{formatINR(quote.discount)}</span></div>}
        <div style={rowStyle}><span>GST ({quote.gstRate}%)</span><span>{formatINR(quote.gstAmount)}</span></div>
        <div style={{ ...rowStyle, color: '#fff', fontWeight: 700, fontSize: '1.05rem', borderTop: '1px solid var(--color-glass-border)', paddingTop: 10 }}>
          <span>Total</span><span>{formatINR(quote.total)}</span>
        </div>
      </div>

      {quote.terms && (
        <p style={{ marginTop: 20, fontSize: '0.85rem', color: 'var(--color-silver)' }}><strong>Terms:</strong> {quote.terms}</p>
      )}
      <p style={{ fontSize: '0.8rem', color: 'var(--color-silver)' }}>Valid until {formatDate(quote.validUntil)}</p>

      <div style={{ marginTop: 28, textAlign: 'center' }}>
        {quote.status === 'sent' && (
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
            <button
              type="button"
              disabled={responding}
              onClick={() => respond('accept')}
              style={{
                padding: '12px 28px', borderRadius: 10, border: 'none', cursor: 'pointer',
                background: 'var(--color-neon-green)', color: '#04140C', fontWeight: 700, fontSize: '0.95rem',
              }}
            >
              Accept Quotation
            </button>
            <button
              type="button"
              disabled={responding}
              onClick={() => respond('reject')}
              style={{
                padding: '12px 28px', borderRadius: 10, cursor: 'pointer',
                background: 'transparent', color: '#FF8FA3', border: '1px solid #FF8FA3', fontWeight: 600, fontSize: '0.95rem',
              }}
            >
              Decline
            </button>
          </div>
        )}
        {quote.status === 'accepted' && (
          <div style={{ color: 'var(--color-neon-green)' }}>
            <CheckCircle2 size={32} />
            <p style={{ marginTop: 10 }}>Thank you — you&apos;ve accepted this quotation. Our team will reach out shortly to get started.</p>
          </div>
        )}
        {quote.status === 'rejected' && (
          <div style={{ color: '#FF8FA3' }}>
            <XCircle size={32} />
            <p style={{ marginTop: 10 }}>You&apos;ve declined this quotation. Feel free to reach out if anything changes.</p>
          </div>
        )}
      </div>
    </div>
  );
}
