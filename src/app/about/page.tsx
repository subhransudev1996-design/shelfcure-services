'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight, Home, Users, Globe, Smartphone, Cloud, Monitor,
  LayoutDashboard, Brain, ShieldCheck, Zap, Clock, MapPin,
  ArrowRight, CheckCircle2, Building2, Target, Heart
} from 'lucide-react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import CTA from '@/components/CTA/CTA';
import styles from './about.module.css';

const SERVICES = [
  {
    icon: Globe,
    title: 'Custom Web Software',
    desc: 'Clinical dashboards, patient portals, lab information systems, and multi-facility web platforms engineered for performance and HIPAA compliance.',
    accent: 'cyan',
    tags: ['React', 'Next.js', 'Real-time', 'HIPAA'],
  },
  {
    icon: Smartphone,
    title: 'Healthcare Mobile Apps',
    desc: 'Native and cross-platform patient apps, provider tools, and field diagnostic apps with offline sync and end-to-end encrypted data pipelines.',
    accent: 'green',
    tags: ['iOS', 'Android', 'Offline-first', 'E2E Encrypt'],
  },
  {
    icon: Cloud,
    title: 'SaaS Applications',
    desc: 'Multi-tenant cloud platforms for clinic networks, diagnostic chains, and pharmacy groups — scalable from day one with usage-based pricing models.',
    accent: 'purple',
    tags: ['Multi-tenant', 'Cloud-native', 'Auto-scale', 'SLA 99.99%'],
  },
  {
    icon: Monitor,
    title: 'Desktop Software',
    desc: 'Windows and Unix native clients that bridge legacy serial devices (RS-232 / COM ports) directly into modern LIMS and cloud-based health systems.',
    accent: 'blue',
    tags: ['Windows', 'Linux', 'COM/RS-232', 'LIMS Bridge'],
  },
  {
    icon: LayoutDashboard,
    title: 'Management Software',
    desc: 'Custom ERP systems, inventory management, workflow automation, and multi-department coordination platforms purpose-built for healthcare enterprises.',
    accent: 'cyan',
    tags: ['ERP', 'Workflow', 'Inventory', 'Automation'],
  },
  {
    icon: Brain,
    title: 'AI Solutions',
    desc: 'Neural triage routing, LLM-powered clinical assistants, predictive analytics, and automated diagnostic flagging integrated into existing healthcare stacks.',
    accent: 'green',
    tags: ['LLM', 'Neural Triage', 'Predictive', 'Diagnostics'],
  },
];

const DIFFERENTIATORS = [
  {
    icon: ShieldCheck,
    title: 'HIPAA by Default',
    desc: 'AES-256 field-level encryption, zero-trust access audits, and tamper-proof logs on every system we ship — compliance is never an afterthought.',
    accent: 'cyan',
  },
  {
    icon: Zap,
    title: '3ms Response Time',
    desc: 'We design for sub-5ms API latency. Clinical decisions cannot wait for sluggish software — our architecture guarantees it.',
    accent: 'green',
  },
  {
    icon: Clock,
    title: '99.99% Uptime SLA',
    desc: 'Multi-region failover, automated health checks, and dedicated on-call engineering ensure your systems are always online when patients need them.',
    accent: 'purple',
  },
  {
    icon: Building2,
    title: 'Enterprise-Grade Scale',
    desc: 'From single-clinic deployments to 500+ facility networks — our infrastructure scales horizontally without re-architecture or additional cost.',
    accent: 'blue',
  },
];

const TIMELINE = [
  {
    year: '2023',
    title: 'Foundation Node',
    desc: 'Inception of the ShelfCure core protocol. Bootstrapped from Bangalore to resolve patient data latency between private clinics and local laboratories.',
  },
  {
    year: '2024',
    title: 'HIPAA Encryption Tunnel v1',
    desc: 'Standardized zero-trust gateways. Achieved full HIPAA verification with field-level AES-256 encryption and tamper-proof access audit trails.',
  },
  {
    year: '2025',
    title: 'LIMS Hardware Sync Clients',
    desc: 'Released native Windows and Unix desktop clients, bridging legacy RS-232 COM-port diagnostic devices into modern web-based LIMS frameworks.',
  },
  {
    year: '2026',
    title: 'ShelfCure AI Network v2',
    desc: 'Expanded to support neural triage routing and LLM clinical assistants across multi-facility networks with 1.8M+ daily automated data syncs.',
  },
];

const LOCATIONS = [
  { id: 'blr', name: 'Bangalore (HQ)', lat: '12.9716° N', lng: '77.5946° E', ping: '9ms', nodes: 14, status: 'ONLINE', color: 'cyan' },
  { id: 'bom', name: 'Mumbai Edge Node', lat: '19.0760° N', lng: '72.8777° E', ping: '14ms', nodes: 8, status: 'ONLINE', color: 'green' },
  { id: 'maa', name: 'Chennai Gateway', lat: '13.0827° N', lng: '80.2707° E', ping: '11ms', nodes: 6, status: 'ONLINE', color: 'purple' },
];

const VALUES = [
  { icon: Target, title: 'Precision', desc: 'We engineer for exact clinical requirements, not generic templates.' },
  { icon: ShieldCheck, title: 'Trust', desc: 'Security and compliance are foundational, not features.' },
  { icon: Heart, title: 'Impact', desc: 'Every system we build ultimately serves a patient outcome.' },
];

const STATS = [
  { value: '16,420+', label: 'Deployments' },
  { value: '99.99%', label: 'Uptime SLA' },
  { value: '3ms', label: 'API Latency' },
  { value: '2023', label: 'Founded' },
];

export default function AboutPage() {
  const router = useRouter();
  const [activeYear, setActiveYear] = useState(3);
  const [activeLocation, setActiveLocation] = useState('blr');

  const location = LOCATIONS.find(l => l.id === activeLocation) || LOCATIONS[0];
  const progressPct = (activeYear / (TIMELINE.length - 1)) * 100;

  return (
    <>
      <Header />
      <main className={styles.pageRoot}>

        {/* ── HERO / BREADCRUMB ── */}
        <section className={styles.heroSection}>
          <div className={styles.heroSpotlight} />
          <div className={styles.heroContainer}>

            {/* LEFT — text content */}
            <div className={styles.heroLeft}>
              {/* Breadcrumb */}
              <nav className={styles.breadcrumb}>
                <Link href="/" className={styles.breadcrumbLink}>
                  <Home size={12} />
                  <span>Home</span>
                </Link>
                <ChevronRight size={12} className={styles.breadcrumbSep} />
                <span className={styles.breadcrumbCurrent}>About</span>
              </nav>

              <div className={styles.heroBadge}>
                <Users size={12} />
                WHO WE ARE
              </div>

              <h1 className={styles.heroTitle}>
                Building the Digital<br />Infrastructure<br />
                <span className={styles.heroAccent}>Healthcare Runs On</span>
              </h1>

              <p className={styles.heroDesc}>
                ShelfCure is a specialized healthcare software agency. We design and engineer custom web platforms, mobile apps, SaaS systems, desktop clients, and AI solutions exclusively for the medical and clinical industry.
              </p>

              <div className={styles.heroStats}>
                {STATS.map((s) => (
                  <div key={s.label} className={styles.heroStat}>
                    <span className={styles.heroStatVal}>{s.value}</span>
                    <span className={styles.heroStatLabel}>{s.label}</span>
                  </div>
                ))}
              </div>

              <div className={styles.heroActions}>
                <button className={styles.heroCta} onClick={() => router.push('/booking')}>
                  Book a Discovery Call
                  <ArrowRight size={16} />
                </button>
                <button className={styles.heroSecondary} onClick={() => router.push('/services')}>
                  Explore Services
                </button>
              </div>
            </div>

            {/* RIGHT — visual panel */}
            <div className={styles.heroRight}>
              {/* Main system card */}
              <div className={styles.heroCard}>
                <div className={styles.heroCardHeader}>
                  <div className={styles.heroCardDots}>
                    <span className={styles.heroCardDot} style={{ background: '#ff5f57' }} />
                    <span className={styles.heroCardDot} style={{ background: '#febc2e' }} />
                    <span className={styles.heroCardDot} style={{ background: '#28c840' }} />
                  </div>
                  <span className={styles.heroCardTitle}>SHELFCURE_OS · SYSTEM OVERVIEW</span>
                </div>

                <div className={styles.heroCardMetrics}>
                  {[
                    { label: 'ACTIVE_DEPLOYMENTS', value: '16,420', unit: 'nodes', color: 'cyan' },
                    { label: 'DAILY_DATA_SYNCS', value: '1.8M+', unit: 'ops/day', color: 'green' },
                    { label: 'AVG_API_LATENCY', value: '3ms', unit: 'p99', color: 'purple' },
                    { label: 'SYSTEM_UPTIME', value: '99.99%', unit: '30d avg', color: 'green' },
                  ].map((m) => (
                    <div key={m.label} className={styles.heroMetricRow}>
                      <span className={styles.heroMetricLabel}>{m.label}</span>
                      <div className={styles.heroMetricRight}>
                        <span className={styles.heroMetricVal} data-color={m.color}>{m.value}</span>
                        <span className={styles.heroMetricUnit}>{m.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.heroCardServices}>
                  <span className={styles.heroCardServicesLabel}>SERVICE MODULES ACTIVE</span>
                  <div className={styles.heroServicePills}>
                    {[
                      { label: 'Web Software', icon: Globe, color: 'cyan' },
                      { label: 'Mobile Apps', icon: Smartphone, color: 'green' },
                      { label: 'SaaS Platform', icon: Cloud, color: 'purple' },
                      { label: 'Desktop Apps', icon: Monitor, color: 'blue' },
                      { label: 'Management ERP', icon: LayoutDashboard, color: 'cyan' },
                      { label: 'AI Solutions', icon: Brain, color: 'green' },
                    ].map((svc) => (
                      <div key={svc.label} className={styles.heroServicePill} data-color={svc.color}>
                        <svc.icon size={11} />
                        {svc.label}
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles.heroCardFooter}>
                  <span className={styles.heroCardFooterDot} />
                  <span>All systems operational · HIPAA compliant</span>
                </div>
              </div>

              {/* Floating accent cards */}
              <div className={styles.heroFloatCard} style={{ top: '12%', right: '-24px' }}>
                <ShieldCheck size={14} style={{ color: 'var(--color-neon-green)' }} />
                <div>
                  <div className={styles.heroFloatTitle}>HIPAA Certified</div>
                  <div className={styles.heroFloatSub}>AES-256 · Zero Trust</div>
                </div>
              </div>

              <div className={styles.heroFloatCard} style={{ bottom: '14%', left: '-24px' }}>
                <Zap size={14} style={{ color: 'var(--color-cyan)' }} />
                <div>
                  <div className={styles.heroFloatTitle}>3ms Latency</div>
                  <div className={styles.heroFloatSub}>p99 · Multi-region</div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── MISSION ── */}
        <section className={styles.missionSection}>
          <div className={styles.missionSpotlight} />
          <div className={styles.container}>
            <div className={styles.missionGrid}>

              {/* Left: Manifesto */}
              <div className={styles.missionLeft}>
                <div className={styles.sectionBadge} data-accent="purple">
                  <span className={styles.badgeDot} />
                  OUR MISSION
                </div>
                <h2 className={styles.sectionTitle}>
                  Closing the Gap Between<br />
                  <em>Clinical Reality</em> and Digital Tools
                </h2>
                <p className={styles.missionPara}>
                  Medical software has lagged behind for decades — legacy-locked, slow, and disconnected. ShelfCure was founded to resolve the fragmentation in regional health networks, starting from Bangalore and scaling across India.
                </p>
                <p className={styles.missionPara}>
                  We believe clinical data should flow <strong>instantly</strong>, <strong>securely</strong>, and <strong>seamlessly</strong> — whether between a COM-port diagnostic device in a district lab or a cloud-connected multi-facility ERP managing 500 wards.
                </p>
                <div className={styles.missionChecks}>
                  {['HIPAA-compliant architecture by default', 'Zero-trust security model on every system', 'Sub-5ms data pipeline latency guaranteed', 'Dedicated post-deployment engineering support'].map(item => (
                    <div key={item} className={styles.missionCheck}>
                      <CheckCircle2 size={15} className={styles.checkIcon} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Values */}
              <div className={styles.missionRight}>
                {VALUES.map((v) => (
                  <div key={v.title} className={styles.valueCard}>
                    <div className={styles.valueIcon}>
                      <v.icon size={20} />
                    </div>
                    <div>
                      <h4 className={styles.valueTitle}>{v.title}</h4>
                      <p className={styles.valueDesc}>{v.desc}</p>
                    </div>
                  </div>
                ))}

              </div>

            </div>
          </div>
        </section>

        {/* ── SERVICES GRID ── */}
        <section className={styles.servicesSection}>
          <div className={styles.servicesSpotlight} />
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionBadge} data-accent="cyan">
                <span className={styles.badgeDot} />
                WHAT WE BUILD
              </div>
              <h2 className={styles.sectionTitle}>
                Six Disciplines.<br />
                <em>One Focused Mission.</em>
              </h2>
              <p className={styles.sectionDesc}>
                Every service line we offer is built exclusively for healthcare — not adapted from generic software. We know your compliance requirements, your data structures, and your operational constraints.
              </p>
            </div>

            <div className={styles.servicesGrid}>
              {SERVICES.map((svc) => (
                <div key={svc.title} className={styles.serviceCard} data-accent={svc.accent}>
                  <div className={styles.serviceIconBox}>
                    <svc.icon size={22} />
                  </div>
                  <h3 className={styles.serviceTitle}>{svc.title}</h3>
                  <p className={styles.serviceDesc}>{svc.desc}</p>
                  <div className={styles.serviceTags}>
                    {svc.tags.map(tag => (
                      <span key={tag} className={styles.serviceTag}>{tag}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── WHY SHELFCURE ── */}
        <section className={styles.whySection}>
          <div className={styles.whySpotlight} />
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionBadge} data-accent="green">
                <span className={styles.badgeDot} />
                WHY SHELFCURE
              </div>
              <h2 className={styles.sectionTitle}>
                Engineering Guarantees<br />
                <em>Not Just Promises</em>
              </h2>
            </div>
            <div className={styles.whyGrid}>
              {DIFFERENTIATORS.map((d) => (
                <div key={d.title} className={styles.whyCard} data-accent={d.accent}>
                  <div className={styles.whyIconBox}>
                    <d.icon size={24} />
                  </div>
                  <h3 className={styles.whyTitle}>{d.title}</h3>
                  <p className={styles.whyDesc}>{d.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TIMELINE ── */}
        <section className={styles.timelineSection}>
          <div className={styles.timelineSpotlight} />
          <div className={styles.container}>
            <div className={styles.timelineTwoCol}>

              <div className={styles.timelineLeft}>
                <div className={styles.sectionBadge} data-accent="purple">
                  <span className={styles.badgeDot} />
                  OUR JOURNEY
                </div>
                <h2 className={styles.sectionTitle}>
                  Built Milestone<br />
                  <em>by Milestone</em>
                </h2>
                <p className={styles.missionPara}>
                  From a single clinic integration in 2023 to a multi-city clinical network processing 1.8 million daily data syncs — each year added a new technical capability.
                </p>
              </div>

              <div className={styles.timelineRight}>
                <div className={styles.timelineTrack}>
                  <div className={styles.timelineBar} />
                  <div className={styles.timelineFill} style={{ height: `calc(${progressPct}% + 8px)` }} />

                  {TIMELINE.map((item, idx) => (
                    <div
                      key={item.year}
                      className={`${styles.timelineItem} ${activeYear >= idx ? styles.timelineItemActive : ''}`}
                      onMouseEnter={() => setActiveYear(idx)}
                      onClick={() => setActiveYear(idx)}
                    >
                      <div className={styles.timelineNode} />
                      <div className={styles.timelineContent}>
                        <span className={styles.timelineYear}>{item.year}</span>
                        <h4 className={styles.timelineTitle}>{item.title}</h4>
                        <p className={styles.timelineDesc}>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── LOCATIONS ── */}
        <section className={styles.locationsSection}>
          <div className={styles.locationsSpotlight} />
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionBadge} data-accent="cyan">
                <span className={styles.badgeDot} />
                OPERATIONAL GRID
              </div>
              <h2 className={styles.sectionTitle}>
                Infrastructure Across<br />
                <em>India&apos;s Medical Hubs</em>
              </h2>
            </div>

            <div className={styles.locationsGrid}>

              {/* Location selector */}
              <div className={styles.locationCards}>
                {LOCATIONS.map((loc) => (
                  <div
                    key={loc.id}
                    className={`${styles.locationCard} ${activeLocation === loc.id ? styles.locationCardActive : ''}`}
                    onClick={() => setActiveLocation(loc.id)}
                    data-accent={loc.color}
                  >
                    <div className={styles.locationIcon}>
                      <MapPin size={18} />
                    </div>
                    <div className={styles.locationInfo}>
                      <span className={styles.locationName}>{loc.name}</span>
                      <div className={styles.locationMeta}>
                        <span className={styles.locationPing}>PING: {loc.ping}</span>
                        <span>{loc.nodes} nodes</span>
                      </div>
                    </div>
                    <div className={styles.locationStatus}>
                      <span className={styles.locationStatusDot} />
                      {loc.status}
                    </div>
                  </div>
                ))}
              </div>

              {/* HUD readout */}
              <div className={styles.locationHUD}>
                <div className={styles.hudTitle}>
                  <span className={styles.hudTitleLabel}>NETWORK_TELEMETRY</span>
                  <span className={styles.hudStatusChip}>{location.status}</span>
                </div>
                <div className={styles.hudCoords}>
                  <div className={styles.hudCoordItem}>
                    <div className={styles.hudCoordVal}>{location.lat}</div>
                    <div className={styles.hudCoordLabel}>LATITUDE</div>
                  </div>
                  <div className={styles.hudCoordItem}>
                    <div className={styles.hudCoordVal}>{location.lng}</div>
                    <div className={styles.hudCoordLabel}>LONGITUDE</div>
                  </div>
                  <div className={styles.hudCoordItem}>
                    <div className={styles.hudCoordVal}>{location.ping}</div>
                    <div className={styles.hudCoordLabel}>LATENCY</div>
                  </div>
                  <div className={styles.hudCoordItem}>
                    <div className={styles.hudCoordVal}>{location.nodes}</div>
                    <div className={styles.hudCoordLabel}>SYNC_NODES</div>
                  </div>
                </div>
                <div className={styles.hudTerminal}>
                  <div className={styles.hudTerminalLine}>
                    <span className={styles.hudPrompt}>&gt;</span>
                    <span>Establishing secure mesh tunnels to {location.name}...</span>
                  </div>
                  <div className={styles.hudTerminalLine}>
                    <span className={styles.hudPrompt}>&gt;</span>
                    <span>Database sync confirmed. {location.nodes} nodes active.</span>
                  </div>
                  <div className={styles.hudTerminalLine}>
                    <span className={styles.hudPrompt}>&gt;</span>
                    <span>Triage pipeline capacity: <span className={styles.hudGreen}>NOMINAL</span></span>
                  </div>
                  <div className={styles.hudTerminalLine}>
                    <span className={styles.hudPrompt}>&gt;</span>
                    <span>HIPAA audit log: <span className={styles.hudGreen}>PASSED</span></span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <CTA />

      </main>
      <Footer />
    </>
  );
}
