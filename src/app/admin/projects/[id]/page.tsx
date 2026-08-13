'use client';

import React, { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Pencil, Trash2, Lock, MessageCircle, Video, FileText, ArrowUpRight, Bug as BugIcon, FileCheck2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Payment, type PaymentStatus, type Investment, type InvestmentCategory,
  type Task, type TaskStatus, type TaskPriority, type Bug, type BugSeverity, type BugStatus,
  type Deliverable, type DeliverableStatus,
  PAYMENT_STATUSES, INVESTMENT_CATEGORIES, TASK_STATUSES, TASK_PRIORITIES, TASK_ASSIGNABLE_ROLES,
  BUG_SEVERITIES, BUG_STATUSES, DELIVERABLE_STATUSES,
  labelize, formatINR, formatINRCompact, formatDate, formatDateTimeIst, computeProgress, blockingTasks, wouldCreateCycle,
  taskStatusLabel, resolutionDays,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../../components';
import styles from '../../admin.module.css';

type PaymentForm = Omit<Payment, 'id' | 'projectId' | 'clientId'>;
type InvestmentForm = Omit<Investment, 'id' | 'projectId'>;
type TaskForm = Omit<Task, 'id' | 'comments' | 'createdAt' | 'updatedAt'>;
type BugForm = Omit<Bug, 'id' | 'projectId' | 'createdAt' | 'resolvedAt' | 'reportedBy'>;

const EMPTY_PAYMENT: PaymentForm = {
  invoiceNo: '', amount: 0, status: 'pending', date: '', note: '', invoiceId: '',
};
const EMPTY_INVESTMENT: InvestmentForm = {
  category: 'infrastructure', amount: 0, date: '', description: '', campaignId: '',
};
const EMPTY_TASK: TaskForm = {
  projectId: '', title: '', description: '', assignee: '', priority: 'medium',
  status: TASK_STATUSES[0], estimatedHours: 0, actualHours: 0, deadline: '', dependencies: [],
};
const EMPTY_BUG: BugForm = {
  taskId: '', title: '', description: '', severity: 'medium', status: 'open', assignee: '',
};
type DeliverableForm = Omit<Deliverable, 'id' | 'projectId' | 'createdAt' | 'submittedAt' | 'respondedAt' | 'clientNote'>;
const EMPTY_DELIVERABLE: DeliverableForm = {
  title: '', description: '', dueDate: '', status: 'pending',
};
const TASK_COLUMNS: { status: TaskStatus; label: string }[] = TASK_STATUSES.map((s) => ({
  status: s, label: taskStatusLabel(s),
}));

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const {
    data, staff, profile, ready,
    addPayment, updatePayment, deletePayment,
    addInvestment, updateInvestment, deleteInvestment,
    addTask, updateTask, deleteTask, addTaskComment,
    addBug, updateBug, deleteBug,
    addDeliverable, updateDeliverable, deleteDeliverable,
  } = useAdmin();

  const [payModal, setPayModal] = useState(false);
  const [payEditId, setPayEditId] = useState<string | null>(null);
  const [payForm, setPayForm] = useState<PaymentForm>(EMPTY_PAYMENT);

  const [invModal, setInvModal] = useState(false);
  const [invEditId, setInvEditId] = useState<string | null>(null);
  const [invForm, setInvForm] = useState<InvestmentForm>(EMPTY_INVESTMENT);

  const [taskModal, setTaskModal] = useState(false);
  const [taskEditId, setTaskEditId] = useState<string | null>(null);
  const [taskForm, setTaskForm] = useState<TaskForm>(EMPTY_TASK);
  const [commentText, setCommentText] = useState('');

  const [bugModal, setBugModal] = useState(false);
  const [bugEditId, setBugEditId] = useState<string | null>(null);
  const [bugForm, setBugForm] = useState<BugForm>(EMPTY_BUG);

  const [deliverableModal, setDeliverableModal] = useState(false);
  const [deliverableEditId, setDeliverableEditId] = useState<string | null>(null);
  const [deliverableForm, setDeliverableForm] = useState<DeliverableForm>(EMPTY_DELIVERABLE);

  const project = data.projects.find((p) => p.id === id);
  const client = project ? data.clients.find((c) => c.id === project.clientId) : undefined;

  const payments = useMemo(
    () => data.payments.filter((p) => p.projectId === id).sort((a, b) => b.date.localeCompare(a.date)),
    [data.payments, id],
  );
  const projectInvoices = useMemo(
    () => data.invoices.filter((inv) => inv.projectId === id),
    [data.invoices, id],
  );
  const invoiceNo = (invoiceId?: string) => data.invoices.find((inv) => inv.id === invoiceId)?.invoiceNo ?? '';
  const investments = useMemo(
    () => data.investments.filter((i) => i.projectId === id).sort((a, b) => b.date.localeCompare(a.date)),
    [data.investments, id],
  );
  const projectTasks = useMemo(
    () => data.tasks.filter((t) => t.projectId === id),
    [data.tasks, id],
  );
  const projectMeetings = useMemo(
    () => data.meetings.filter((m) => m.projectId === id).sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt)),
    [data.meetings, id],
  );
  const projectRequirements = useMemo(
    () => data.requirements.filter((r) => r.projectId === id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [data.requirements, id],
  );
  const projectBugs = useMemo(
    () => data.bugs.filter((b) => b.projectId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data.bugs, id],
  );
  const projectDeliverables = useMemo(
    () => data.deliverables.filter((d) => d.projectId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data.deliverables, id],
  );
  const assignableStaff = useMemo(
    () => staff.filter((s) => s.active && TASK_ASSIGNABLE_ROLES.includes(s.role)),
    [staff],
  );
  const staffName = (sid: string) => staff.find((s) => s.id === sid)?.name ?? 'Unassigned';

  const received = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const outstanding = payments.filter((p) => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);
  const invested = investments.reduce((s, i) => s + i.amount, 0);
  const profit = received - invested;
  const computedProgress = computeProgress(projectTasks);
  const displayProgress = computedProgress ?? project?.progress ?? 0;

  if (!ready) return null;

  if (!project) {
    return (
      <>
        <Link href="/admin/projects" className={styles.backLink}><ArrowLeft size={14} /> Back to projects</Link>
        <div className={styles.card}><div className={styles.emptyState}>Project not found.</div></div>
      </>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  const openAddPayment = () => {
    setPayEditId(null);
    setPayForm({ ...EMPTY_PAYMENT, date: today, invoiceNo: `SC-${new Date().getFullYear()}-` });
    setPayModal(true);
  };
  const openEditPayment = (p: Payment) => {
    setPayEditId(p.id);
    setPayForm({
      invoiceNo: p.invoiceNo, amount: p.amount, status: p.status, date: p.date, note: p.note,
      invoiceId: p.invoiceId ?? '',
    });
    setPayModal(true);
  };
  const submitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const patch = { ...payForm, invoiceId: payForm.invoiceId || undefined };
    if (payEditId) updatePayment(payEditId, patch);
    else addPayment({ ...patch, projectId: project.id, clientId: project.clientId });
    setPayModal(false);
  };

  const openAddInvestment = () => {
    setInvEditId(null);
    setInvForm({ ...EMPTY_INVESTMENT, date: today });
    setInvModal(true);
  };
  const openEditInvestment = (i: Investment) => {
    setInvEditId(i.id);
    setInvForm({
      category: i.category, amount: i.amount, date: i.date, description: i.description,
      campaignId: i.campaignId ?? '',
    });
    setInvModal(true);
  };
  const submitInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    if (invEditId) updateInvestment(invEditId, invForm);
    else addInvestment({ ...invForm, projectId: project.id });
    setInvModal(false);
  };

  const editingTask = taskEditId ? projectTasks.find((t) => t.id === taskEditId) : undefined;
  const editingBug = bugEditId ? projectBugs.find((b) => b.id === bugEditId) : undefined;
  const editingDeliverable = deliverableEditId ? projectDeliverables.find((d) => d.id === deliverableEditId) : undefined;
  const dependencyOptions = projectTasks.filter((t) => {
    if (taskEditId && t.id === taskEditId) return false;
    if (taskEditId && wouldCreateCycle(projectTasks, taskEditId, t.id)) return false;
    return true;
  });
  const blocking = blockingTasks({ dependencies: taskForm.dependencies }, projectTasks);

  const openAddTask = () => {
    setTaskEditId(null);
    setTaskForm({ ...EMPTY_TASK, projectId: project.id });
    setCommentText('');
    setTaskModal(true);
  };
  const openEditTask = (t: Task) => {
    setTaskEditId(t.id);
    setTaskForm({
      projectId: t.projectId, title: t.title, description: t.description, assignee: t.assignee,
      priority: t.priority, status: t.status, estimatedHours: t.estimatedHours,
      actualHours: t.actualHours, deadline: t.deadline, dependencies: t.dependencies,
    });
    setCommentText('');
    setTaskModal(true);
  };
  const submitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (taskEditId) updateTask(taskEditId, taskForm);
    else addTask(taskForm);
    setTaskModal(false);
  };
  const handleDeleteTask = (t: Task) => {
    if (window.confirm(`Delete task "${t.title}"?`)) {
      deleteTask(t.id);
      setTaskModal(false);
    }
  };
  const handlePostComment = () => {
    if (!taskEditId || !commentText.trim()) return;
    addTaskComment(taskEditId, commentText);
    setCommentText('');
  };

  const openAddBug = () => {
    setBugEditId(null);
    setBugForm(EMPTY_BUG);
    setBugModal(true);
  };
  const openEditBug = (b: Bug) => {
    setBugEditId(b.id);
    setBugForm({
      taskId: b.taskId, title: b.title, description: b.description,
      severity: b.severity, status: b.status, assignee: b.assignee,
    });
    setBugModal(true);
  };
  const submitBug = (e: React.FormEvent) => {
    e.preventDefault();
    if (bugEditId) updateBug(bugEditId, bugForm);
    else addBug({ ...bugForm, projectId: project.id, reportedBy: profile?.id ?? '' });
    setBugModal(false);
  };
  const handleDeleteBug = (b: Bug) => {
    if (window.confirm(`Delete bug "${b.title}"?`)) deleteBug(b.id);
  };

  const openAddDeliverable = () => {
    setDeliverableEditId(null);
    setDeliverableForm(EMPTY_DELIVERABLE);
    setDeliverableModal(true);
  };
  const openEditDeliverable = (d: Deliverable) => {
    setDeliverableEditId(d.id);
    setDeliverableForm({ title: d.title, description: d.description, dueDate: d.dueDate, status: d.status });
    setDeliverableModal(true);
  };
  const submitDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (deliverableEditId) {
      const current = projectDeliverables.find((d) => d.id === deliverableEditId);
      const justSubmitted = deliverableForm.status === 'submitted' && current?.status !== 'submitted';
      updateDeliverable(deliverableEditId, {
        ...deliverableForm,
        ...(justSubmitted ? { submittedAt: today } : {}),
      });
    } else {
      addDeliverable({ ...deliverableForm, projectId: project.id });
    }
    setDeliverableModal(false);
  };
  const handleDeleteDeliverable = (d: Deliverable) => {
    if (window.confirm(`Delete deliverable "${d.title}"?`)) deleteDeliverable(d.id);
  };

  return (
    <>
      <Link href="/admin/projects" className={styles.backLink}><ArrowLeft size={14} /> Back to projects</Link>

      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>{project.name}</h1>
          <p className={styles.pageSub}>
            {client?.company ?? 'Unknown client'} · {project.service} · {formatDate(project.startDate)} → {formatDate(project.endDate)}
          </p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Contract Budget</div>
          <div className={styles.kpiValue}>{formatINRCompact(project.budget)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Received</div>
          <div className={`${styles.kpiValue} ${styles.kpiCyan}`}>{formatINRCompact(received)}</div>
          <div className={styles.kpiHint}>{formatINRCompact(outstanding)} outstanding</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Invested</div>
          <div className={styles.kpiValue}>{formatINRCompact(invested)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Project Profit</div>
          <div className={`${styles.kpiValue} ${profit >= 0 ? styles.kpiPositive : styles.kpiNegative}`}>
            {formatINRCompact(profit)}
          </div>
          <div className={styles.kpiHint}>
            {received > 0 ? `${Math.round((profit / received) * 100)}% margin on received` : 'No revenue yet'}
          </div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Progress</div>
          <div className={styles.kpiValue}>{displayProgress}%</div>
          <div className={styles.progressTrack} style={{ marginTop: 10 }}>
            <div className={styles.progressFill} style={{ width: `${displayProgress}%` }} />
          </div>
          <div className={styles.kpiHint}>
            {computedProgress !== null
              ? `Derived from ${projectTasks.length} task${projectTasks.length === 1 ? '' : 's'}`
              : 'Manual — add tasks to derive automatically'}
          </div>
        </div>
      </div>

      {project.description && (
        <div className={`${styles.card} ${styles.sectionGap}`}>
          <div className={styles.cardTitle}>About this project</div>
          <p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>{project.description}</p>
        </div>
      )}

      <div className={`${styles.card} ${styles.sectionGap}`} style={{ padding: 0 }}>
        <div className={styles.cardTitle} style={{ padding: '20px 22px 0' }}>
          Payments / Revenue
          <button type="button" className={styles.btnPrimary} style={{ padding: '8px 14px' }} onClick={openAddPayment}>
            <Plus size={14} /> Add Payment
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Invoice</th><th>Linked Doc</th><th>Amount</th><th>Status</th><th>Date</th><th>Note</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr><td colSpan={7}><div className={styles.emptyState}>No payments recorded for this project yet.</div></td></tr>
              )}
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className={styles.cellMono}>{p.invoiceNo}</td>
                  <td>
                    {p.invoiceId
                      ? <Link href={`/admin/invoices/${p.invoiceId}`} className={styles.rowLink}>{invoiceNo(p.invoiceId)}</Link>
                      : '—'}
                  </td>
                  <td className={styles.cellMono}>{formatINR(p.amount)}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className={styles.cellMono}>{formatDate(p.date)}</td>
                  <td>{p.note || '—'}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEditPayment(p)}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" className={styles.btnIconDanger} title="Delete"
                        onClick={() => { if (window.confirm(`Delete payment ${p.invoiceNo}?`)) deletePayment(p.id); }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.card} style={{ padding: 0 }}>
        <div className={styles.cardTitle} style={{ padding: '20px 22px 0' }}>
          Project Investments / Expenses
          <button type="button" className={styles.btnPrimary} style={{ padding: '8px 14px' }} onClick={openAddInvestment}>
            <Plus size={14} /> Add Investment
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Category</th><th>Amount</th><th>Date</th><th>Description</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {investments.length === 0 && (
                <tr><td colSpan={5}><div className={styles.emptyState}>No investments recorded for this project yet.</div></td></tr>
              )}
              {investments.map((i) => (
                <tr key={i.id}>
                  <td>{labelize(i.category)}</td>
                  <td className={styles.cellMono}>{formatINR(i.amount)}</td>
                  <td className={styles.cellMono}>{formatDate(i.date)}</td>
                  <td>{i.description || '—'}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEditInvestment(i)}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" className={styles.btnIconDanger} title="Delete"
                        onClick={() => { if (window.confirm('Delete this investment entry?')) deleteInvestment(i.id); }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`${styles.card} ${styles.sectionGap}`}>
        <div className={styles.cardTitle}>
          Tasks
          <button type="button" className={styles.btnPrimary} style={{ padding: '8px 14px' }} onClick={openAddTask}>
            <Plus size={14} /> Add Task
          </button>
        </div>
        <div className={styles.kanbanBoard}>
          {TASK_COLUMNS.map((col) => {
            const colTasks = projectTasks.filter((t) => t.status === col.status);
            return (
              <div className={styles.kanbanColumn} key={col.status}>
                <div className={styles.kanbanColumnHeader}>
                  <span>{col.label}</span>
                  <span>{colTasks.length}</span>
                </div>
                {colTasks.map((t) => {
                  const blocked = blockingTasks(t, projectTasks);
                  return (
                    <div className={styles.taskCard} key={t.id} onClick={() => openEditTask(t)}>
                      <div className={styles.taskCardTitle}>{t.title}</div>
                      <div className={styles.taskCardMeta}>
                        <StatusBadge status={t.priority} />
                        <span>{staffName(t.assignee)}</span>
                      </div>
                      {t.deadline && (
                        <div className={styles.taskCardMeta} style={{ marginTop: 4 }}>
                          Due {formatDate(t.deadline)}
                        </div>
                      )}
                      {t.comments.length > 0 && (
                        <div className={styles.taskCardMeta} style={{ marginTop: 4 }}>
                          <MessageCircle size={12} /> {t.comments.length}
                        </div>
                      )}
                      {blocked.length > 0 && (
                        <div className={styles.taskCardBlocked}>
                          <Lock size={12} /> Blocked by {blocked.map((b) => b.title).join(', ')}
                        </div>
                      )}
                    </div>
                  );
                })}
                {colTasks.length === 0 && (
                  <div className={styles.emptyState} style={{ padding: '12px 4px', fontSize: '0.78rem' }}>No tasks</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className={`${styles.card} ${styles.sectionGap}`} style={{ padding: 0 }}>
        <div className={styles.cardTitle} style={{ padding: '20px 22px 0' }}>
          <span><BugIcon size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Bugs</span>
          <button type="button" className={styles.btnPrimary} style={{ padding: '8px 14px' }} onClick={openAddBug}>
            <Plus size={14} /> Add Bug
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th><th>Severity</th><th>Status</th><th>Assignee</th><th>Resolution</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projectBugs.length === 0 && (
                <tr><td colSpan={6}><div className={styles.emptyState}>No bugs logged for this project yet.</div></td></tr>
              )}
              {projectBugs.map((b) => {
                const days = resolutionDays(b);
                return (
                  <tr key={b.id}>
                    <td>{b.title}</td>
                    <td><StatusBadge status={b.severity} /></td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>{staffName(b.assignee)}</td>
                    <td className={styles.cellMono}>{days !== null ? `${days}d` : '—'}</td>
                    <td>
                      <div className={styles.actionsCell}>
                        <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEditBug(b)}>
                          <Pencil size={15} />
                        </button>
                        <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDeleteBug(b)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`${styles.card} ${styles.sectionGap}`} style={{ padding: 0 }}>
        <div className={styles.cardTitle} style={{ padding: '20px 22px 0' }}>
          <span><FileCheck2 size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Deliverables</span>
          <button type="button" className={styles.btnPrimary} style={{ padding: '8px 14px' }} onClick={openAddDeliverable}>
            <Plus size={14} /> Add Deliverable
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th><th>Status</th><th>Due</th><th>Client Note</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projectDeliverables.length === 0 && (
                <tr><td colSpan={5}><div className={styles.emptyState}>No deliverables for this project yet.</div></td></tr>
              )}
              {projectDeliverables.map((d) => (
                <tr key={d.id}>
                  <td>{d.title}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td className={styles.cellMono}>{d.dueDate ? formatDate(d.dueDate) : '—'}</td>
                  <td>{d.clientNote || '—'}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEditDeliverable(d)}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDeleteDeliverable(d)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.grid2}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>
            <span><Video size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Meetings</span>
            <Link href={`/admin/meetings?project=${project.id}`} className={styles.btnGhost} style={{ padding: '6px 12px' }}>
              <Plus size={13} /> Log
            </Link>
          </div>
          {projectMeetings.length === 0 && <div className={styles.emptyState}>No meetings logged yet.</div>}
          {projectMeetings.map((m) => (
            <div className={styles.statRow} key={m.id}>
              <div style={{ minWidth: 0 }}>
                <span className={styles.cellMain}>{m.title}</span>
                <span className={styles.cellSub}>{formatDateTimeIst(m.scheduledAt)} · {labelize(m.mode)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>
            <span><FileText size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Requirements</span>
            <Link href={`/admin/requirements?project=${project.id}`} className={styles.btnGhost} style={{ padding: '6px 12px' }}>
              <Plus size={13} /> Add
            </Link>
          </div>
          {projectRequirements.length === 0 && <div className={styles.emptyState}>No requirement docs yet.</div>}
          {projectRequirements.map((r) => (
            <Link href={`/admin/requirements/${r.id}`} className={styles.statRow} key={r.id} style={{ textDecoration: 'none' }}>
              <div style={{ minWidth: 0 }}>
                <span className={styles.cellMain}>{r.title} <ArrowUpRight size={11} style={{ verticalAlign: -1, opacity: 0.5 }} /></span>
                <span className={styles.cellSub}>v{r.versionNumber}</span>
              </div>
              <StatusBadge status={r.status} />
            </Link>
          ))}
        </div>
      </div>

      {payModal && (
        <Modal title={payEditId ? 'Edit Payment' : 'Add Payment'} onClose={() => setPayModal(false)}>
          <form onSubmit={submitPayment}>
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Invoice No *</label>
                <input className={styles.input} required value={payForm.invoiceNo}
                  onChange={(e) => setPayForm({ ...payForm, invoiceNo: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Amount (₹) *</label>
                <input className={styles.input} type="number" min={0} required value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={payForm.status}
                  onChange={(e) => setPayForm({ ...payForm, status: e.target.value as PaymentStatus })}>
                  {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Date</label>
                <input className={styles.input} type="date" value={payForm.date}
                  onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Linked Invoice</label>
                <select className={styles.select} value={payForm.invoiceId ?? ''}
                  onChange={(e) => setPayForm({ ...payForm, invoiceId: e.target.value })}>
                  <option value="">None</option>
                  {projectInvoices.map((inv) => <option key={inv.id} value={inv.id}>{inv.invoiceNo}</option>)}
                </select>
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Note</label>
                <input className={styles.input} value={payForm.note}
                  onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setPayModal(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{payEditId ? 'Save Changes' : 'Add Payment'}</button>
            </div>
          </form>
        </Modal>
      )}

      {invModal && (
        <Modal title={invEditId ? 'Edit Investment' : 'Add Investment'} onClose={() => setInvModal(false)}>
          <form onSubmit={submitInvestment}>
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Category</label>
                <select className={styles.select} value={invForm.category}
                  onChange={(e) => setInvForm({ ...invForm, category: e.target.value as InvestmentCategory })}>
                  {INVESTMENT_CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Amount (₹) *</label>
                <input className={styles.input} type="number" min={0} required value={invForm.amount}
                  onChange={(e) => setInvForm({ ...invForm, amount: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Date</label>
                <input className={styles.input} type="date" value={invForm.date}
                  onChange={(e) => setInvForm({ ...invForm, date: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Campaign</label>
                <select className={styles.select} value={invForm.campaignId}
                  onChange={(e) => setInvForm({ ...invForm, campaignId: e.target.value })}>
                  <option value="">Not attributed</option>
                  {data.campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <input className={styles.input} value={invForm.description}
                  onChange={(e) => setInvForm({ ...invForm, description: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setInvModal(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{invEditId ? 'Save Changes' : 'Add Investment'}</button>
            </div>
          </form>
        </Modal>
      )}

      {taskModal && (
        <Modal title={taskEditId ? 'Edit Task' : 'Add Task'} onClose={() => setTaskModal(false)}>
          <form onSubmit={submitTask}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Title *</label>
                <input className={styles.input} required value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <textarea className={styles.textarea} value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Assignee</label>
                <select className={styles.select} value={taskForm.assignee}
                  onChange={(e) => setTaskForm({ ...taskForm, assignee: e.target.value })}>
                  <option value="">Unassigned</option>
                  {assignableStaff.map((s) => <option key={s.id} value={s.id}>{s.name} ({labelize(s.role)})</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Priority</label>
                <select className={styles.select} value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as TaskPriority })}>
                  {TASK_PRIORITIES.map((p) => <option key={p} value={p}>{labelize(p)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Estimated Hours</label>
                <input className={styles.input} type="number" min={0} value={taskForm.estimatedHours}
                  onChange={(e) => setTaskForm({ ...taskForm, estimatedHours: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Deadline</label>
                <input className={styles.input} type="date" value={taskForm.deadline}
                  onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })} />
              </div>
              {taskEditId && (
                <>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Status</label>
                    <select className={styles.select} value={taskForm.status}
                      onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value as TaskStatus })}>
                      {TASK_STATUSES.map((s) => (
                        <option key={s} value={s} disabled={s !== TASK_STATUSES[0] && blocking.length > 0}>{taskStatusLabel(s)}</option>
                      ))}
                    </select>
                    {blocking.length > 0 && (
                      <div className={styles.taskCardBlocked} style={{ marginTop: 6 }}>
                        <Lock size={12} /> Blocked by {blocking.map((b) => b.title).join(', ')}
                      </div>
                    )}
                  </div>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Actual Hours</label>
                    <input className={styles.input} type="number" min={0} value={taskForm.actualHours}
                      onChange={(e) => setTaskForm({ ...taskForm, actualHours: Number(e.target.value) })} />
                  </div>
                </>
              )}
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Depends On</label>
                <select className={styles.select} multiple style={{ height: 90 }} value={taskForm.dependencies}
                  onChange={(e) => setTaskForm({
                    ...taskForm,
                    dependencies: Array.from(e.target.selectedOptions).map((o) => o.value),
                  })}>
                  {dependencyOptions.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
            </div>

            {taskEditId && (
              <div className={styles.formFieldFull} style={{ marginTop: 10 }}>
                <label className={styles.formLabel}>Comments</label>
                {(editingTask?.comments ?? []).map((c) => (
                  <div className={styles.commentItem} key={c.id}>
                    <div className={styles.commentMeta}>
                      {c.authorName} · {new Date(c.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                    <div>{c.text}</div>
                  </div>
                ))}
                {(editingTask?.comments ?? []).length === 0 && (
                  <div className={styles.emptyState} style={{ padding: '8px 0' }}>No comments yet.</div>
                )}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <input className={styles.input} value={commentText} placeholder="Add a comment…"
                    onChange={(e) => setCommentText(e.target.value)} />
                  <button type="button" className={styles.btnGhost} onClick={handlePostComment}>Post</button>
                </div>
              </div>
            )}

            <div className={styles.modalFooter}>
              {taskEditId && (
                <button type="button" className={styles.btnDanger} onClick={() => handleDeleteTask(editingTask!)}>
                  <Trash2 size={14} /> Delete
                </button>
              )}
              <button type="button" className={styles.btnGhost} onClick={() => setTaskModal(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{taskEditId ? 'Save Changes' : 'Add Task'}</button>
            </div>
          </form>
        </Modal>
      )}

      {bugModal && (
        <Modal title={bugEditId ? 'Edit Bug' : 'Add Bug'} onClose={() => setBugModal(false)}>
          <form onSubmit={submitBug}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Title *</label>
                <input className={styles.input} required value={bugForm.title}
                  onChange={(e) => setBugForm({ ...bugForm, title: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <textarea className={styles.textarea} value={bugForm.description}
                  onChange={(e) => setBugForm({ ...bugForm, description: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Linked Task</label>
                <select className={styles.select} value={bugForm.taskId}
                  onChange={(e) => setBugForm({ ...bugForm, taskId: e.target.value })}>
                  <option value="">None</option>
                  {projectTasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Assignee</label>
                <select className={styles.select} value={bugForm.assignee}
                  onChange={(e) => setBugForm({ ...bugForm, assignee: e.target.value })}>
                  <option value="">Unassigned</option>
                  {assignableStaff.map((s) => <option key={s.id} value={s.id}>{s.name} ({labelize(s.role)})</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Severity</label>
                <select className={styles.select} value={bugForm.severity}
                  onChange={(e) => setBugForm({ ...bugForm, severity: e.target.value as BugSeverity })}>
                  {BUG_SEVERITIES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={bugForm.status}
                  onChange={(e) => setBugForm({ ...bugForm, status: e.target.value as BugStatus })}>
                  {BUG_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
            </div>
            <div className={styles.modalFooter}>
              {editingBug && (
                <button type="button" className={styles.btnDanger}
                  onClick={() => { handleDeleteBug(editingBug); setBugModal(false); }}>
                  <Trash2 size={14} /> Delete
                </button>
              )}
              <button type="button" className={styles.btnGhost} onClick={() => setBugModal(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{bugEditId ? 'Save Changes' : 'Add Bug'}</button>
            </div>
          </form>
        </Modal>
      )}

      {deliverableModal && (
        <Modal title={deliverableEditId ? 'Edit Deliverable' : 'Add Deliverable'} onClose={() => setDeliverableModal(false)}>
          <form onSubmit={submitDeliverable}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Title *</label>
                <input className={styles.input} required value={deliverableForm.title}
                  onChange={(e) => setDeliverableForm({ ...deliverableForm, title: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <textarea className={styles.textarea} value={deliverableForm.description}
                  onChange={(e) => setDeliverableForm({ ...deliverableForm, description: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Due Date</label>
                <input className={styles.input} type="date" value={deliverableForm.dueDate}
                  onChange={(e) => setDeliverableForm({ ...deliverableForm, dueDate: e.target.value })} />
              </div>
              {deliverableEditId && (
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Status</label>
                  <select className={styles.select} value={deliverableForm.status}
                    onChange={(e) => setDeliverableForm({ ...deliverableForm, status: e.target.value as DeliverableStatus })}>
                    {DELIVERABLE_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                  </select>
                  <span className={styles.cellSub}>Set to &quot;Submitted&quot; once it&apos;s ready for the client to review in their portal.</span>
                </div>
              )}
            </div>
            <div className={styles.modalFooter}>
              {editingDeliverable && (
                <button type="button" className={styles.btnDanger}
                  onClick={() => { handleDeleteDeliverable(editingDeliverable); setDeliverableModal(false); }}>
                  <Trash2 size={14} /> Delete
                </button>
              )}
              <button type="button" className={styles.btnGhost} onClick={() => setDeliverableModal(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{deliverableEditId ? 'Save Changes' : 'Add Deliverable'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
