'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Activity, Cpu, Search, Plus, Terminal, RefreshCw, Send } from 'lucide-react';
import styles from './Preview.module.css';

type ActiveModule = 'pharmacy' | 'clinical' | 'supply';

export default function Preview() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('pharmacy');
  const [isInitialized, setIsInitialized] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    'SYS: Initializing ShelfCure custom database sync channels...',
    'DB: Synced 1,420 clinical database endpoints successfully.',
    'AI: Recalculating local patient triage routing queues...',
    'SYNC: Connection speed 1.8ms established with Medical Center 02.',
  ]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize/Boot simulation when section comes in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setTimeout(() => {
            setIsInitialized(true);
          }, 800);
        }
      },
      { threshold: 0.1 }
    );

    const currentRef = containerRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, []);

  // Live Terminal Log Generator simulating background ecosystem operations
  useEffect(() => {
    if (!isInitialized) return;

    const interval = setInterval(() => {
      const operations = [
        `INVENTORY: Auto-sync triggered for clinical record batch ${Math.floor(1000 + Math.random() * 9000)}_SYNC.`,
        'AI: Surge in respiratory admissions detected; allocating triage nodes.',
        'BILLING: Synchronized insurance claim ledger in 14ms.',
        'CLINIC: Token #149 IPD bed allocation synced.',
        'LIMS: Automated LIMS barcode match verified for Sample #9932.',
      ];
      const randomOp = operations[Math.floor(Math.random() * operations.length)];
      setTerminalLogs((prev) => [...prev.slice(-3), `SYS_${new Date().toLocaleTimeString()}: ${randomOp}`]);
    }, 4500);

    return () => clearInterval(interval);
  }, [isInitialized]);

  return (
    <section id="simulator" ref={containerRef} className={styles.previewSection}>
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <div className={styles.sub}>EXPERIENCE THE SYSTEM</div>
          <h2 className={styles.mainTitle}>Direct Operations Simulator</h2>
          <p className={styles.description}>
            Experience the real-time execution speeds of custom ShelfCure software codebases. Interact with tabs below to test different dashboard simulator modules.
          </p>
        </div>

        {/* Dashboard Frame (emerges from wireframe -> full glass panels) */}
        <div className={`${styles.dashboardWrapper} ${isInitialized ? styles.initialized : styles.wireframe}`}>

          {/* Wireframe Scanner Line (visible during boot) */}
          {!isInitialized && <div className={styles.wireframePulse} />}

          {/* Ambient depth glow drifting behind the panels */}
          <div className={styles.dashboardGlow} />

          {/* Sidebar */}
          <div className={styles.sidebar}>
            <div className={styles.logoBox}>
              <div className={styles.logoDot} />
              <span>SHELFCURE SERVICES</span>
            </div>

            <div className={styles.sidebarMenu}>
              {[
                { id: 'pharmacy', label: 'Web & Webapps', icon: <Database size={16} /> },
                { id: 'clinical', label: 'Mobile Apps', icon: <Activity size={16} /> },
                { id: 'supply', label: 'Custom AI Core', icon: <Cpu size={16} /> },
              ].map((mod) => (
                <button
                  key={mod.id}
                  className={`${styles.menuBtn} ${activeModule === mod.id ? styles.menuBtnActive : ''}`}
                  onClick={() => setActiveModule(mod.id as ActiveModule)}
                  data-cursor="SELECT"
                >
                  {activeModule === mod.id && (
                    <motion.div
                      layoutId="activeMenuPill"
                      className={styles.menuPill}
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className={styles.menuBtnContent}>
                    {mod.icon}
                    <span>{mod.label}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className={styles.sidebarFooter}>
              <div className={styles.connectionStatus}>
                <span className={styles.blinkGreen} />
                <span>SECURE NETWORK</span>
              </div>
            </div>
          </div>

          {/* Main Dashboard Display Panel */}
          <div className={styles.mainContent}>
            
            {/* Topbar */}
            <div className={styles.topbar}>
              <div className={styles.searchBar}>
                <Search size={14} className={styles.searchIcon} />
                <input type="text" placeholder="Search files, batches, patient tokens..." disabled />
              </div>
              <div className={styles.topbarActions}>
                <button className={styles.actionBtn}>
                  <Plus size={14} />
                  <span>New Action</span>
                </button>
              </div>
            </div>

            {/* Dashboard Workspace */}
            <div className={styles.workspace}>
              <AnimatePresence mode="wait">
                {activeModule === 'pharmacy' && (
                  <motion.div
                    key="pharmacy"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                    className={styles.workspaceGrid}
                  >
                    {/* Widget 1: Inventory Table */}
                    <div className={`glass-panel ${styles.widgetCard} ${styles.colSpan2}`}>
                      <div className={styles.widgetHeader}>
                        <span>LIVE DATABASE SYNC ENDPOINTS</span>
                        <span className={styles.widgetIndicator}>7 NODES SECURED</span>
                      </div>
                      
                      <div className={styles.tableList}>
                        <div className={styles.tableHead}>
                          <span>ENDPOINT URL</span>
                          <span>IDENTIFIER</span>
                          <span>LATENCY</span>
                          <span>STATUS</span>
                        </div>
                        {[
                          { name: 'NCR Triage Portal', batch: 'TRG-402', exp: '1.2 ms', status: 'ONLINE', color: 'var(--color-neon-green)' },
                          { name: 'Mumbai Pharmacy API', batch: 'PHM-092', exp: '2.4 ms', status: 'ONLINE', color: 'var(--color-neon-green)' },
                          { name: 'Lab Analyzer Connector', batch: 'LIMS-188', exp: '14.8 ms', status: 'LATENT', color: '#eab308' },
                          { name: 'Patient Telehealth App', batch: 'MOB-110', exp: '0.8 ms', status: 'ONLINE', color: 'var(--color-neon-green)' },
                        ].map((item, idx) => (
                          <div key={idx} className={styles.tableRow}>
                            <span className={styles.boldText}>{item.name}</span>
                            <span className={styles.monoText}>{item.batch}</span>
                            <span>{item.exp}</span>
                            <span style={{ color: item.color, fontWeight: 600 }}>{item.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Widget 2: GST Billing Chart */}
                    <div className={`glass-panel ${styles.widgetCard}`}>
                      <div className={styles.widgetHeader}>
                        <span>DAILY API TRANSACTION SYNC</span>
                        <span className={styles.greenText}>+12.4% TODAY</span>
                      </div>
                      <div className={styles.chartWrapper}>
                        {/* Custom SVG Line graph */}
                        <svg width="100%" height="110" viewBox="0 0 200 110">
                          <motion.path
                            d="M0,90 L30,80 L60,85 L90,45 L120,60 L150,20 L180,30 L200,10"
                            fill="none"
                            stroke="var(--color-cyan)"
                            strokeWidth="2.5"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 1.2, ease: 'easeInOut' }}
                          />
                          <motion.circle
                            cx="150" cy="20" r="3.5" fill="var(--color-neon-green)"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 1, duration: 0.3 }}
                          />
                          <motion.circle
                            cx="200" cy="10" r="3.5" fill="var(--color-cyan)"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 1.1, duration: 0.3 }}
                          />
                        </svg>
                      </div>
                      <div className={styles.chartLegend}>
                        <span>Avg sync: <strong>14ms / tx</strong></span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeModule === 'clinical' && (
                  <motion.div
                    key="clinical"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                    className={styles.workspaceGrid}
                  >
                    {/* Widget 1: Triage logs */}
                    <div className={`glass-panel ${styles.widgetCard} ${styles.colSpan2}`}>
                      <div className={styles.widgetHeader}>
                        <span>ACTIVE PATIENT TRIAGE COUNTERS</span>
                        <span className={styles.widgetIndicator}>FLOWING</span>
                      </div>
                      <div className={styles.triageList}>
                        {[
                          { id: '#129', dept: 'OPD (Consultant Cabin 4)', time: 'Waiting 2m', status: 'GREEN' },
                          { id: '#128', dept: 'Trauma Bay 02', time: 'Active Syncing', status: 'RED' },
                          { id: '#127', dept: 'Radiology Lab', time: 'Completed', status: 'BLUE' },
                        ].map((pt, idx) => (
                          <div key={idx} className={styles.triageRow}>
                            <span className={styles.monoText}>Token {pt.id}</span>
                            <span className={styles.boldText}>{pt.dept}</span>
                            <span>{pt.time}</span>
                            <span className={styles.statusBadge}>{pt.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Widget 2: Admissions Rate */}
                    <div className={`glass-panel ${styles.widgetCard}`}>
                      <div className={styles.widgetHeader}>
                        <span>TRIAGE INLET CAPACITY</span>
                        <span style={{ color: 'var(--color-purple)' }}>NORMAL</span>
                      </div>
                      <div className={styles.chartWrapper}>
                        <svg width="100%" height="110" viewBox="0 0 200 110">
                          {/* Animated bar charts */}
                          {[
                            { x: 20, h: 40, c: 'var(--color-cyan)' },
                            { x: 50, h: 60, c: 'var(--color-purple)' },
                            { x: 80, h: 85, c: 'var(--color-neon-green)' },
                            { x: 110, h: 50, c: 'var(--color-cyan)' },
                            { x: 140, h: 70, c: 'var(--color-purple)' },
                            { x: 170, h: 90, c: 'var(--color-neon-green)' },
                          ].map((bar, bIdx) => (
                            <motion.rect
                              key={bIdx}
                              x={bar.x}
                              width="16"
                              fill={bar.c}
                              rx="3"
                              initial={{ height: 0, y: 100 }}
                              animate={{ height: bar.h, y: 100 - bar.h }}
                              transition={{ duration: 0.6, delay: bIdx * 0.08, ease: 'easeOut' }}
                            />
                          ))}
                        </svg>
                      </div>
                      <div className={styles.chartLegend}>
                        <span>Dispatched to IPD: <strong>4.2m Avg</strong></span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeModule === 'supply' && (
                  <motion.div
                    key="supply"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                    className={styles.workspaceGrid}
                  >
                    {/* Widget 1: AI Prompt chat */}
                    <div className={`glass-panel ${styles.widgetCard} ${styles.colSpan2}`}>
                      <div className={styles.widgetHeader}>
                        <span>SHELFCURE AI CONSOLE</span>
                        <span className={styles.activeDotLabel}>AGENT ONLINE</span>
                      </div>
                      <div className={styles.chatArea}>
                        <div className={styles.chatBubbleAI}>
                          <strong>ShelfCure AI Agent:</strong>
                          <p>
                            Local triage data reports a 45% respiratory case surge in northern clinics. AI routing recommendation: prioritize nebulizer diagnostic queues.
                          </p>
                          <div className={styles.chatActionBox}>
                            <span>Recommendation: Optimize routing for 42 regional triage queues.</span>
                            <button className={styles.approveBtn}>APPROVE AI ROUTING</button>
                          </div>
                        </div>
                      </div>
                      <div className={styles.chatInput}>
                        <input type="text" placeholder="Ask AI to forecast stock or query metrics..." disabled />
                        <button className={styles.chatSendBtn}>
                          <Send size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Widget 2: Prediction accuracy */}
                    <div className={`glass-panel ${styles.widgetCard}`}>
                      <div className={styles.widgetHeader}>
                        <span>AI TRIAGE FORECASTING</span>
                        <span className={styles.greenText}>99.4% ACCURACY</span>
                      </div>
                      <div className={styles.chartWrapper}>
                        <div className={styles.radialGauge}>
                          <svg width="100" height="100" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="6" />
                            <motion.circle
                              cx="50"
                              cy="50"
                              r="40"
                              fill="none"
                              stroke="var(--color-neon-green)"
                              strokeWidth="6"
                              strokeDasharray="251.2"
                              strokeLinecap="round"
                              transform="rotate(-90 50 50)"
                              initial={{ strokeDashoffset: 251.2 }}
                              animate={{ strokeDashoffset: 15 }}
                              transition={{ duration: 1.4, ease: 'easeOut' }}
                            />
                            <text x="50" y="55" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="bold" fontFamily="var(--font-mono)">
                              94%
                            </text>
                          </svg>
                        </div>
                      </div>
                      <div className={styles.chartLegend}>
                        <span>Reduced patient wait times: <strong>-30%</strong></span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Console Panel (Live Telemetry Logs) */}
            <div className={styles.terminalPanel}>
              <div className={styles.terminalHeader}>
                <Terminal size={12} className={styles.terminalIcon} />
                <span>ECOSYSTEM SYSTEM OPERATIONAL DICTIONARY LOG</span>
                <RefreshCw size={12} className={styles.spinIcon} />
              </div>
              <div className={styles.terminalLogs}>
                {terminalLogs.map((log, index) => (
                  <div key={index} className={styles.logLine}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
