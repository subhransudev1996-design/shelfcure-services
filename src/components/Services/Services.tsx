'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useMotionTemplate, useInView, animate } from 'framer-motion';
import { Cpu, CheckCircle2 } from 'lucide-react';
import styles from './Services.module.css';

function TiltCard({
  cardRef,
  className,
  children,
}: {
  cardRef: React.RefObject<HTMLDivElement | null>;
  className: string;
  children: React.ReactNode;
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-7, 7]);
  const spotX = useTransform(mouseX, [-0.5, 0.5], ['0%', '100%']);
  const spotY = useTransform(mouseY, [-0.5, 0.5], ['0%', '100%']);
  const spotlightBackground = useMotionTemplate`radial-gradient(280px circle at ${spotX} ${spotY}, rgba(0, 217, 255, 0.16), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20%' }}
      transition={{ duration: 0.8 }}
      whileHover={{ scale: 1.012 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className={className}
    >
      <motion.div className={styles.spotlight} style={{ background: spotlightBackground }} />
      <div className={styles.shimmer} />
      {children}
    </motion.div>
  );
}

function CountUp({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-20%' });
  const [display, setDisplay] = useState(`${prefix}0${suffix}`);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(`${prefix}${v.toFixed(decimals)}${suffix}`),
    });
    return () => controls.stop();
  }, [isInView, value, prefix, suffix, decimals]);

  return <span ref={ref}>{display}</span>;
}

export default function Services() {
  const [activeService, setActiveService] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);

  const cardRef0 = useRef<HTMLDivElement>(null);
  const cardRef1 = useRef<HTMLDivElement>(null);
  const cardRef2 = useRef<HTMLDivElement>(null);
  const cardRef3 = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refs = [cardRef0, cardRef1, cardRef2, cardRef3];
    const observers = refs.map((ref, index) => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveService(index);
          }
        },
        {
          root: null,
          rootMargin: '-40% 0px -40% 0px', // Trigger when card occupies the middle of viewport
          threshold: 0.1,
        }
      );
      if (ref.current) observer.observe(ref.current);
      return observer;
    });

    return () => {
      observers.forEach((obs, index) => {
        if (refs[index].current) obs.unobserve(refs[index].current);
      });
    };
  }, []);

  const handleNavClick = (index: number) => {
    const refs = [cardRef0, cardRef1, cardRef2, cardRef3];
    const card = refs[index].current;
    if (card) {
      const yOffset = -140; 
      const y = card.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // DNA Wave Animation points calculation for Diagnostics section
  const [waveTime, setWaveTime] = useState(0);
  useEffect(() => {
    let animId: number;
    const tick = () => {
      setWaveTime((prev) => prev + 0.05);
      animId = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(animId);
  }, []);

  const getDnaPath = (offset: number, phase: number) => {
    const points = [];
    const amplitude = 35;
    const frequency = 0.02;
    for (let x = 0; x < 400; x += 10) {
      const y = Math.sin(x * frequency + waveTime + phase) * amplitude + offset;
      points.push(`${x},${y}`);
    }
    return `M ${points.join(' L ')}`;
  };

  const navItems = [
    { num: '01', label: 'Web & Webapps' },
    { num: '02', label: 'Mobile Apps' },
    { num: '03', label: 'Desktop Systems' },
    { num: '04', label: 'Custom AI Core' },
  ];

  return (
    <div id="services" className={styles.scrollContainer}>
      {/* Background Grid Overlay */}
      <div className={styles.gridOverlay} />

      <div className={styles.servicesGrid}>
        {/* Left Sticky Column */}
        <div className={styles.leftColumn}>
          <motion.div
            className={styles.sectionHeader}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20%' }}
            transition={{ duration: 0.7 }}
          >
            <div className={styles.sub}>OUR SERVICE SUITE</div>
            <h2 className={styles.sectionTitle}>Custom Digital Solutions for Modern Healthcare</h2>
          </motion.div>
          
          <nav className={styles.navMenu}>
            {navItems.map((item, idx) => (
              <button
                key={idx}
                className={`${styles.navItem} ${activeService === idx ? styles.navItemActive : ''}`}
                onClick={() => handleNavClick(idx)}
                data-cursor="SELECT"
              >
                <span className={styles.navNum}>{item.num}</span>
                <span className={styles.navLabel}>{item.label}</span>
                {activeService === idx && (
                  <motion.span 
                    layoutId="activeBar"
                    className={styles.activeGlowIndicator}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Right Scrolling Column */}
        <div className={styles.rightColumn}>
          {/* CARD 1: Web & Webapp Engineering */}
          <TiltCard cardRef={cardRef0} className={`${styles.serviceCard} ${styles.cardGlow1}`}>
            <div className={styles.panelLeft}>
              <div className={styles.pillActive}>SERVICE 01</div>
              <h3 className={styles.panelTitle}>Custom Web & Webapp Engineering</h3>
              <p className={styles.panelDesc}>
                High-speed, secure, and responsive web applications. We build custom patient portals, clinical inventory dashboards, and browser-based medical tools.
              </p>
              
              <div className={styles.featureList}>
                {[
                  { id: 'portals', label: 'Custom Clinic Portals', detail: 'Encrypted patient and doctor scheduling dashboards.' },
                  { id: 'billing', label: 'Billing & Checkout Webapps', detail: 'Instant invoice rendering with direct split insurance engines.' },
                  { id: 'databases', label: 'Secure Cloud Databases', detail: 'Highly optimized data sync loops with automated backups.' },
                  { id: 'crm', label: 'Patient Engagement Panels', detail: 'Automated notification systems triggered via web hooks.' },
                ].map((f, idx) => (
                  <motion.div
                    key={f.id}
                    className={styles.featureItem}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-20%' }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                  >
                    <CheckCircle2 size={16} className={styles.checkIcon} />
                    <div>
                      <h4>{f.label}</h4>
                      <p>{f.detail}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className={styles.panelRight}>
              <div className={styles.glassDashboard}>
                <div className={styles.dashboardHeader}>
                  <div className={styles.indicatorGreen}>SYS_STATUS: ACTIVE</div>
                  <div className={styles.headerDots}>
                    <span /> <span /> <span />
                  </div>
                </div>
                
                {/* Floating rotating 3D Medicine Box representation */}
                <div className={styles.threeDScene} data-cursor="DRAG">
                  <div className={styles.boxWrapper}>
                    <div className={styles.cube}>
                      <div className={`${styles.face} ${styles.front}`}>DATABASE</div>
                      <div className={`${styles.face} ${styles.back}`}>CLOUD</div>
                      <div className={`${styles.face} ${styles.right}`}>SECURE</div>
                      <div className={`${styles.face} ${styles.left}`}>HIPAA</div>
                      <div className={`${styles.face} ${styles.top}`}>VITE</div>
                      <div className={`${styles.face} ${styles.bottom}`}>API</div>
                      <div className={styles.cubeCore} />
                    </div>
                  </div>
                  <div className={styles.hudRing} />
                  <div className={styles.hologramGlow} />
                </div>

                <div className={styles.dashboardStats}>
                  <div>
                    <span>RESPONSE</span>
                    <strong><CountUp value={14} suffix=" ms" /></strong>
                  </div>
                  <div>
                    <span>UPTIME</span>
                    <strong><CountUp value={99.99} suffix="%" decimals={2} /></strong>
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>

          {/* CARD 2: Mobile App Development */}
          <TiltCard cardRef={cardRef1} className={`${styles.serviceCard} ${styles.cardGlow2}`}>
            <div className={styles.panelLeft}>
              <div className={styles.pillActive}>SERVICE 02</div>
              <h3 className={styles.panelTitle}>Healthcare Mobile App Development</h3>
              <p className={styles.panelDesc}>
                Tailored iOS and Android mobile solutions. We design secure patient care applications, telemedicine apps, and pharmacy distribution logistics systems.
              </p>
            </div>

            <div className={styles.panelRight}>
              <div className={styles.phone2Wrapper}>
              {/* Smartphone Mockup */}
              <div className={styles.smartphoneFrame} data-cursor="SWIPE">
                <div className={styles.phoneCamera} />
                <div className={styles.phoneHeader}>
                  <span>10:42 AM</span>
                  <div className={styles.phoneIcons}>
                    <span>5G 📶</span>
                  </div>
                </div>
                
                <div className={styles.phoneContent}>
                  {/* Live consultation widget */}
                  <div className={styles.phoneCallCard}>
                    <div className={styles.doctorHeader}>
                      <div className={styles.doctorAvatar} />
                      <div>
                        <h5 style={{ fontSize: '0.72rem', fontWeight: 600, color: '#ffffff' }}>Dr. Anita Sen</h5>
                        <p style={{ fontSize: '0.58rem', color: 'rgba(255, 255, 255, 0.4)' }}>Telehealth Consultant</p>
                      </div>
                      <span className={styles.liveCallBadge}>LIVE</span>
                    </div>
                    
                    {/* Audio waveform */}
                    <div className={styles.phoneWaveform}>
                      {mounted && Array.from({ length: 15 }).map((_, idx) => (
                        <div 
                          key={idx} 
                          className={styles.waveformBar} 
                          style={{ 
                            height: `${8 + Math.sin(idx * 0.4) * 14}px`,
                            animationDelay: `${idx * 0.05}s`
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Activity rings animation */}
                  <div className={styles.phoneRingsCard}>
                    <svg viewBox="0 0 88 88" className={styles.ringsSvg}>
                      {/* Track rings */}
                      <circle cx="44" cy="44" r="37" fill="none" stroke="rgba(0,217,255,0.08)"    strokeWidth="5.5" />
                      <circle cx="44" cy="44" r="27" fill="none" stroke="rgba(0,255,178,0.08)"    strokeWidth="5.5" />
                      <circle cx="44" cy="44" r="17" fill="none" stroke="rgba(124,58,237,0.08)"   strokeWidth="5.5" />
                      {/* Animated progress arcs */}
                      <circle cx="44" cy="44" r="37" fill="none" stroke="var(--color-cyan)"       strokeWidth="5.5" strokeLinecap="round" transform="rotate(-90 44 44)" className={styles.ringArc1} />
                      <circle cx="44" cy="44" r="27" fill="none" stroke="var(--color-neon-green)" strokeWidth="5.5" strokeLinecap="round" transform="rotate(-90 44 44)" className={styles.ringArc2} />
                      <circle cx="44" cy="44" r="17" fill="none" stroke="var(--color-purple)"     strokeWidth="5.5" strokeLinecap="round" transform="rotate(-90 44 44)" className={styles.ringArc3} />
                    </svg>
                    <div className={styles.ringsLegend}>
                      <div className={styles.ringsLegendRow}>
                        <span className={styles.ringsDot} style={{ background: 'var(--color-cyan)' }} />
                        <span>MOVE</span>
                        <strong style={{ color: 'var(--color-cyan)' }}><CountUp value={76} suffix="%" /></strong>
                      </div>
                      <div className={styles.ringsLegendRow}>
                        <span className={styles.ringsDot} style={{ background: 'var(--color-neon-green)' }} />
                        <span>EXERCISE</span>
                        <strong style={{ color: 'var(--color-neon-green)' }}><CountUp value={80} suffix="%" /></strong>
                      </div>
                      <div className={styles.ringsLegendRow}>
                        <span className={styles.ringsDot} style={{ background: 'var(--color-purple)' }} />
                        <span>STAND</span>
                        <strong style={{ color: 'var(--color-purple)' }}><CountUp value={80} suffix="%" /></strong>
                      </div>
                    </div>
                  </div>

                  {/* Telemetry data log */}
                  <div className={styles.telemetryMiniCard}>
                    <span>PATIENT VITALS</span>
                    <div className={styles.rateRow}>
                      <h3><CountUp value={78} suffix=" BPM" /></h3>
                      <div className={styles.ecgGraphic}>
                        <svg viewBox="0 0 50 20" className={styles.miniEcg}>
                          <path d="M0,10 L15,10 L18,3 L22,17 L26,10 L50,10" fill="none" stroke="var(--color-neon-green)" strokeWidth="1.5" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={styles.phonePulseButton}>
                  Sync Patient Data
                </div>
              </div>

              {/* Stat cards — sit beside phone on mobile, below on desktop */}
              <div className={styles.statsCardGrid}>
                <div className={`glass-panel ${styles.miniStat}`}>
                  <span className={styles.miniStatLabel}>PATIENT ADOPTION</span>
                  <p className={styles.miniStatValue}><CountUp value={85} prefix="+" suffix="%" /></p>
                </div>
                <div className={`glass-panel ${styles.miniStat}`}>
                  <span className={styles.miniStatLabel}>APP STORE RATINGS</span>
                  <p className={styles.miniStatValue}><CountUp value={4.9} decimals={1} suffix="★" /></p>
                </div>
              </div>
              </div>{/* /phone2Wrapper */}
            </div>
          </TiltCard>

          {/* CARD 3: Desktop Software & Integrations */}
          <TiltCard cardRef={cardRef2} className={`${styles.serviceCard} ${styles.cardGlow3}`}>
            <div className={styles.panelLeft}>
              <div className={styles.pillActive}>SERVICE 03</div>
              <h3 className={styles.panelTitle}>Desktop Software & Integrations</h3>
              <p className={styles.panelDesc}>
                Robust desktop checkouts and hardware integrations. We write custom client software connecting lab analyzer machines, medical scanners, and offline register points.
              </p>
              <ul className={styles.bulletList}>
                <li>Machine-to-Local automated data logging</li>
                <li>Direct physical serial port integrations</li>
                <li>Offline-capable high-speed registry counters</li>
              </ul>
            </div>

            <div className={styles.panelRight}>
              {/* Rotating LIMS DNA wave diagram */}
              <div className={styles.dnaWaveCard}>
                <div className={styles.dnaHeader}>LIMS HARDWARE INTEGRATION: CONNECTED</div>
                <div className={styles.dnaWaveContainer}>
                  {mounted ? (
                    <div className={styles.canvasGridWrapper}>
                      <div className={styles.blueprintGrid} />
                      <svg width="100%" height="150" viewBox="0 0 400 150">
                        {/* Upper strand */}
                        <path d={getDnaPath(75, 0)} fill="none" stroke="var(--color-cyan)" strokeWidth="2.5" />
                        {/* Lower strand */}
                        <path d={getDnaPath(75, Math.PI)} fill="none" stroke="var(--color-purple)" strokeWidth="2.5" />

                        {/* Connecting Base Pairs */}
                        {Array.from({ length: 20 }).map((_, idx) => {
                          const xPos = idx * 20 + 10;
                          const y1 = Math.sin(xPos * 0.02 + waveTime) * 35 + 75;
                          const y2 = Math.sin(xPos * 0.02 + waveTime + Math.PI) * 35 + 75;
                          return (
                            <line
                              key={idx}
                              x1={xPos}
                              y1={y1}
                              x2={xPos}
                              y2={y2}
                              stroke="rgba(255, 255, 255, 0.15)"
                              strokeWidth="1.5"
                            />
                          );
                        })}
                      </svg>
                    </div>
                  ) : (
                    <div style={{ height: '150px' }} />
                  )}
                </div>
                <div className={styles.dnaStats}>
                  <span>HARDWARE PORT: <strong>COM_3_SYNC</strong></span>
                  <span>BAUD RATE: <strong>9600_OK</strong></span>
                </div>
              </div>
            </div>
          </TiltCard>

          {/* CARD 4: Custom Software & AI Core */}
          <TiltCard cardRef={cardRef3} className={`${styles.serviceCard} ${styles.cardGlow4}`}>
            <div className={styles.panelLeft}>
              <div className={styles.pillActive}>SERVICE 04</div>
              <h3 className={styles.panelTitle}>Custom Software & AI Architecture</h3>
              <p className={styles.panelDesc}>
                Tailored enterprise healthcare systems built from scratch. We implement custom scheduling backends, hospital-wide ERP loops, and custom AI diagnostic queue processors.
              </p>
              <button className="btn-primary" style={{ marginTop: '20px' }}>
                Request Consultation
              </button>
            </div>

            <div className={styles.panelRight}>
              {/* AI floating neural node sphere */}
              <div className={styles.aiSphereContainer} data-cursor="PROCESS">
                <svg className={styles.aiSvgPaths} viewBox="0 0 260 260">
                  {/* Ring paths */}
                  <circle cx="130" cy="130" r="110" fill="none" stroke="rgba(124, 58, 237, 0.15)" strokeWidth="1" strokeDasharray="6,4" />
                  <circle cx="130" cy="130" r="80" fill="none" stroke="rgba(0, 217, 255, 0.12)" strokeWidth="1" strokeDasharray="4,6" />
                  
                  {/* Central CPU pathways */}
                  <path d="M 130 30 L 130 90" stroke="rgba(0, 217, 255, 0.2)" strokeWidth="1.5" />
                  <path d="M 130 170 L 130 230" stroke="rgba(0, 217, 255, 0.2)" strokeWidth="1.5" />
                  <path d="M 30 130 L 90 130" stroke="rgba(124, 58, 237, 0.2)" strokeWidth="1.5" />
                  <path d="M 170 130 L 230 130" stroke="rgba(124, 58, 237, 0.2)" strokeWidth="1.5" />
                </svg>
                
                <div className={styles.sphereRingOuter}>
                  <div className={styles.sphereRingInner} />
                </div>
                {/* Connecting core nodes */}
                <div className={styles.aiCore}>
                  <Cpu size={32} className={styles.cpuIcon} />
                </div>
                <div className={styles.aiGlowPulse} />
                
                {/* Floating AI telemetry tags */}
                <div className={`${styles.telemetryTag} ${styles.tag1}`}>ENGINE: Custom AI</div>
                <div className={`${styles.telemetryTag} ${styles.tag2}`}>AUDITED: v2.4</div>
              </div>
            </div>
          </TiltCard>
        </div>
      </div>
    </div>
  );
}
