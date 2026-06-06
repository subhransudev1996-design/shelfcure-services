import { Globe, Smartphone, Monitor, Brain } from 'lucide-react';

export type Accent = 'cyan' | 'green' | 'purple' | 'blue';

export interface Screenshot {
  src: string;
  caption: string;
  type: 'fullpage' | 'panel' | 'automation' | 'mobile';
}

export interface Project {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  tagline: string;
  description: string;
  tech: string[];
  impact: { value: string; label: string };
  stats: { label: string; value: string }[];
  accent: Accent;
  featured: boolean;
  client?: string;
  duration?: string;
  year?: string;
  challenge?: string;
  solution?: string;
  coverImage?: string;
  heroImage?: string;
  screenshots?: Screenshot[];
  videoUrl?: string;
  liveUrl?: string;
}

export const ACCENT_HEX: Record<Accent, string> = {
  cyan:   '#00D9FF',
  green:  '#00FFB2',
  purple: '#7C3AED',
  blue:   '#3B82F6',
};

export const CATEGORIES = [
  { id: 'all',     label: 'All Projects' },
  { id: 'web',     label: 'Web Platforms' },
  { id: 'mobile',  label: 'Mobile Apps' },
  { id: 'desktop', label: 'Desktop Systems' },
  { id: 'ai',      label: 'AI / ML' },
];

export const CAT_ICON: Record<string, React.ReactNode> = {
  web:     <Globe size={10} />,
  mobile:  <Smartphone size={10} />,
  desktop: <Monitor size={10} />,
  ai:      <Brain size={10} />,
};

export const PROJECTS: Project[] = [
  {
    id: 'medisync',
    name: 'MediSync Portal',
    category: 'web',
    categoryLabel: 'Web Platform',
    tagline: 'Multi-facility clinical operations hub',
    description:
      'Unified patient management dashboard deployed across 12 hospital facilities, processing real-time lab results, bed allocation, and staff scheduling with sub-3ms API response times.',
    tech: ['Next.js', 'React', 'PostgreSQL', 'Redis', 'WebSockets'],
    impact: { value: '40%', label: 'Faster diagnosis cycle' },
    stats: [
      { label: 'Facilities',  value: '12' },
      { label: 'Daily Users', value: '2,400+' },
      { label: 'Uptime',      value: '99.99%' },
    ],
    accent: 'cyan',
    featured: true,
    client: 'Regional Healthcare Network',
    year: '2024',
    duration: '8 months',
    coverImage: '/work-img/work1.png',
    heroImage: '/work-img/work1.png',
    liveUrl: 'https://limegreen-skunk-133148.hostingersite.com/',
    challenge:
      'The network operated 12 hospitals running 4 different legacy EMR systems with no data interoperability. Clinical staff were switching between 3–5 apps per shift, leading to delayed diagnoses, medication errors, and critical data gaps during patient handoffs.',
    solution:
      'We built a unified portal acting as a single pane of glass across all facilities. Real-time WebSocket sync ensures bed availability, lab results, and staff schedules update instantly. HIPAA-compliant data isolation guarantees facility data never crosses boundaries.',
    screenshots: [
      { src: '/work-img/work1.png', caption: 'Main dashboard — patient overview across all 12 facilities', type: 'fullpage' },
      { src: '/work-img/work2.png', caption: 'Lab results panel — real-time WebSocket data stream', type: 'panel' },
      { src: '/work-img/work3.png', caption: 'Bed allocation & staff scheduling module', type: 'panel' },
    ],
  },
  {
    id: 'pharmatrack',
    name: 'PharmaTrack',
    category: 'mobile',
    categoryLabel: 'Mobile App',
    tagline: 'Pharmacy inventory & dispensing intelligence',
    description:
      'Cross-platform pharmacy app tracking 200k+ monthly dispensing events with offline-first sync, real-time inventory alerts, and end-to-end encrypted data pipelines.',
    tech: ['React Native', 'iOS', 'Android', 'SQLite', 'E2E Encrypt'],
    impact: { value: '200k+', label: 'Monthly events tracked' },
    stats: [
      { label: 'Pharmacies',   value: '38' },
      { label: 'SKUs Tracked', value: '14k+' },
    ],
    accent: 'green',
    featured: false,
    client: 'Multi-Chain Pharmacy Group',
    year: '2023',
    duration: '5 months',
    coverImage: '/work-img/work2.png',
    heroImage: '/work-img/work2.png',
    liveUrl: 'https://moccasin-goldfinch-966643.hostingersite.com/',
    challenge:
      'The chain faced chronic stockouts and dispensing errors across 38 locations due to disconnected spreadsheet-based inventory tracking and no real-time alert system.',
    solution:
      'Offline-first React Native app with SQLite sync allows dispensing to continue during network outages. Smart reorder algorithms trigger alerts 72 hours before projected stockouts. AES-256 encryption protects all patient medication records end-to-end.',
    screenshots: [
      { src: '/work-img/work2.png', caption: 'Home screen — live inventory status across all 38 pharmacies', type: 'mobile' },
      { src: '/work-img/work3.png', caption: 'Dispensing event log — encrypted audit trail', type: 'mobile' },
      { src: '/work-img/work1.png', caption: 'Reorder alert system — 72-hour predictive triggers', type: 'panel' },
    ],
  },
  {
    id: 'labbridge',
    name: 'LabBridge Desktop',
    category: 'desktop',
    categoryLabel: 'Desktop Client',
    tagline: 'Serial analyzer to LIMS integration layer',
    description:
      'Windows-native client unifying 8 legacy analyzer protocols over RS-232/COM ports into a single LIMS-compatible data stream with zero packet loss guarantee.',
    tech: ['Electron', 'Node.js', 'RS-232', 'HL7', 'Windows'],
    impact: { value: '8', label: 'Device protocols unified' },
    stats: [
      { label: 'Labs Deployed', value: '24' },
      { label: 'Packet Loss',   value: '0%' },
    ],
    accent: 'purple',
    featured: false,
    client: 'Diagnostic Laboratory Network',
    year: '2023',
    duration: '4 months',
    coverImage: '/work-img/work3.png',
    heroImage: '/work-img/work3.png',
    liveUrl: 'http://aqua-wasp-544803.hostingersite.com/',
    challenge:
      '24 laboratories ran 8 different analyzer models over legacy RS-232/COM ports with no standardised output, making LIMS integration impossible and requiring manual transcription of every result.',
    solution:
      'Electron-based Windows client unifies all 8 device protocols through a configurable bridge layer, automatically translating raw serial output to HL7 v2.5 messages for direct LIMS ingestion. Zero packet loss achieved via redundant buffer checksums.',
    screenshots: [
      { src: '/work-img/work3.png', caption: 'Device manager — 8 analyzer protocols connected simultaneously', type: 'fullpage' },
      { src: '/work-img/work1.png', caption: 'Live data stream — HL7 v2.5 packet flow to LIMS', type: 'automation' },
    ],
  },
  {
    id: 'diagnosticai',
    name: 'DiagnosticAI Core',
    category: 'ai',
    categoryLabel: 'AI / ML Engine',
    tagline: 'Neural triage routing for emergency units',
    description:
      'Deep learning engine processing patient vitals and symptom vectors to route triage priority in under 200ms — achieving 94.7% clinical validation accuracy across 3,200+ daily cases.',
    tech: ['Python', 'TensorFlow', 'FHIR', 'FastAPI', 'Redis'],
    impact: { value: '94.7%', label: 'Triage accuracy' },
    stats: [
      { label: 'Inference Time', value: '<200ms' },
      { label: 'Daily Cases',    value: '3,200+' },
    ],
    accent: 'blue',
    featured: true,
    client: 'Emergency Medicine Consortium',
    year: '2024',
    duration: '10 months',
    coverImage: '/work-img/work1.png',
    heroImage: '/work-img/work1.png',
    challenge:
      'Emergency departments were manually triaging 3,000+ daily cases using paper-based severity scores, leading to 22% misclassification of high-acuity patients and average waits exceeding 4 hours for critical cases.',
    solution:
      'TensorFlow neural network processes 47 patient vitals and symptom vectors simultaneously, routing priority in under 200ms. Continuous learning pipeline retrains weekly on clinician-validated outcomes, pushing accuracy from 87% at launch to 94.7%.',
    screenshots: [
      { src: '/work-img/work1.png', caption: 'Neural triage dashboard — real-time priority routing interface', type: 'fullpage' },
      { src: '/work-img/work2.png', caption: 'Model confidence scoring — 47 vitals processed in parallel', type: 'panel' },
      { src: '/work-img/work3.png', caption: 'Continuous learning pipeline — weekly retraining interface', type: 'automation' },
    ],
  },
  {
    id: 'carechain',
    name: 'CareChain ERP',
    category: 'web',
    categoryLabel: 'Web Platform',
    tagline: 'Multi-department healthcare ERP platform',
    description:
      'Custom enterprise system spanning procurement, HR, finance, and clinical operations across 3 hospital chains with 18-department rollout and HIPAA-compliant data isolation.',
    tech: ['Next.js', 'Node.js', 'PostgreSQL', 'Docker', 'K8s'],
    impact: { value: '18', label: 'Departments unified' },
    stats: [
      { label: 'Hospital Chains', value: '3' },
      { label: 'Staff Users',     value: '1,200+' },
    ],
    accent: 'cyan',
    featured: false,
    client: 'Multi-Hospital Group',
    year: '2024',
    duration: '12 months',
    coverImage: '/work-img/work2.png',
    heroImage: '/work-img/work2.png',
    challenge:
      'Three hospital chains managed procurement, HR, finance, and clinical operations in entirely separate systems — 6 separate logins, no consolidated reporting, and compliance audits taking weeks rather than hours.',
    solution:
      'Custom Next.js ERP with HIPAA-compliant data isolation per hospital chain. Department-specific role permissions, consolidated audit trails, and real-time cross-department reporting reduced compliance audit cycles from weeks to hours.',
    screenshots: [
      { src: '/work-img/work2.png', caption: 'ERP command centre — cross-department operations view', type: 'fullpage' },
      { src: '/work-img/work3.png', caption: 'Procurement & HR module — unified workflow interface', type: 'panel' },
    ],
  },
  {
    id: 'patientflow',
    name: 'PatientFlow',
    category: 'mobile',
    categoryLabel: 'Mobile App',
    tagline: 'Real-time patient queue intelligence',
    description:
      'Predictive queue management platform with live wait-time estimates, digital ticketing, and staff dashboards — deployed across 6 outpatient centers with a 35% wait time reduction.',
    tech: ['React Native', 'WebSockets', 'Redis', 'Node.js'],
    impact: { value: '35%', label: 'Wait time reduction' },
    stats: [
      { label: 'Centers',       value: '6' },
      { label: 'Daily Tickets', value: '4,800+' },
    ],
    accent: 'green',
    featured: false,
    client: 'Outpatient Care Network',
    year: '2023',
    duration: '4 months',
    coverImage: '/work-img/work3.png',
    heroImage: '/work-img/work3.png',
    challenge:
      'Six outpatient centres faced daily chaos from walk-in surges — paper queues, no appointment prediction, and staff unable to anticipate demand spikes until patients were already waiting 90+ minutes.',
    solution:
      'Predictive queue engine combining historical patterns and real-time check-ins forecasts wait times within ±4 minutes. Digital ticketing reduced front desk load by 60% while live dashboards enabled proactive resource reallocation.',
    screenshots: [
      { src: '/work-img/work3.png', caption: 'Queue dashboard — live wait-time predictions across 6 centres', type: 'mobile' },
      { src: '/work-img/work1.png', caption: 'Patient ticketing flow — digital check-in interface', type: 'mobile' },
    ],
  },
  {
    id: 'securevault',
    name: 'SecureVault',
    category: 'web',
    categoryLabel: 'Web Platform',
    tagline: 'HIPAA-compliant clinical document vault',
    description:
      'Zero-trust document storage with AES-256 field-level encryption, tamper-proof audit trails, and role-based access controlling over 1M+ patient records across 5 facilities.',
    tech: ['Next.js', 'AES-256', 'Zero-trust', 'AWS S3', 'PostgreSQL'],
    impact: { value: '1M+', label: 'Records secured' },
    stats: [
      { label: 'Audit Coverage', value: '100%' },
      { label: 'Breach Events',  value: '0' },
    ],
    accent: 'purple',
    featured: false,
    client: 'Multi-Facility Hospital Group',
    year: '2024',
    duration: '6 months',
    coverImage: '/work-img/work1.png',
    heroImage: '/work-img/work1.png',
    challenge:
      '1M+ patient records stored across 5 facilities using file-share drives with no field-level encryption, inconsistent access controls, and no tamper-proof audit trail — creating critical HIPAA exposure.',
    solution:
      'Zero-trust vault with AES-256 field-level encryption on every record, granular role-based access by facility and department, and an immutable audit log for every read, write, and share event. Independent pen testing confirmed zero exploitable vulnerabilities at launch.',
    screenshots: [
      { src: '/work-img/work1.png', caption: 'Vault explorer — encrypted record browsing with role-filtered view', type: 'fullpage' },
      { src: '/work-img/work2.png', caption: 'Audit trail — immutable read/write event log', type: 'panel' },
      { src: '/work-img/work3.png', caption: 'Access control matrix — facility-level permission management', type: 'panel' },
    ],
  },
  {
    id: 'neurocue',
    name: 'NeuroCue AI',
    category: 'ai',
    categoryLabel: 'AI / ML Engine',
    tagline: 'LLM-powered clinical anomaly detection',
    description:
      'Intelligent diagnostic assistant scanning incoming lab results against patient history to surface critical anomalies before physician review — 91.2% detection accuracy at 180ms.',
    tech: ['Python', 'LLM', 'FHIR', 'TensorFlow', 'FastAPI'],
    impact: { value: '2.4×', label: 'Early detection rate' },
    stats: [
      { label: 'Detection Accuracy', value: '91.2%' },
      { label: 'Avg Latency',        value: '180ms' },
    ],
    accent: 'blue',
    featured: false,
    client: 'Clinical Laboratory Services',
    year: '2025',
    duration: '7 months',
    coverImage: '/work-img/work2.png',
    heroImage: '/work-img/work2.png',
    challenge:
      'Lab technicians manually reviewed all incoming results for critical anomalies — a process that delayed identification of life-threatening values by 30–90 minutes during high-volume periods.',
    solution:
      'LLM-augmented detection scans each result against the patient\'s longitudinal history and population-level reference ranges, surfacing critical flags in 180ms with 91.2% accuracy. Integration with the existing LIMS required zero workflow changes from clinical staff.',
    screenshots: [
      { src: '/work-img/work2.png', caption: 'Anomaly detection feed — critical flags surfaced in real time', type: 'fullpage' },
      { src: '/work-img/work3.png', caption: 'Patient history comparison — longitudinal reference analysis', type: 'panel' },
    ],
  },
];

export const IMPACT_STATS = [
  { value: '48+',    label: 'Projects Shipped',   color: '#00D9FF' },
  { value: '200+',   label: 'Healthcare Partners', color: '#00FFB2' },
  { value: '99.99%', label: 'Average Uptime SLA',  color: '#7C3AED' },
  { value: '0',      label: 'Security Breaches',   color: '#00FFB2' },
];

export const PROCESS_STEPS = [
  { num: '01', title: 'Discovery',    desc: 'Clinical workflow analysis and HIPAA compliance scoping',    color: '#00D9FF' },
  { num: '02', title: 'Architecture', desc: 'Zero-trust system design, schema modelling, API contracts',  color: '#00FFB2' },
  { num: '03', title: 'Build',        desc: 'Sprint-based delivery with continuous integration testing',  color: '#7C3AED' },
  { num: '04', title: 'Security QA',  desc: 'HIPAA audit, penetration testing and load verification',    color: '#00D9FF' },
  { num: '05', title: 'Deploy',       desc: 'Multi-region rollout with zero-downtime production cutover', color: '#00FFB2' },
  { num: '06', title: 'Maintain',     desc: 'Dedicated on-call SLA, monitoring and iterative upgrades',  color: '#3B82F6' },
];
