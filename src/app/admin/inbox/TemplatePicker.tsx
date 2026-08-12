'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, IndianRupee, Search, X } from 'lucide-react';
import { fetchTemplates } from '@/lib/inbox/api';
import { renderTemplate, type WaTemplate } from '@/lib/inbox/types';
import admin from '../admin.module.css';
import styles from './inbox.module.css';

interface Props {
  /** Lead name, used to prefill {{1}} — it is the first param in every template we ship. */
  leadName: string;
  onCancel: () => void;
  onSend: (template: string, params: string[]) => void | Promise<void>;
  sending: boolean;
}

export default function TemplatePicker({ leadName, onCancel, onSend, sending }: Props) {
  const [templates, setTemplates] = useState<WaTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<WaTemplate | null>(null);
  const [params, setParams] = useState<string[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        setTemplates(await fetchTemplates());
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const choose = (t: WaTemplate) => {
    setSelected(t);
    // Prefill {{1}} with the lead's name. Every template we ship opens
    // "Hi {{1}}," so this is right far more often than it is wrong, and it is
    // editable either way.
    const next = Array<string>(t.paramCount).fill('');
    if (t.paramCount > 0) next[0] = leadName;
    setParams(next);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) => t.name.toLowerCase().includes(q) || t.body.toLowerCase().includes(q),
    );
  }, [templates, query]);

  const approvedCount = templates.filter((t) => t.status === 'APPROVED').length;
  const allFilled = selected ? params.every((p) => p.trim().length > 0) : false;
  const canSend = !!selected && selected.status === 'APPROVED' && allFilled && !sending;

  return (
    <div className={styles.picker}>
      <div className={styles.pickerHead}>
        <strong style={{ fontSize: 13.5 }}>Send a template</strong>
        <div className={styles.threadSpacer} />
        <button className={admin.btnIcon} onClick={onCancel} aria-label="Close template picker">
          <X size={15} />
        </button>
      </div>

      {loading && <div className={styles.pickerNote}>Loading templates…</div>}

      {error && (
        <div className={styles.sendError}>Could not load templates: {error}</div>
      )}

      {!loading && !error && templates.length === 0 && (
        <div className={styles.pickerNote}>
          No templates exist yet. Create them in WhatsApp Manager, then they appear here.
        </div>
      )}

      {!loading && !error && templates.length > 0 && approvedCount === 0 && (
        <div className={styles.pickerWarn}>
          <AlertTriangle size={14} />
          <span>
            None of these {templates.length} templates is approved yet, so none can be sent.
            Submit them in WhatsApp Manager and wait for Meta&rsquo;s review.
          </span>
        </div>
      )}

      {!loading && !error && templates.length > 0 && (
        <>
          <div className={styles.pickerSearchRow}>
            <Search size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
            <input
              className={styles.search}
              placeholder="Search templates"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className={styles.pickerList}>
            {filtered.map((t) => {
              const approved = t.status === 'APPROVED';
              return (
                <button
                  key={t.name}
                  className={[
                    styles.pickerItem,
                    selected?.name === t.name ? styles.pickerItemActive : '',
                    approved ? '' : styles.pickerItemDisabled,
                  ].filter(Boolean).join(' ')}
                  onClick={() => choose(t)}
                  // Not disabled: a pending template is still worth reading and
                  // its status is the whole reason the user is stuck.
                  title={approved ? t.name : `${t.name} — ${t.status}, cannot be sent`}
                >
                  <div className={styles.pickerItemTop}>
                    <span className={styles.pickerItemName}>{t.name}</span>
                    <span
                      className={`${styles.pill} ${approved ? styles.pillOpen : styles.pillNever}`}
                    >
                      {t.status}
                    </span>
                    {t.costTier === 'high' && (
                      <span
                        className={`${styles.pill} ${styles.pillClosed}`}
                        title="Marketing template — roughly 7x the cost of a utility one"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}
                      >
                        <IndianRupee size={9} />high
                      </span>
                    )}
                  </div>
                  <div className={styles.pickerItemBody}>{t.body}</div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className={styles.pickerNote}>No template matches that search.</div>
            )}
          </div>
        </>
      )}

      {selected && (
        <div className={styles.pickerDetail}>
          {selected.paramCount > 0 && (
            <>
              <div className={styles.pickerLabel}>
                Fill {selected.paramCount} placeholder{selected.paramCount > 1 ? 's' : ''}
              </div>
              {Array.from({ length: selected.paramCount }).map((_, i) => (
                <input
                  key={i}
                  className={styles.paramInput}
                  placeholder={`{{${i + 1}}}`}
                  value={params[i] ?? ''}
                  onChange={(e) => {
                    const next = [...params];
                    next[i] = e.target.value;
                    setParams(next);
                  }}
                />
              ))}
            </>
          )}

          <div className={styles.pickerLabel}>Preview</div>
          <div className={styles.preview}>{renderTemplate(selected.body, params)}</div>

          {selected.status !== 'APPROVED' && (
            <div className={styles.pickerWarn}>
              <AlertTriangle size={14} />
              <span>
                This template is {selected.status}. Meta will reject the send until it is approved.
              </span>
            </div>
          )}

          {selected.status === 'APPROVED' && !allFilled && (
            <div className={styles.pickerNote}>
              Every placeholder must be filled — WhatsApp rejects the message otherwise.
            </div>
          )}

          <div className={styles.draftActions}>
            <button className={admin.btnGhost} onClick={onCancel}>Cancel</button>
            <button
              className={admin.btnPrimary}
              disabled={!canSend}
              onClick={() => void onSend(selected.name, params)}
            >
              {sending ? 'Sending…' : 'Send template'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
