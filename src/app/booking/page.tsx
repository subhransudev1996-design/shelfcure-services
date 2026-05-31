'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Globe, Smartphone, Shield, Check, Terminal,
  Play, ArrowRight, ArrowLeft, ChevronRight, ShieldCheck,
  Clock, Users, Zap
} from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import CTA from '@/components/CTA/CTA';
import styles from './booking.module.css';

const STEPS = [
  { id: 1, title: 'SELECT SCOPE' },
  { id: 2, title: 'DEFINE SCALE' },
  { id: 3, title: 'CHOOSE TIME' },
  { id: 4, title: 'TERMINAL LINK' }
];

const SCOPES = [
  { id: 'web',     name: 'Web & Webapps',        desc: 'Clinical portals, database dashboard control systems.', icon: Globe },
  { id: 'mobile',  name: 'Mobile Systems',        desc: 'Patient telemetry tracking, LIMS notifications.',       icon: Smartphone },
  { id: 'desktop', name: 'Desktop Client Sync',   desc: 'COM-port LIMS hardware serial syncing.',                icon: Terminal },
  { id: 'ai',      name: 'Custom AI Core',         desc: 'Neural triage pipelines, LLM clinic routing.',          icon: Shield }
];

const SCALES = [
  { id: 'clinic',       name: 'Local Clinic Node',          desc: 'Single facility integration, under 10 concurrent nodes.' },
  { id: 'hospital',     name: 'Regional Hospital Group',     desc: 'Cross-facility networks, 10 – 250 operational hubs.' },
  { id: 'distributor',  name: 'National Distributor',        desc: 'Supply-chain logistics routing, up to 1000 sync endpoints.' },
  { id: 'enterprise',   name: 'Global Enterprise Network',   desc: 'Decentralized cloud matrices, unlimited thread loads.' }
];

const TIME_SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'];

const getUpcomingDays = () => {
  const days: { formatted: string; raw: string }[] = [];
  const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' };
  const date = new Date();
  while (days.length < 5) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) {
      days.push({
        formatted: date.toLocaleDateString('en-US', options),
        raw: date.toISOString().split('T')[0]
      });
    }
  }
  return days;
};

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    scope: 'web', scale: 'clinic', date: '', time: '',
    companyName: '', email: '', notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [bookingFinished, setBookingFinished] = useState(false);
  const [days, setDays] = useState<{ formatted: string; raw: string }[]>([]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const upcoming = getUpcomingDays();
    setDays(upcoming);
    setFormData(prev => (prev.date ? prev : { ...prev, date: upcoming[0]?.formatted || '' }));
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const startTerminalSubmission = () => {
    setIsSubmitting(true);
    setLogs([]);
    const lines = [
      'BOOTSTRAP: INITIALIZING SECURE CLIENT SESSION...',
      'CONNECTION: ESTABLISHING CODESYNC TUNNEL...',
      `DATASTREAM: SENDING ENVELOPE [SCOPE: ${formData.scope.toUpperCase()} / SCALE: ${formData.scale.toUpperCase()}]`,
      `DATASTREAM: RESERVING CALENDAR TIMEFRAME [${formData.date} AT ${formData.time}]`,
      `METADATA: BINDING ENCRYPTED SHELL HASH FOR CLIENT [${formData.companyName || 'GUEST'}]`,
      'COMPLIANCE: SECURITY CHECKS PASSED (HIPAA COMPLIANT ENVELOPE)',
      'LINK: GENERATING COMPACT BRIEFING KEYS...',
      'LOG: WRITING SYNC COMMITS TO DATABASE LAYER...',
      'SUCCESS: ENTERPRISE SESSION SECURELY BOOKED.'
    ];
    let currentLine = 0;
    const interval = setInterval(() => {
      if (currentLine < lines.length) {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${lines[currentLine]}`]);
        currentLine++;
      } else {
        clearInterval(interval);
        setTimeout(() => { setBookingFinished(true); setIsSubmitting(false); }, 800);
      }
    }, 450);
  };

  const handleNext = () => step < 4 ? setStep(p => p + 1) : startTerminalSubmission();
  const handleBack = () => step > 1 && setStep(p => p - 1);
  const handleReset = () => {
    setStep(1);
    setFormData({ scope: 'web', scale: 'clinic', date: days[0]?.formatted || '', time: '', companyName: '', email: '', notes: '' });
    setBookingFinished(false);
    setLogs([]);
  };

  return (
    <>
      <Header />
      <main className={styles.bookingPageWrapper}>

        {/* Background effects */}
        <div className={styles.bgGrid} />
        <div className={styles.bgOrb1} />
        <div className={styles.bgOrb2} />
        <div className={styles.bgOrb3} />

        {/* ── Hero ── */}
        <section className={styles.heroSection}>
          <div className={styles.heroInner}>

            {/* Breadcrumb */}
            <div className={styles.breadcrumb}>
              <Link href="/" className={styles.breadcrumbLink}>Home</Link>
              <ChevronRight size={12} className={styles.breadcrumbChevron} />
              <span className={styles.breadcrumbCurrent}>Booking</span>
            </div>

            {/* Badge */}
            <div className={styles.heroBadge}>
              <Calendar size={11} />
              SCHEDULE A BRIEFING
            </div>

            <h1 className={styles.heroTitle}>
              Book an Enterprise
              <br />
              <span className={styles.heroGradient}>Clinical Briefing</span>
            </h1>

            <p className={styles.heroDesc}>
              Reserve a private technical session with our engineering team. We&apos;ll walk through
              your requirements, architecture options, and deployment timelines — completely free.
            </p>

            {/* Chips */}
            <div className={styles.heroChips}>
              <span className={styles.heroChip}>
                <ShieldCheck size={11} />
                HIPAA Secure
              </span>
              <span className={styles.heroChip}>
                <Clock size={11} />
                45-min Session
              </span>
              <span className={styles.heroChip}>
                <Users size={11} />
                Free of Charge
              </span>
              <span className={styles.heroChip}>
                <Zap size={11} />
                Instant Confirmation
              </span>
            </div>

          </div>
        </section>

        {/* ── Booking wizard ── */}
        <div className={styles.gridContainer}>
          <div className={styles.gridRow}>

            {/* Left sidebar */}
            <div className={`${styles.gridCol} ${styles.colMd4} ${styles.telemetryCol}`}>
              <div className={styles.telemetryCard}>

                <div className={styles.sidebarBadge}>
                  <span className={styles.sidebarBadgeDot} />
                  LIVE SESSION OPEN
                </div>

                <h3 className={styles.sidebarTitle}>Nervous Center BLR</h3>
                <p className={styles.sidebarDesc}>
                  Connecting regional health systems to decentralized core architectures.
                  Secure briefings are audited under zero-trust guidelines.
                </p>

                <div className={styles.metricsBox}>
                  <div className={styles.metricItem}>
                    <span className={styles.metricLabel}>ACTIVE CLUSTERS</span>
                    <span className={styles.metricValue}>12</span>
                  </div>
                  <div className={styles.metricItem}>
                    <span className={styles.metricLabel}>COORDINATES</span>
                    <span className={styles.metricValue}>12.97° N, 77.59° E</span>
                  </div>
                  <div className={styles.metricItem}>
                    <span className={styles.metricLabel}>PING DELAY</span>
                    <span className={styles.metricValue}>9ms</span>
                  </div>
                  <div className={styles.metricItem}>
                    <span className={styles.metricLabel}>RESPONSE SLA</span>
                    <span className={styles.metricValueGreen}>&lt; 24h</span>
                  </div>
                </div>

                <div className={styles.terminalOverlay}>
                  <div className={styles.termHeader}>
                    <span className={styles.termDotRed} />
                    <span className={styles.termDotYellow} />
                    <span className={styles.termDotGreen} />
                    <span className={styles.termTitle}>zero_trust_status.log</span>
                  </div>
                  <div className={styles.termBody}>
                    <p><span className={styles.termPrompt}>&gt;</span> SECURE SHELL: <span className={styles.termGreen}>ESTABLISHED</span></p>
                    <p><span className={styles.termPrompt}>&gt;</span> AUTH LAYER: <span className={styles.termCyan}>TRUSTED_HOST</span></p>
                    <p><span className={styles.termPrompt}>&gt;</span> HIPAA AUDIT: <span className={styles.termGreen}>COMPLIANT</span></p>
                    <p><span className={styles.termPrompt}>&gt;</span> SYSTEM STATUS: <span className={styles.termGreen}>READY</span></p>
                  </div>
                </div>

                {/* What to expect */}
                <div className={styles.expectBox}>
                  <h4 className={styles.expectTitle}>What to Expect</h4>
                  <ul className={styles.expectList}>
                    {[
                      'Architecture review tailored to your stack',
                      'Live demo of relevant case studies',
                      'Custom roadmap with timeline estimate',
                      'No obligation, no sales pressure',
                    ].map((item, i) => (
                      <li key={i} className={styles.expectItem}>
                        <Check size={11} className={styles.expectCheck} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            </div>

            {/* Right: wizard */}
            <div className={`${styles.gridCol} ${styles.colMd8} ${styles.formCol}`}>
              <div className={styles.bookingContainer}>

                {/* Step progress bar */}
                {!isSubmitting && !bookingFinished && (
                  <div className={styles.stepProgressContainer}>
                    {STEPS.map((s, idx) => (
                      <div key={s.id} className={styles.stepWrapper}>
                        <div className={`${styles.stepNode} ${step === s.id ? styles.stepActive : step > s.id ? styles.stepCompleted : ''}`}>
                          {step > s.id ? <Check size={12} strokeWidth={3} /> : s.id}
                        </div>
                        <span className={`${styles.stepNodeTitle} ${step === s.id ? styles.stepNodeTitleActive : step > s.id ? styles.stepNodeTitleDone : ''}`}>
                          {s.title}
                        </span>
                        {idx < STEPS.length - 1 && (
                          <div className={`${styles.stepConnector} ${step > s.id ? styles.stepConnectorActive : ''}`} />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className={styles.contentCard}>
                  <AnimatePresence mode="wait">

                    {/* SUBMITTING */}
                    {isSubmitting && (
                      <motion.div key="submitting" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={styles.submissionConsole}>
                        <h3 className={styles.terminalHeading}>
                          <Terminal size={18} className={styles.termIcon} />
                          ESTABLISHING SECURE ENTERPRISE LINK
                        </h3>
                        <div className={styles.bookingTerminal}>
                          {logs.map((log, idx) => (
                            <div key={idx} className={styles.logLine}>
                              <span className={styles.logArrow}>&gt;</span>
                              <span>{log}</span>
                            </div>
                          ))}
                          <div ref={terminalEndRef} />
                        </div>
                        <div className={styles.loadingSpinnerRow}>
                          <span className={styles.spinner} />
                          <span>SYNCHRONIZING SECURE TELEMETRY...</span>
                        </div>
                      </motion.div>
                    )}

                    {/* SUCCESS */}
                    {bookingFinished && !isSubmitting && (
                      <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className={styles.successScreen}>
                        <div className={styles.successBadge}>
                          <Check size={40} className={styles.successIcon} />
                        </div>
                        <h2 className={styles.successTitle}>Enterprise Briefing Established</h2>
                        <p className={styles.successDesc}>
                          Your clinical briefing session has been scheduled successfully. An architectural key link and invitation have been dispatched to <strong>{formData.email}</strong>.
                        </p>
                        <div className={styles.summaryBox}>
                          <h4>RESERVATION SUMMARY</h4>
                          <div className={styles.summaryGrid}>
                            <div className={styles.summaryItem}>
                              <span className={styles.summaryLabel}>TRACK SCOPE</span>
                              <span className={styles.summaryValue}>{SCOPES.find(s => s.id === formData.scope)?.name || formData.scope}</span>
                            </div>
                            <div className={styles.summaryItem}>
                              <span className={styles.summaryLabel}>HOST NODE SCALE</span>
                              <span className={styles.summaryValue}>{SCALES.find(s => s.id === formData.scale)?.name || formData.scale}</span>
                            </div>
                            <div className={styles.summaryItem}>
                              <span className={styles.summaryLabel}>SCHEDULED TIMEFRAME</span>
                              <span className={styles.summaryValue}>{formData.date} at {formData.time || '10:00 AM'}</span>
                            </div>
                            <div className={styles.summaryItem}>
                              <span className={styles.summaryLabel}>ENTERPRISE SHELL</span>
                              <span className={styles.summaryValue}>{formData.companyName || 'Guest User'}</span>
                            </div>
                          </div>
                        </div>
                        <button className={`${styles.button} ${styles.btnPrimary}`} onClick={handleReset}>
                          Link Another Session
                          <ArrowRight size={16} style={{ marginLeft: '8px' }} />
                        </button>
                      </motion.div>
                    )}

                    {/* WIZARD STEPS */}
                    {!isSubmitting && !bookingFinished && (
                      <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>

                        {/* STEP 1 */}
                        {step === 1 && (
                          <div className={styles.formStep}>
                            <h2 className={styles.stepHeading}>Select Development Scope</h2>
                            <p className={styles.stepDesc}>Choose the primary operational track for your clinical briefing.</p>
                            <div className={styles.scopeGrid}>
                              {SCOPES.map((sc) => {
                                const Icon = sc.icon;
                                return (
                                  <div
                                    key={sc.id}
                                    className={`${styles.scopeCard} ${formData.scope === sc.id ? styles.activeCard : ''}`}
                                    onClick={() => setFormData(prev => ({ ...prev, scope: sc.id }))}
                                  >
                                    <div className={styles.scopeHeader}>
                                      <div className={styles.scopeIconWrap}>
                                        <Icon size={18} className={styles.scopeIcon} />
                                      </div>
                                      <span className={styles.scopeName}>{sc.name}</span>
                                    </div>
                                    <p className={styles.scopeDesc}>{sc.desc}</p>
                                    {formData.scope === sc.id && <div className={styles.activeCardCheck}><Check size={10} /></div>}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* STEP 2 */}
                        {step === 2 && (
                          <div className={styles.formStep}>
                            <h2 className={styles.stepHeading}>Define Infrastructure Scale</h2>
                            <p className={styles.stepDesc}>Select the network complexity metrics of the deployment target.</p>
                            <div className={styles.scaleList}>
                              {SCALES.map((sc) => (
                                <div
                                  key={sc.id}
                                  className={`${styles.scaleRow} ${formData.scale === sc.id ? styles.activeRow : ''}`}
                                  onClick={() => setFormData(prev => ({ ...prev, scale: sc.id }))}
                                >
                                  <div className={styles.scaleRadio}>
                                    <div className={styles.radioInner} />
                                  </div>
                                  <div className={styles.scaleInfo}>
                                    <span className={styles.scaleName}>{sc.name}</span>
                                    <p className={styles.scaleDesc}>{sc.desc}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* STEP 3 */}
                        {step === 3 && (
                          <div className={styles.formStep}>
                            <h2 className={styles.stepHeading}>Select Telemetry Timeframe</h2>
                            <p className={styles.stepDesc}>Choose a day and time slot that fits your core team.</p>
                            <h4 className={styles.subHeading}>Upcoming Sync Days</h4>
                            <div className={styles.daysGrid}>
                              {days.map((d) => (
                                <div
                                  key={d.raw}
                                  className={`${styles.dayCard} ${formData.date === d.formatted ? styles.activeDay : ''}`}
                                  onClick={() => setFormData(prev => ({ ...prev, date: d.formatted }))}
                                >
                                  <Calendar size={14} style={{ marginBottom: '6px' }} />
                                  <span>{d.formatted}</span>
                                </div>
                              ))}
                            </div>
                            <h4 className={styles.subHeading} style={{ marginTop: '28px' }}>Available Time Slots</h4>
                            <div className={styles.slotsGrid}>
                              {TIME_SLOTS.map((t) => (
                                <div
                                  key={t}
                                  className={`${styles.slotCard} ${formData.time === t ? styles.activeSlot : ''}`}
                                  onClick={() => setFormData(prev => ({ ...prev, time: t }))}
                                >
                                  <span>{t}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* STEP 4 */}
                        {step === 4 && (
                          <div className={styles.formStep}>
                            <h2 className={styles.stepHeading}>Complete Telemetry Link</h2>
                            <p className={styles.stepDesc}>Register your organization credentials to bootstrap the sync connection.</p>
                            <div className={styles.inputGroup}>
                              <label htmlFor="companyName">Enterprise Organization Name</label>
                              <input
                                type="text" id="companyName"
                                placeholder="e.g. Apex Health Systems"
                                value={formData.companyName}
                                onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                                className={styles.inputField}
                              />
                            </div>
                            <div className={styles.inputGroup}>
                              <label htmlFor="email">Architect Link Email Address</label>
                              <input
                                type="email" id="email"
                                placeholder="e.g. lead@apexhealth.com"
                                value={formData.email}
                                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                className={styles.inputField}
                                required
                              />
                            </div>
                            <div className={styles.inputGroup}>
                              <label htmlFor="notes">Briefing Specifications / Focus (Optional)</label>
                              <textarea
                                id="notes"
                                placeholder="Describe custom LIMS hardware syncing, database architectures, or AI routing requirements..."
                                value={formData.notes}
                                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                                className={styles.textareaField}
                                rows={4}
                              />
                            </div>
                          </div>
                        )}

                        {/* Nav buttons */}
                        <div className={styles.buttonRow}>
                          {step > 1 ? (
                            <button className={`${styles.button} ${styles.btnSecondary}`} onClick={handleBack}>
                              <ArrowLeft size={16} style={{ marginRight: '8px' }} />
                              Back
                            </button>
                          ) : <div />}
                          <button
                            className={`${styles.button} ${styles.btnPrimary}`}
                            onClick={handleNext}
                            disabled={
                              (step === 3 && !formData.time) ||
                              (step === 4 && (!formData.email || !formData.companyName))
                            }
                          >
                            {step === 4 ? (
                              <>Bootstrap Setup<Play size={14} style={{ marginLeft: '8px', fill: 'currentColor' }} /></>
                            ) : (
                              <>Continue<ArrowRight size={16} style={{ marginLeft: '8px' }} /></>
                            )}
                          </button>
                        </div>

                      </motion.div>
                    )}

                  </AnimatePresence>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ── CTA ── */}
        <CTA />

      </main>
      <Footer />
    </>
  );
}
