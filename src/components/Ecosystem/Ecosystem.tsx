'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Sparkles, Smartphone, BarChart3, Database, MessageSquare, Users } from 'lucide-react';
import styles from './Ecosystem.module.css';

interface TelemetryStat {
  label: string;
  value: string;
  color?: string;
}

interface OrbitNode {
  id: string;
  label: string;
  icon: React.ReactNode;
  angle: number; // in degrees
  color: string;
  title: string;
  description: string;
  stats: TelemetryStat[];
}

const nodes: OrbitNode[] = [
  {
    id: 'web',
    label: 'Web Apps',
    icon: <Database size={16} />,
    angle: 0,
    color: 'var(--color-neon-green)',
    title: 'Custom Web Applications',
    description: 'Secure clinical portals, telemetry dashboards, and cloud database feeds tailored for health networks.',
    stats: [
      { label: 'ROUTING FRAMEWORK', value: 'Next.js App Router (SSR)' },
      { label: 'EDGE TRANSFER SPEED', value: '4.8 GB/s', color: 'var(--color-neon-green)' },
      { label: 'RESPONSE LATENCY', value: '0.003s', color: 'var(--color-cyan)' }
    ]
  },
  {
    id: 'mobile-apps',
    label: 'Mobile Apps',
    icon: <Smartphone size={16} />,
    angle: 51.4,
    color: 'var(--color-cyan)',
    title: 'Healthcare Mobile Apps',
    description: 'Native patient care mobile systems, real-time telemetry apps, and custom ambulance dispatch logs.',
    stats: [
      { label: 'DEPLOYMENT STANDARD', value: 'React Native / Expo' },
      { label: 'TELEHEALTH FEED', value: '1080p 60fps WebRTC', color: 'var(--color-cyan)' },
      { label: 'API SYNC LATENCY', value: '1.2ms', color: 'var(--color-neon-green)' }
    ]
  },
  {
    id: 'desktop',
    label: 'Desktop Software',
    icon: <MessageSquare size={16} />,
    angle: 102.8,
    color: 'var(--color-purple)',
    title: 'Desktop Client Systems',
    description: 'Specialized local checkout applications and medical analyzer device connectors with offline recovery.',
    stats: [
      { label: 'HARDWARE LINK', value: 'COM3 LIMS Serial Adapter' },
      { label: 'OFFLINE CACHE ENGINE', value: 'IndexedDB / SQLite Sync', color: 'var(--color-purple)' },
      { label: 'QUEUE DELAY', value: '0ms (Bypassed)', color: 'var(--color-neon-green)' }
    ]
  },
  {
    id: 'custom-erp',
    label: 'Custom ERPs',
    icon: <Users size={16} />,
    angle: 154.2,
    color: 'var(--color-neon-green)',
    title: 'Custom Enterprise Software',
    description: 'Hospital ERP scheduling flows, secure clinical databases, and automated billing registry systems.',
    stats: [
      { label: 'REGISTRY DATABASE', value: 'Multi-Zone Postgres / Neon' },
      { label: 'CONCURRENT LOADS', value: '45,000 req/s', color: 'var(--color-neon-green)' },
      { label: 'INVOICING PIPELINE', value: 'Active (Stripe Core)', color: 'var(--color-cyan)' }
    ]
  },
  {
    id: 'ai-pipelines',
    label: 'AI Pipelines',
    icon: <Sparkles size={16} />,
    angle: 205.6,
    color: 'var(--color-cyan)',
    title: 'Clinical AI Integration',
    description: 'Neural triage routing engines, diagnostics analysis pipelines, and predictive bed and stock optimization.',
    stats: [
      { label: 'INFERENCE GPU CORE', value: 'PyTorch CUDA Context' },
      { label: 'LLM THROUGHPUT', value: '142 tokens/sec', color: 'var(--color-cyan)' },
      { label: 'TRIAGE MODEL ACCURACY', value: '99.92%', color: 'var(--color-neon-green)' }
    ]
  },
  {
    id: 'hipaa',
    label: 'HIPAA Security',
    icon: <Shield size={16} />,
    angle: 257,
    color: 'var(--color-purple)',
    title: 'HIPAA Security Compliance',
    description: 'Bank-grade clinical encryption, fine-grained access policies, and audited security telemetry.',
    stats: [
      { label: 'ENCRYPTION ENGINE', value: 'AES-256-GCM / SSL Handshake' },
      { label: 'AUDIT LOG DEPLOYMENT', value: 'Enforced (HIPAA BAA)', color: 'var(--color-purple)' },
      { label: 'INTRUSION SHIELD', value: '0 Threats Detected', color: 'var(--color-neon-green)' }
    ]
  },
  {
    id: 'apis',
    label: 'Ecosystem APIs',
    icon: <BarChart3 size={16} />,
    angle: 308.4,
    color: 'var(--color-electric-blue)',
    title: 'Unified Ecosystem APIs',
    description: 'Secure socket connections, multi-point database endpoints, and reliable LIMS API integrations.',
    stats: [
      { label: 'GATEWAY PROTOCOL', value: 'tRPC / WebSocket Secure' },
      { label: 'COLD-START LATENCY', value: 'Bypassed', color: 'var(--color-cyan)' },
      { label: 'INTEGRATED ENDPOINTS', value: '24 Devices Connected', color: 'var(--color-neon-green)' }
    ]
  },
];

export default function Ecosystem() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Set initial active node to 'web' so a card displays immediately on load
  const [activeNode, setActiveNode] = useState<string>('web');
  const [isHovered, setIsHovered] = useState(false);
  
  const [rotateAngle, setRotateAngle] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Slowly rotate the entire orbiting field in the background
  useEffect(() => {
    let animId: number;
    const tick = () => {
      setRotateAngle((prev) => (prev + 0.05) % 360);
      animId = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(animId);
  }, []);

  // Drive automatic node loop cycle when user is not hovering/interacting
  useEffect(() => {
    if (isHovered) return;

    const interval = setInterval(() => {
      setActiveNode((prev) => {
        const currentIndex = nodes.findIndex((n) => n.id === prev);
        const nextIndex = (currentIndex + 1) % nodes.length;
        return nodes[nextIndex].id;
      });
    }, 3500); // Transition every 3.5 seconds

    return () => clearInterval(interval);
  }, [isHovered]);

  // 3D Tilt effect based on mouse hover
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setTilt({ x: x * 8, y: -y * 8 }); // Max 8 degrees tilt
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const radiusPercent = 40; // 40% of container size

  // Helper to calculate percentage coordinates relative to center (50%, 50%)
  const getNodeCoordinates = (nodeAngle: number) => {
    const totalAngle = ((nodeAngle + rotateAngle) * Math.PI) / 180;
    return {
      x: 50 + radiusPercent * Math.cos(totalAngle),
      y: 50 + radiusPercent * Math.sin(totalAngle),
    };
  };

  const hoveredNodeData = nodes.find((n) => n.id === activeNode);

  return (
    <section id="ecosystem" className={styles.ecosystemSection}>
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <div className={styles.sub}>THE INTEGRATED ARCHITECTURE</div>
          <h2 className={styles.mainTitle}>Unified Healthcare Software Ecosystem</h2>
        </div>

        <div 
          className={styles.interactiveArea}
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
        >
          {/* Left Side: 3D Orb Scene */}
          <motion.div
            ref={containerRef}
            className={styles.sceneContainer}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              rotateX: tilt.y,
              rotateY: tilt.x,
              transformStyle: 'preserve-3d',
            }}
          >
            <div className={styles.orbBoundary}>
              {/* Dynamic SVG Connections Overlay */}
              <svg className={styles.svgConnections} viewBox="0 0 100 100" width="100%" height="100%">
                <defs>
                  {/* Glowing line gradients */}
                  {nodes.map((n) => (
                    <linearGradient key={n.id} id={`grad-${n.id}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--color-purple)" stopOpacity="0.4" />
                      <stop offset="100%" stopColor={n.color} stopOpacity="1" />
                    </linearGradient>
                  ))}
                </defs>

                {/* Orbit path circle */}
                <circle cx="50%" cy="50%" r={`${radiusPercent}%`} fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="0.3" />

                {/* Outer Mesh Boundary: Connects adjacent nodes into a ring network */}
                {nodes.map((node, index) => {
                  const nextNode = nodes[(index + 1) % nodes.length];
                  const pos1 = getNodeCoordinates(node.angle);
                  const pos2 = getNodeCoordinates(nextNode.angle);
                  const isHighlighted = activeNode === node.id || activeNode === nextNode.id;
                  return (
                    <line
                      key={`mesh-${node.id}`}
                      x1={`${pos1.x}%`}
                      y1={`${pos1.y}%`}
                      x2={`${pos2.x}%`}
                      y2={`${pos2.y}%`}
                      stroke={isHighlighted ? 'rgba(0, 217, 255, 0.22)' : 'rgba(255, 255, 255, 0.02)'}
                      strokeWidth={isHighlighted ? 0.45 : 0.15}
                      strokeDasharray={isHighlighted ? '1,1' : 'none'}
                      className={isHighlighted ? styles.pulseMesh : ''}
                    />
                  );
                })}

                {/* Radial connection lines */}
                {nodes.map((node) => {
                  const pos = getNodeCoordinates(node.angle);
                  const isHighlighted = activeNode === node.id;
                  return (
                    <g key={node.id}>
                      <line
                        x1="50%"
                        y1="50%"
                        x2={`${pos.x}%`}
                        y2={`${pos.y}%`}
                        stroke={isHighlighted ? `url(#grad-${node.id})` : 'rgba(255, 255, 255, 0.05)'}
                        strokeWidth={isHighlighted ? 0.6 : 0.25}
                        strokeDasharray={isHighlighted ? '1.5,0.7' : 'none'}
                        className={isHighlighted ? styles.pulseStroke : ''}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* CENTRAL CORE PULSE */}
              <div className={styles.centralCore} data-cursor="CORE">
                <div className={styles.coreLogo}>
                  <div className={styles.coreRing3} />
                  <div className={styles.coreRing2} />
                  <div className={styles.coreRing1} />
                  <Shield size={24} className={styles.coreIcon} />
                  <svg className={styles.coreLogoSpinner} viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-cyan)" strokeWidth="2" strokeDasharray="6 14" />
                  </svg>
                </div>
                <div className={styles.coreText}>SHELFCURE DEV CORE</div>
              </div>

              {/* ORBITING NODES */}
              {nodes.map((node) => {
                const pos = getNodeCoordinates(node.angle);
                const isHighlighted = activeNode === node.id;
                return (
                  <div
                    key={node.id}
                    className={`${styles.orbitNode} ${isHighlighted ? styles.highlightedNode : ''}`}
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      borderColor: isHighlighted ? node.color : 'var(--color-glass-border)',
                      boxShadow: isHighlighted ? `0 0 15px ${node.color}` : 'none',
                    }}
                    onPointerEnter={() => {
                      setActiveNode(node.id);
                      setIsHovered(true);
                    }}
                  >
                    <div className={styles.nodeIconWrapper} style={{ color: node.color }}>
                      {node.icon}
                    </div>
                    <span className={styles.nodeLabel}>{node.label.toUpperCase()}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Side: Telemetry details card showing info on active node */}
          <div className={styles.telemetryContainer}>
            <AnimatePresence mode="wait">
              {hoveredNodeData && (
                <motion.div
                  key={hoveredNodeData.id}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.3 }}
                  className={`glass-panel ${styles.telemetryCard}`}
                >
                  <div className={styles.telemetryHeader} style={{ borderColor: hoveredNodeData.color }}>
                    <span className={styles.telemetryBadge} style={{ color: hoveredNodeData.color, background: `${hoveredNodeData.color}1a` }}>
                      NODE CONNECTED
                    </span>
                    <span className={styles.telemetryId}>{`SYS_${hoveredNodeData.id.toUpperCase()}_LOG`}</span>
                  </div>

                  <h3 className={styles.telemetryTitle}>{hoveredNodeData.title}</h3>
                  <p className={styles.telemetryDesc}>{hoveredNodeData.description}</p>
                  
                  {/* Dynamic SVG Oscilloscope Wave */}
                  <div className={styles.telemetryOscilloscope}>
                    <div className={styles.waveHeader}>
                      <span>LIVE INTEGRATION SIGNAL</span>
                      <span className={styles.pulseTextFast} style={{ color: hoveredNodeData.color }}>ACTIVE</span>
                    </div>
                    <svg width="100%" height="32" viewBox="0 0 200 32" style={{ overflow: 'visible' }}>
                      <path
                        d="M0,16 Q25,2 50,16 T100,16 T150,16 T200,16"
                        fill="none"
                        stroke={hoveredNodeData.color}
                        strokeWidth="1.5"
                        filter={`drop-shadow(0 0 3px ${hoveredNodeData.color})`}
                      >
                        <animate
                          attributeName="d"
                          dur="2s"
                          repeatCount="indefinite"
                          values="
                            M0,16 Q25,2 50,16 T100,16 T150,16 T200,16;
                            M0,16 Q25,30 50,16 T100,16 T150,16 T200,16;
                            M0,16 Q25,2 50,16 T100,16 T150,16 T200,16
                          "
                        />
                      </path>
                    </svg>
                  </div>

                  <div className={styles.telemetryStats}>
                    {hoveredNodeData.stats.map((st, i) => (
                      <div className={styles.telemetryStatRow} key={i}>
                        <span>{st.label}</span>
                        <strong style={{ color: st.color || '#ffffff' }}>{st.value}</strong>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}


