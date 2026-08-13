'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Plus, Trash2, Copy, CalendarOff, Bot } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { WEEKDAY_NAMES } from '@/lib/admin/types';
import admin from '../admin.module.css';
import styles from './availability.module.css';

interface StaffRow { id: string; name: string; role: string; active: boolean }

/** Named HoursWindow, not Window — the DOM already owns that name and this
 *  file calls window.confirm(). */
interface HoursWindow {
  id: string;
  staffId: string;
  weekday: number;
  startTime: string;
  endTime: string;
  active: boolean;
}

interface Block {
  id: string;
  staffId: string | null;
  startsAt: string;
  endsAt: string;
  reason: string | null;
  source: 'manual' | 'google';
}

const IST = 'Asia/Kolkata';

/** Postgres hands back `10:00:00`; <input type="time"> wants `10:00`. */
const hhmm = (t: string) => (t ?? '').slice(0, 5);

function istLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    timeZone: IST, weekday: 'short', day: 'numeric', month: 'short',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

/**
 * One editable window.
 *
 * Local state, committed on blur — NOT on change. <input type="time"> fires on
 * every keystroke and every spinner step, so saving on change would write a
 * half-typed `18:0` to the database and bounce the `endTime > startTime` check
 * back as an error while the user is still mid-edit.
 */
function WindowRow({ w, onSave, onRemove, onInvalid }: {
  w: HoursWindow;
  onSave: (patch: Partial<HoursWindow>) => void;
  onRemove: () => void;
  onInvalid: (msg: string) => void;
}) {
  const [start, setStart] = useState(hhmm(w.startTime));
  const [end, setEnd] = useState(hhmm(w.endTime));

  // Re-sync when the row is refreshed from the server, so a rejected edit
  // snaps back to the truth rather than lingering as a lie on screen.
  useEffect(() => {
    setStart(hhmm(w.startTime));
    setEnd(hhmm(w.endTime));
  }, [w.startTime, w.endTime]);

  const commit = () => {
    if (!start || !end) return;
    if (start === hhmm(w.startTime) && end === hhmm(w.endTime)) return;
    if (end <= start) {
      onInvalid('A window has to end after it starts.');
      setStart(hhmm(w.startTime));
      setEnd(hhmm(w.endTime));
      return;
    }
    onSave({ startTime: start, endTime: end });
  };

  return (
    <div className={styles.window}>
      <input type="time" className={styles.time} value={start}
        onChange={(e) => setStart(e.target.value)} onBlur={commit} />
      <span className={styles.dash}>to</span>
      <input type="time" className={styles.time} value={end}
        onChange={(e) => setEnd(e.target.value)} onBlur={commit} />
      <button type="button" className={styles.iconBtn} title="Remove" onClick={onRemove}>
        <Trash2 size={14} />
      </button>
    </div>
  );
}

export default function AvailabilityPage() {
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [selected, setSelected] = useState('');
  const [bookingStaffId, setBookingStaffId] = useState<string | null>(null);
  const [slotMins, setSlotMins] = useState(20);

  const [windows, setWindows] = useState<HoursWindow[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [slots, setSlots] = useState<string[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [blockStart, setBlockStart] = useState('');
  const [blockEnd, setBlockEnd] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [blockEveryone, setBlockEveryone] = useState(false);

  const flash = (m: string) => { setSaved(m); setTimeout(() => setSaved(null), 2500); };

  const loadStaff = useCallback(async () => {
    const [s, c] = await Promise.all([
      supabase.from('staff').select('id, name, role, active').eq('active', true).order('name'),
      supabase.schema('public').from('ai_config')
        .select('booking_staff_id, booking_slot_mins').eq('id', true).single(),
    ]);
    if (s.error) { setError(s.error.message); return; }
    const rows = (s.data ?? []) as StaffRow[];
    setStaff(rows);
    if (c.data) {
      setBookingStaffId(c.data.booking_staff_id ?? null);
      setSlotMins(c.data.booking_slot_mins ?? 20);
    }
    // Default to whoever the AI actually books into — that is the calendar
    // that matters, and landing on someone else invites editing the wrong one.
    setSelected((prev) => prev || c.data?.booking_staff_id || rows[0]?.id || '');
  }, []);

  const loadFor = useCallback(async (staffId: string) => {
    if (!staffId) return;
    const [w, b] = await Promise.all([
      supabase.from('availability').select('*').eq('staffId', staffId)
        .order('weekday').order('startTime'),
      supabase.from('availability_blocks').select('*')
        .or(`staffId.eq.${staffId},staffId.is.null`)
        .gte('endsAt', new Date().toISOString())
        .order('startsAt'),
    ]);
    if (w.error) { setError(w.error.message); return; }
    setWindows((w.data ?? []) as HoursWindow[]);
    setBlocks((b.data ?? []) as Block[]);

    // The whole point of this screen: show what the AI will actually say.
    const { data: s, error: se } = await supabase.rpc('get_available_slots', {
      p_staff_id: staffId, p_days: 7, p_slot_mins: slotMins,
      p_lead_time_mins: 120, p_max_slots: 200,
    });
    if (se) console.error('slot preview failed', se.message);
    setSlots(((s ?? []) as { slot_start: string }[]).map((r) => r.slot_start));
  }, [slotMins]);

  useEffect(() => { void loadStaff(); }, [loadStaff]);
  useEffect(() => { void loadFor(selected); }, [selected, loadFor]);

  const byDay = useMemo(() => {
    const m = new Map<number, HoursWindow[]>();
    for (let d = 0; d < 7; d++) m.set(d, []);
    for (const w of windows) m.get(w.weekday)?.push(w);
    return m;
  }, [windows]);

  const previewDays = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const iso of slots) {
      const day = new Date(iso).toLocaleDateString('en-IN', {
        timeZone: IST, weekday: 'short', day: 'numeric', month: 'short',
      });
      if (!m.has(day)) m.set(day, []);
      m.get(day)!.push(new Date(iso).toLocaleTimeString('en-IN', {
        timeZone: IST, hour: 'numeric', minute: '2-digit', hour12: true,
      }));
    }
    return [...m.entries()];
  }, [slots]);

  const addWindow = async (weekday: number) => {
    setBusy(true); setError(null);
    const { error: e } = await supabase.from('availability').insert({
      staffId: selected, weekday, startTime: '10:00', endTime: '18:00', active: true,
    });
    setBusy(false);
    // The unique index on (staffId, weekday, startTime) makes a duplicate 10:00
    // window impossible; say so plainly rather than showing a raw 23505.
    if (e) { setError(e.message.includes('duplicate') ? 'There is already a window starting at 10:00 that day. Edit that one instead.' : e.message); return; }
    flash('Window added');
    await loadFor(selected);
  };

  const patchWindow = async (id: string, patch: Partial<HoursWindow>) => {
    setError(null);
    const { error: e } = await supabase.from('availability').update(patch).eq('id', id);
    if (e) { setError(e.message); await loadFor(selected); return; }
    await loadFor(selected);
  };

  const removeWindow = async (id: string) => {
    const { error: e } = await supabase.from('availability').delete().eq('id', id);
    if (e) { setError(e.message); return; }
    flash('Window removed');
    await loadFor(selected);
  };

  /** Copy one day's windows onto Mon–Sat. Saves twelve fiddly edits. */
  const copyToWeekdays = async (from: number) => {
    const source = byDay.get(from) ?? [];
    if (!source.length) { setError('That day has no hours to copy.'); return; }
    if (!window.confirm(`Replace Monday–Saturday hours with ${WEEKDAY_NAMES[from]}'s?`)) return;

    setBusy(true); setError(null);
    const targets = [1, 2, 3, 4, 5, 6].filter((d) => d !== from);
    const { error: delErr } = await supabase.from('availability')
      .delete().eq('staffId', selected).in('weekday', targets);
    if (delErr) { setBusy(false); setError(delErr.message); return; }

    const rows = targets.flatMap((d) => source.map((w) => ({
      staffId: selected, weekday: d,
      startTime: hhmm(w.startTime), endTime: hhmm(w.endTime), active: w.active,
    })));
    const { error: insErr } = await supabase.from('availability').insert(rows);
    setBusy(false);
    if (insErr) { setError(insErr.message); return; }
    flash('Copied to Monday–Saturday');
    await loadFor(selected);
  };

  const addBlock = async () => {
    setError(null);
    if (!blockStart || !blockEnd) { setError('Give the time off a start and an end.'); return; }
    if (new Date(blockEnd) <= new Date(blockStart)) { setError('The end has to be after the start.'); return; }
    const { error: e } = await supabase.from('availability_blocks').insert({
      staffId: blockEveryone ? null : selected,
      startsAt: new Date(blockStart).toISOString(),
      endsAt: new Date(blockEnd).toISOString(),
      reason: blockReason.trim() || null,
      source: 'manual',
    });
    if (e) { setError(e.message); return; }
    setBlockStart(''); setBlockEnd(''); setBlockReason(''); setBlockEveryone(false);
    flash('Time off added');
    await loadFor(selected);
  };

  const removeBlock = async (id: string) => {
    const { error: e } = await supabase.from('availability_blocks').delete().eq('id', id);
    if (e) { setError(e.message); return; }
    await loadFor(selected);
  };

  const makeBookingCalendar = async () => {
    const { error: e } = await supabase.schema('public').from('ai_config')
      .update({ booking_staff_id: selected }).eq('id', true);
    if (e) { setError(e.message); return; }
    setBookingStaffId(selected);
    flash('The AI will now book into this calendar');
  };

  const isBookingCalendar = selected === bookingStaffId;
  const selectedName = staff.find((s) => s.id === selected)?.name ?? '';
  const totalWindows = windows.length;

  return (
    <>
      <div className={admin.topbar}>
        <div>
          <h1 className={admin.pageTitle}>Availability</h1>
          <p className={admin.pageSub}>
            The working hours the AI offers leads. All times are IST.
          </p>
        </div>
      </div>

      {error && <div className={styles.err}>{error}</div>}
      {saved && <div className={styles.ok}><Check size={14} /> {saved}</div>}

      <div className={admin.card}>
        <div className={styles.pickRow}>
          <div>
            <label className={styles.label}>Whose calendar</label>
            <select className={styles.input} value={selected}
              onChange={(e) => setSelected(e.target.value)}>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>{s.name} · {s.role}</option>
              ))}
            </select>
          </div>
          <div className={styles.bookingFlag}>
            {isBookingCalendar ? (
              <span className={styles.pillOn}><Bot size={13} /> The AI books into this calendar</span>
            ) : (
              <button type="button" className={admin.btnGhost} onClick={makeBookingCalendar}>
                <Bot size={14} /> Make this the AI&apos;s booking calendar
              </button>
            )}
          </div>
        </div>

        {isBookingCalendar && totalWindows === 0 && (
          <div className={styles.warn}>
            <AlertTriangle size={16} />
            <div>
              <strong>The AI has no times to offer.</strong> This is the calendar it books
              into, and there are no working hours set — so it will avoid proposing a time
              at all. Add hours below.
            </div>
          </div>
        )}
      </div>

      <div className={admin.card}>
        <div className={admin.cardTitle}>Weekly hours</div>
        <p className={styles.hint}>
          A lead is only ever offered a time inside these windows. Add a second window
          on a day to leave a gap for lunch.
        </p>

        <div className={styles.week}>
          {WEEKDAY_NAMES.map((name, day) => {
            const rows = byDay.get(day) ?? [];
            return (
              <div key={day} className={styles.dayRow}>
                <div className={styles.dayName}>
                  {name}
                  {rows.length === 0 && <span className={styles.closed}>Closed</span>}
                </div>

                <div className={styles.dayWindows}>
                  {rows.map((w) => (
                    <WindowRow
                      key={w.id}
                      w={w}
                      onSave={(patch) => void patchWindow(w.id, patch)}
                      onRemove={() => void removeWindow(w.id)}
                      onInvalid={setError}
                    />
                  ))}

                  <button type="button" className={styles.addBtn} disabled={busy}
                    onClick={() => void addWindow(day)}>
                    <Plus size={13} /> Add
                  </button>
                  {rows.length > 0 && (
                    <button type="button" className={styles.copyBtn} disabled={busy}
                      title="Copy these hours to Monday–Saturday"
                      onClick={() => void copyToWeekdays(day)}>
                      <Copy size={13} /> Copy to Mon–Sat
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={admin.card}>
        <div className={admin.cardTitle}>Time off</div>
        <p className={styles.hint}>
          One-off closures. A block beats the weekly hours, so a slot inside one is never
          offered and never bookable.
        </p>

        <div className={styles.blockForm}>
          <div>
            <label className={styles.label}>From</label>
            <input type="datetime-local" className={styles.input}
              value={blockStart} onChange={(e) => setBlockStart(e.target.value)} />
          </div>
          <div>
            <label className={styles.label}>To</label>
            <input type="datetime-local" className={styles.input}
              value={blockEnd} onChange={(e) => setBlockEnd(e.target.value)} />
          </div>
          <div>
            <label className={styles.label}>Reason (optional)</label>
            <input className={styles.input} placeholder="Diwali, site visit…"
              value={blockReason} onChange={(e) => setBlockReason(e.target.value)} />
          </div>
          <button type="button" className={admin.btnPrimary} onClick={() => void addBlock()}>
            <Plus size={14} /> Add
          </button>
        </div>

        <label className={styles.checkRow}>
          <input type="checkbox" checked={blockEveryone}
            onChange={(e) => setBlockEveryone(e.target.checked)} />
          Applies to everyone (public holiday, office closure)
        </label>

        {blocks.length === 0 ? (
          <div className={styles.empty}>No time off scheduled.</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr><th>From</th><th>To</th><th>Reason</th><th>Applies to</th><th /></tr>
            </thead>
            <tbody>
              {blocks.map((b) => (
                <tr key={b.id}>
                  <td className={styles.mono}>{istLabel(b.startsAt)}</td>
                  <td className={styles.mono}>{istLabel(b.endsAt)}</td>
                  <td>{b.reason || <span className={styles.muted}>—</span>}</td>
                  <td>
                    {b.staffId === null
                      ? <span className={styles.pillAll}>Everyone</span>
                      : selectedName}
                    {b.source === 'google' && <span className={styles.pillSrc}>Google</span>}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" className={styles.iconBtn} title="Remove"
                      onClick={() => void removeBlock(b.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/*
        Reads through the same app.get_available_slots() the AI calls, rather than
        recomputing the rules in the browser. A preview that agrees with itself but
        disagrees with the agent would be worse than no preview at all.
      */}
      <div className={admin.card}>
        <div className={admin.cardTitle}>What the AI can offer</div>
        <p className={styles.hint}>
          The next seven days, straight from the same function the AI uses — already
          minus booked meetings, time off, and anything inside the two-hour notice window.
        </p>

        {previewDays.length === 0 ? (
          <div className={styles.warn}>
            <CalendarOff size={16} />
            <div>
              <strong>Nothing available.</strong> With these hours the AI cannot propose a
              single time in the next seven days.
            </div>
          </div>
        ) : (
          <div className={styles.preview}>
            {previewDays.map(([day, times]) => (
              <div key={day} className={styles.previewDay}>
                <div className={styles.previewDayName}>{day}</div>
                <div className={styles.previewTimes}>
                  {times.slice(0, 14).map((t) => <span key={t} className={styles.slot}>{t}</span>)}
                  {times.length > 14 && <span className={styles.more}>+{times.length - 14} more</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
