import type { AdminData } from './types';

// Realistic demo data so the panel is useful on first open.
// Dates span Dec 2025 – Jun 2026 so dashboard charts have a real shape.

export const SEED_DATA: AdminData = {
  leads: [
    {
      id: 'lead_01', name: 'Dr. Anita Deshmukh', company: 'CarePlus Diagnostics',
      email: 'anita@careplusdx.in', phone: '+91 98220 11223',
      source: 'website', status: 'new', estimatedValue: 1200000,
      serviceInterest: 'AI Solutions',
      notes: 'Wants AI-assisted report triage for 12 diagnostic centres.',
      nextFollowUpDate: '2026-06-11', followUps: [], campaignId: 'campaign_01',
      createdAt: '2026-06-08', updatedAt: '2026-06-08',
    },
    {
      id: 'lead_02', name: 'Rohit Malhotra', company: 'MedFirst Pharmacy Chain',
      email: 'rohit@medfirst.co.in', phone: '+91 99100 44556',
      source: 'referral', status: 'contacted', estimatedValue: 850000,
      serviceInterest: 'Management Software',
      notes: 'Referred by Sunrise Hospitals. Needs multi-store inventory ERP.',
      nextFollowUpDate: '2026-06-09',
      followUps: [
        { id: 'fu_02a', date: '2026-06-06', outcome: 'not-reachable', note: 'Phone switched off. Assistant says try after 11am.' },
        { id: 'fu_02b', date: '2026-06-03', outcome: 'connected', note: 'Intro call done — wants ERP demo for 8-store pilot.' },
      ],
      createdAt: '2026-06-02', updatedAt: '2026-06-06',
    },
    {
      id: 'lead_03', name: 'Kavya Reddy', company: 'NovaCare Hospitals',
      email: 'kavya.r@novacare.in', phone: '+91 90000 78912',
      source: 'linkedin', status: 'qualified', estimatedValue: 2400000,
      serviceInterest: 'SaaS Applications',
      notes: 'Multi-tenant OPD scheduling platform for 5 hospital branches. Budget approved.',
      nextFollowUpDate: '2026-06-12',
      followUps: [
        { id: 'fu_03a', date: '2026-06-04', outcome: 'meeting-scheduled', note: 'Technical scoping meeting fixed for 12 Jun with IT head.' },
      ],
      createdAt: '2026-05-21', updatedAt: '2026-06-04',
    },
    {
      id: 'lead_04', name: 'Imran Shaikh', company: 'PathLab Express',
      email: 'imran@pathlabexpress.com', phone: '+91 98765 32100',
      source: 'event', status: 'proposal', estimatedValue: 1750000,
      serviceInterest: 'Desktop Software',
      notes: 'Met at MedTech Expo Mumbai. LIMS with analyzer RS-232 bridge. Proposal sent 3 Jun.',
      nextFollowUpDate: '2026-06-15', campaignId: 'campaign_02',
      followUps: [
        { id: 'fu_04a', date: '2026-06-08', outcome: 'not-available', note: 'In a procurement meeting; asked to call Monday.' },
        { id: 'fu_04b', date: '2026-06-03', outcome: 'connected', note: 'Walked through proposal. Pricing under internal review.' },
      ],
      createdAt: '2026-05-12', updatedAt: '2026-06-03',
    },
    {
      id: 'lead_05', name: 'Sneha Kulkarni', company: 'WellSpring Clinics',
      email: 'sneha@wellspring.in', phone: '+91 91234 56780',
      source: 'website', status: 'won', estimatedValue: 950000,
      serviceInterest: 'Healthcare Mobile Apps',
      notes: 'Converted — patient app for clinic chain. See client record.',
      nextFollowUpDate: '', followUps: [
        { id: 'fu_05a', date: '2026-05-18', outcome: 'connected', note: 'Final terms agreed. Sending contract.' },
      ],
      campaignId: 'campaign_01',
      createdAt: '2026-04-18', updatedAt: '2026-05-20',
    },
    {
      id: 'lead_06', name: 'Vikram Joshi', company: 'Apex Medical Distributors',
      email: 'vikram@apexmed.in', phone: '+91 99887 66554',
      source: 'cold-outreach', status: 'lost', estimatedValue: 600000,
      serviceInterest: 'Custom Web Software',
      notes: 'Went with in-house team. Revisit in Q4.',
      nextFollowUpDate: '', followUps: [
        { id: 'fu_06a', date: '2026-05-02', outcome: 'no-response', note: 'Two emails + three calls, no response in 3 weeks.' },
      ],
      createdAt: '2026-04-02', updatedAt: '2026-05-05',
    },
  ],

  clients: [
    {
      id: 'client_01', name: 'Dr. Mehul Shah', company: 'Sunrise Hospitals Group',
      email: 'mehul@sunrisehospitals.in', phone: '+91 98200 12345',
      city: 'Mumbai', status: 'active',
      notes: 'Flagship client since Jan 2026. 3 ongoing engagements.',
      createdAt: '2026-01-10',
    },
    {
      id: 'client_02', name: 'Priya Nair', company: 'GreenLeaf Pharmacy Network',
      email: 'priya@greenleafrx.in', phone: '+91 98450 67890',
      city: 'Bangalore', status: 'active',
      notes: '42-store pharmacy chain. Inventory + billing platform.',
      createdAt: '2026-02-04',
    },
    {
      id: 'client_03', name: 'Sneha Kulkarni', company: 'WellSpring Clinics',
      email: 'sneha@wellspring.in', phone: '+91 91234 56780',
      city: 'Pune', status: 'active', leadId: 'lead_05',
      notes: 'Converted from website lead. Patient mobile app underway.',
      createdAt: '2026-05-20',
    },
    {
      id: 'client_04', name: 'Arjun Menon', company: 'Lifeline Diagnostics',
      email: 'arjun@lifelinedx.in', phone: '+91 98470 11122',
      city: 'Kochi', status: 'inactive',
      notes: 'Lab portal delivered Dec 2025. AMC renewal discussion pending.',
      createdAt: '2025-11-15',
    },
  ],

  projects: [
    {
      id: 'proj_01', name: 'Sunrise HMS Platform', clientId: 'client_01',
      service: 'Management Software', status: 'in-progress',
      budget: 3200000, progress: 65,
      startDate: '2026-01-20', endDate: '2026-08-30',
      description: 'Hospital management system: OPD, IPD, pharmacy, billing modules across 4 branches.',
      amcRenewalDate: '', createdAt: '2026-01-15',
    },
    {
      id: 'proj_02', name: 'Sunrise AI Triage Engine', clientId: 'client_01',
      service: 'AI Solutions', status: 'in-progress',
      budget: 1500000, progress: 30,
      startDate: '2026-04-01', endDate: '2026-10-15',
      description: 'Neural triage routing for emergency intake, integrated with HMS.',
      amcRenewalDate: '', createdAt: '2026-03-22',
    },
    {
      id: 'proj_03', name: 'GreenLeaf Retail Suite', clientId: 'client_02',
      service: 'SaaS Applications', status: 'in-progress',
      budget: 2100000, progress: 80,
      startDate: '2026-02-10', endDate: '2026-07-10',
      description: 'Multi-tenant POS + inventory cloud platform for 42 pharmacy stores.',
      amcRenewalDate: '', createdAt: '2026-02-05',
    },
    {
      id: 'proj_04', name: 'WellSpring Patient App', clientId: 'client_03',
      service: 'Healthcare Mobile Apps', status: 'planning',
      budget: 950000, progress: 10,
      startDate: '2026-06-01', endDate: '2026-11-30',
      description: 'iOS/Android patient app: appointments, e-prescriptions, lab reports.',
      amcRenewalDate: '', createdAt: '2026-05-22',
    },
    {
      id: 'proj_05', name: 'Lifeline Lab Portal', clientId: 'client_04',
      service: 'Custom Web Software', status: 'completed',
      budget: 1100000, progress: 100,
      startDate: '2025-11-20', endDate: '2026-02-28',
      description: 'Patient-facing lab report portal with online payments.',
      amcRenewalDate: '2026-07-20', createdAt: '2025-11-15',
    },
  ],

  payments: [
    { id: 'pay_01', projectId: 'proj_05', clientId: 'client_04', invoiceNo: 'SC-2025-041', amount: 440000, status: 'paid', date: '2025-12-05', note: 'Advance 40%' },
    { id: 'pay_02', projectId: 'proj_05', clientId: 'client_04', invoiceNo: 'SC-2026-003', amount: 440000, status: 'paid', date: '2026-01-28', note: 'Milestone 2' },
    { id: 'pay_03', projectId: 'proj_05', clientId: 'client_04', invoiceNo: 'SC-2026-009', amount: 220000, status: 'paid', date: '2026-03-06', note: 'Final settlement' },
    { id: 'pay_04', projectId: 'proj_01', clientId: 'client_01', invoiceNo: 'SC-2026-005', amount: 960000, status: 'paid', date: '2026-02-01', note: 'Advance 30%' },
    { id: 'pay_05', projectId: 'proj_01', clientId: 'client_01', invoiceNo: 'SC-2026-014', amount: 800000, status: 'paid', date: '2026-04-10', note: 'Milestone: OPD + pharmacy modules' },
    { id: 'pay_06', projectId: 'proj_01', clientId: 'client_01', invoiceNo: 'SC-2026-022', amount: 640000, status: 'pending', date: '2026-06-05', note: 'Milestone: IPD module' },
    { id: 'pay_07', projectId: 'proj_03', clientId: 'client_02', invoiceNo: 'SC-2026-008', amount: 840000, status: 'paid', date: '2026-02-25', note: 'Advance 40%' },
    { id: 'pay_08', projectId: 'proj_03', clientId: 'client_02', invoiceNo: 'SC-2026-017', amount: 630000, status: 'paid', date: '2026-05-02', note: 'Milestone: POS rollout 20 stores' },
    { id: 'pay_09', projectId: 'proj_03', clientId: 'client_02', invoiceNo: 'SC-2026-021', amount: 420000, status: 'overdue', date: '2026-05-28', note: 'Milestone: inventory sync' },
    { id: 'pay_10', projectId: 'proj_02', clientId: 'client_01', invoiceNo: 'SC-2026-016', amount: 450000, status: 'paid', date: '2026-04-20', note: 'Advance 30%' },
    { id: 'pay_11', projectId: 'proj_04', clientId: 'client_03', invoiceNo: 'SC-2026-020', amount: 285000, status: 'paid', date: '2026-06-03', note: 'Advance 30%' },
  ],

  investments: [
    { id: 'inv_01', projectId: '', category: 'salaries', amount: 650000, date: '2026-01-31', description: 'Team salaries — January', campaignId: '' },
    { id: 'inv_02', projectId: '', category: 'salaries', amount: 650000, date: '2026-02-28', description: 'Team salaries — February', campaignId: '' },
    { id: 'inv_03', projectId: '', category: 'salaries', amount: 720000, date: '2026-03-31', description: 'Team salaries — March (2 new hires)', campaignId: '' },
    { id: 'inv_04', projectId: '', category: 'salaries', amount: 720000, date: '2026-04-30', description: 'Team salaries — April', campaignId: '' },
    { id: 'inv_05', projectId: '', category: 'salaries', amount: 720000, date: '2026-05-31', description: 'Team salaries — May', campaignId: '' },
    { id: 'inv_06', projectId: '', category: 'office', amount: 95000, date: '2026-03-01', description: 'Office rent Q1 — Bangalore HQ', campaignId: '' },
    { id: 'inv_07', projectId: '', category: 'marketing', amount: 140000, date: '2026-04-15', description: 'MedTech Expo Mumbai booth + collateral', campaignId: 'campaign_02' },
    { id: 'inv_08', projectId: '', category: 'software-licenses', amount: 68000, date: '2026-02-10', description: 'Annual licenses: Figma, GitHub, Vercel, Sentry', campaignId: '' },
    { id: 'inv_09', projectId: 'proj_01', category: 'infrastructure', amount: 120000, date: '2026-02-15', description: 'AWS infra for Sunrise HMS (staging + prod)', campaignId: '' },
    { id: 'inv_10', projectId: 'proj_01', category: 'outsourcing', amount: 180000, date: '2026-03-20', description: 'Contract QA team — HMS module testing', campaignId: '' },
    { id: 'inv_11', projectId: 'proj_02', category: 'infrastructure', amount: 95000, date: '2026-04-25', description: 'GPU compute for triage model training', campaignId: '' },
    { id: 'inv_12', projectId: 'proj_03', category: 'infrastructure', amount: 75000, date: '2026-03-05', description: 'Cloud hosting — GreenLeaf multi-tenant cluster', campaignId: '' },
    { id: 'inv_13', projectId: 'proj_03', category: 'equipment', amount: 110000, date: '2026-02-20', description: 'POS hardware for pilot stores', campaignId: '' },
    { id: 'inv_14', projectId: 'proj_05', category: 'outsourcing', amount: 90000, date: '2025-12-15', description: 'Payment gateway integration specialist', campaignId: '' },
    { id: 'inv_15', projectId: 'proj_04', category: 'software-licenses', amount: 45000, date: '2026-06-02', description: 'Apple + Google developer accounts, push infra', campaignId: '' },
    { id: 'inv_16', projectId: '', category: 'marketing', amount: 95000, date: '2026-04-05', description: 'Google Ads — diagnostic centres campaign', campaignId: 'campaign_01' },
  ],

  quotations: [
    {
      id: 'quote_01', leadId: 'lead_04', clientId: undefined, quoteNo: 'SC-Q-2026-004',
      items: [
        { description: 'LIMS core platform — sample tracking, reporting', qty: 1, unitPrice: 1200000, amount: 1200000 },
        { description: 'Analyzer RS-232 bridge integration', qty: 1, unitPrice: 350000, amount: 350000 },
        { description: 'On-site training (2 days)', qty: 1, unitPrice: 50000, amount: 50000 },
      ],
      subtotal: 1600000, discount: 0, gstRate: 18, gstAmount: 288000, total: 1888000,
      validUntil: '2026-06-30', status: 'sent',
      notes: 'Pricing valid for 30 days from issue.',
      terms: '50% advance, 30% on UAT, 20% on go-live. Delivery in 16 weeks from advance.',
      acceptanceToken: 'demo-token-pathlab-004',
      createdAt: '2026-06-03', sentAt: '2026-06-03', respondedAt: '',
    },
    {
      id: 'quote_02', leadId: 'lead_03', clientId: undefined, quoteNo: 'SC-Q-2026-007',
      items: [
        { description: 'Multi-tenant OPD scheduling platform', qty: 5, unitPrice: 420000, amount: 2100000 },
        { description: 'IT integration & data migration', qty: 1, unitPrice: 300000, amount: 300000 },
      ],
      subtotal: 2400000, discount: 100000, gstRate: 18, gstAmount: 414000, total: 2714000,
      validUntil: '2026-06-25', status: 'draft',
      notes: 'Awaiting sign-off from IT head after technical scoping meeting.',
      terms: '40% advance, 40% on UAT, 20% on go-live per branch.',
      acceptanceToken: '',
      createdAt: '2026-06-04', sentAt: '', respondedAt: '',
    },
  ],

  invoices: [
    {
      id: 'inv_doc_01', projectId: 'proj_05', clientId: 'client_04', invoiceNo: 'SC-INV-2026-009',
      type: 'tax-invoice',
      items: [{ description: 'Lab portal — final settlement', qty: 1, unitPrice: 220000, amount: 220000 }],
      subtotal: 220000, discount: 0, gstRate: 18, gstAmount: 39600, total: 259600,
      status: 'paid', issuedDate: '2026-03-06', dueDate: '2026-03-13',
      notes: 'Final milestone — project delivered and accepted.',
      createdAt: '2026-03-06',
    },
    {
      id: 'inv_doc_02', projectId: 'proj_01', clientId: 'client_01', invoiceNo: 'SC-INV-2026-022',
      type: 'tax-invoice',
      items: [{ description: 'IPD module — milestone delivery', qty: 1, unitPrice: 640000, amount: 640000 }],
      subtotal: 640000, discount: 0, gstRate: 18, gstAmount: 115200, total: 755200,
      status: 'sent', issuedDate: '2026-06-05', dueDate: '2026-06-19',
      notes: '',
      createdAt: '2026-06-05',
    },
  ],

  tasks: [
    {
      id: 'task_01', projectId: 'proj_01', title: 'Set up multi-branch DB schema',
      description: 'Design and migrate the shared schema for OPD/IPD/pharmacy across 4 branches.',
      assignee: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', priority: 'high', status: 'deployment',
      estimatedHours: 24, actualHours: 26, deadline: '2026-02-10',
      dependencies: [], comments: [],
      createdAt: '2026-01-22', updatedAt: '2026-02-09',
    },
    {
      id: 'task_02', projectId: 'proj_01', title: 'Build IPD admission workflow',
      description: 'Bed allocation, admission notes, and discharge summary screens.',
      assignee: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', priority: 'high', status: 'backend',
      estimatedHours: 40, actualHours: 18, deadline: '2026-06-20',
      dependencies: ['task_01'],
      comments: [
        { id: 'tc_02a', authorId: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', authorName: 'Admin', text: 'Bed allocation screen done, starting on discharge summary next.', createdAt: '2026-06-04T10:15:00.000Z' },
        { id: 'tc_02b', authorId: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', authorName: 'Admin', text: 'Client asked for a printable discharge PDF — adding to scope.', createdAt: '2026-06-07T14:40:00.000Z' },
      ],
      createdAt: '2026-02-11', updatedAt: '2026-06-07',
    },
    {
      id: 'task_03', projectId: 'proj_01', title: 'IPD billing integration',
      description: 'Wire discharge summary into the billing module for final invoice generation.',
      assignee: '', priority: 'medium', status: 'design',
      estimatedHours: 16, actualHours: 0, deadline: '2026-06-28',
      dependencies: ['task_02'], comments: [],
      createdAt: '2026-02-11', updatedAt: '2026-02-11',
    },
    {
      id: 'task_04', projectId: 'proj_03', title: 'POS offline sync module',
      description: 'Queue and replay POS transactions when a store loses internet connectivity.',
      assignee: '', priority: 'high', status: 'internal-testing',
      estimatedHours: 30, actualHours: 32, deadline: '2026-06-15',
      dependencies: [],
      comments: [
        { id: 'tc_04a', authorId: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', authorName: 'Admin', text: 'In UAT with 3 pilot stores — looks stable so far.', createdAt: '2026-06-08T09:00:00.000Z' },
      ],
      createdAt: '2026-04-30', updatedAt: '2026-06-08',
    },
    {
      id: 'task_05', projectId: 'proj_03', title: 'Inventory reconciliation report',
      description: 'Daily report comparing POS sales against warehouse stock movement.',
      assignee: '', priority: 'medium', status: 'deployment',
      estimatedHours: 12, actualHours: 10, deadline: '2026-05-20',
      dependencies: [], comments: [],
      createdAt: '2026-05-02', updatedAt: '2026-05-19',
    },
    {
      id: 'task_06', projectId: 'proj_04', title: 'Appointment booking UI',
      description: 'Patient-facing calendar view with slot selection and reminders.',
      assignee: '', priority: 'medium', status: 'design',
      estimatedHours: 20, actualHours: 0, deadline: '2026-06-25',
      dependencies: [],
      comments: [
        { id: 'tc_06a', authorId: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', authorName: 'Admin', text: 'Use the same design system as the HMS patient portal for consistency.', createdAt: '2026-06-02T11:20:00.000Z' },
      ],
      createdAt: '2026-05-25', updatedAt: '2026-06-02',
    },
  ],

  bugs: [
    {
      id: 'bug_01', projectId: 'proj_03', taskId: 'task_04',
      title: 'Offline queue drops transactions over 50 items',
      description: 'Sync module silently truncates the offline queue past 50 pending transactions instead of batching.',
      severity: 'high', status: 'client-approved',
      assignee: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', reportedBy: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8',
      createdAt: '2026-06-09', resolvedAt: '2026-06-13',
    },
    {
      id: 'bug_02', projectId: 'proj_01', taskId: 'task_02',
      title: 'Discharge PDF missing bed number on second page',
      description: 'When the discharge summary spans 2 pages, the header on page 2 omits the bed/ward number.',
      severity: 'medium', status: 'open', assignee: '', reportedBy: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8',
      createdAt: '2026-06-15', resolvedAt: '',
    },
    {
      id: 'bug_03', projectId: 'proj_03', taskId: '',
      title: 'Inventory reconciliation report double-counts returns',
      description: 'Returned items processed same-day as a sale appear in both the sales and returns columns.',
      severity: 'medium', status: 'in-progress',
      assignee: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', reportedBy: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8',
      createdAt: '2026-06-18', resolvedAt: '',
    },
  ],

  deliverables: [
    {
      id: 'deliverable_01', projectId: 'proj_01',
      title: 'OPD + Pharmacy Modules — UAT Build',
      description: 'Outpatient scheduling and pharmacy billing modules, ready for client sign-off before IPD work begins.',
      dueDate: '2026-04-15', status: 'approved', clientNote: '',
      submittedAt: '2026-04-10', respondedAt: '2026-04-12', createdAt: '2026-04-01',
    },
    {
      id: 'deliverable_02', projectId: 'proj_03',
      title: 'POS Offline Sync — Pilot Rollout',
      description: 'Offline queue + sync module, deployed to 3 pilot stores for field validation.',
      dueDate: '2026-06-20', status: 'submitted', clientNote: '',
      submittedAt: '2026-06-16', respondedAt: '', createdAt: '2026-06-05',
    },
    {
      id: 'deliverable_03', projectId: 'proj_04',
      title: 'Appointment Booking UI — First Pass',
      description: 'Initial calendar/slot-selection screens for the patient app.',
      dueDate: '2026-06-28', status: 'pending', clientNote: '',
      submittedAt: '', respondedAt: '', createdAt: '2026-06-10',
    },
  ],

  tickets: [
    {
      id: 'ticket_01', clientId: 'client_01', projectId: 'proj_01',
      subject: 'Discharge PDF missing bed number on reprint',
      description: 'When we reprint an old discharge summary, the bed/ward number is blank on the second page — same issue we flagged before delivery.',
      status: 'in-progress',
      replies: [
        { id: 'reply_01a', authorId: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', authorName: 'Admin', authorType: 'staff', text: 'Thanks for flagging — this matches a bug we already have logged internally. Fix is in progress, will update here once it ships.', createdAt: '2026-06-16T09:30:00.000Z' },
      ],
      createdAt: '2026-06-15', updatedAt: '2026-06-16',
    },
    {
      id: 'ticket_02', clientId: 'client_02', projectId: 'proj_03',
      subject: 'Can we get a second admin login for the POS dashboard?',
      description: 'Our ops manager also needs access to the store performance dashboard — can you set up a second login?',
      status: 'resolved',
      replies: [
        { id: 'reply_02a', authorId: '08a34ece-c5cf-4b85-8a70-698de0fb6ac8', authorName: 'Admin', authorType: 'staff', text: 'Sure — send us their name and email and we will get that set up this week.', createdAt: '2026-06-08T11:00:00.000Z' },
        { id: 'reply_02b', authorId: 'client_02', authorName: 'Priya Nair', authorType: 'client', text: 'Sent over email — thank you!', createdAt: '2026-06-08T14:20:00.000Z' },
      ],
      createdAt: '2026-06-07', updatedAt: '2026-06-08',
    },
  ],

  campaigns: [
    {
      id: 'campaign_01', name: 'Google Ads — Diagnostic Centres Q2', platform: 'Google Ads',
      status: 'active', startDate: '2026-04-01', endDate: '2026-06-30',
      notes: 'Targets independent diagnostic centres searching for AI report triage and patient apps.',
      createdAt: '2026-03-28',
    },
    {
      id: 'campaign_02', name: 'MedTech Expo Mumbai Sponsorship', platform: 'Event/Conference',
      status: 'ended', startDate: '2026-04-10', endDate: '2026-04-12',
      notes: 'Booth + speaking slot at MedTech Expo Mumbai.',
      createdAt: '2026-03-15',
    },
  ],

  meetings: [
    {
      id: 'meeting_01', leadId: 'lead_03', projectId: '',
      title: 'Technical Scoping — OPD Scheduling Platform',
      date: '2026-06-12', mode: 'video-call',
      staffAttendees: ['08a34ece-c5cf-4b85-8a70-698de0fb6ac8'],
      externalAttendees: 'IT Head, NovaCare Hospitals',
      recordingUrl: '',
      notes: 'Walked through multi-tenant architecture and data migration plan for 5 branches.',
      createdAt: '2026-06-12',
    },
    {
      id: 'meeting_02', leadId: '', projectId: 'proj_01',
      title: 'Sprint Review — OPD + Pharmacy Modules',
      date: '2026-04-12', mode: 'in-person',
      staffAttendees: ['08a34ece-c5cf-4b85-8a70-698de0fb6ac8'],
      externalAttendees: 'Dr. Mehul Shah',
      recordingUrl: '',
      notes: 'Demoed OPD scheduling and pharmacy billing; client approved go-live for these modules.',
      createdAt: '2026-04-12',
    },
  ],

  requirements: [
    {
      id: 'requirement_01', leadId: '', projectId: 'proj_01',
      title: 'IPD Module — Functional Requirements',
      content: 'Bed allocation, admission notes, discharge summary (printable PDF), and full audit-trail logging for every admission/discharge action.',
      versionNumber: 2, status: 'approved',
      approvalToken: 'demo-token-req-proj01',
      clientNote: '',
      sentAt: '2026-05-10', respondedAt: '2026-05-14',
      history: [
        {
          versionNumber: 1,
          content: 'Bed allocation, admission notes, and discharge summary (printable PDF).',
          status: 'changes-requested',
          clientNote: 'Please add audit-trail logging for all IPD admission/discharge actions.',
          sentAt: '2026-05-02', respondedAt: '2026-05-05',
          createdAt: '2026-04-28',
        },
      ],
      createdAt: '2026-04-28', updatedAt: '2026-05-14',
    },
  ],
};
