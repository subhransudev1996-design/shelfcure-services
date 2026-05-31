'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Network, MapPin, Activity, Server, Lock, Terminal, Compass } from 'lucide-react';
import styles from './FutureMap.module.css';

interface CityHub {
  id: string;
  code: string;
  name: string;
  x: number; // percentage X (0-100)
  y: number; // percentage Y (0-100)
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
    x: 42,
    y: 28,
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
    x: 26,
    y: 58,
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
    x: 78,
    y: 44,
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
    x: 48,
    y: 65,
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
    x: 43,
    y: 78,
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
    x: 52,
    y: 80,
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

// Ray-Casting algorithm for boundary outline mapping
function isPointInPolygon(pt: { x: number; y: number }, poly: { x: number; y: number }[]) {
  let isInside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y;
    const xj = poly[j].x, yj = poly[j].y;
    const intersect = ((yi > pt.y) !== (yj > pt.y))
        && (pt.x < (xj - xi) * (pt.y - yi) / (yj - yi) + xi);
    if (intersect) isInside = !isInside;
  }
  return isInside;
}

export default function FutureMap() {
  const [activeCity, setActiveCity] = useState<string | null>('delhi');
  const [isHovered, setIsHovered] = useState(false);
  const [leftTab, setLeftTab] = useState<'overview' | 'scanner' | 'security'>('overview');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [wavePhase, setWavePhase] = useState(0);

  // Crosshair coordinate states
  const [crosshair, setCrosshair] = useState({ x: 50, y: 50 });
  const [showCrosshair, setShowCrosshair] = useState(false);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Dynamic boundary polygon definition for India
  const indiaSilhouettePoints = useMemo(() => {
    const poly = [
      { x: 42, y: 6 }, { x: 35, y: 14 }, { x: 32, y: 24 }, { x: 18, y: 44 },
      { x: 23, y: 48 }, { x: 25, y: 58 }, { x: 32, y: 72 }, { x: 38, y: 86 },
      { x: 42, y: 92 }, { x: 48, y: 80 }, { x: 53, y: 68 }, { x: 62, y: 56 },
      { x: 68, y: 50 }, { x: 72, y: 46 }, { x: 80, y: 46 }, { x: 88, y: 28 },
      { x: 74, y: 28 }, { x: 60, y: 26 }, { x: 48, y: 22 }, { x: 44, y: 14 }
    ];

    const points = [];
    // Generate a dense, high-fidelity grid
    for (let x = 16; x <= 88; x += 2.8) {
      for (let y = 6; y <= 92; y += 2.8) {
        if (isPointInPolygon({ x, y }, poly)) {
          points.push({ x, y });
        }
      }
    }
    return points;
  }, []);

  const activeCityData = cities.find((c) => c.id === activeCity) || cities[0];

  // Connections are bidirectional (A lists B and B lists A); collapse them to a
  // single undirected edge so each trunk line/flow packet renders only once.
  const connectionEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: { city: CityHub; target: CityHub }[] = [];
    cities.forEach((city) => {
      city.connections.forEach((connId) => {
        const target = cities.find((c) => c.id === connId);
        if (!target) return;
        const key = [city.id, target.id].sort().join('-');
        if (seen.has(key)) return;
        seen.add(key);
        edges.push({ city, target });
      });
    });
    return edges;
  }, []);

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

  // Continuous live console logs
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

  // 3D Tilt calculation & Laser Crosshairs mapping
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const normX = (x / rect.width) - 0.5;
    const normY = (y / rect.height) - 0.5;

    setTilt({
      x: normX * 18,
      y: -normY * 18,
    });

    setCrosshair({
      x: Math.min(100, Math.max(0, (x / rect.width) * 100)),
      y: Math.min(100, Math.max(0, (y / rect.height) * 100)),
    });
    setShowCrosshair(true);
  };

  const handleMouseLeaveMap = () => {
    setTilt({ x: 0, y: 0 });
    setShowCrosshair(false);
    handleMouseLeave();
  };

  // Convert SVG coordinates to simulated Indian Latitude / Longitude
  const getLatLon = (x: number, y: number) => {
    const lat = 37 - (y / 100) * 29;
    const lon = 68 + (x / 100) * 29;
    return { lat: lat.toFixed(2), lon: lon.toFixed(2) };
  };

  // Generate dynamic waveform SVG path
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

  // Quadratic Bezier curve calculation
  const getBezierPath = (cityA: CityHub, cityB: CityHub) => {
    const xMid = (cityA.x + cityB.x) / 2;
    const yMid = (cityA.y + cityB.y) / 2;
    const dx = cityB.x - cityA.x;
    const dy = cityB.y - cityA.y;

    // Perpendicular curve offset factor
    const curvature = 0.12; 
    const xCtrl = xMid - dy * curvature;
    const yCtrl = yMid + dx * curvature;

    return `M ${cityA.x} ${cityA.y} Q ${xCtrl} ${yCtrl} ${cityB.x} ${cityB.y}`;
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
                    {/* Live Waveform Oscilloscope */}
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

          {/* Right Side: Redesigned Cyber-Radar Holographic Mesh Map */}
          <div className={styles.rightContent}>
            <div 
              className={styles.mapContainer}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeaveMap}
              style={{
                transform: `perspective(1200px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale3d(1.03, 1.03, 1.03)`,
                transition: isHovered || showCrosshair ? 'none' : 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
              }}
            >
              {/* Tactical Viewfinder Corner Brackets */}
              <div className={`${styles.cornerBracket} ${styles.cornerTL}`} />
              <div className={`${styles.cornerBracket} ${styles.cornerTR}`} />
              <div className={`${styles.cornerBracket} ${styles.cornerBL}`} />
              <div className={`${styles.cornerBracket} ${styles.cornerBR}`} />

              {/* HUD Header scale telemetry overlay */}
              <div className={styles.mapHudOverlay}>
                <div className={styles.hudScanMode}>
                  <span>MODE: TRACE_ROUTE</span>
                  <span className={styles.pulsingGlowDot} />
                </div>
                <span>SCALE: 1:12,500,000 KM</span>
              </div>

              {/* SVG Overlays: Coordinate grids, bezier paths, active packets, crosshairs */}
              <svg className={styles.mapSvg} viewBox="0 0 100 100" width="100%" height="100%">
                
                {/* 1. Tactical Latitude/Longitude Grid lines */}
                <g className={styles.mapGridLines}>
                  <line x1="20" y1="0" x2="20" y2="100" />
                  <line x1="40" y1="0" x2="40" y2="100" />
                  <line x1="60" y1="0" x2="60" y2="100" />
                  <line x1="80" y1="0" x2="80" y2="100" />
                  
                  <line x1="0" y1="20" x2="100" y2="20" />
                  <line x1="0" y1="40" x2="100" y2="40" />
                  <line x1="0" y1="60" x2="100" y2="60" />
                  <line x1="0" y1="80" x2="100" y2="80" />
                </g>

                {/* Grid axis labels */}
                <text x="1.5" y="21.5" className={styles.gridText}>32° N</text>
                <text x="1.5" y="41.5" className={styles.gridText}>24° N</text>
                <text x="1.5" y="61.5" className={styles.gridText}>16° N</text>
                <text x="1.5" y="81.5" className={styles.gridText}>8° N</text>
                
                <text x="21" y="98.5" className={styles.gridText}>74° E</text>
                <text x="41" y="98.5" className={styles.gridText}>80° E</text>
                <text x="61" y="98.5" className={styles.gridText}>86° E</text>
                <text x="81" y="98.5" className={styles.gridText}>92° E</text>

                {/* 2. Routing networks connection (Quadratic Bezier paths) */}
                {connectionEdges.map(({ city, target: targetCity }) => {
                    const isConnectionActive = activeCity === city.id || activeCity === targetCity.id;
                    const pathKey = `${city.id}-${targetCity.id}`;
                    const bezierPathString = getBezierPath(city, targetCity);

                    return (
                      <g key={pathKey}>
                        {/* Curved Mesh Trunk Line */}
                        <path
                          d={bezierPathString}
                          className={`${styles.mapConnectionPath} ${isConnectionActive ? styles.mapConnectionPathActive : ''}`}
                          style={{
                            stroke: isConnectionActive ? 'rgba(0, 217, 255, 0.45)' : 'rgba(255, 255, 255, 0.02)',
                          }}
                        />
                        
                        {/* Curved traveling dashed flow packets */}
                        <path
                          d={bezierPathString}
                          className={`${styles.mapConnectionFlow} ${isConnectionActive ? styles.mapConnectionFlowActive : ''}`}
                        />
                      </g>
                    );
                })}

                {/* 3. Real-time Cursor Coordinates crosshair tracking */}
                {showCrosshair && (
                  <g className={styles.crosshairGroup}>
                    {/* Vertical laser cursor */}
                    <line 
                      x1={crosshair.x} 
                      y1="0" 
                      x2={crosshair.x} 
                      y2="100" 
                      className={styles.laserLine}
                    />
                    {/* Horizontal laser cursor */}
                    <line 
                      x1="0" 
                      y1={crosshair.y} 
                      x2="100" 
                      y2={crosshair.y} 
                      className={styles.laserLine}
                    />
                    {/* Coordinate numeric float */}
                    <text 
                      x={crosshair.x + 2 > 70 ? crosshair.x - 22 : crosshair.x + 2} 
                      y={crosshair.y - 2 < 10 ? crosshair.y + 6 : crosshair.y - 2}
                      className={styles.laserText}
                    >
                      {getLatLon(crosshair.x, crosshair.y).lat}°N, {getLatLon(crosshair.x, crosshair.y).lon}°E
                    </text>
                  </g>
                )}
              </svg>

              {/* 4. High-Density Dot Matrix Silhouette of India */}
              <div className={styles.abstractSilhouette}>
                {indiaSilhouettePoints.map((pt, index) => {
                  // Calculate distance from active hub to trigger the radial ripple wave
                  const dist = activeCityData 
                    ? Math.sqrt(Math.pow(pt.x - activeCityData.x, 2) + Math.pow(pt.y - activeCityData.y, 2))
                    : 100;

                  return (
                    <span
                      key={index}
                      className={styles.mapDotParticle}
                      style={{ 
                        left: `${pt.x}%`, 
                        top: `${pt.y}%`,
                        '--distance': dist,
                      } as React.CSSProperties}
                    />
                  );
                })}
              </div>

              {/* 5. ACTIVE METRO CITY NODE TRIGGERS */}
              {cities.map((city) => {
                const isActive = activeCity === city.id;
                return (
                  <div
                    key={city.id}
                    className={`${styles.cityNode} ${isActive ? styles.cityNodeActive : ''}`}
                    style={{
                      left: `${city.x}%`,
                      top: `${city.y}%`,
                    }}
                    onMouseEnter={() => handleMouseEnter(city.id)}
                    onMouseLeave={handleMouseLeave}
                    data-cursor="HUB"
                  >
                    {/* Advanced split outer concentric rotating rings */}
                    <div className={styles.hudRingOuter} style={{ borderColor: city.color }} />
                    <div className={styles.hudRingInner} style={{ borderColor: city.color }} />
                    <div className={styles.nodeCore} style={{ backgroundColor: city.color }} />
                    
                    <span className={styles.cityNameLabel}>{city.name.split(' ')[0]}</span>
                    
                    {/* Floating coordinate bracket flag */}
                    {isActive && (
                      <span className={styles.nodeCoordinates} style={{ color: city.color }}>
                        {city.code} [{city.coordinates}]
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Telemetry info popup on node hover / auto-cycle */}
              <AnimatePresence>
                {activeCityData && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 15 }}
                    transition={{ duration: 0.2 }}
                    className={`glass-panel ${styles.cityInfoPopup}`}
                    style={{
                      left: `${activeCityData.x}%`,
                      top: `${activeCityData.y - 14}%`,
                      borderLeftColor: activeCityData.color,
                    }}
                  >
                    <div className={styles.popupHeader}>
                      <MapPin size={12} style={{ color: activeCityData.color }} />
                      <h4>{activeCityData.name.toUpperCase()}</h4>
                    </div>
                    <div className={styles.popupStats}>
                      <div className={styles.popupStatRow}>
                        <span>NODES</span>
                        <strong>{activeCityData.activeNodes}</strong>
                      </div>
                      <div className={styles.popupStatRow}>
                        <span>VOLUME</span>
                        <strong>{activeCityData.throughput}</strong>
                      </div>
                      <div className={styles.popupStatRow}>
                        <span>LATENCY</span>
                        <strong style={{ color: 'var(--color-neon-green)' }}>{activeCityData.latency}</strong>
                      </div>
                    </div>
                    <div className={styles.popupFooter} style={{ borderTopColor: 'rgba(255, 255, 255, 0.05)' }}>
                      <span>REGION: {activeCityData.region}</span>
                      <span style={{ color: activeCityData.color }}>LOAD: {activeCityData.load}%</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
