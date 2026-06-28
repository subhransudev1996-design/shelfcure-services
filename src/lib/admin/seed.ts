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
      nextFollowUpDate: '2026-06-11', followUps: [],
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
      nextFollowUpDate: '2026-06-15',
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
      createdAt: '2026-01-15',
    },
    {
      id: 'proj_02', name: 'Sunrise AI Triage Engine', clientId: 'client_01',
      service: 'AI Solutions', status: 'in-progress',
      budget: 1500000, progress: 30,
      startDate: '2026-04-01', endDate: '2026-10-15',
      description: 'Neural triage routing for emergency intake, integrated with HMS.',
      createdAt: '2026-03-22',
    },
    {
      id: 'proj_03', name: 'GreenLeaf Retail Suite', clientId: 'client_02',
      service: 'SaaS Applications', status: 'in-progress',
      budget: 2100000, progress: 80,
      startDate: '2026-02-10', endDate: '2026-07-10',
      description: 'Multi-tenant POS + inventory cloud platform for 42 pharmacy stores.',
      createdAt: '2026-02-05',
    },
    {
      id: 'proj_04', name: 'WellSpring Patient App', clientId: 'client_03',
      service: 'Healthcare Mobile Apps', status: 'planning',
      budget: 950000, progress: 10,
      startDate: '2026-06-01', endDate: '2026-11-30',
      description: 'iOS/Android patient app: appointments, e-prescriptions, lab reports.',
      createdAt: '2026-05-22',
    },
    {
      id: 'proj_05', name: 'Lifeline Lab Portal', clientId: 'client_04',
      service: 'Custom Web Software', status: 'completed',
      budget: 1100000, progress: 100,
      startDate: '2025-11-20', endDate: '2026-02-28',
      description: 'Patient-facing lab report portal with online payments.',
      createdAt: '2025-11-15',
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
    { id: 'inv_01', projectId: '', category: 'salaries', amount: 650000, date: '2026-01-31', description: 'Team salaries — January' },
    { id: 'inv_02', projectId: '', category: 'salaries', amount: 650000, date: '2026-02-28', description: 'Team salaries — February' },
    { id: 'inv_03', projectId: '', category: 'salaries', amount: 720000, date: '2026-03-31', description: 'Team salaries — March (2 new hires)' },
    { id: 'inv_04', projectId: '', category: 'salaries', amount: 720000, date: '2026-04-30', description: 'Team salaries — April' },
    { id: 'inv_05', projectId: '', category: 'salaries', amount: 720000, date: '2026-05-31', description: 'Team salaries — May' },
    { id: 'inv_06', projectId: '', category: 'office', amount: 95000, date: '2026-03-01', description: 'Office rent Q1 — Bangalore HQ' },
    { id: 'inv_07', projectId: '', category: 'marketing', amount: 140000, date: '2026-04-15', description: 'MedTech Expo Mumbai booth + collateral' },
    { id: 'inv_08', projectId: '', category: 'software-licenses', amount: 68000, date: '2026-02-10', description: 'Annual licenses: Figma, GitHub, Vercel, Sentry' },
    { id: 'inv_09', projectId: 'proj_01', category: 'infrastructure', amount: 120000, date: '2026-02-15', description: 'AWS infra for Sunrise HMS (staging + prod)' },
    { id: 'inv_10', projectId: 'proj_01', category: 'outsourcing', amount: 180000, date: '2026-03-20', description: 'Contract QA team — HMS module testing' },
    { id: 'inv_11', projectId: 'proj_02', category: 'infrastructure', amount: 95000, date: '2026-04-25', description: 'GPU compute for triage model training' },
    { id: 'inv_12', projectId: 'proj_03', category: 'infrastructure', amount: 75000, date: '2026-03-05', description: 'Cloud hosting — GreenLeaf multi-tenant cluster' },
    { id: 'inv_13', projectId: 'proj_03', category: 'equipment', amount: 110000, date: '2026-02-20', description: 'POS hardware for pilot stores' },
    { id: 'inv_14', projectId: 'proj_05', category: 'outsourcing', amount: 90000, date: '2025-12-15', description: 'Payment gateway integration specialist' },
    { id: 'inv_15', projectId: 'proj_04', category: 'software-licenses', amount: 45000, date: '2026-06-02', description: 'Apple + Google developer accounts, push infra' },
  ],
};
