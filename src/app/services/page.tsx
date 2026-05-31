'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Smartphone,
  Terminal,
  Check,
  ArrowRight,
  Activity,
  Zap,
  Cpu,
  Layers,
  CornerDownRight,
  Home,
  ChevronRight,
  Cloud,
  Monitor,
  LayoutDashboard,
  Brain,
  ShieldCheck,
} from 'lucide-react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import CTA from '@/components/CTA/CTA';
import styles from './services.module.css';

// Feature details for each track
const SERVICES_DATA = {
  web: {
    badge: 'Enterprise Platform',
    title: 'Web & Clinical Portals',
    desc: 'Bespoke clinical portals designed for hospitals and labs to manage patient records, coordinate triage logistics, and display real-time telemetry dashboards. Built with security audit trails, robust data caching, and strict access controls.',
    features: [
      'Real-time synchronization with centralized LIMS',
      'HIPAA-compliant document management systems',
      'Role-based access control (RBAC) audit logging',
      'Unified physician clinical workspaces'
    ],
    actionText: 'Request Portal Demo',
    colorClass: styles.badgeCyan,
    checkColor: styles.checkCyan,
    btnColor: styles.btnCyan
  },
  mobile: {
    badge: 'Telemetry Node',
    title: 'Mobile Systems & Patient Apps',
    desc: 'Cross-platform patient vital tracking and notification systems. Patients can view local readings synced directly from diagnostic equipment, transmit reports to clinical pools, and receive emergency triage notifications.',
    features: [
      'Bluetooth LE peripheral pairing for vital sensors',
      'Instant push alerts for critical lab thresholds',
      'Secure end-to-end messaging with doctors',
      'Offline-first sqlite queuing for remote facilities'
    ],
    actionText: 'Download Android/iOS Spec',
    colorClass: styles.badgeGreen,
    checkColor: styles.checkGreen,
    btnColor: styles.btnCyan
  },
  desktop: {
    badge: 'Hardware Interface',
    title: 'Desktop Client & COM Port Sync',
    desc: 'Low-latency desktop helper clients designed to communicate with clinical lab hardware via COM ports and serial interfaces. ShelfCure bridges legacy RS-232 devices directly into decentralized web structures.',
    features: [
      'Serial connection controller with customizable baud rates',
      'Raw packet parser utilizing sliding window checksums',
      'Local buffer spooling to prevent diagnostic data loss',
      'Native desktop drivers for Windows COM & Unix tty'
    ],
    actionText: 'Connect Briefing Session',
    colorClass: styles.badgePurple,
    checkColor: styles.checkPurple,
    btnColor: styles.btnCyan
  },
  ai: {
    badge: 'Neural Core',
    title: 'Custom AI & Clinical Classifier',
    desc: 'Intelligent triage models that parse inbound clinical briefs, extract critical diagnostic terms, classify urgency tiers, and route patient requests to local facility nodes with optimal queue loading.',
    features: [
      'Self-hosted medical term extraction models',
      'Confidence score metrics with triage thresholds',
      'Dynamic facility routing based on current capacity',
      'Automated summary compilation for physician handoffs'
    ],
    actionText: 'Audit AI Routing Plan',
    colorClass: styles.badgeBlue,
    checkColor: styles.checkBlue,
    btnColor: styles.btnCyan
  }
};

export default function ServicesPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'web' | 'mobile' | 'desktop' | 'ai'>('web');
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      if (tab === 'web' || tab === 'mobile' || tab === 'desktop' || tab === 'ai') {
        setTimeout(() => {
          setActiveTab(tab);
        }, 0);
      }
    }
  }, []);
  
  // 1. Web Portals Simulation States
  const [webFeed, setWebFeed] = useState([
    { id: 'TX-4890', node: 'MAIN_DB_SYNC', event: 'Patient records synced', status: 'OK', latency: '4ms' },
    { id: 'TX-4891', node: 'LIMS_BRIDGE', event: 'SpO2 vital metrics check', status: 'OK', latency: '9ms' },
    { id: 'TX-4892', node: 'SECURE_AUTH', event: 'Client session refresh', status: 'OK', latency: '2ms' }
  ]);
  const [dbSyncCount, setDbSyncCount] = useState(14890);

  // 2. Mobile Telemetry States
  const [heartRate, setHeartRate] = useState(72);
  const [spo2, setSpo2] = useState(98);
  const [criticalAlarm, setCriticalAlarm] = useState(false);
  const [temp, setTemp] = useState(36.8);
  const heartCanvasRef = useRef<HTMLCanvasElement>(null);

  // 3. Desktop COM Sync States
  const [serialStatus, setSerialStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [selectedPort, setSelectedPort] = useState('COM3');
  const [baudRate, setBaudRate] = useState('115200');
  const [serialLogs, setSerialLogs] = useState<string[]>([
    '[SYSTEM] Drivers initialized. Ready to hook serial COM interface...'
  ]);
  const serialLogEndRef = useRef<HTMLDivElement>(null);
  const serialCanvasRef = useRef<HTMLCanvasElement>(null);
  const serialIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 4. AI Core States
  const [aiStep, setAiStep] = useState(0); // 0: idle, 1: intake, 2: extract, 3: classify, 4: routed
  const [aiSymptom, setAiSymptom] = useState('');
  const [aiConfidence, setAiConfidence] = useState(0);
  const [aiRouteTarget, setAiRouteTarget] = useState('');
  const [aiQueue, setAiQueue] = useState([
    { id: 'Q-012', brief: 'Fever 38.5C, sore throat, adult.', confidence: '98.5%', route: 'CLINIC_A' },
    { id: 'Q-013', brief: 'Severe wrist swelling, suspected sprain.', confidence: '94.2%', route: 'HOSPITAL_B' }
  ]);

  // Periodic Web Database sync events simulator
  useEffect(() => {
    const interval = setInterval(() => {
      const ids = ['TX-4894', 'TX-4895', 'TX-4896', 'TX-4897', 'TX-4898'];
      const nodes = ['MAIN_DB_SYNC', 'LIMS_BRIDGE', 'SECURE_AUTH', 'NEURAL_ROUTER'];
      const events = [
        'Sync node handshake complete',
        'COM payload successfully verified',
        'Encrypted credentials payload verified',
        'Triage queue queue priority update',
        'Pacemaker telemetry sync pass'
      ];
      
      const newEvent = {
        id: ids[Math.floor(Math.random() * ids.length)] + '-' + Math.floor(Math.random() * 100),
        node: nodes[Math.floor(Math.random() * nodes.length)],
        event: events[Math.floor(Math.random() * events.length)],
        status: 'OK',
        latency: `${Math.floor(Math.random() * 8) + 2}ms`
      };

      setWebFeed(prev => [newEvent, prev[0], prev[1]]);
      setDbSyncCount(prev => prev + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Heartbeat Mobile simulation animation drawing
  useEffect(() => {
    if (activeTab !== 'mobile') return;
    const canvas = heartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    const points: number[] = [];
    const maxPoints = 120;
    
    // Heartbeat logic
    let beatTimer = 0;
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid
      ctx.strokeStyle = 'rgba(0, 255, 178, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += 10) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // Generate next point
      beatTimer += criticalAlarm ? 2.5 : 1;
      let y = canvas.height / 2;
      
      const cycle = criticalAlarm ? 30 : 60;
      const mod = beatTimer % cycle;
      
      if (mod < 2) {
        y = canvas.height / 2 - 2;
      } else if (mod >= 2 && mod < 4) {
        y = canvas.height / 2 + 3;
      } else if (mod >= 4 && mod < 7) {
        y = canvas.height / 2 - 25; // R peak
      } else if (mod >= 7 && mod < 10) {
        y = canvas.height / 2 + 15; // S drop
      } else if (mod >= 10 && mod < 13) {
        y = canvas.height / 2 - 2;
      } else if (mod >= 13 && mod < 19) {
        y = canvas.height / 2 - 8; // T wave
      }
      
      points.push(y);
      if (points.length > maxPoints) {
        points.shift();
      }

      // Draw wave line
      ctx.strokeStyle = criticalAlarm ? '#ef4444' : '#00ffb2';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 8;
      ctx.shadowColor = criticalAlarm ? 'rgba(239, 68, 68, 0.5)' : 'rgba(0, 255, 178, 0.5)';
      ctx.beginPath();
      
      for (let i = 0; i < points.length; i++) {
        const px = (canvas.width / maxPoints) * i;
        const py = points[i];
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // reset

      // Random jitter on HR and SpO2
      if (Math.random() > 0.97) {
        if (criticalAlarm) {
          setHeartRate(Math.floor(Math.random() * 15) + 135);
          setSpo2(Math.floor(Math.random() * 3) + 86);
          setTemp(+(39.2 + Math.random() * 0.4).toFixed(1));
        } else {
          setHeartRate(Math.floor(Math.random() * 6) + 68);
          setSpo2(Math.floor(Math.random() * 2) + 98);
          setTemp(+(36.6 + Math.random() * 0.3).toFixed(1));
        }
      }

      animFrame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animFrame);
  }, [activeTab, criticalAlarm]);

  // Oscilloscope drawing logic & logs streaming
  useEffect(() => {
    if (activeTab !== 'desktop') {
      if (serialIntervalRef.current) {
        clearInterval(serialIntervalRef.current);
      }
      return;
    }

    const canvas = serialCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    let offset = 0;
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += 15) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // Draw wave
      ctx.strokeStyle = serialStatus === 'connected' ? '#7c3aed' : 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      
      offset += serialStatus === 'connected' ? 0.12 : 0.015;
      
      for (let x = 0; x < canvas.width; x++) {
        // Base sine wave
        let y = canvas.height / 2;
        if (serialStatus === 'connected') {
          // Complex waveform: combined sine waves with high-frequency noise
          const baseWave = Math.sin(x * 0.05 + offset) * 20;
          const harmonic = Math.sin(x * 0.12 + offset * 2) * 8;
          const noise = (Math.random() - 0.5) * 4;
          
          // Inject periodic pulse spikes
          let spike = 0;
          if ((Math.floor(x + offset * 40) % 180) < 10) {
            spike = Math.sin((x + offset * 40) * 0.6) * 40;
          }

          y += baseWave + harmonic + noise + spike;
        } else if (serialStatus === 'connecting') {
          // Unstable square noise
          y += (Math.random() - 0.5) * 15 + Math.sin(x * 0.02) * 5;
        } else {
          // Faint baseline drift
          y += Math.sin(x * 0.01 + offset) * 3;
        }
        
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      animFrame = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animFrame);
    };
  }, [activeTab, serialStatus]);

  // Stop the serial packet generator on unmount so it doesn't keep firing
  // setState after the component is gone (e.g. navigating away while connected).
  useEffect(() => {
    return () => {
      if (serialIntervalRef.current) {
        clearInterval(serialIntervalRef.current);
        serialIntervalRef.current = null;
      }
    };
  }, []);

  // COM logs auto-scroller
  useEffect(() => {
    if (serialLogEndRef.current) {
      serialLogEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [serialLogs]);

  // Start serial sync simulator
  const handleConnectSerial = () => {
    if (serialStatus !== 'disconnected') return;
    setSerialStatus('connecting');
    setSerialLogs(prev => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] BOOT: Connecting to ${selectedPort} at baud rate ${baudRate}...`,
      `[${new Date().toLocaleTimeString()}] HS: Verifying interface handshake protocol...`
    ]);

    setTimeout(() => {
      setSerialStatus('connected');
      setSerialLogs(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] HS: Connection verified. CTS signal high.`,
        `[${new Date().toLocaleTimeString()}] LIMS: Synchronizing COM buffer nodes...`
      ]);

      // Start periodic packet generator
      serialIntervalRef.current = setInterval(() => {
        const hex = () => '0x' + Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, '0');
        const packet = `[${selectedPort}] RX: ${hex()} ${hex()} ${hex()} ${hex()} -> SpO2: ${96 + Math.floor(Math.random() * 4)}%, Pulse: ${68 + Math.floor(Math.random() * 10)} bpm. (CheckSum ok)`;
        
        setSerialLogs(prev => {
          const arr = [...prev, `[${new Date().toLocaleTimeString()}] ${packet}`];
          if (arr.length > 50) arr.shift();
          return arr;
        });
      }, 1500);

    }, 1200);
  };

  const handleDisconnectSerial = () => {
    if (serialIntervalRef.current) {
      clearInterval(serialIntervalRef.current);
    }
    setSerialStatus('disconnected');
    setSerialLogs(prev => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] LINK: Client port ${selectedPort} disconnected by user.`,
      `[${new Date().toLocaleTimeString()}] SYSTEM: Waiting for interface hook...`
    ]);
  };

  // AI Triage core process simulation
  const handleRunAiTriage = () => {
    if (aiStep > 0) return; // Prevent double trigger
    
    const symptoms = [
      'Chest pressure & acute breathing stress, 56y patient.',
      'Slight forearm contusion. Minor inflammation.',
      'Severe migrainous headache with sudden visual distortion.',
      'Suspected compound fracture, left tibial zone.'
    ];

    const targets = ['CARDIAC_CRITICAL_BLR', 'GENERAL_OUTPATIENT_A', 'NEURO_EMERGENCY_DELL', 'ORTHO_CLINIC_C'];
    const chosenIdx = Math.floor(Math.random() * symptoms.length);

    setAiSymptom(symptoms[chosenIdx]);
    setAiStep(1); // Intake

    // Timeline steps
    setTimeout(() => {
      setAiStep(2); // Term extract
    }, 1000);

    setTimeout(() => {
      setAiStep(3); // Classify
      setAiConfidence(+(92 + Math.random() * 7.5).toFixed(1));
    }, 2000);

    setTimeout(() => {
      setAiStep(4); // Route
      setAiRouteTarget(targets[chosenIdx]);
      
      // Push to queue table
      setAiQueue(prev => [
        {
          id: 'Q-' + Math.floor(Math.random() * 800 + 100),
          brief: symptoms[chosenIdx].slice(0, 32) + '...',
          confidence: `${(92 + Math.random() * 7.5).toFixed(1)}%`,
          route: targets[chosenIdx]
        },
        ...prev
      ]);
    }, 3200);

    setTimeout(() => {
      setAiStep(0); // Reset for next interaction
    }, 5500);
  };

  // Trigger simulated vital warning on Mobile
  const toggleMobileAlert = () => {
    if (!criticalAlarm) {
      setCriticalAlarm(true);
      setHeartRate(145);
      setSpo2(87);
      setTemp(39.4);
    } else {
      setCriticalAlarm(false);
      setHeartRate(72);
      setSpo2(98);
      setTemp(36.8);
    }
  };

  return (
    <>
      <Header />
      <main className={styles.servicesPageWrapper}>

        {/* ── HERO / BREADCRUMB ── */}
        <section className={styles.heroSection}>
          <div className={styles.heroSpotlight} />
          <div className={styles.heroContainer}>

            {/* LEFT */}
            <div className={styles.heroLeft}>
              <nav className={styles.breadcrumb}>
                <Link href="/" className={styles.breadcrumbLink}>
                  <Home size={12} /><span>Home</span>
                </Link>
                <ChevronRight size={12} className={styles.breadcrumbSep} />
                <span className={styles.breadcrumbCurrent}>Services</span>
              </nav>

              <div className={styles.heroBadge}>
                <Activity size={12} />
                OUR CAPABILITIES
              </div>

              <h1 className={styles.heroTitle}>
                Six Engineering Disciplines.<br />
                <span className={styles.heroAccent}>One Healthcare Focus.</span>
              </h1>

              <p className={styles.heroDesc}>
                From clinical web portals and patient mobile apps to AI triage engines and legacy hardware bridges — every service line we offer is purpose-built for the medical industry.
              </p>

              {/* Service quick-nav pills */}
              <div className={styles.heroServiceNav}>
                {[
                  { key: 'web', label: 'Web Portals', icon: Globe, color: 'cyan' },
                  { key: 'mobile', label: 'Mobile Apps', icon: Smartphone, color: 'green' },
                  { key: 'desktop', label: 'Desktop / COM', icon: Monitor, color: 'purple' },
                  { key: 'ai', label: 'AI Solutions', icon: Brain, color: 'blue' },
                ].map((s) => (
                  <button
                    key={s.key}
                    className={`${styles.heroNavPill} ${activeTab === s.key ? styles.heroNavPillActive : ''}`}
                    data-color={s.color}
                    onClick={() => { setActiveTab(s.key as 'web' | 'mobile' | 'desktop' | 'ai'); document.getElementById('service-tabs')?.scrollIntoView({ behavior: 'smooth' }); }}
                  >
                    <s.icon size={13} />
                    {s.label}
                  </button>
                ))}
              </div>

              <div className={styles.heroActions}>
                <button className={styles.heroCta} onClick={() => router.push('/booking')}>
                  Book a Discovery Call
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* RIGHT — capability overview card */}
            <div className={styles.heroRight}>
              <div className={styles.heroCard}>
                <div className={styles.heroCardHeader}>
                  <div className={styles.heroCardDots}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f57', display: 'inline-block' }} />
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#febc2e', display: 'inline-block' }} />
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#28c840', display: 'inline-block' }} />
                  </div>
                  <span className={styles.heroCardLabel}>SHELFCURE_SERVICES · CAPABILITY MATRIX</span>
                </div>

                <div className={styles.heroCapabilities}>
                  {[
                    { icon: Globe, label: 'Custom Web Software', sub: 'Portals · LIMS · Dashboards', color: 'cyan' },
                    { icon: Smartphone, label: 'Healthcare Mobile Apps', sub: 'iOS · Android · Offline-first', color: 'green' },
                    { icon: Cloud, label: 'SaaS Applications', sub: 'Multi-tenant · Auto-scale', color: 'purple' },
                    { icon: Monitor, label: 'Desktop Software', sub: 'Windows · COM/RS-232 · LIMS Bridge', color: 'blue' },
                    { icon: LayoutDashboard, label: 'Management ERP', sub: 'Workflow · Inventory · Automation', color: 'cyan' },
                    { icon: Brain, label: 'AI Solutions', sub: 'Neural Triage · LLM · Predictive', color: 'green' },
                  ].map((c) => (
                    <div key={c.label} className={styles.heroCapRow} data-color={c.color}>
                      <div className={styles.heroCapIcon}><c.icon size={15} /></div>
                      <div className={styles.heroCapText}>
                        <span className={styles.heroCapLabel}>{c.label}</span>
                        <span className={styles.heroCapSub}>{c.sub}</span>
                      </div>
                      <div className={styles.heroCapCheck}><Check size={11} /></div>
                    </div>
                  ))}
                </div>

                <div className={styles.heroCardFooter}>
                  <ShieldCheck size={12} style={{ color: 'var(--color-neon-green)', flexShrink: 0 }} />
                  <span>All services ship HIPAA-compliant with AES-256 encryption</span>
                </div>
              </div>

              {/* Floating stat chips */}
              <div className={styles.heroFloatCard} style={{ top: '8%', right: '-20px' }}>
                <Zap size={13} style={{ color: 'var(--color-cyan)' }} />
                <div>
                  <div className={styles.heroFloatTitle}>3ms Latency</div>
                  <div className={styles.heroFloatSub}>p99 guaranteed</div>
                </div>
              </div>
              <div className={styles.heroFloatCard} style={{ bottom: '10%', left: '-20px' }}>
                <Activity size={13} style={{ color: 'var(--color-neon-green)' }} />
                <div>
                  <div className={styles.heroFloatTitle}>16,420+ Deployed</div>
                  <div className={styles.heroFloatSub}>across India</div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── INTERACTIVE TABS ── */}
        <div id="service-tabs" className={styles.gridContainer}>

          {/* Core Interactive Tabs Grid */}
          <div className={styles.tabsContainer}>
            
            {/* Sidebar Tab Triggers */}
            <div className={styles.tabsNav}>
              
              <button 
                onClick={() => setActiveTab('web')} 
                className={`${styles.tabButton} ${activeTab === 'web' ? styles.tabButtonActive : ''}`}
                data-cursor="TAB"
              >
                <Globe size={18} className={styles.tabIconCyan} />
                <div className={styles.tabText}>
                  <span className={styles.tabLabel}>Web Portals</span>
                  <span className={styles.tabSub}>Clinical DB Dashboard</span>
                </div>
              </button>

              <button 
                onClick={() => setActiveTab('mobile')} 
                className={`${styles.tabButton} ${activeTab === 'mobile' ? styles.tabButtonActive : ''}`}
                data-cursor="TAB"
              >
                <Smartphone size={18} className={styles.tabIconGreen} />
                <div className={styles.tabText}>
                  <span className={styles.tabLabel}>Mobile Nodes</span>
                  <span className={styles.tabSub}>Patient Telemetry App</span>
                </div>
              </button>

              <button 
                onClick={() => setActiveTab('desktop')} 
                className={`${styles.tabButton} ${activeTab === 'desktop' ? styles.tabButtonActive : ''}`}
                data-cursor="TAB"
              >
                <Terminal size={18} className={styles.tabIconPurple} />
                <div className={styles.tabText}>
                  <span className={styles.tabLabel}>COM Sync Client</span>
                  <span className={styles.tabSub}>Hardware Serial Link</span>
                </div>
              </button>

              <button 
                onClick={() => setActiveTab('ai')} 
                className={`${styles.tabButton} ${activeTab === 'ai' ? styles.tabButtonActive : ''}`}
                data-cursor="TAB"
              >
                <Cpu size={18} className={styles.tabIconBlue} />
                <div className={styles.tabText}>
                  <span className={styles.tabLabel}>Neural Core</span>
                  <span className={styles.tabSub}>AI Triage Classifier</span>
                </div>
              </button>

            </div>

            {/* Display panel based on selected route */}
            <div className={styles.panelDisplay}>
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className={styles.panelGrid}
                >
                  
                  {/* Left Column: Descriptions & Details */}
                  <div className={styles.panelLeft}>
                    <span className={`${styles.panelBadge} ${SERVICES_DATA[activeTab].colorClass}`}>
                      {SERVICES_DATA[activeTab].badge}
                    </span>
                    <h2 className={styles.panelTitle}>
                      {SERVICES_DATA[activeTab].title}
                    </h2>
                    <p className={styles.panelDesc}>
                      {SERVICES_DATA[activeTab].desc}
                    </p>

                    <div className={styles.featuresList}>
                      {SERVICES_DATA[activeTab].features.map((feat, idx) => (
                        <div key={idx} className={styles.featureItem}>
                          <div className={`${styles.featureCheck} ${SERVICES_DATA[activeTab].checkColor}`}>
                            <Check size={10} strokeWidth={3} />
                          </div>
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>

                    <button className={`${styles.panelActionBtn} ${SERVICES_DATA[activeTab].btnColor}`}>
                      {SERVICES_DATA[activeTab].actionText}
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  {/* Right Column: Dynamic Micro-animations */}
                  <div className={styles.panelRight}>
                    
                    {/* WEB PORTALS INTERACTIVE COMPONENT */}
                    {activeTab === 'web' && (
                      <div className={styles.webVisualFrame}>
                        <div className={styles.webVisualHeader}>
                          <span className={styles.webVisualTitle}>MAINDB_SYNC_TELEMETRY</span>
                          <span className={styles.statusDot} />
                        </div>
                        <div className={styles.webMetricsRow}>
                          <div className={styles.webMetricCard}>
                            <div className={styles.webMetricVal}>{dbSyncCount}</div>
                            <div className={styles.webMetricLbl}>TOTAL_SYNC_KEYS</div>
                          </div>
                          <div className={styles.webMetricCard}>
                            <div className={styles.webMetricVal}>99.98%</div>
                            <div className={styles.webMetricLbl}>UPTIME_SLOTS</div>
                          </div>
                        </div>
                        <div className={styles.webFeedTable}>
                          <AnimatePresence>
                            {webFeed.slice(0, 3).map((item) => (
                              <motion.div 
                                key={item.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={styles.webFeedRow}
                              >
                                <span className={styles.webFeedCellId}>{item.id}</span>
                                <span className={styles.webFeedCellEvent}>{item.event}</span>
                                <span className={`${styles.webFeedCellStatus} ${styles.statusOk}`}>{item.status}</span>
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </div>
                      </div>
                    )}

                    {/* MOBILE TELEMETRY INTERACTIVE SCREEN */}
                    {activeTab === 'mobile' && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div className={styles.mobileFrame}>
                          <div className={styles.mobileNotch} />
                          <div className={styles.mobileScreen}>
                            
                            <div className={styles.mobileHeader}>
                              <span>ShelfCure Hub</span>
                              <span>12:45 PM</span>
                            </div>

                            <div className={styles.mobileHeartCard} style={{ borderColor: criticalAlarm ? 'rgba(239, 68, 68, 0.25)' : 'rgba(0, 255, 178, 0.1)' }}>
                              <div className={styles.mobileCardTop}>
                                <span className={styles.mobileCardLbl}>PATIENT_PULSE_ECG</span>
                                <span className={styles.mobileCardVal} style={{ color: criticalAlarm ? '#ef4444' : '#00ffb2' }}>{heartRate} bpm</span>
                              </div>
                              <canvas ref={heartCanvasRef} width={180} height={50} className={styles.mobileHeartRateWave} />
                            </div>

                            <div className={styles.mobileMetricList}>
                              <div className={styles.mobileSubCard}>
                                <div className={styles.mobileCardLbl}>SPO2 LEVEL</div>
                                <div className={styles.mobileSubVal} style={{ color: spo2 < 90 ? '#ef4444' : '#00d9ff' }}>{spo2}%</div>
                              </div>
                              <div className={styles.mobileSubCard}>
                                <div className={styles.mobileCardLbl}>TEMP_VITAL</div>
                                <div className={styles.mobileSubVal}>{temp}°C</div>
                              </div>
                            </div>

                            {criticalAlarm && (
                              <div className={styles.mobileAlertBanner}>
                                <div className={styles.alertPulseDot} />
                                <span>CRITICAL: SpO2 DROP DETECTED</span>
                              </div>
                            )}

                          </div>
                        </div>

                        <div className={styles.mobileTriggerRow}>
                          <button onClick={toggleMobileAlert} className={styles.mobileSimBtn}>
                            {criticalAlarm ? 'Normalize Vitals' : 'Trigger Critical Alert'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* DESKTOP COM SERIAL INTERACTION */}
                    {activeTab === 'desktop' && (
                      <div className={styles.desktopSerialVisual}>
                        <div className={styles.serialOscilloscope}>
                          <canvas ref={serialCanvasRef} width={380} height={120} style={{ width: '100%', height: '120px' }} />
                        </div>
                        
                        <div className={styles.serialControls}>
                          <select 
                            value={selectedPort} 
                            onChange={(e) => setSelectedPort(e.target.value)}
                            className={styles.serialSelect}
                            disabled={serialStatus !== 'disconnected'}
                          >
                            <option value="COM1">Port COM1</option>
                            <option value="COM3">Port COM3 (LIMS)</option>
                            <option value="COM7">Port COM7 (Oscilloscope)</option>
                            <option value="/dev/ttyUSB0">ttyUSB0 (Linux)</option>
                          </select>

                          <select 
                            value={baudRate} 
                            onChange={(e) => setBaudRate(e.target.value)}
                            className={styles.serialSelect}
                            disabled={serialStatus !== 'disconnected'}
                          >
                            <option value="9600">9600 baud</option>
                            <option value="115200">115200 baud</option>
                            <option value="256000">256000 baud</option>
                          </select>

                          {serialStatus === 'disconnected' ? (
                            <button onClick={handleConnectSerial} className={styles.connectBtn}>
                              Hook Port
                            </button>
                          ) : (
                            <button onClick={handleDisconnectSerial} className={styles.disconnectBtn}>
                              Unhook
                            </button>
                          )}
                        </div>

                        <div className={styles.serialTerminal}>
                          {serialLogs.map((log, idx) => (
                            <div key={idx} style={{ display: 'flex', gap: '6px' }}>
                              <span style={{ color: 'rgba(255, 255, 255, 0.25)' }}>&gt;</span>
                              <span>{log}</span>
                            </div>
                          ))}
                          <div ref={serialLogEndRef} />
                        </div>
                      </div>
                    )}

                    {/* NEURAL CORE AI CLASSIFIER FLOWCHART */}
                    {activeTab === 'ai' && (
                      <div className={styles.aiCoreVisual}>
                        <div className={styles.neuralNodesGrid}>
                          <div className={styles.neuralNodesLine} />
                          
                          <div className={`${styles.aiNodeCircle} ${aiStep >= 1 ? styles.aiNodeActive : ''}`}>
                            <Layers size={16} />
                            <span className={styles.aiNodeText}>Intake</span>
                          </div>
                          
                          <div className={`${styles.aiNodeCircle} ${aiStep >= 2 ? styles.aiNodeActive : ''}`}>
                            <Zap size={16} />
                            <span className={styles.aiNodeText}>Extract</span>
                          </div>
                          
                          <div className={`${styles.aiNodeCircle} ${aiStep >= 3 ? styles.aiNodeActive : ''}`}>
                            <Cpu size={16} />
                            <span className={styles.aiNodeText}>Triage</span>
                          </div>
                          
                          <div className={`${styles.aiNodeCircle} ${aiStep >= 4 ? styles.aiNodeActive : ''}`}>
                            <Check size={16} />
                            <span className={styles.aiNodeText}>Routed</span>
                          </div>

                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                          <button 
                            onClick={handleRunAiTriage} 
                            className={styles.connectBtn} 
                            disabled={aiStep > 0}
                            style={{ opacity: aiStep > 0 ? 0.6 : 1 }}
                          >
                            {aiStep > 0 ? 'Routing...' : 'Triage Live Patient'}
                          </button>
                          
                          <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                            <AnimatePresence mode="wait">
                              {aiStep === 1 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} exit={{ opacity: 0 }} style={{ fontSize: '0.62rem', fontFamily: 'monospace' }}>
                                  [INTAKE] Received: &quot;{aiSymptom.slice(0, 20)}...&quot;
                                </motion.div>
                              )}
                              {aiStep === 2 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} exit={{ opacity: 0 }} style={{ fontSize: '0.62rem', fontFamily: 'monospace', color: '#00d9ff' }}>
                                  [EXTRACT] Key terms parsed: Vitals check, age.
                                </motion.div>
                              )}
                              {aiStep === 3 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} exit={{ opacity: 0 }} style={{ fontSize: '0.62rem', fontFamily: 'monospace', color: '#7c3aed' }}>
                                  [TRIAGE] Confidence: {aiConfidence}% urgency.
                                </motion.div>
                              )}
                              {aiStep === 4 && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} exit={{ opacity: 0 }} style={{ fontSize: '0.62rem', fontFamily: 'monospace', color: '#00ffb2' }}>
                                  [ROUTED] Assigned to node: {aiRouteTarget}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        <div className={styles.aiQueueBox}>
                          <div className={styles.aiQueueHeader}>
                            <span>ACTIVE NEURAL QUEUE</span>
                            <span>STATUS: LIVE</span>
                          </div>
                          
                          {aiQueue.map((item) => (
                            <div key={item.id} className={styles.aiTriageItem}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ color: 'rgba(255,255,255,0.3)' }}>{item.id}</span>
                                <span>{item.brief}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span className={styles.triageConf}>{item.confidence}</span>
                                <CornerDownRight size={10} style={{ opacity: 0.4 }} />
                                <span style={{ color: '#ffffff', opacity: 0.8 }}>{item.route}</span>
                              </div>
                            </div>
                          ))}

                        </div>
                      </div>
                    )}

                  </div>

                </motion.div>
              </AnimatePresence>

            </div>

          </div>

        </div>{/* end gridContainer / service-tabs */}

        {/* ── CTA ── */}
        <CTA />

      </main>
      <Footer />
    </>
  );
}
