'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Bot, FileText, RefreshCw, Send, Sparkles, X } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import TemplatePicker from './TemplatePicker';
import {
  fetchConversations, fetchDrafts, fetchMessages, sendMessage,
} from '@/lib/inbox/api';
import {
  canSendFreeText, windowExplanation,
  type AiDraft, type Conversation, type InboxMessage,
} from '@/lib/inbox/types';
import admin from '../admin.module.css';
import styles from './inbox.module.css';

/** Poll interval. Inbound messages arrive via the Cloud API webhook straight
 *  into Postgres, so there is no client push — this is the refresh. */
const POLL_MS = 15_000;

function timeAgo(iso: string | null): string {
  if (!iso) return '';
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function WindowPill({ c }: { c: Conversation }) {
  const map: Record<string, [string, string]> = {
    open: [styles.pillOpen, 'Open'],
    closed: [styles.pillClosed, 'Closed'],
    never: [styles.pillNever, 'No reply yet'],
    opted_out: [styles.pillOptOut, 'Opted out'],
    no_thread: [styles.pillOptOut, 'No thread'],
  };
  const [cls, label] = map[c.window_state] ?? [styles.pillOptOut, c.window_state];
  return <span className={`${styles.pill} ${cls}`}>{label}</span>;
}

export default function InboxPage() {
  const { profile } = useAdmin();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [drafts, setDrafts] = useState<AiDraft[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showOlderDrafts, setShowOlderDrafts] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const loadList = useCallback(async () => {
    try {
      const rows = await fetchConversations();
      setConversations(rows);
      setLoadError(null);
      return rows;
    } catch (e) {
      setLoadError((e as Error).message);
      return [];
    }
  }, []);

  const loadThread = useCallback(async (leadId: string) => {
    try {
      const [msgs, ds] = await Promise.all([fetchMessages(leadId), fetchDrafts(leadId)]);
      setMessages(msgs);
      setDrafts(ds);
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, []);

  // Initial load — pick the thread that most needs attention (most unread,
  // then most recent) rather than blankly showing nothing.
  useEffect(() => {
    void (async () => {
      const rows = await loadList();
      if (rows.length && !activeId) {
        const best = [...rows].sort(
          (a, b) => b.unread - a.unread
            || (b.last_message_at ?? '').localeCompare(a.last_message_at ?? ''),
        )[0];
        setActiveId(best.id);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeId) void loadThread(activeId);
  }, [activeId, loadThread]);

  // Poll both panes. Inbound messages land in Postgres from the webhook with
  // no client notification, so without this an agent stares at a stale thread.
  useEffect(() => {
    const t = setInterval(() => {
      void loadList();
      if (activeId) void loadThread(activeId);
    }, POLL_MS);
    return () => clearInterval(t);
  }, [activeId, loadList, loadThread]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, activeId]);

  const active = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) =>
      c.name.toLowerCase().includes(q)
      || c.phone.includes(q)
      || (c.company ?? '').toLowerCase().includes(q));
  }, [conversations, query]);

  const manualRefresh = async () => {
    setRefreshing(true);
    await loadList();
    if (activeId) await loadThread(activeId);
    setRefreshing(false);
  };

  const doSend = async (body: string) => {
    if (!active || !body.trim() || sending) return;
    setSending(true);
    setSendError(null);

    const res = await sendMessage({ leadId: active.id, kind: 'text', body: body.trim() });

    if (!res.ok) {
      // Keep the text in the box. The most common refusal is a window that
      // closed while it was being typed, and retyping a lost reply is worse
      // than the refusal itself.
      setSendError(res.reason ?? 'Send failed');
      setSending(false);
      return;
    }

    setText('');
    setSending(false);
    await loadThread(active.id);
    await loadList();
  };

  const doSendTemplate = async (template: string, params: string[]) => {
    if (!active || sending) return;
    setSending(true);
    setSendError(null);

    const res = await sendMessage({ leadId: active.id, kind: 'template', template, params });

    setSending(false);
    if (!res.ok) {
      // Leave the picker open with the filled params intact — a rejection is
      // usually "not approved yet", and closing it would throw away the work.
      setSendError(res.reason ?? 'Template send failed');
      return;
    }
    setShowTemplates(false);
    await loadThread(active.id);
    await loadList();
  };

  if (loadError) {
    return (
      <div className={admin.card}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <AlertTriangle size={18} />
          <div>
            <div style={{ fontWeight: 600 }}>Could not load the inbox</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{loadError}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <h1 style={{ margin: 0, fontSize: 20 }}>Inbox</h1>
        <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
          WhatsApp conversations. Replies are free inside the 24-hour window.
        </p>
      </div>

      <div className={styles.wrap}>
        {/* ── Thread list ─────────────────────────────────── */}
        <div className={styles.listPane}>
          <div className={styles.listHeader}>
            <input
              className={styles.search}
              placeholder="Search name, phone, company"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              className={admin.btnIcon}
              onClick={manualRefresh}
              aria-label="Refresh"
              title="Refresh"
            >
              <RefreshCw size={15} className={refreshing ? styles.spinning : undefined} />
            </button>
          </div>

          <div className={styles.list}>
            {filtered.length === 0 && (
              <div className={styles.empty}>
                {conversations.length === 0
                  ? 'No conversations yet. They appear here the moment someone messages your WhatsApp number.'
                  : 'No conversation matches that search.'}
              </div>
            )}

            {filtered.map((c) => (
              <button
                key={c.id}
                className={c.id === activeId ? `${styles.row} ${styles.rowActive}` : styles.row}
                onClick={() => {
                  setActiveId(c.id);
                  setSendError(null);
                  setShowOlderDrafts(false);
                  setShowTemplates(false);
                }}
              >
                <div className={styles.rowTop}>
                  <span className={styles.rowName}>{c.name || c.phone}</span>
                  <span className={styles.rowTime}>{timeAgo(c.last_message_at)}</span>
                </div>
                <div className={styles.rowPreview}>
                  {c.last_direction === 'out' ? 'You: ' : ''}
                  {c.last_body ?? 'No messages yet'}
                </div>
                <div className={styles.rowMeta}>
                  {c.unread > 0 && <span className={styles.unread}>{c.unread}</span>}
                  <WindowPill c={c} />
                  {c.source === 'meta-ads' && (
                    <span className={`${styles.pill} ${styles.pillAd}`}>Ad</span>
                  )}
                  {c.pending_drafts > 0 && (
                    <span className={`${styles.pill} ${styles.pillDraft}`}>
                      {c.pending_drafts} AI
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Conversation ────────────────────────────────── */}
        <div className={styles.threadPane}>
          {!active ? (
            <div className={styles.empty}>Select a conversation</div>
          ) : (
            <>
              <div className={styles.threadHeader}>
                <div>
                  <div className={styles.threadName}>{active.name || active.phone}</div>
                  <div className={styles.threadSub}>
                    {active.phone}
                    {active.company ? ` · ${active.company}` : ''}
                    {` · ${active.status}`}
                  </div>
                </div>
                <div className={styles.threadSpacer} />
                <WindowPill c={active} />
                {active.source === 'meta-ads' && (
                  <span className={`${styles.pill} ${styles.pillAd}`}>From ad</span>
                )}
              </div>

              <div className={styles.messages} ref={scrollRef}>
                {messages.length === 0 && (
                  <div className={styles.empty}>No messages in this thread yet.</div>
                )}
                {messages.map((m) => (
                  <div key={m.id} style={{ display: 'contents' }}>
                    <div
                      className={[
                        styles.bubble,
                        m.direction === 'in' ? styles.bubbleIn : styles.bubbleOut,
                        m.status === 'failed' ? styles.bubbleFailed : '',
                      ].filter(Boolean).join(' ')}
                    >
                      {m.type === 'template' && !m.body
                        ? <em>Template sent: {m.templateName}</em>
                        : (m.body ?? <em>({m.type})</em>)}
                      <div className={styles.bubbleMeta}>
                        <span>{clockTime(m.createdAt)}</span>
                        {m.direction === 'out' && (
                          <>
                            <span>·</span>
                            <span>{m.status}</span>
                            {/* sent_by is null when automation sent it. Showing
                                this matters: otherwise a human cannot tell what
                                the AI already said on their behalf. */}
                            {!m.sentBy && (
                              <>
                                <span>·</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                  <Bot size={11} /> auto
                                </span>
                              </>
                            )}
                          </>
                        )}
                      </div>
                      {m.status === 'failed' && m.errorMessage && (
                        <div className={styles.failedNote}>Failed: {m.errorMessage}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Unsent AI drafts.
                  Only the NEWEST is shown expanded. Rendering all of them
                  stacked pushed the actual conversation off screen — and an
                  older draft is stale the moment a newer message arrives, so
                  it is history, not a decision waiting to be made. */}
              {drafts.length > 1 && (
                <button
                  className={styles.olderDrafts}
                  onClick={() => setShowOlderDrafts((v) => !v)}
                >
                  {showOlderDrafts
                    ? 'Hide earlier drafts'
                    : `${drafts.length - 1} earlier AI draft${drafts.length - 1 === 1 ? '' : 's'}`}
                </button>
              )}

              {(showOlderDrafts ? drafts : drafts.slice(0, 1)).map((d) => (
                <div key={d.id} className={styles.draft}>
                  <div className={styles.draftHead}>
                    <Sparkles size={13} />
                    AI draft — not sent
                    <span className={`${styles.pill} ${styles.pillDraft}`}>{d.intent}</span>
                    <span className={`${styles.pill} ${styles.pillDraft}`}>
                      {Math.round(d.confidence * 100)}%
                    </span>
                    {d.needsHuman && (
                      <span className={`${styles.pill} ${styles.pillNever}`}>needs a person</span>
                    )}
                  </div>
                  <div className={styles.draftBody}>{d.replyText || <em>(no text)</em>}</div>
                  {d.blockReason && (
                    <div className={styles.draftBlocked}>Held back: {d.blockReason}</div>
                  )}
                  <div className={styles.draftActions}>
                    <button
                      className={admin.btnGhost}
                      onClick={() => setText(d.replyText ?? '')}
                      disabled={!d.replyText}
                    >
                      Use as draft
                    </button>
                    {/* Ghost, not primary: the composer's send button is the
                        single accent element on this screen, and two green
                        buttons in view at once would split the emphasis. */}
                    <button
                      className={admin.btnGhost}
                      onClick={() => d.replyText && doSend(d.replyText)}
                      disabled={!d.replyText || !canSendFreeText(active) || sending}
                    >
                      Send as-is
                    </button>
                  </div>
                </div>
              ))}

              <div className={styles.composer}>
                {showTemplates && (
                  <TemplatePicker
                    leadName={active.name || ''}
                    sending={sending}
                    onCancel={() => { setShowTemplates(false); setSendError(null); }}
                    onSend={doSendTemplate}
                  />
                )}

                <div
                  className={
                    canSendFreeText(active)
                      ? styles.composerNote
                      : `${styles.composerNote} ${styles.composerBlocked}`
                  }
                >
                  {!canSendFreeText(active) && <AlertTriangle size={13} />}
                  {windowExplanation(active)}
                  {/* A template is the ONLY legal message once the window has
                      closed, so the way out is offered right where the block
                      is explained rather than hidden behind another click. */}
                  {active.window_state !== 'opted_out'
                    && active.window_state !== 'no_thread'
                    && !showTemplates && (
                    <button
                      className={admin.btnGhost}
                      onClick={() => { setShowTemplates(true); setSendError(null); }}
                      style={{
                        marginLeft: 'auto',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: 11.5,
                        padding: '3px 9px',
                      }}
                    >
                      <FileText size={12} />
                      {canSendFreeText(active) ? 'Use a template' : 'Send a template'}
                    </button>
                  )}
                </div>

                <div className={styles.composerRow}>
                  <textarea
                    className={styles.textarea}
                    placeholder={
                      canSendFreeText(active)
                        ? 'Write a reply…'
                        : 'Free text cannot be sent right now'
                    }
                    value={text}
                    disabled={!canSendFreeText(active) || sending}
                    onChange={(e) => { setText(e.target.value); if (sendError) setSendError(null); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void doSend(text);
                      }
                    }}
                  />
                  <button
                    className={admin.btnPrimary}
                    onClick={() => void doSend(text)}
                    disabled={!canSendFreeText(active) || sending || !text.trim()}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Send size={14} />
                    {sending ? 'Sending…' : 'Send'}
                  </button>
                </div>

                {sendError && (
                  <div className={styles.sendError}>
                    <span style={{ flex: 1, minWidth: 0 }}>{sendError}</span>
                    <button
                      className={styles.sendErrorClose}
                      onClick={() => setSendError(null)}
                      aria-label="Dismiss error"
                    >
                      <X size={13} />
                    </button>
                  </div>
                )}

                {profile?.role === 'telecaller' && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                    You only see conversations assigned to you.
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
