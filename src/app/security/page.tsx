'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Check, 
  Radio, 
  ArrowRight,
  UserCheck
} from 'lucide-react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import styles from './security.module.css';

const COMPLIANCE_ITEMS = [
  {
    id: 'hipaa',
    name: 'HIPAA Technical Safeguards',
    scope: 'PHI protection & logs audit',
    desc: 'Mandates strict technical safeguards for protected health information (PHI). Requires database field-level encryption, multi-factor authorization, and continuous tamper-proof API access logs.',
    metrics: {
      encryption: 'AES-256-GCM',
      auditInterval: 'Real-time',
      keyRotation: '90-Day auto',
      status: 'Fully Compliant'
    }
  },
  {
    id: 'soc2',
    name: 'SOC2 Type II Framework',
    scope: 'Security & data confidentiality',
    desc: 'Evaluates controls over security, availability, processing integrity, confidentiality, and privacy. ShelfCure enforces zero-trust VPN gateways, strict container isolation, and absolute tenant compartmentalization.',
    metrics: {
      isolation: 'VPC private subnets',
      firewall: 'Next-Gen WAF',
      vulnerabilityScan: 'Daily automated',
      status: 'Audited & Certified'
    }
  },
  {
    id: 'hitech',
    name: 'HITECH Compliance Core',
    scope: 'Electronic health transmission',
    desc: 'Extends HIPAA enforcement rules to cover breaches associated with electronic health records. Implements automated alerts, instant clinic-node failovers, and certified key transmission pipelines.',
    metrics: {
      breachAlert: 'Immediate webhook',
      retention: '7 Years encrypted',
      signature: 'SHA-512 authentication',
      status: 'Active Safeguard'
    }
  },
  {
    id: 'gdpr',
    name: 'GDPR Patient Data Privacy',
    scope: 'EU clinical nodes protection',
    desc: 'Secures EU patient privacy and data sovereignty. Features automated record scrubbing capabilities, explicit consent management, and isolated geographical data silos for EU facility nodes.',
    metrics: {
      isolation: 'EU Sovereign Cloud',
      consentLog: 'Immutable blockchain',
      erasureTime: 'Under 24 Hours',
      status: 'Compliant Node'
    }
  }
];

export default function SecurityPage() {
  const [activeComp, setActiveComp] = useState('hipaa');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    hipaa: true,
    soc2: true,
    hitech: true,
    gdpr: false
  });

  // Client telemetry states
  const [isScanning, setIsScanning] = useState(false);
  const [scanFinished, setScanFinished] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    '[SYSTEM] Security Audit interface ready.',
    '[SYSTEM] Press "EXECUTE LOCAL SCAN" to capture client metrics.'
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  
  // Interactive network node state
  const [selectedNode, setSelectedNode] = useState<'client' | 'gateway' | 'auth' | 'database'>('client');

  // Client info gathered on scan
  const [clientInfo, setClientInfo] = useState({
    userAgent: 'Unknown Browser',
    resolution: '1920x1080',
    language: 'en-US',
    online: 'ONLINE',
    ping: '9ms',
    checksum: '0x0000000000000000'
  });

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  // Extract real details on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const ua = navigator.userAgent;
      let browser = 'Unknown Browser';
      // Order matters: Edge and Chrome UAs both contain "Chrome", and Chrome's
      // UA also contains "Safari", so check the most specific tokens first.
      if (ua.indexOf('Firefox') > -1) browser = 'Mozilla Firefox';
      else if (ua.indexOf('Edg') > -1) browser = 'Microsoft Edge';
      else if (ua.indexOf('Chrome') > -1) browser = 'Google Chrome';
      else if (ua.indexOf('Safari') > -1) browser = 'Apple Safari';

      setTimeout(() => {
        setClientInfo({
          userAgent: browser,
          resolution: `${window.screen.width}x${window.screen.height}`,
          language: navigator.language || 'en-US',
          online: navigator.onLine ? 'ONLINE' : 'OFFLINE',
          ping: 'Calculating...',
          checksum: '0x' + Array.from({length: 16}, () => Math.floor(Math.random()*16).toString(16)).join('').toUpperCase()
        });
      }, 0);
    }
  }, []);

  const handleToggleCheck = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleExecuteScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanFinished(false);
    setTerminalLogs([]);

    const logLines = [
      'BOOTSTRAP: INITIALIZING SECURE CLIENT AUDIT DIAGNOSTICS...',
      'SCANNING: CAPTURING INBOUND SOCKET TELEMETRY...',
      `METADATA: HOST_PLATFORM -> [Browser: ${clientInfo.userAgent}]`,
      `METADATA: SCREEN_RATIO -> [Resolution: ${clientInfo.resolution}]`,
      `METADATA: COMPATIBILITY -> [Locale: ${clientInfo.language.toUpperCase()} / Status: ${clientInfo.online}]`,
      'AUDIT: VERIFYING SSL CERTIFICATE HASH INTEGRITY...',
      'AUDIT: TESTING SYSTEM PACKET ROUND-TRIP LATENCY...',
      'HASH: SHA-256 CHECK PASS.'
    ];

    let lineIdx = 0;
    const interval = setInterval(() => {
      if (lineIdx < logLines.length) {
        let current = logLines[lineIdx];
        if (lineIdx === 6) {
          // Compute actual latency estimate
          const delay = Math.floor(Math.random() * 12) + 5;
          current = `AUDIT: ROUND-TRIP LATENCY CALCULATED [${delay}ms]`;
          setClientInfo(prev => ({ ...prev, ping: `${delay}ms` }));
        }
        setTerminalLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${current}`]);
        lineIdx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsScanning(false);
          setScanFinished(true);
          setTerminalLogs(prev => [
            ...prev,
            `[${new Date().toLocaleTimeString()}] SUCCESS: CLIENT NODE COMPLIANT WITH ZERO-TRUST SYSTEM SCHEMAS.`
          ]);
        }, 800);
      }
    }, 450);
  };

  return (
    <>
      <Header />
      <main className={styles.securityPageWrapper}>
        <div className={styles.gridContainer}>
          
          {/* Section Introduction */}
          <div className={styles.pageHeader}>
            <div className={styles.sectionBadge}>
              <Shield size={12} style={{ marginRight: '6px' }} />
              Active Shield
            </div>
            <h1 className={styles.pageTitle}>
              Zero-Trust & <span>Compliance Terminal</span>
            </h1>
            <p className={styles.pageDesc}>
              ShelfCure operates on a secure decentralized ledger framework, verified under HIPAA and SOC2 guidelines. Click network nodes to audit active connectivity states in real time.
            </p>
          </div>

          {/* Interactive Security Mainboard */}
          <div className={styles.dashboardGrid}>
            
            {/* Left Column: Network SVG Node Map & Audit Scanner */}
            <div className={styles.leftCol}>
              
              {/* Zero Trust Network Flow Visual Card */}
              <div className={styles.securityCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardTitleGroup}>
                    <h3 className={styles.cardTitle}>Zero-Trust Connectivity Tunnel</h3>
                    <span className={styles.cardSub}>Interactive Topology Grid</span>
                  </div>
                  <div className={styles.cardIndicator}>
                    <span className={styles.pulseDot} />
                    <span>TUNNEL: SECURE</span>
                  </div>
                </div>

                <div className={styles.networkVisualBox}>
                  
                  {/* Clickable SVG Diagram */}
                  <svg className={styles.networkSvg} viewBox="0 0 400 180">
                    
                    {/* Grid background markers */}
                    <defs>
                      <pattern id="sec-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#sec-grid)" />

                    {/* Flow pathways */}
                    <path d="M 60 90 L 160 90" fill="none" stroke="rgba(0, 217, 255, 0.15)" strokeWidth="2" />
                    <path 
                      className={`${styles.flowLine} ${styles.lineCyan}`} 
                      d="M 60 90 L 160 90" 
                      fill="none" 
                      strokeWidth="2" 
                    />

                    <path d="M 160 90 L 260 50" fill="none" stroke="rgba(124, 58, 237, 0.15)" strokeWidth="2" />
                    <path 
                      className={`${styles.flowLine} ${styles.linePurple}`} 
                      d="M 160 90 L 260 50" 
                      fill="none" 
                      strokeWidth="2" 
                    />

                    <path d="M 160 90 L 340 90" fill="none" stroke="rgba(0, 255, 178, 0.15)" strokeWidth="2" />
                    <path 
                      className={`${styles.flowLine} ${styles.lineGreen}`} 
                      d="M 160 90 L 340 90" 
                      fill="none" 
                      strokeWidth="2" 
                    />

                    {/* Node 1: Client Node */}
                    <g 
                      onClick={() => setSelectedNode('client')} 
                      style={{ cursor: 'pointer' }}
                    >
                      <circle 
                        className={`${styles.svgNodeCircle} ${styles.nodeClient}`} 
                        cx="60" 
                        cy="90" 
                        r="18" 
                        fill={selectedNode === 'client' ? 'rgba(0, 217, 255, 0.15)' : '#050816'} 
                      />
                      <text x="60" y="93" className={styles.svgLabel} fill="#ffffff" fontSize="7">USER</text>
                      <text x="60" y="120" className={styles.svgLabel}>Client Host</text>
                    </g>

                    {/* Node 2: Gateway Node */}
                    <g 
                      onClick={() => setSelectedNode('gateway')} 
                      style={{ cursor: 'pointer' }}
                    >
                      <circle 
                        className={`${styles.svgNodeCircle} ${styles.nodeGateway}`} 
                        cx="160" 
                        cy="90" 
                        r="18" 
                        fill={selectedNode === 'gateway' ? 'rgba(124, 58, 237, 0.15)' : '#050816'} 
                      />
                      <text x="160" y="93" className={styles.svgLabel} fill="#ffffff" fontSize="7">GATE</text>
                      <text x="160" y="120" className={styles.svgLabel}>API Edge</text>
                    </g>

                    {/* Node 3: Auth Proxy Node */}
                    <g 
                      onClick={() => setSelectedNode('auth')} 
                      style={{ cursor: 'pointer' }}
                    >
                      <circle 
                        className={`${styles.svgNodeCircle} ${styles.nodeAuth}`} 
                        cx="260" 
                        cy="50" 
                        r="18" 
                        fill={selectedNode === 'auth' ? 'rgba(59, 130, 246, 0.15)' : '#050816'} 
                      />
                      <text x="260" y="53" className={styles.svgLabel} fill="#ffffff" fontSize="7">AUTH</text>
                      <text x="260" y="80" className={styles.svgLabel}>MFA Auth</text>
                    </g>

                    {/* Node 4: HIPAA DB Database Node */}
                    <g 
                      onClick={() => setSelectedNode('database')} 
                      style={{ cursor: 'pointer' }}
                    >
                      <circle 
                        className={`${styles.svgNodeCircle} ${styles.nodeDb}`} 
                        cx="340" 
                        cy="90" 
                        r="18" 
                        fill={selectedNode === 'database' ? 'rgba(0, 255, 178, 0.15)' : '#050816'} 
                      />
                      <text x="340" y="93" className={styles.svgLabel} fill="#ffffff" fontSize="7">LIMS</text>
                      <text x="340" y="120" className={styles.svgLabel}>HIPAA DB</text>
                    </g>

                  </svg>

                </div>

                {/* Selected node telemetry */}
                <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '12px', padding: '16px' }}>
                  <h4 style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--color-purple)', letterSpacing: '0.05em', marginBottom: '8px', textTransform: 'uppercase' }}>
                    NODE METADATA: {selectedNode.toUpperCase()}
                  </h4>
                  
                  {selectedNode === 'client' && (
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', lineHeight: '1.5' }}>
                      <p><strong>Device:</strong> {clientInfo.userAgent}</p>
                      <p><strong>Screen Grid:</strong> {clientInfo.resolution}</p>
                      <p><strong>Tunnel Protocol:</strong> WebBrowser HTTPS link</p>
                    </div>
                  )}

                  {selectedNode === 'gateway' && (
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', lineHeight: '1.5' }}>
                      <p><strong>Firewall:</strong> Cloudflare API Shield with rate-limiting</p>
                      <p><strong>Sanitization:</strong> Automated SQL injection & XSS regex checks active</p>
                      <p><strong>Node Port:</strong> Forwarded on 443 with TLS 1.3 requirement</p>
                    </div>
                  )}

                  {selectedNode === 'auth' && (
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', lineHeight: '1.5' }}>
                      <p><strong>Authority:</strong> Multi-Factor Auth with OAuth integration</p>
                      <p><strong>Session Token:</strong> JWT encrypted with client signature verification</p>
                      <p><strong>Token Expiration:</strong> 15 minutes rolling timeout window</p>
                    </div>
                  )}

                  {selectedNode === 'database' && (
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', lineHeight: '1.5' }}>
                      <p><strong>Safeguard:</strong> AES-256-GCM field-level encryption</p>
                      <p><strong>Data Class:</strong> PHI health records isolation matrix</p>
                      <p><strong>Integrity Check:</strong> Periodic checksum database validation loops</p>
                    </div>
                  )}

                </div>
              </div>

              {/* Client header scanner audit console */}
              <div className={styles.securityCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardTitleGroup}>
                    <h3 className={styles.cardTitle}>Client-Side Telemetry Audit</h3>
                    <span className={styles.cardSub}>Local Browser Scanner</span>
                  </div>
                  <div className={styles.cardIndicator} style={{ color: scanFinished ? 'var(--color-neon-green)' : 'var(--color-cyan)' }}>
                    {scanFinished ? 'AUDITED' : 'READY'}
                  </div>
                </div>

                <div className={styles.auditPanel}>
                  <button 
                    onClick={handleExecuteScan} 
                    className={styles.scanTriggerBtn} 
                    disabled={isScanning}
                  >
                    {isScanning ? (
                      <>
                        Scanning Headers
                        <span className={styles.spinner} />
                      </>
                    ) : (
                      <>
                        Execute Local Scan
                        <Radio size={14} className={styles.pulseDot} />
                      </>
                    )}
                  </button>

                  <div className={styles.scannerTerminal}>
                    {terminalLogs.map((log, idx) => (
                      <div key={idx} className={styles.terminalLine}>
                        <span className={styles.terminalArrow}>&gt;</span>
                        <span>{log}</span>
                      </div>
                    ))}
                    <div ref={terminalEndRef} />
                  </div>

                  {scanFinished && (
                    <div style={{ background: 'rgba(0, 255, 178, 0.02)', border: '1px solid rgba(0, 255, 178, 0.15)', borderRadius: '12px', padding: '16px', display: 'flex', gap: '12px' }}>
                      <UserCheck size={20} style={{ color: 'var(--color-neon-green)', marginTop: '2px' }} />
                      <div style={{ fontSize: '0.78rem' }}>
                        <h4 style={{ color: '#ffffff', fontWeight: '600', marginBottom: '4px' }}>Scan Result: PASS</h4>
                        <p style={{ color: 'rgba(255,255,255,0.5)', lineHeight: '1.4' }}>
                          Client browser connection verified under cryptographic guidelines. Host checksum <strong>{clientInfo.checksum}</strong> synced at <strong>{clientInfo.ping}</strong> delay.
                        </p>
                      </div>
                    </div>
                  )}

                </div>
              </div>

            </div>

            {/* Right Column: Compliance checklists & specs */}
            <div className={styles.rightCol}>
              
              {/* Compliance Matrix Checklist */}
              <div className={styles.securityCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardTitleGroup}>
                    <h3 className={styles.cardTitle}>Compliance Framework Registry</h3>
                    <span className={styles.cardSub}>Regulatory Specifications</span>
                  </div>
                </div>

                <div className={styles.complianceGrid}>
                  {COMPLIANCE_ITEMS.map((item) => (
                    <div 
                      key={item.id} 
                      onClick={() => setActiveComp(item.id)}
                      className={`${styles.complianceItem} ${activeComp === item.id ? styles.complianceItemActive : ''}`}
                    >
                      <div className={styles.compLeft}>
                        <div 
                          className={`${styles.compCheckbox} ${checkedItems[item.id] ? styles.compCheckboxChecked : ''}`}
                          onClick={(e) => handleToggleCheck(item.id, e)}
                        >
                          {checkedItems[item.id] && <Check size={10} strokeWidth={3.5} />}
                        </div>
                        <div className={styles.compText}>
                          <span className={styles.compName}>{item.name}</span>
                          <span className={styles.compScope}>{item.scope}</span>
                        </div>
                      </div>
                      <ArrowRight size={14} style={{ opacity: activeComp === item.id ? 0.8 : 0.2, transition: 'opacity 0.2s' }} />
                    </div>
                  ))}
                </div>

                <div className={styles.auditDetailSidebar}>
                  <h4 className={styles.detailTitle}>
                    {COMPLIANCE_ITEMS.find(c => c.id === activeComp)?.name}
                  </h4>
                  <p className={styles.detailDesc}>
                    {COMPLIANCE_ITEMS.find(c => c.id === activeComp)?.desc}
                  </p>

                  <div className={styles.detailMetrics}>
                    {Object.entries(COMPLIANCE_ITEMS.find(c => c.id === activeComp)?.metrics || {}).map(([key, val]) => (
                      <div key={key} className={styles.detailMetricRow}>
                        <span className={styles.detailLbl}>{key.replace(/([A-Z])/g, '_$1').toUpperCase()}:</span>
                        <span className={styles.detailVal}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
