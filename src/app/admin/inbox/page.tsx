'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Bot, Check, Copy, FileText, RefreshCw, Send, Sparkles, X } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { supabase } from '@/lib/supabase/client';
import TemplatePicker from './TemplatePicker';
import { Linkify } from './Linkify';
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

/**
 * What to show when a message carries no text.
 *
 * A photo sent without a caption stores an empty string, not null — so the
 * old `m.body ?? fallback` rendered a completely blank bubble and the reader
 * had no idea anything had been sent. These are usually the lead answering a
 * question with pictures of their shop; a blank box loses that entirely.
 */
function mediaLabel(type: string): string {
  switch (type) {
    case 'image':    return 'Photo';
    case 'video':    return 'Video';
    case 'audio':    return 'Voice note';
    case 'document': return 'Document';
    case 'sticker':  return 'Sticker';
    case 'location': return 'Location';
    default:         return 'Attachment';
  }
}

/**
 * Renders whatever the lead actually sent.
 *
 * The bucket is private, so nothing can be linked directly — each view mints
 * a short-lived signed URL. Signing on mount rather than up front means a
 * thread of forty messages does not sign forty URLs nobody looks at.
 */
function MediaView({ m }: { m: InboxMessage }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (m.mediaStatus !== 'stored' || !m.mediaPath) return;
    let cancelled = false;
    void supabase.storage.from('wa-media')
      .createSignedUrl(m.mediaPath, 3600)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data?.signedUrl) { setFailed(true); return; }
        setUrl(data.signedUrl);
      });
    return () => { cancelled = true; };
  }, [m.mediaPath, m.mediaStatus]);

  // We hold only a pointer to Meta, and Meta expires those. Say so rather
  // than showing a broken frame.
  if (m.mediaStatus && m.mediaStatus !== 'stored' && m.mediaStatus !== 'none') {
    return (
      <em className={styles.mediaNote}>
        {mediaLabel(m.type)} — not saved
        {m.mediaStatus === 'too_large' ? ' (too large)' : ''}
      </em>
    );
  }

  if (failed) return <em className={styles.mediaNote}>{mediaLabel(m.type)} — could not load</em>;
  if (!url) return <em className={styles.mediaNote}>{mediaLabel(m.type)}…</em>;

  const kind = (m.mediaMime ?? '').split('/')[0];

  if (kind === 'image') {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        {/* Plain <img>: next/image cannot optimise a signed, expiring URL. */}
        <img src={url} alt={mediaLabel(m.type)} className={styles.mediaImage} />
      </a>
    );
  }
  if (kind === 'audio') return <audio controls src={url} className={styles.mediaAudio} />;
  if (kind === 'video') return <video controls src={url} className={styles.mediaImage} />;

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={styles.mediaDoc}>
      <FileText size={14} /> {m.body?.trim() || mediaLabel(m.type)}
    </a>
  );
}

/**
 * Copy one message to the clipboard.
 *
 * Selecting text by hand works, but a bubble is a small target and a drag
 * that starts inside one and ends outside picks up the timestamp and the
 * status line too. This copies exactly the message and nothing else.
 */
function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);

  const copy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // navigator.clipboard is undefined on plain http:// origins other than
      // localhost, which is exactly how a panel on a LAN address gets served.
      // Fall back rather than silently doing nothing.
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* nothing more to try */ }
      document.body.removeChild(ta);
    }
    setDone(true);
    setTimeout(() => setDone(false), 1400);
  };

  return (
    <button
      type="button"
      className={styles.copyBtn}
      onClick={copy}
      title={done ? 'Copied' : 'Copy message'}
      aria-label="Copy message"
    >
      {done ? <Check size={12} /> : <Copy size={12} />}
    </button>
  );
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
      // Hold the refresh while text is being selected inside the thread.
      //
      // Refreshing replaces the messages array, React rebuilds every bubble,
      // and any selection in progress is wiped. Fifteen seconds is easily
      // short enough to interrupt someone dragging across a long message —
      // which is the real reason messages "could not be copied". A refresh
      // deferred by a few seconds costs nothing; losing the selection every
      // time makes the inbox feel broken.
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.anchorNode
          && scrollRef.current?.contains(sel.anchorNode)) {
        return;
      }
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
                  {/* Same empty-string trap as the bubble: a thread whose most
                      recent message is a photo showed a blank preview line. */}
                  {c.last_body?.trim() || (c.last_message_at ? 'Attachment' : 'No messages yet')}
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
                        : m.mediaPath || (m.mediaStatus && m.mediaStatus !== 'none')
                          ? (
                            <>
                              <MediaView m={m} />
                              {/* A caption is a real message; it must not be
                                  swallowed by the attachment it arrived with. */}
                              {m.body?.trim() && (
                                <div className={styles.mediaCaption}><Linkify text={m.body} /></div>
                              )}
                            </>
                          )
                          : (m.body?.trim()
                            ? <Linkify text={m.body} />
                            : <em>{mediaLabel(m.type)}</em>)}
                      {m.body?.trim() && <CopyButton text={m.body} />}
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
