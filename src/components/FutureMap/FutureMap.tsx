'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Network, Activity, Server, Lock, Terminal, Compass } from 'lucide-react';
import styles from './FutureMap.module.css';

interface CityHub {
  id: string;
  code: string;
  name: string;
  x: number;
  y: number;
  color: string;
  activeNodes: string;
  throughput: string;
  latency: string;
  connections: string[];
  coordinates: string;
  region: string;
  load: number;
}

const cities: CityHub[] = [
  {
    id: 'delhi',
    code: 'DL-NCR',
    name: 'New Delhi (NCR Hub)',
    x: 42, y: 28,
    color: 'var(--color-cyan)',
    activeNodes: '4,280 clinical nodes',
    throughput: '1.2M transactions/day',
    latency: '1.4ms',
    connections: ['mumbai', 'kolkata', 'hyderabad'],
    coordinates: '28.61° N, 77.20° E',
    region: 'NORTH',
    load: 84,
  },
  {
    id: 'mumbai',
    code: 'MH-WST',
    name: 'Mumbai (West Hub)',
    x: 26, y: 58,
    color: 'var(--color-neon-green)',
    activeNodes: '3,410 clinical nodes',
    throughput: '890k transactions/day',
    latency: '1.8ms',
    connections: ['delhi', 'bengaluru', 'hyderabad'],
    coordinates: '19.07° N, 72.87° E',
    region: 'WEST',
    load: 72,
  },
  {
    id: 'kolkata',
    code: 'WB-EST',
    name: 'Kolkata (East Hub)',
    x: 78, y: 44,
    color: 'var(--color-purple)',
    activeNodes: '1,890 clinical nodes',
    throughput: '410k transactions/day',
    latency: '2.4ms',
    connections: ['delhi', 'hyderabad'],
    coordinates: '22.57° N, 88.36° E',
    region: 'EAST',
    load: 48,
  },
  {
    id: 'hyderabad',
    code: 'TS-CTR',
    name: 'Hyderabad (Central Hub)',
    x: 48, y: 65,
    color: 'var(--color-electric-blue)',
    activeNodes: '2,150 clinical nodes',
    throughput: '580k transactions/day',
    latency: '1.6ms',
    connections: ['delhi', 'mumbai', 'bengaluru', 'chennai', 'kolkata'],
    coordinates: '17.38° N, 78.48° E',
    region: 'CENTRAL',
    load: 61,
  },
  {
    id: 'bengaluru',
    code: 'KA-STH',
    name: 'Bengaluru (South Hub)',
    x: 43, y: 78,
    color: 'var(--color-cyan)',
    activeNodes: '2,980 clinical nodes',
    throughput: '920k transactions/day',
    latency: '1.2ms',
    connections: ['mumbai', 'hyderabad', 'chennai'],
    coordinates: '12.97° N, 77.59° E',
    region: 'SOUTH',
    load: 79,
  },
  {
    id: 'chennai',
    code: 'TN-SEST',
    name: 'Chennai (South-East Hub)',
    x: 52, y: 80,
    color: 'var(--color-neon-green)',
    activeNodes: '1,720 clinical nodes',
    throughput: '380k transactions/day',
    latency: '1.9ms',
    connections: ['hyderabad', 'bengaluru'],
    coordinates: '13.08° N, 80.27° E',
    region: 'SOUTH-EAST',
    load: 54,
  },
];

const COVERAGE_SERVICES = [
  { label: 'Clinical ERP',         covered: true,  bars: [78, 92] },
  { label: 'Hospital Portal',      covered: false, bars: [52, 68] },
  { label: 'Patient Mobile App',   covered: true,  bars: [88, 56] },
  { label: 'LIMS Integration',     covered: true,  bars: [62, 82] },
  { label: 'Telemedicine Suite',   covered: false, bars: [44, 72] },
  { label: 'Desktop Integrations', covered: true,  bars: [70, 48] },
];

export default function FutureMap() {
  const [activeCity, setActiveCity] = useState<string | null>('delhi');
  const [isHovered, setIsHovered] = useState(false);
  const [leftTab, setLeftTab] = useState<'overview' | 'scanner' | 'security'>('overview');
  const [wavePhase, setWavePhase] = useState(0);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const activeCityData = cities.find((c) => c.id === activeCity) || cities[0];

  // Auto-cycling network hubs
  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setActiveCity((current) => {
        const currentIndex = cities.findIndex((c) => c.id === current);
        const nextIndex = (currentIndex + 1) % cities.length;
        return cities[nextIndex].id;
      });
    }, 3500);
    return () => clearInterval(interval);
  }, [isHovered]);

  // Oscilloscope generator timeline
  useEffect(() => {
    const interval = setInterval(() => {
      setWavePhase((prev) => prev + 0.15);
    }, 45);
    return () => clearInterval(interval);
  }, []);

  const [logs, setLogs] = useState<string[]>([
    '[SYSTEM] Local latency calibrated at 1.4ms.',
    '[SECURE] SSL/TLS tunnel verified for all metro nodes.',
  ]);

  useEffect(() => {
    const logTemplates = [
      '⚡ [AI-LLM] Triaging diagnosis reports at New Delhi NCR Hub...',
      '⚡ [PYTHON] Ingesting telemetry trends from Mumbai West Hub...',
      '⚡ [SYNC] Active sync completed for 4,820 LIMS hardware keys.',
      '⚡ [SECURE] SSH Key rotation completed for Bengaluru gateway.',
      '⚡ [DB_TRANS] Committed 120 secure patient sync records via Chennai.',
      '⚡ [SYSTEM] Calibrating routing packet pipelines (99.8% stability).',
      '⚡ [AI_PIPELINE] Local LLM clinical summaries processed (42ms).',
      '⚡ [LIMS_SYNC] Hardware buffer sync completed at Hyderabad.',
      '⚡ [WAN_SPEED] Routing optimized: latency dropped to 1.1ms.',
      '⚡ [SECURE] Intrusion detection scan: 0 alerts for ALL systems.',
    ];

    const interval = setInterval(() => {
      const timestamp = new Date().toLocaleTimeString();
      const randomTemplate = logTemplates[Math.floor(Math.random() * logTemplates.length)];
      setLogs((prev) => {
        const next = [...prev, `[${timestamp}] ${randomTemplate}`];
        return next.slice(-4);
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleMouseEnter = (cityId: string) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setIsHovered(true);
    setActiveCity(cityId);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 2000);
  };

  const generateWavePath = () => {
    const points = [];
    const baseLatency = activeCityData ? parseFloat(activeCityData.latency) : 1.5;
    const amplitude = 22 - (baseLatency * 5);
    const frequency = 0.08 + (1.5 - baseLatency) * 0.02;

    for (let x = 0; x <= 300; x += 5) {
      const y = 30 + Math.sin(x * frequency + wavePhase) * amplitude + Math.cos(x * 0.18 - wavePhase) * (amplitude * 0.25);
      points.push(`${x},${y}`);
    }
    return `M ${points.join(' L ')}`;
  };

  return (
    <section className={styles.futureSection}>
      <div className={styles.wrapper}>
        <div className={styles.gridContainer}>

          {/* Left Side: Brand Vision & Interactive HUD Dashboard */}
          <div className={styles.leftContent}>
            <div className={styles.pillBadge}>
              <Network size={12} className={styles.badgeIcon} />
              NATIONAL INFRASTRUCTURE
            </div>

            <h2 className={styles.title}>
              Healthcare Infrastructure for a <em>Billion People</em>
            </h2>

            <p className={styles.description}>
              ShelfCure is a bespoke healthcare engineering partner. We design, deploy, and maintain the custom web, mobile, and hardware API sync architectures powering the subcontinent&apos;s clinical workflows.
            </p>

            {/* Tactical Interactive Tab System */}
            <div className={styles.tabContainer}>
              <button
                className={`${styles.tabBtn} ${leftTab === 'overview' ? styles.tabBtnActive : ''}`}
                onClick={() => setLeftTab('overview')}
              >
                <Activity size={13} />
                OVERVIEW
              </button>
              <button
                className={`${styles.tabBtn} ${leftTab === 'scanner' ? styles.tabBtnActive : ''}`}
                onClick={() => setLeftTab('scanner')}
              >
                <Compass size={13} />
                REGIONAL NODES
              </button>
              <button
                className={`${styles.tabBtn} ${leftTab === 'security' ? styles.tabBtnActive : ''}`}
                onClick={() => setLeftTab('security')}
              >
                <Lock size={13} />
                SECURITY
              </button>
            </div>

            {/* Tab Panels */}
            <div className={styles.tabContentPanel}>
              <AnimatePresence mode="wait">
                {leftTab === 'overview' && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className={styles.tabPanel}
                  >
                    <div className={styles.waveformContainer}>
                      <div className={styles.waveformHeader}>
                        <span>LIVE INTEGRATED TELEMETRY FEED</span>
                        <span style={{ color: activeCityData.color }}>SYNC_STATUS: ACTIVE</span>
                      </div>
                      <svg className={styles.waveSvg} viewBox="0 0 300 60">
                        <path d={generateWavePath()} className={styles.wavePath} style={{ stroke: activeCityData.color }} />
                      </svg>
                    </div>

                    <div className={styles.infraStats}>
                      <div className={`glass-panel ${styles.statBox}`}>
                        <Activity size={16} style={{ color: activeCityData.color }} />
                        <div>
                          <span>SYS_LATENCY</span>
                          <strong style={{ color: activeCityData.color }}>{activeCityData.latency} Hub Avg</strong>
                        </div>
                      </div>
                      <div className={`glass-panel ${styles.statBox}`}>
                        <Server size={16} style={{ color: 'var(--color-cyan)' }} />
                        <div>
                          <span>ACTIVE_NODES</span>
                          <strong>16,420+</strong>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {leftTab === 'scanner' && (
                  <motion.div
                    key="scanner"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className={styles.tabPanel}
                  >
                    <div className={styles.scannerGrid}>
                      {cities.map((c) => {
                        const isActive = activeCity === c.id;
                        return (
                          <div
                            key={c.id}
                            className={`${styles.scannerRow} ${isActive ? styles.scannerRowActive : ''}`}
                            onMouseEnter={() => handleMouseEnter(c.id)}
                            onMouseLeave={handleMouseLeave}
                            style={{ borderLeftColor: isActive ? c.color : 'transparent' }}
                          >
                            <span className={styles.scannerCode} style={{ color: c.color }}>{c.code}</span>
                            <span className={styles.scannerName}>{c.name.split(' ')[0]}</span>
                            <div className={styles.loadBarWrapper}>
                              <div className={styles.loadBarLabel}>Load: {c.load}%</div>
                              <div className={styles.loadBarContainer}>
                                <div
                                  className={styles.loadBarFill}
                                  style={{ width: `${c.load}%`, backgroundColor: c.color }}
                                />
                              </div>
                            </div>
                            <span className={styles.scannerLatency}>{c.latency}</span>
                            <span className={styles.scannerStatus} style={{ color: c.color }}>● ONLINE</span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {leftTab === 'security' && (
                  <motion.div
                    key="security"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className={styles.tabPanel}
                  >
                    <div className={styles.securityPanel}>
                      <div className={styles.securityRow}>
                        <span>TUNNEL PROTOCOL</span>
                        <strong>AES-256-GCM / TLS v1.3 Secure Tunnels</strong>
                      </div>
                      <div className={styles.securityRow}>
                        <span>COMPLIANCE LAYER</span>
                        <strong style={{ color: 'var(--color-neon-green)' }}>✓ HIPAA & PIPEDA ZERO-TRUST COMPLIANT</strong>
                      </div>
                      <div className={styles.securityRow}>
                        <span>INTEGRITY SHIELD KEYS</span>
                        <code className={styles.securityKey}>
                          SHA256: 9F86D081884C7D659A2FEAA0C55AD015A3BF4F1B2B0B822CD15D6C15B0F00A08
                        </code>
                      </div>
                      <div className={styles.securityRow}>
                        <span>GATEWAY ROUTER</span>
                        <strong>ACTIVE SHIELD NODE V2</strong>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Rolling Terminal Logs */}
            <div className={styles.connectionLog}>
              <div className={styles.logHeader}>
                <Terminal size={12} style={{ color: 'var(--color-cyan)', marginRight: 6 }} />
                LIVE NETWORK INTELLIGENCE LOGS
              </div>
              <div className={styles.logBody}>
                {logs.map((log, index) => (
                  <p key={index} className={styles.logRow}>{log}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side: Service Coverage Visual */}
          <div className={styles.rightContent}>
            <div className={styles.coverageCard}>

              {/* Coverage badge at top-center */}
              <div className={styles.coverageBadgeWrap}>
                <div className={styles.coverageBadge}>
                  <div className={styles.coverageSpinner} />
                  Coverage 78%
                </div>
              </div>

              {/* Timeline rows */}
              <div className={styles.coverageBody}>
                {/* Vertical connector line */}
                <div className={styles.coverageVLine} />

                {COVERAGE_SERVICES.map((svc, i) => (
                  <motion.div
                    key={i}
                    className={styles.coverageRow}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                  >
                    {/* Left skeleton bars */}
                    <div className={styles.coverageLeftBars}>
                      <div
                        className={styles.skeletonBar}
                        style={{ width: `${svc.bars[0]}%` }}
                      />
                      <div
                        className={styles.skeletonBar}
                        style={{ width: `${svc.bars[1]}%` }}
                      />
                    </div>

                    {/* Dot on the vertical line */}
                    <div className={`${styles.coverageDot} ${svc.covered ? styles.coverageDotActive : ''}`} />

                    {/* Right service tag */}
                    <div className={`${styles.coverageTag} ${svc.covered ? styles.coverageTagActive : ''}`}>
                      <span className={styles.coverageTagLabel}>{svc.label}</span>
                      {svc.covered && (
                        <span className={styles.coverageCheck}>✓</span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Footer stat */}
              <div className={styles.coverageFooter}>
                <span className={styles.coverageFooterStat}>
                  <strong>16,420+</strong> deployments active
                </span>
                <span className={styles.coverageFooterDot} />
                <span className={styles.coverageFooterStat}>
                  <strong>6</strong> service verticals
                </span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
