'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Check, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import admin from '../admin.module.css';
import styles from './alerts.module.css';

interface Recipient {
  id: string;
  name: string;
  phone: string;
  role: string;
  active: boolean;
  createdAt: string;
  staff_id: string | null;
}

interface StaffRow { id: string; name: string; phone: string; role: string; active: boolean }

interface AiConfig {
  handoff_message: string;
  alert_template: string;
  alert_staff: boolean;
  alert_route: 'assigned_then_list' | 'list_only';
}

interface TemplateRow { name: string; status: string; paramCount: number }

/**
 * Normalise to the exact shape the webhook stores: digits only, country code
 * first, no plus. `+91 70648 44320`, `07064844320` and `917064844320` must all
 * land on `917064844320`.
 *
 * Getting this wrong is not cosmetic — whatsapp-send looks the recipient up by
 * `leads.phone`, so a mismatched format silently addresses nobody.
 */
export function normalisePhone(input: string): { ok: true; phone: string } | { ok: false; error: string } {
  let d = input.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  d = d.replace(/\D/g, '');

  if (d.startsWith('00')) d = d.slice(2);          // 0091… international prefix
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);  // Indian trunk 0
  if (d.length === 10) d = `91${d}`;               // bare Indian mobile

  if (d.length < 11 || d.length > 15) {
    return { ok: false, error: 'Enter a full number including country code, e.g. 917064844320' };
  }
  return { ok: true, phone: d };
}

const uid = () => `alert-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export default function AlertsPage() {
  const [rows, setRows] = useState<Recipient[]>([]);
  const [cfg, setCfg] = useState<AiConfig | null>(null);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [pickStaff, setPickStaff] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [r, c, t, s] = await Promise.all([
      supabase.from('alert_recipients').select('*').order('createdAt'),
      supabase.schema('public').from('ai_config')
        .select('handoff_message, alert_template, alert_staff, alert_route').eq('id', true).single(),
      supabase.from('v_templates').select('name, status, paramCount'),
      supabase.from('staff').select('id, name, phone, role, active').eq('active', true).order('name'),
    ]);
    if (r.error) { setError(r.error.message); return; }
    setRows((r.data ?? []) as Recipient[]);
    if (c.data) setCfg(c.data as AiConfig);
    setTemplates((t.data ?? []) as TemplateRow[]);
    setStaff((s.data ?? []) as StaffRow[]);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const flash = (m: string) => { setSaved(m); setTimeout(() => setSaved(null), 2500); };

  /** Add a staff member. Their number is NOT copied — it is read live from
   *  Staff at send time, so updating it there is enough and there is no second
   *  copy to drift. */
  const addStaff = async () => {
    setAddError(null);
    const s = staff.find((x) => x.id === pickStaff);
    if (!s) { setAddError('Pick a staff member'); return; }
    if (rows.some((r) => r.staff_id === s.id)) {
      setAddError(`${s.name} is already on the list`); return;
    }
    const { error: e } = await supabase.from('alert_recipients').insert({
      id: uid(), staff_id: s.id, name: s.name, phone: '', role: s.role, active: true,
    });
    if (e) { setAddError(e.message); return; }
    setPickStaff('');
    flash(`${s.name} added`);
    await load();
  };

  /** Escape hatch for someone with no panel login — a partner, an on-call number. */
  const addManual = async () => {
    setAddError(null);
    if (!name.trim()) { setAddError('Name is required'); return; }
    const n = normalisePhone(phone);
    if (!n.ok) { setAddError(n.error); return; }
    if (rows.some((r) => r.phone === n.phone)) {
      setAddError('That number is already on the list'); return;
    }
    const { error: e } = await supabase.from('alert_recipients').insert({
      id: uid(), name: name.trim(), phone: n.phone, role: role.trim(), active: true, staff_id: null,
    });
    if (e) { setAddError(e.message); return; }
    setName(''); setPhone(''); setRole('');
    flash('Recipient added');
    await load();
  };

  /** What number a row will actually use — live from Staff when linked. */
  const phoneFor = (r: Recipient): string => {
    if (!r.staff_id) return r.phone;
    return staff.find((s) => s.id === r.staff_id)?.phone ?? '';
  };

  const toggle = async (r: Recipient) => {
    await supabase.from('alert_recipients').update({ active: !r.active }).eq('id', r.id);
    await load();
  };

  const remove = async (r: Recipient) => {
    await supabase.from('alert_recipients').delete().eq('id', r.id);
    flash('Recipient removed');
    await load();
  };

  const saveConfig = async (patch: Partial<AiConfig>) => {
    const { error: e } = await supabase.schema('public')
      .from('ai_config').update(patch).eq('id', true);
    if (e) { setError(e.message); return; }
    setCfg((c) => (c ? { ...c, ...patch } : c));
    flash('Saved');
  };

  const approved = templates.filter((t) => t.status === 'APPROVED');
  const activeCount = rows.filter((r) => r.active).length;

  // The one thing this page must be honest about: whether an alert would
  // actually arrive. Every condition below silently produces nothing.
  const blockers: string[] = [];
  if (!cfg?.alert_staff) blockers.push('Staff alerts are switched off below.');
  if (activeCount === 0) blockers.push('No active recipients — nobody would be messaged.');
  if (!cfg?.alert_template) blockers.push('No alert template chosen.');
  else if (!approved.some((t) => t.name === cfg.alert_template)) {
    blockers.push(`Template "${cfg.alert_template}" is not approved by Meta, so it cannot send.`);
  }
  // A recipient with no usable number is the quietest failure of the lot: the
  // row looks configured, and the message goes nowhere.
  const noPhone = rows.filter((r) => r.active && !normalisePhone(phoneFor(r)).ok);
  if (noPhone.length) {
    blockers.push(
      `${noPhone.map((r) => r.name).join(', ')} ${noPhone.length === 1 ? 'has' : 'have'} no valid phone number — add it in Staff.`,
    );
  }

  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <h1 style={{ margin: 0, fontSize: 20 }}>AI handover alerts</h1>
        <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
          Who gets a WhatsApp when the AI cannot answer a lead.
        </p>
      </div>

      {error && <div className={styles.err}>{error}</div>}
      {saved && <div className={styles.ok}><Check size={14} /> {saved}</div>}

      {blockers.length > 0 && (
        <div className={styles.warn}>
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Alerts would not be delivered right now.</strong>
            <ul className={styles.warnList}>
              {blockers.map((b) => <li key={b}>{b}</li>)}
            </ul>
            <p className={styles.warnFoot}>
              A WhatsApp message to a colleague is a <em>business-initiated</em> message —
              they have not messaged the Cognera number in the last 24 hours, so Meta only
              allows an approved template, and templates need a payment method on the
              WhatsApp account. Free text to staff is not permitted.
            </p>
          </div>
        </div>
      )}

      {/* ── Recipients ─────────────────────────────────── */}
      <div className={admin.card}>
        <div className={admin.cardTitle}>Alert numbers</div>

        {rows.length === 0 && (
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            No numbers yet. Add the people who should be told when a lead needs a human.
          </p>
        )}

        {rows.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr><th>Name</th><th>Number</th><th>Source</th><th>Active</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const p = phoneFor(r);
                const valid = normalisePhone(p).ok;
                return (
                <tr key={r.id} className={r.active ? '' : styles.rowOff}>
                  <td>{r.name}</td>
                  <td className={styles.mono}>
                    {/* Show the NORMALISED number, not the raw one. A staff row
                        holding "9861680613" would otherwise render as
                        "+9861680613" — a number that does not exist — while the
                        alert actually dials +919861680613. Displaying anything
                        other than what will be dialled is a debugging trap. */}
                    {valid
                      ? `+${normalisePhone(p).ok ? (normalisePhone(p) as { phone: string }).phone : p}`
                      : <span style={{ color: "var(--danger)" }}>no number set</span>}
                  </td>
                  <td>
                    {r.staff_id
                      ? <span title="Number read live from Staff">Staff · {r.role || '—'}</span>
                      : <span title="Typed in manually">Manual</span>}
                  </td>
                  <td>
                    <button className={admin.btnGhost} onClick={() => toggle(r)}>
                      {r.active ? 'On' : 'Off'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className={admin.btnIconDanger}
                      onClick={() => remove(r)}
                      aria-label={`Remove ${r.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        )}

        <label className={styles.label}>Add a staff member</label>
        <div className={styles.addRow} style={{ gridTemplateColumns: '1fr auto' }}>
          <select
            className={styles.input}
            value={pickStaff}
            onChange={(e) => setPickStaff(e.target.value)}
          >
            <option value="">— choose from Staff —</option>
            {staff
              .filter((s) => !rows.some((r) => r.staff_id === s.id))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {s.role}{s.phone ? '' : ' · NO PHONE SET'}
                </option>
              ))}
          </select>
          {/* Ghost, not primary: Alerts is a settings page with no single
              headline action, so nothing on it earns the accent. */}
          <button className={admin.btnGhost} onClick={addStaff}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Plus size={14} /> Add
          </button>
        </div>
        <p className={styles.hint}>
          The number is read live from Staff each time an alert fires, so changing
          it there is enough — nothing to update in two places. If someone shows
          &ldquo;NO PHONE SET&rdquo;, add their number under Team → Staff first.
        </p>

        <details className={styles.details}>
          <summary className={styles.summary}>Or add a number manually</summary>
          <p className={styles.hint} style={{ marginTop: 8 }}>
            For someone with no panel login — a partner, or an on-call number.
          </p>
          <div className={styles.addRow}>
            <input className={styles.input} placeholder="Name" value={name}
              onChange={(e) => setName(e.target.value)} />
            <input className={styles.input} placeholder="Phone e.g. 7064844320" value={phone}
              onChange={(e) => setPhone(e.target.value)} />
            <input className={styles.input} placeholder="Role (optional)" value={role}
              onChange={(e) => setRole(e.target.value)} />
            <button className={admin.btnGhost} onClick={addManual}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Plus size={14} /> Add
            </button>
          </div>
        </details>

        {addError && <div className={styles.err} style={{ marginTop: 8 }}>{addError}</div>}
      </div>

      {/* ── Config ─────────────────────────────────────── */}
      {cfg && (
        <div className={admin.card} style={{ marginTop: 16 }}>
          <div className={admin.cardTitle}>Handover behaviour</div>

          <label className={styles.label}>What the lead is told</label>
          <textarea
            className={styles.textarea}
            value={cfg.handoff_message}
            onChange={(e) => setCfg({ ...cfg, handoff_message: e.target.value })}
            onBlur={() => saveConfig({ handoff_message: cfg.handoff_message })}
            rows={3}
          />
          <p className={styles.hint}>
            Sent to the lead as normal text inside the open 24-hour window, so this
            one costs nothing and works today.
          </p>

          <label className={styles.label} style={{ marginTop: 16 }}>Who gets alerted</label>
          <select
            className={styles.input}
            value={cfg.alert_route}
            onChange={(e) => {
              const v = e.target.value as AiConfig['alert_route'];
              setCfg({ ...cfg, alert_route: v });
              void saveConfig({ alert_route: v });
            }}
            style={{ width: '100%' }}
          >
            <option value="assigned_then_list">
              The lead&rsquo;s assigned staff member, falling back to the list
            </option>
            <option value="list_only">Everyone on the list, every time</option>
          </select>
          <p className={styles.hint}>
            The person who owns the lead is usually the person who should answer it.
            Paging the whole team for every handover is how a team learns to ignore
            the alerts. If the lead is unassigned, or that person has no usable
            number, it falls back to the list automatically.
          </p>

          <label className={styles.label} style={{ marginTop: 16 }}>
            Template used to alert staff
          </label>
          <select
            className={styles.input}
            value={cfg.alert_template}
            onChange={(e) => { setCfg({ ...cfg, alert_template: e.target.value }); void saveConfig({ alert_template: e.target.value }); }}
            style={{ width: '100%' }}
          >
            <option value="">— none chosen —</option>
            {templates.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name} · {t.status} · {t.paramCount} params
              </option>
            ))}
          </select>
          <p className={styles.hint}>
            Needs exactly 3 placeholders: staff name, lead name, and the reason the AI
            stopped. Only an <strong>APPROVED</strong> template will send.
          </p>

          <label className={styles.checkRow} style={{ marginTop: 16 }}>
            <input
              type="checkbox"
              checked={cfg.alert_staff}
              onChange={(e) => { setCfg({ ...cfg, alert_staff: e.target.checked }); void saveConfig({ alert_staff: e.target.checked }); }}
            />
            <span>Send WhatsApp alerts to staff on handover</span>
          </label>
          <p className={styles.hint}>
            Turning this off keeps the numbers saved but stops the messages. The lead
            is still told a colleague will reply, and the lead is still flagged in the
            inbox either way.
          </p>
        </div>
      )}
    </>
  );
}
