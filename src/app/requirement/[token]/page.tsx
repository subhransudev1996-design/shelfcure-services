'use client';

import React, { use, useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { Requirement } from '@/lib/admin/types';

type LoadState =
  | { phase: 'loading' }
  | { phase: 'error'; message: string }
  | { phase: 'loaded'; req: Requirement; subjectName: string };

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

export default function ClientRequirementPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [state, setState] = useState<LoadState>({ phase: 'loading' });
  const [responding, setResponding] = useState(false);
  const [requestingChanges, setRequestingChanges] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    fetch(`/api/requirement/${token}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? 'Could not load this document.');
        const lead = json.lead as { name: string; company: string } | null;
        const project = json.project as { name: string } | null;
        setState({
          phase: 'loaded',
          req: json.req as Requirement,
          subjectName: project?.name ?? lead?.company ?? lead?.name ?? '',
        });
      })
      .catch((e: Error) => setState({ phase: 'error', message: e.message }));
  }, [token]);

  const respond = async (action: 'approve' | 'request-changes') => {
    if (state.phase !== 'loaded') return;
    setResponding(true);
    try {
      const res = await fetch(`/api/requirement/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, note: action === 'request-changes' ? note : undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Something went wrong.');
      setState({ phase: 'loaded', req: { ...state.req, status: json.status }, subjectName: state.subjectName });
      setRequestingChanges(false);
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
        <p style={{ marginTop: 14, color: 'var(--color-silver)' }}>Loading the document…</p>
      </div>
    );
  }

  if (state.phase === 'error') {
    return (
      <div style={{ ...card, textAlign: 'center' }}>
        <XCircle size={32} color="#FF8FA3" />
        <h2 style={{ marginTop: 14 }}>Document unavailable</h2>
        <p style={{ color: 'var(--color-silver)' }}>{state.message}</p>
      </div>
    );
  }

  const { req, subjectName } = state;

  return (
    <div style={card}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-headings)' }}>ShelfCure Services</h1>
        <p style={{ color: 'var(--color-silver)', marginTop: 6 }}>
          {req.title}{subjectName ? ` — ${subjectName}` : ''} · Version {req.versionNumber}
        </p>
      </div>

      <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.92rem', lineHeight: 1.7, color: 'var(--color-silver)' }}>
        {req.content}
      </div>

      <div style={{ marginTop: 28, textAlign: 'center' }}>
        {req.status === 'sent' && !requestingChanges && (
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
            <button
              type="button"
              disabled={responding}
              onClick={() => respond('approve')}
              style={{
                padding: '12px 28px', borderRadius: 10, border: 'none', cursor: 'pointer',
                background: 'var(--color-neon-green)', color: '#04140C', fontWeight: 700, fontSize: '0.95rem',
              }}
            >
              Approve
            </button>
            <button
              type="button"
              disabled={responding}
              onClick={() => setRequestingChanges(true)}
              style={{
                padding: '12px 28px', borderRadius: 10, cursor: 'pointer',
                background: 'transparent', color: '#FCD34D', border: '1px solid #FCD34D', fontWeight: 600, fontSize: '0.95rem',
              }}
            >
              Request Changes
            </button>
          </div>
        )}
        {req.status === 'sent' && requestingChanges && (
          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--color-silver)' }}>What needs to change?</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              style={{
                width: '100%', marginTop: 8, padding: 10, borderRadius: 8,
                background: 'rgba(255,255,255,0.04)', border: '1px solid var(--color-glass-border)',
                color: '#fff', fontFamily: 'inherit', fontSize: '0.9rem',
              }}
            />
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 16 }}>
              <button
                type="button"
                disabled={responding || !note.trim()}
                onClick={() => respond('request-changes')}
                style={{
                  padding: '12px 28px', borderRadius: 10, border: 'none', cursor: 'pointer',
                  background: '#FCD34D', color: '#04140C', fontWeight: 700, fontSize: '0.95rem',
                }}
              >
                Submit
              </button>
              <button
                type="button"
                onClick={() => setRequestingChanges(false)}
                style={{
                  padding: '12px 28px', borderRadius: 10, cursor: 'pointer',
                  background: 'transparent', color: 'var(--color-silver)', border: '1px solid var(--color-glass-border)', fontWeight: 600, fontSize: '0.95rem',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        {req.status === 'approved' && (
          <div style={{ color: 'var(--color-neon-green)' }}>
            <CheckCircle2 size={32} />
            <p style={{ marginTop: 10 }}>Thank you — you&apos;ve approved this version. Our team will proceed accordingly.</p>
          </div>
        )}
        {req.status === 'changes-requested' && (
          <div style={{ color: '#FCD34D' }}>
            <XCircle size={32} />
            <p style={{ marginTop: 10 }}>Thanks — we&apos;ve noted your requested changes and will follow up with a revised version.</p>
          </div>
        )}
      </div>
    </div>
  );
}
