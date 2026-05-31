'use client';

import { useRef, useState, useEffect } from 'react';
import { 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw, 
  Layers, 
  ShieldAlert, 
  Cpu, 
  Lock, 
  Activity 
} from 'lucide-react';
import styles from './Comparison.module.css';

export default function Comparison() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Slider percentage state (0 to 100)
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isHovering, setIsHovering] = useState(false);
  const [activeTab, setActiveTab] = useState<'customCode' | 'secureApis' | 'activeSync'>('customCode');
  
  // Parallax background grid offset
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });

  // Live Python AI logs state
  const [logs, setLogs] = useState<string[]>([]);

  // Initialize logs on client mount asynchronously to avoid cascading renders
  useEffect(() => {
    const timeStr = new Date().toLocaleTimeString();
    const timer = setTimeout(() => {
      setLogs([
        `[${timeStr}] [SYS] Initializing local Python AI inference engine...`,
        `[${timeStr}] [SYS] PyTorch CUDA cores initialized: 12GB VRAM mapped.`,
        `[${timeStr}] [SYS] LIMS hardware adapter COM3 linked at 115200 baud.`,
        `[${timeStr}] [SYS] Secure HIPAA compliant sandbox container active.`
      ]);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Simulate rolling Python AI and LLM database logs
  useEffect(() => {
    if (activeTab !== 'activeSync') return;

    const logsPool = [
      '[SYNC] Synced Patient ID #9482 electronic health chart -> 2.1ms',
      '[AI-LLM] Model inference: clinical summarization payload generated (145 tokens/sec)',
      '[PYTHON] Running telemetry trend scan on laboratory blood counter outputs',
      '[API] POST /api/v2/prescriptions -> Status 200 OK (0.8ms latency)',
      '[PACS] Synced DICOM scan frame #1049 (Chest X-Ray) to AWS S3 Glacier Vault',
      '[AI-LLM] Prompt engineering tokens cached: 84,291 tokens bypass latency',
      '[SECURITY] Decrypting incoming secure mobile app patient log request... VERIFIED',
      '[SYS] Local backup node successfully synchronized with multi-zone Postgres DB',
      '[PYTHON] Deep learning classifier returned: anomaly index 0.02% (normal)',
      '[LIMS] Hardware telemetry pull complete. COM1 analyzer status: IDLE'
    ];

    const interval = setInterval(() => {
      setLogs((prev) => {
        const next = [...prev];
        const nextLog = logsPool[Math.floor(Math.random() * logsPool.length)];
        const timeStr = new Date().toLocaleTimeString();
        next.push(`[${timeStr}] ${nextLog}`);
        if (next.length > 5) {
          next.shift(); // Keep logs clean and readable within the box
        }
        return next;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [activeTab]);

  // Drive smooth auto-sweep laser animation when not hovering/touching
  useEffect(() => {
    if (isHovering) return;
    
    let animationFrameId: number;
    const startTime = performance.now();
    
    const animate = (time: number) => {
      // Oscillate position back and forth between 22% and 78% over an 8s cycle
      const duration = 8000;
      const progress = ((time - startTime) % duration) / duration;
      const position = 50 + Math.sin(progress * Math.PI * 2) * 28;
      setSliderPosition(position);
      
      // Auto-scan creates micro-parallax movements
      const autoOffsetX = Math.sin(progress * Math.PI * 2) * 5;
      const autoOffsetY = Math.cos(progress * Math.PI * 2) * 5;
      setParallaxOffset({ x: autoOffsetX, y: autoOffsetY });
      
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isHovering]);

  // Pointer position listeners (Pointer events cover both mouse and touch input smoothly)
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);

    // Apply interactive parallax offsets
    const offsetX = (x / rect.width - 0.5) * 16;
    const offsetY = (y / rect.height - 0.5) * 16;
    setParallaxOffset({ x: offsetX, y: offsetY });
    setIsHovering(true);
  };

  return (
    <section className={styles.comparisonSection} data-cursor="SLIDE">
      <div className={styles.wrapper}>
        <div className={styles.sectionHeader}>
          <div className={styles.sub}>THE EVOLUTIONARY GAP</div>
          <h2 className={styles.mainTitle}>Why Modern Healthcare Networks Migrate</h2>
          <p className={styles.description}>
            Generic website templates are slow and insecure. ShelfCure engineers custom, high-speed, and secure software architectures tailored to clinical demands, powered by Python AI, Language Models (LMs), and LLMs.
          </p>
        </div>

        {/* Interactive Comparison Slider Container */}
        <div
          ref={containerRef}
          className={styles.sliderContainer}
          onPointerMove={handlePointerMove}
          onPointerEnter={() => setIsHovering(true)}
          onPointerLeave={() => setIsHovering(false)}
        >
          {/* UNDERNEATH LAYER: Traditional Software (Dull Grey CRT-glitched Mockup) */}
          <div className={`${styles.layer} ${styles.legacyLayer}`}>
            <div className={styles.legacyScanlines} />
            <div className={styles.hudBracketsLegacy} />
            <div className={styles.windowMockup}>
              <div className={styles.mockupHeaderLegacy}>
                <div className={styles.legacyDots}>
                  <span /><span /><span />
                </div>
                <span>OutdatedTemplate.html (NOT RESPONDING - MEMORY EXHAUSTED)</span>
                <ShieldAlert size={14} className={styles.legacyIcon} />
              </div>
              
              <div className={styles.mockupBody}>
                <div className={styles.legacySidebar}>
                  <div className={styles.legacyItemActive}>WordPress Theme</div>
                  <div className={styles.legacyItem}>Slow Page Builders</div>
                  <div className={styles.legacyItem}>Plugins (34 Alert)</div>
                </div>
                
                <div className={styles.legacyContent}>
                  <div className={styles.legacyAlertBox}>
                    <AlertCircle size={16} />
                    <span>SECURITY WARNING: Deprecated dependencies. SQL Injection vulnerability.</span>
                  </div>
                  
                  <div className={styles.legacyGrid}>
                    <div className={styles.legacyCard}>
                      <span>SITE LOAD TIME</span>
                      <h3>12.8 Seconds</h3>
                    </div>
                    <div className={styles.legacyCard}>
                      <span>HIPAA SECURITY</span>
                      <h3>No SSL / Unsafe</h3>
                    </div>
                  </div>

                  <div className={styles.legacyTable}>
                    <div className={styles.tableRowHeader}>
                      <span>Core Asset</span>
                      <span>Page Speed</span>
                      <span>Status</span>
                    </div>
                    <div className={styles.tableRow}>
                      <span>Patient Form Checkout</span>
                      <span>8.5s Latency</span>
                      <span style={{ color: '#ef4444', fontWeight: 600 }}>FAIL</span>
                    </div>
                    <div className={styles.tableRow}>
                      <span>LIMS Laboratory Sync</span>
                      <span>12.4s Delay</span>
                      <span style={{ color: '#eab308', fontWeight: 600 }}>UNSTABLE</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* OVERLAY LAYER: ShelfCure System (Neon Cyber Navy - Vite + Next.js + Python AI) */}
          <div
            className={`${styles.layer} ${styles.shelfcureLayer}`}
            style={{ 
              clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
              backgroundPosition: `${50 + parallaxOffset.x}% ${50 + parallaxOffset.y}%`
            }}
          >
            <div className={styles.hudBrackets} />
            <div className={styles.windowMockup}>
              <div className={styles.mockupHeaderShelfcure}>
                <div className={styles.glowIndicator}>
                  <span className={styles.activeDot} />
                  SHELFCURE CUSTOM WORKFLOW CORE V2.4 [INTELLIGENT NETWORK]
                </div>
                <div className={styles.headerStats}>
                  <span>SPEED: <strong>3ms</strong></span>
                  <span>HIPAA: <strong>SECURED</strong></span>
                </div>
              </div>

              <div className={styles.mockupBody}>
                {/* INTERACTIVE SIDEBAR TABS */}
                <div className={styles.shelfcureSidebar}>
                  <button
                    className={activeTab === 'customCode' ? styles.scItemActive : styles.scItem}
                    onClick={() => setActiveTab('customCode')}
                  >
                    <span className={`${styles.tabLed} ${activeTab === 'customCode' ? styles.ledCyan : ''}`} />
                    <Cpu size={14} />
                    Custom Code
                  </button>
                  <button
                    className={activeTab === 'secureApis' ? styles.scItemActive : styles.scItem}
                    onClick={() => setActiveTab('secureApis')}
                  >
                    <span className={`${styles.tabLed} ${activeTab === 'secureApis' ? styles.ledGreen : ''}`} />
                    <Layers size={14} />
                    Secure APIs
                  </button>
                  <button
                    className={activeTab === 'activeSync' ? styles.scItemActive : styles.scItem}
                    onClick={() => setActiveTab('activeSync')}
                  >
                    <span className={`${styles.tabLed} ${activeTab === 'activeSync' ? styles.ledPurple : ''}`} />
                    <RefreshCw size={14} className={activeTab === 'activeSync' ? styles.spinIcon : ''} />
                    Active Sync
                  </button>
                </div>

                {/* TAB CONTENT A: Custom Code & Telemetry Speed Graph */}
                {activeTab === 'customCode' && (
                  <div className={styles.shelfcureContent}>
                    <div className={styles.shelfcureNotification}>
                      <CheckCircle2 size={16} style={{ color: 'var(--color-neon-green)' }} />
                      <span>SYSTEM DISPATCH: Custom web and mobile app database syncing loops operational.</span>
                    </div>

                    <div className={styles.shelfcureGrid}>
                      <div className={`glass-panel ${styles.scCard}`}>
                        <div className={styles.scCardGlow} />
                        <span>CLIENT RESPONSE TIME</span>
                        <h3 style={{ color: 'var(--color-neon-green)' }}>3ms Latency</h3>
                      </div>
                      <div className={`glass-panel ${styles.scCard}`}>
                        <div className={styles.scCardGlow} />
                        <span>SECURE ARCHITECTURE</span>
                        <h3 style={{ color: 'var(--color-cyan)' }}>Vite + Next.js + Python + C++</h3>
                      </div>
                    </div>

                    <div className={styles.shelfcureVisualizer}>
                      <div className={styles.visualHeader}>
                        <span>NETWORK SPEED INFERENCE</span>
                        <span className={styles.greenText}>99.98% SPEED RATE</span>
                      </div>
                      {/* SVG Line Graph with Traveling Pulse Dot */}
                      <div className={styles.graphContainer}>
                        <svg width="100%" height="80" viewBox="0 0 400 80" style={{ overflow: 'visible' }}>
                          <path
                            id="speed-graph-path"
                            d="M0,70 Q40,30 80,50 T160,20 T240,60 T320,15 T400,30"
                            fill="none"
                            stroke="var(--color-cyan)"
                            strokeWidth="3"
                            filter="drop-shadow(0 0 6px var(--color-cyan))"
                          />
                          <path
                            d="M0,70 Q40,30 80,50 T160,20 T240,60 T320,15 T400,30 L400,80 L0,80 Z"
                            fill="url(#scGraphGrad)"
                            stroke="none"
                          />
                          <circle r="5" fill="var(--color-neon-green)" filter="drop-shadow(0 0 5px var(--color-neon-green))">
                            <animateMotion dur="4s" repeatCount="indefinite">
                              <mpath href="#speed-graph-path" />
                            </animateMotion>
                          </circle>
                          <defs>
                            <linearGradient id="scGraphGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="var(--color-cyan)" stopOpacity="0.2" />
                              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT B: Secure APIs & Endpoint Ping Telemetry + SVG Topology */}
                {activeTab === 'secureApis' && (
                  <div className={styles.shelfcureContent}>
                    <div className={styles.shelfcureNotification}>
                      <Lock size={16} style={{ color: 'var(--color-cyan)' }} />
                      <span>GATEWAY STATUS: TLS 1.3 encryption verified. API authorization checks enforced.</span>
                    </div>

                    <div className={styles.shelfcureGrid}>
                      <div className={`glass-panel ${styles.scCard}`}>
                        <div className={styles.scCardGlow} />
                        <span>HIPAA COMPLIANCE</span>
                        <h3 style={{ color: 'var(--color-cyan)' }}>100% SECURED</h3>
                      </div>
                      <div className={`glass-panel ${styles.scCard}`}>
                        <div className={styles.scCardGlow} />
                        <span>INTRUSION THREATS</span>
                        <h3 style={{ color: 'var(--color-neon-green)' }}>0 DETECTED</h3>
                      </div>
                    </div>

                    {/* Stacking Network Pipeline Topology Map & API Validation Table */}
                    <div className={styles.shelfcureVisualizer}>
                      <div className={styles.visualHeader}>
                        <span>PIPELINE ROUTING TOPOLOGY</span>
                        <span className={styles.greenText}>SECURE TRANSMISSION</span>
                      </div>
                      
                      <div className={styles.topologyContainer}>
                        <svg width="100%" height="64" viewBox="0 0 360 64" style={{ overflow: 'visible' }}>
                          <path id="lims-to-gateway" d="M40,32 H160" fill="none" stroke="rgba(0, 217, 255, 0.25)" strokeWidth="1.5" strokeDasharray="3 3" />
                          <path id="gateway-to-db" d="M200,32 H320" fill="none" stroke="rgba(0, 255, 178, 0.25)" strokeWidth="1.5" strokeDasharray="3 3" />
                          
                          <circle r="3.5" fill="var(--color-cyan)" filter="drop-shadow(0 0 3px var(--color-cyan))">
                            <animateMotion dur="2.5s" repeatCount="indefinite">
                              <mpath href="#lims-to-gateway" />
                            </animateMotion>
                          </circle>
                          <circle r="3.5" fill="var(--color-neon-green)" filter="drop-shadow(0 0 3px var(--color-neon-green))">
                            <animateMotion dur="2s" repeatCount="indefinite">
                              <mpath href="#gateway-to-db" />
                            </animateMotion>
                          </circle>

                          <circle cx="40" cy="32" r="14" fill="rgba(8, 17, 32, 0.9)" stroke="var(--color-cyan)" strokeWidth="1.5" />
                          <text x="40" y="35" textAnchor="middle" fill="var(--color-cyan)" fontSize="7" fontWeight="bold" fontFamily="var(--font-mono)">LIMS</text>
                          
                          <circle cx="180" cy="32" r="17" fill="rgba(8, 17, 32, 0.9)" stroke="var(--color-neon-green)" strokeWidth="1.5" filter="drop-shadow(0 0 4px var(--color-neon-green))" />
                          <text x="180" y="35" textAnchor="middle" fill="var(--color-neon-green)" fontSize="7" fontWeight="bold" fontFamily="var(--font-mono)">AI CORE</text>
                          
                          <circle cx="320" cy="32" r="14" fill="rgba(8, 17, 32, 0.9)" stroke="var(--color-purple)" strokeWidth="1.5" />
                          <text x="320" y="35" textAnchor="middle" fill="var(--color-purple)" fontSize="7" fontWeight="bold" fontFamily="var(--font-mono)">DB</text>
                        </svg>
                      </div>

                      <div className={styles.apiTable}>
                        <div className={styles.apiRow}>
                          <span className={styles.apiMethod}>GET</span>
                          <span className={styles.apiPath}>/api/v1/patient/records</span>
                          <span className={styles.apiTime}>1.8ms</span>
                          <span className={styles.apiStatus}>200 OK</span>
                        </div>
                        <div className={styles.apiRow}>
                          <span className={styles.apiMethod}>POST</span>
                          <span className={styles.apiPath}>/api/v1/clinical/triage</span>
                          <span className={styles.apiTime}>2.4ms</span>
                          <span className={styles.apiStatus}>200 OK</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT C: Active Sync & Live Python/AI Logs Terminal */}
                {activeTab === 'activeSync' && (
                  <div className={styles.shelfcureContent}>
                    <div className={styles.shelfcureNotification}>
                      <Activity size={16} style={{ color: 'var(--color-purple)' }} />
                      <span>PIPELINE CORE: Python AI inference models and database logs syncing actively.</span>
                    </div>

                    <div className={styles.shelfcureGrid}>
                      <div className={`glass-panel ${styles.scCard}`}>
                        <div className={styles.scCardGlow} />
                        <span>AI INFERENCE ENGINE</span>
                        <h3 style={{ color: 'var(--color-purple)' }}>Python + PyTorch + LLMs</h3>
                      </div>
                      <div className={`glass-panel ${styles.scCard}`}>
                        <div className={styles.scCardGlow} />
                        <span>SYNC THROUGHPUT</span>
                        <h3 style={{ color: 'var(--color-cyan)' }}>142 tok/s</h3>
                      </div>
                    </div>

                    <div className={styles.shelfcureVisualizer}>
                      <div className={styles.visualHeader}>
                        <span>LIVE CLINICAL SYSTEM BACK-LOGS</span>
                        <span className={styles.purpleText}>STREAMING PIPELINE</span>
                      </div>
                      <div className={styles.terminalContainer}>
                        <div className={styles.terminalHeader}>
                          <span className={styles.termDot} />
                          <span className={styles.termDot} />
                          <span className={styles.termDot} />
                          <span className={styles.terminalTitle}>bash - python-ai-inference-logs.sh</span>
                        </div>
                        <div className={styles.terminalBody}>
                          {logs.map((log, index) => (
                            <div key={index} className={styles.terminalLine}>
                              {log}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* SLIDER BAR / DIVIDER */}
          <div
            className={styles.sliderBar}
            style={{ left: `${sliderPosition}%` }}
          >
            <div className={styles.sliderHandle}>
              <div className={styles.handleOuterRing} />
              <div className={styles.handleArrowLeft}>◀</div>
              <div className={styles.handleLine} />
              <div className={styles.handleArrowRight}>▶</div>
              <div className={styles.handleCoordinates}>
                SYS_SCAN: {sliderPosition.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

