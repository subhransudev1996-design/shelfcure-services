'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import {
  createKnowledge, deleteKnowledge, embedAll, fetchKnowledge, updateKnowledge,
  type KnowledgeRow,
} from '@/lib/inbox/knowledge';
import admin from '../admin.module.css';
import styles from './knowledge.module.css';

const BLANK = { category: 'general', question: '', answer: '' };

export default function KnowledgePage() {
  const [rows, setRows] = useState<KnowledgeRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);

  const [draft, setDraft] = useState(BLANK);
  const [editing, setEditing] = useState<KnowledgeRow | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setRows(await fetchKnowledge()); setError(null); }
    catch (e) { setError((e as Error).message); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const say = (m: string) => { setFlash(m); setTimeout(() => setFlash(null), 2600); };

  const unsearchable = rows.filter((r) => r.isActive && !r.isSearchable);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      r.question.toLowerCase().includes(q)
      || r.answer.toLowerCase().includes(q)
      || r.category.toLowerCase().includes(q));
  }, [rows, query]);

  const save = async () => {
    setFormError(null);
    if (!draft.question.trim()) { setFormError('Question is required'); return; }
    if (!draft.answer.trim()) { setFormError('Answer is required'); return; }

    setBusy(true);
    try {
      if (editing) {
        await updateKnowledge(editing.id, draft);
        say('Updated — re-embed so the AI picks up the new wording');
      } else {
        await createKnowledge(draft);
        say('Added — re-embed to make it searchable');
      }
      setDraft(BLANK); setEditing(null);
      await load();
    } catch (e) { setFormError((e as Error).message); }
    finally { setBusy(false); }
  };

  const startEdit = (r: KnowledgeRow) => {
    setEditing(r);
    setDraft({ category: r.category, question: r.question, answer: r.answer });
    setFormError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (r: KnowledgeRow) => {
    await deleteKnowledge(r.id);
    say('Deleted');
    await load();
  };

  const toggle = async (r: KnowledgeRow) => {
    await updateKnowledge(r.id, { is_active: !r.isActive });
    await load();
  };

  const runEmbed = async () => {
    setBusy(true);
    const res = await embedAll();
    setBusy(false);
    if (!res.ok && res.error) { setError(res.error); return; }
    say(res.embedded === 0
      ? 'Everything was already searchable'
      : `${res.embedded} entr${res.embedded === 1 ? 'y' : 'ies'} embedded${res.failed ? `, ${res.failed} failed` : ''}`);
    await load();
  };

  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <h1 style={{ margin: 0, fontSize: 20 }}>AI knowledge base</h1>
        <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
          What the AI is allowed to know. Add an answer here and it stops escalating that question.
        </p>
      </div>

      {error && <div className={styles.err}>{error}</div>}
      {flash && <div className={styles.ok}><Check size={14} /> {flash}</div>}

      {unsearchable.length > 0 && (
        <div className={styles.warn}>
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <div style={{ flex: 1 }}>
            <strong>
              {unsearchable.length} {unsearchable.length === 1 ? 'entry is' : 'entries are'} not
              searchable yet.
            </strong>
            <p style={{ margin: '4px 0 0', fontSize: 12.5 }}>
              The AI finds answers by meaning, not keywords, so an entry without an
              embedding is invisible to it — no matter how good the answer is.
              Embedding asks Gemini to convert each one into a vector.
            </p>
          </div>
          <button className={admin.btnPrimary} onClick={runEmbed} disabled={busy}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <RefreshCw size={14} className={busy ? styles.spin : undefined} />
            {busy ? 'Embedding…' : 'Make searchable'}
          </button>
        </div>
      )}

      {/* ── Editor ─────────────────────────────────────── */}
      <div className={admin.card}>
        <div className={admin.cardTitle}>
          {editing ? 'Edit entry' : 'Add what the AI should know'}
        </div>

        <label className={styles.label}>Category</label>
        <input
          className={styles.input}
          value={draft.category}
          onChange={(e) => setDraft({ ...draft, category: e.target.value })}
          placeholder="e.g. pricing, process, objections"
        />

        <label className={styles.label} style={{ marginTop: 12 }}>
          Question — how a lead would actually ask it
        </label>
        <input
          className={styles.input}
          value={draft.question}
          onChange={(e) => setDraft({ ...draft, question: e.target.value })}
          placeholder="Do you build e-commerce websites?"
        />
        <p className={styles.hint}>
          Write it the way a customer types it, not the way you would file it.
          Matching is done on meaning, and real phrasing matches real phrasing best.
        </p>

        <label className={styles.label} style={{ marginTop: 12 }}>Answer</label>
        <textarea
          className={styles.textarea}
          rows={4}
          value={draft.answer}
          onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
          placeholder="Yes — we build online stores as well as brochure sites…"
        />
        <p className={styles.hint}>
          The AI may only use what is written here. Do not include prices,
          timelines or guarantees — the guardrails block those from being sent
          even if they appear in an answer.
        </p>

        {formError && <div className={styles.err} style={{ marginTop: 10 }}>{formError}</div>}

        <div className={styles.actions}>
          <button className={admin.btnPrimary} onClick={save} disabled={busy}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Plus size={14} /> {editing ? 'Save changes' : 'Add entry'}
          </button>
          {editing && (
            <button className={admin.btnGhost}
              onClick={() => { setEditing(null); setDraft(BLANK); setFormError(null); }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <X size={14} /> Cancel
            </button>
          )}
        </div>
      </div>

      {/* ── List ───────────────────────────────────────── */}
      <div className={admin.card} style={{ marginTop: 16 }}>
        <div className={styles.listHead}>
          <div className={admin.cardTitle} style={{ margin: 0 }}>
            {rows.length} entr{rows.length === 1 ? 'y' : 'ies'}
          </div>
          <input
            className={styles.input}
            style={{ maxWidth: 260 }}
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className={admin.btnGhost} onClick={runEmbed} disabled={busy}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <RefreshCw size={13} className={busy ? styles.spin : undefined} /> Re-embed
          </button>
        </div>

        {filtered.length === 0 && (
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {rows.length === 0
              ? 'Nothing yet. Add the questions leads keep asking.'
              : 'No entry matches that search.'}
          </p>
        )}

        {filtered.map((r) => (
          <div key={r.id} className={r.isActive ? styles.item : `${styles.item} ${styles.itemOff}`}>
            <div className={styles.itemTop}>
              <span className={styles.cat}>{r.category}</span>
              {!r.isSearchable && (
                <span className={styles.pillWarn} title="No embedding — the AI cannot find this">
                  not searchable
                </span>
              )}
              {r.timesUsed > 0 && (
                <span className={styles.pillUsed}>used {r.timesUsed}×</span>
              )}
              <div style={{ flex: 1 }} />
              <button className={admin.btnGhost} onClick={() => toggle(r)}>
                {r.isActive ? 'On' : 'Off'}
              </button>
              <button className={admin.btnIcon} onClick={() => startEdit(r)} aria-label="Edit">
                <Pencil size={13} />
              </button>
              <button className={admin.btnIconDanger} onClick={() => remove(r)} aria-label="Delete">
                <Trash2 size={13} />
              </button>
            </div>
            <div className={styles.q}>{r.question}</div>
            <div className={styles.a}>{r.answer}</div>
          </div>
        ))}
      </div>
    </>
  );
}
