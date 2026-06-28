'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Activity, Users, Database, Star } from 'lucide-react';
import styles from './Trust.module.css';

// Custom lightweight count-up component
function CountUp({ end, suffix = '', decimals = 0 }: { end: number; suffix?: string; decimals?: number }) {
  const [count, setCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          let startTime: number | null = null;
          const duration = 2000;

          const run = (ts: number) => {
            if (!startTime) startTime = ts;
            const progress = Math.min((ts - startTime) / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            const val = ease * end;
            setCount(val);

            if (progress < 1) {
              requestAnimationFrame(run);
            } else {
              setCount(end);
              setFinished(true);
            }
          };

          requestAnimationFrame(run);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end]);

  return (
    <span ref={ref} className={`${styles.counterNum} ${finished ? styles.counterDone : ''}`}>
      {decimals > 0 ? count.toFixed(decimals) : Math.floor(count).toLocaleString()}
      {suffix}
    </span>
  );
}

function hexToRgba(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// 1. Constellation Network Visualizer (Pharmacies Powered)
function ConstellationVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let width = 0;
    let height = 0;
    let time = 0;

    const palette = ['#00D9FF', '#00FFB2', '#7C3AED', '#3B82F6'];
    const points = Array.from({ length: 9 }).map(() => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00045,
      vy: (Math.random() - 0.5) * 0.00045,
      radius: 1.6 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const draw = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      const pad = 8;
      const innerW = width - pad * 2;
      const innerH = height - pad * 2;

      points.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
      });

      // Mesh lines glow brighter the closer two nodes are
      const maxDist = Math.max(width, height) * 0.6;
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i];
          const b = points[j];
          const ax = pad + a.x * innerW;
          const ay = pad + a.y * innerH;
          const bx = pad + b.x * innerW;
          const by = pad + b.y * innerH;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < maxDist) {
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.strokeStyle = `rgba(0, 217, 255, ${(1 - dist / maxDist) * 0.4})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Twinkling, multi-color nodes
      points.forEach((p) => {
        const px = pad + p.x * innerW;
        const py = pad + p.y * innerH;
        const twinkle = 0.6 + Math.sin(time * 1.6 + p.phase) * 0.4;
        const r = p.radius * (0.85 + twinkle * 0.3);

        ctx.beginPath();
        ctx.arc(px, py, r * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(p.color, 0.1 * twinkle + 0.04);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.6 + twinkle * 0.4;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.constellationCanvas} />;
}

// 2. Storage Inventory Grid Cells (Medicines Managed)
function StorageCellGrid() {
  const [activeCells, setActiveCells] = useState<number[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const count = 2 + Math.floor(Math.random() * 3);
      const newActive: number[] = [];
      for (let i = 0; i < count; i++) {
        newActive.push(Math.floor(Math.random() * 12));
      }
      setActiveCells(newActive);
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.storageGrid}>
      {Array.from({ length: 12 }).map((_, idx) => {
        const isActive = activeCells.includes(idx);
        return (
          <div
            key={idx}
            className={`${styles.storageCell} ${isActive ? styles.storageCellActive : ''}`}
          />
        );
      })}
    </div>
  );
}

// 3. Oscilloscope Sparkline Real-time Canvas (Daily Transactions)
function SparklineCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    const width = (canvas.width = 180);
    const height = (canvas.height = 50);
    const dataPoints: number[] = Array(32).fill(height / 2);
    let offsetVal = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      offsetVal += 0.15;

      dataPoints.shift();
      const noise = Math.sin(offsetVal) * 11 + Math.cos(offsetVal * 2.4) * 6 + (Math.random() - 0.5) * 4;
      dataPoints.push(height / 2 + noise);

      // Area gradient
      ctx.beginPath();
      ctx.moveTo(0, height);
      const step = width / (dataPoints.length - 1);
      for (let i = 0; i < dataPoints.length; i++) {
        ctx.lineTo(i * step, dataPoints[i]);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, 0, 0, height);
      fillGrad.addColorStop(0, 'rgba(124, 58, 237, 0.16)');
      fillGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Stroke sparkline
      ctx.beginPath();
      for (let i = 0; i < dataPoints.length; i++) {
        if (i === 0) ctx.moveTo(i * step, dataPoints[i]);
        else ctx.lineTo(i * step, dataPoints[i]);
      }
      ctx.strokeStyle = 'var(--color-purple, #7C3AED)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Glow terminal dot
      const lastY = dataPoints[dataPoints.length - 1];
      ctx.beginPath();
      ctx.arc(width - 3, lastY, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(width - 3, lastY, 7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.5)';
      ctx.lineWidth = 1.0;
      ctx.stroke();

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, []);

  return <canvas ref={canvasRef} className={styles.sparklineCanvas} />;
}

// 4a. Circular Telemetry Gauge (Inventory Accuracy)
function TelemetryGauge() {
  return (
    <div className={styles.gaugeContainer}>
      <svg className={styles.gaugeSvg} viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="41"
          stroke="rgba(255, 255, 255, 0.03)"
          strokeWidth="6"
          fill="none"
        />
        <circle
          cx="50"
          cy="50"
          r="41"
          stroke="var(--color-neon-green, #00FFB2)"
          strokeWidth="6"
          strokeDasharray="257"
          strokeDashoffset="0.3"
          strokeLinecap="round"
          fill="none"
          className={styles.gaugeCircle}
        />
        <circle
          cx="50"
          cy="50"
          r="41"
          stroke="var(--color-neon-green, #00FFB2)"
          strokeWidth="11"
          strokeDasharray="257"
          strokeDashoffset="0.3"
          strokeLinecap="round"
          fill="none"
          opacity="0.18"
        />
      </svg>
      <div className={styles.gaugeText}>
        <span className={styles.gaugeVal}>99.96%</span>
        <span className={styles.gaugeLabel}>ACCURACY_RATING</span>
      </div>
    </div>
  );
}

// 4b. Live Stream Audit Logs Terminal (Inventory Accuracy)
function TerminalLogs() {
  const [logs, setLogs] = useState<string[]>([
    'SYS_BOOT: Initializing audit loops...',
    'AUDIT_DAEMON: Listening on counter feeds...',
    'SYNC_VAULT: Cache alignment check OK',
    'TEST_RUNNER: 12,480 cases queued for execution',
  ]);

  useEffect(() => {
    const logPool = [
      'VAULT #C88 RESTOCK: Restock dispatch loop',
      'AUDIT COMPLETED: Verification node OK',
      'LATENCY STATUS: Stable at 1.4ms sync',
      'SYSCHECK: Fill rate confirmed 100%',
      'DESCENT_SYNC: Local node database synced',
      'TELEMETRY: Vault active stream sync',
      'PHARMACY #142: Restocked 120 units',
      'HOSPITAL ERP: Dispatch beds completed',
    ];

    const interval = setInterval(() => {
      const randomLog = logPool[Math.floor(Math.random() * logPool.length)];
      const ts = new Date().toLocaleTimeString().split(' ')[0];
      setLogs((prev) => [...prev.slice(-3), `[${ts}] ${randomLog}`]);
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.terminalContainer}>
      <div className={styles.terminalHeader}>
        <div className={styles.terminalControls}>
          <span className={styles.termDotRed} />
          <span className={styles.termDotYellow} />
          <span className={styles.termDotGreen} />
        </div>
        <span className={styles.terminalTitle}>AUDIT_STREAM.log</span>
      </div>
      <div className={styles.terminalBody}>
        {logs.map((log, idx) => (
          <div key={idx} className={styles.terminalLogLine}>
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}

// 5. Active Sonar Support Sweep Radar (Active Support)
function RadarSweeper() {
  return (
    <div className={styles.radarContainer}>
      <div className={styles.radarCircle1} />
      <div className={styles.radarCircle2} />
      <div className={styles.radarSweep} />
      <div className={`${styles.radarTarget} ${styles.target1}`} />
      <div className={`${styles.radarTarget} ${styles.target2}`} />
      <div className={`${styles.radarTarget} ${styles.target3}`} />
    </div>
  );
}

export default function Trust() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  // Hydration state check
  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);

  // Stats mapping configurations
  const stats = [
    {
      id: 4,
      title: 'CODE EXECUTION ACCURACY',
      end: 99.96,
      suffix: '%',
      decimals: 2,
      icon: <Shield className={styles.statIcon} style={{ color: 'var(--color-neon-green)' }} />,
      desc: 'Automated test suite coverage and execution reliability',
      indicator: 'AUDIT: VERIFIED',
      classType: styles.cardAccuracy,
    },
    {
      id: 3,
      title: 'DAILY API TRANSACTIONS',
      end: 1.8,
      suffix: 'M+',
      decimals: 1,
      icon: <Activity className={styles.statIcon} style={{ color: 'var(--color-purple)' }} />,
      desc: 'Secure clinical web and database queries synced',
      indicator: 'SYS_VOLUME: 99.99%',
      classType: styles.cardTransactions,
      visualizer: <SparklineCanvas />,
    },
    {
      id: 2,
      title: 'MANAGED CODEBASES',
      end: 280,
      suffix: '+',
      icon: <Database className={styles.statIcon} style={{ color: 'var(--color-cyan)' }} />,
      desc: 'Active enterprise clinical software repositories',
      indicator: 'STOCKED REPOS',
      classType: styles.cardMedicines,
      visualizer: <StorageCellGrid />,
    },
    {
      id: 1,
      title: 'HEALTHCARE NODES ACTIVE',
      end: 1420,
      suffix: '+',
      icon: <Users className={styles.statIcon} style={{ color: 'var(--color-cyan)' }} />,
      desc: 'Pan-India secure custom software endpoints deployed',
      indicator: 'NODES_CONNECTED',
      classType: styles.cardPharmacies,
      visualizer: <ConstellationVisualizer />,
    },
    {
      id: 5,
      title: 'ACTIVE UPTIME SUPPORT',
      end: 365,
      suffix: '/24/7',
      icon: <Star className={styles.statIcon} style={{ color: 'var(--color-electric-blue)' }} />,
      desc: 'Continuous server uptime monitoring and support',
      indicator: 'PING: OK (12ms)',
      classType: styles.cardSupport,
      visualizer: <RadarSweeper />,
    },
  ];

  return (
    <section id="trust-section" ref={containerRef} className={styles.trustSection}>
      {/* Animated Medical Grid Background */}
      <div className={styles.gridBgContainer}>
        <svg className={styles.svgGrid} width="100%" height="100%">
          <defs>
            <pattern id="medicalGrid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(0, 217, 255, 0.015)" strokeWidth="1" />
              <path d="M 30 25 L 30 35 M 25 30 L 35 30" fill="none" stroke="rgba(0, 217, 255, 0.04)" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#medicalGrid)" />
          
          {/* Pulsing Grid Intersection Indicators */}
          <circle cx="20%" cy="30%" r="2" fill="var(--color-cyan)" className={styles.pulsePoint} style={{ animationDelay: '0.2s' }} />
          <circle cx="60%" cy="15%" r="3" fill="var(--color-neon-green)" className={styles.pulsePoint} style={{ animationDelay: '1.5s' }} />
          <circle cx="85%" cy="75%" r="2" fill="var(--color-purple)" className={styles.pulsePoint} style={{ animationDelay: '0.8s' }} />
          <circle cx="40%" cy="80%" r="2.5" fill="var(--color-cyan)" className={styles.pulsePoint} style={{ animationDelay: '2.3s' }} />
        </svg>
      </div>

      <div className={styles.contentWrapper}>
        <div className={styles.header}>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className={styles.sub}
          >
            SYSTEM AUDIT & SCALE
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className={styles.mainTitle}
          >
            The Operating Ecosystem of Modern Enterprise Healthcare
          </motion.h2>
        </div>

        {/* Bento Grid layout with custom telemetry indicators */}
        <div className={styles.statsGrid}>
          {stats.map((s, idx) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{
                duration: 0.6,
                delay: idx * 0.08,
                ease: 'easeOut',
              }}
              className={`glass-panel ${styles.statCard} ${s.classType}`}
              data-cursor="METRIC"
            >
              {/* Corner brackets for futuristic look */}
              <div className={styles.cardCornerTL} />
              <div className={styles.cardCornerTR} />
              <div className={styles.cardCornerBL} />
              <div className={styles.cardCornerBR} />

              {/* Card border scan pulse overlay */}
              <div className={styles.borderScan} />
              
              <div className={styles.cardHeader}>
                <div className={styles.iconBox}>{s.icon}</div>
                <div className={styles.cardIndicator}>
                  <span className={styles.greenPulseDot} />
                  {s.indicator}
                </div>
              </div>

              <div className={styles.cardBody}>
                {/* Specific Layout for Card 1 (Inventory Accuracy Main Hub) */}
                {s.id === 4 ? (
                  <div className={styles.accuracyLayout}>
                    {mounted && <TelemetryGauge />}
                    <div className={styles.accuracyMeta}>
                      <div className={styles.numWrapper}>
                        <CountUp end={s.end} suffix={s.suffix} decimals={s.decimals} />
                      </div>
                      <h3 className={styles.statTitle}>{s.title}</h3>
                      <p className={styles.statDesc}>{s.desc}</p>
                      {mounted && <TerminalLogs />}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={styles.numWrapper}>
                      <CountUp end={s.end} suffix={s.suffix} decimals={s.decimals} />
                    </div>
                    <h3 className={styles.statTitle}>{s.title}</h3>
                    <p className={styles.statDesc}>{s.desc}</p>
                    
                    {/* Render visualizer if present */}
                    {s.visualizer && mounted && (
                      <div className={styles.visualizerWrapper}>
                        {s.visualizer}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Holographic matrix identifier */}
              <div className={styles.matrixString}>
                {`0x${s.id}F4_${(s.end * 1000).toString(16).toUpperCase().substring(0, 4)}`}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
