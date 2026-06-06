'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronRight, Globe, Smartphone, Monitor, Brain,
  ArrowUpRight, CheckCircle2, Zap, ShieldCheck, Clock,
  Activity, TrendingUp,
} from 'lucide-react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import CTA from '@/components/CTA/CTA';
import {
  ACCENT_HEX, CATEGORIES, PROJECTS, IMPACT_STATS, PROCESS_STEPS, CAT_ICON,
  type Project,
} from './data';
import styles from './works.module.css';

// ─── SafeImage with JSX fallback ──────────────────────────────────────────────

function SafeImage({
  src, alt, fallback,
}: {
  src: string; alt: string; fallback: React.ReactNode;
}) {
  const [err, setErr] = useState(false);
  if (err) return <>{fallback}</>;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 33vw"
      style={{ objectFit: 'cover' }}
      onError={() => setErr(true)}
    />
  );
}

// ─── Card Visual Sub-components ──────────────────────────────────────────────

function WebVisual({ stats, accentColor }: { stats: Project['stats']; accentColor: string }) {
  return (
    <div className={styles.visWeb}>
      <div className={styles.visHeader}>
        <div className={styles.visDots}>
          <span className={styles.dotR} /><span className={styles.dotY} /><span className={styles.dotG} />
        </div>
        <span className={styles.visHeaderTitle}>dashboard.shelfcure.app</span>
        <span className={styles.visHeaderLive}><span className={styles.visHeaderLiveDot} />LIVE</span>
      </div>
      <div className={styles.visWebLayout}>
        {/* Sidebar nav */}
        <div className={styles.visWebSidebar}>
          <div className={styles.visWebSidebarBrand} style={{ background: accentColor }} />
          {[0,1,2,3,4].map(i => (
            <div key={i} className={styles.visWebNavItem} style={{
              background: i === 0 ? `${accentColor}18` : 'transparent',
              borderLeft: i === 0 ? `2px solid ${accentColor}` : '2px solid transparent',
            }}>
              <div className={styles.visWebNavIcon} style={{ background: i === 0 ? accentColor : 'rgba(255,255,255,0.1)' }} />
              <div className={styles.visWebNavText} style={{ background: i === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)' }} />
            </div>
          ))}
        </div>
        {/* Main content */}
        <div className={styles.visWebContent}>
          {/* KPI strip */}
          <div className={styles.visWebKpis}>
            {[...stats, { label: 'Uptime', value: '99.99%' }].slice(0, 3).map((s, i) => (
              <div key={i} className={styles.visWebKpi}>
                <span className={styles.visWebKpiVal} style={{ color: i === 0 ? accentColor : i === 1 ? '#00FFB2' : 'rgba(255,255,255,0.55)' }}>{s.value}</span>
                <span className={styles.visWebKpiLbl}>{s.label}</span>
              </div>
            ))}
          </div>
          {/* Bar chart */}
          <div className={styles.visWebChartWrap}>
            <div className={styles.visWebChartMeta}>
              <span className={styles.visWebChartTitle}>Activity — 7 days</span>
              <span className={styles.visWebChartBadge} style={{ color: accentColor }}>▲ 12%</span>
            </div>
            <div className={styles.visWebChartBars}>
              {[52, 68, 44, 85, 62, 78, 95].map((h, i) => (
                <div key={i} className={styles.visWebChartBar} style={{
                  height: `${h}%`,
                  background: i === 6 ? accentColor : i === 3 ? `${accentColor}66` : `${accentColor}1a`,
                }} />
              ))}
            </div>
          </div>
          {/* Data table */}
          <div className={styles.visWebTable}>
            <div className={styles.visWebTableHead}>
              {['Patient ID', 'Status', 'Ward', 'Assigned'].map((h, i) => (
                <div key={i} className={styles.visWebTableHCell}>{h}</div>
              ))}
            </div>
            {[
              { badge: 'ACTIVE',   col: accentColor },
              { badge: 'REVIEW',   col: '#f59e0b' },
              { badge: 'COMPLETE', col: '#00FFB2' },
            ].map((row, i) => (
              <div key={i} className={styles.visWebTableRow}>
                <div className={styles.visWebTableCell}><div className={styles.visWebCellPill} /></div>
                <div className={styles.visWebTableCell}>
                  <span className={styles.visWebBadge} style={{ color: row.col, background: `${row.col}15` }}>{row.badge}</span>
                </div>
                <div className={styles.visWebTableCell}><div className={styles.visWebCellPill} style={{ width: '55%' }} /></div>
                <div className={styles.visWebTableCell}><div className={styles.visWebCellPill} style={{ width: '70%' }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TerminalVisual({ accentColor }: { accentColor: string }) {
  const devices = [
    { label: 'COM3 · HL7 v2.5',  active: true },
    { label: 'COM5 · RS-232',     active: true },
    { label: 'COM7 · ASCII',      active: false },
    { label: 'COM9 · ASTM',       active: false },
  ];
  const logs = [
    { col: accentColor,             txt: '[COM3] DEVICE CONNECTED' },
    { col: '#00FFB2',               txt: 'protocol: HL7 v2.5 · validated' },
    { col: accentColor,             txt: 'stream: ACTIVE · 0 errors' },
    { col: 'rgba(255,255,255,0.3)', txt: 'packets_recv: 48,291' },
    { col: '#00FFB2',               txt: 'throughput: 4.8 kB/s' },
    { col: 'rgba(255,255,255,0.2)', txt: '[COM5] handshake · OK' },
    { col: accentColor,             txt: '→ LIMS bridge: READY' },
  ];
  return (
    <div className={styles.visTerminal}>
      <div className={styles.visHeader}>
        <div className={styles.visDots}>
          <span className={styles.dotR} /><span className={styles.dotY} /><span className={styles.dotG} />
        </div>
        <span className={styles.visHeaderTitle}>LabBridge Desktop · v2.4.1</span>
        <span className={styles.visHeaderLive} style={{ color: accentColor }}><span className={styles.visHeaderLiveDot} style={{ background: accentColor }} />ACTIVE</span>
      </div>
      <div className={styles.visDesktopLayout}>
        {/* Device panel */}
        <div className={styles.visDesktopPanel}>
          <span className={styles.visDesktopPanelHdr}>DEVICES</span>
          {devices.map((d, i) => (
            <div key={i} className={styles.visDesktopDev} style={{
              background: d.active ? `${accentColor}0e` : 'transparent',
              borderLeft: `2px solid ${d.active ? (i === 0 ? accentColor : `${accentColor}55`) : 'transparent'}`,
            }}>
              <div className={styles.visDevStatus} style={{ background: d.active ? accentColor : 'rgba(255,255,255,0.12)' }} />
              <span className={styles.visDevName}>{d.label}</span>
            </div>
          ))}
        </div>
        {/* Log stream */}
        <div className={styles.visTermLog}>
          {logs.map((l, i) => (
            <div key={i} className={styles.visTermLine}>
              <span className={styles.visTermPrompt} style={{ color: l.col }}>›</span>
              <span className={styles.visTermText}>{l.txt}</span>
            </div>
          ))}
          <div className={styles.visTermCursor} style={{ background: accentColor }} />
        </div>
      </div>
      {/* Status bar */}
      <div className={styles.visStatusBar}>
        <span style={{ color: accentColor }}>● ACTIVE</span>
        <span>2 / 4 devices</span>
        <span>0 errors</span>
        <span className={styles.visStatusRight} style={{ color: '#00FFB2' }}>LIMS READY</span>
      </div>
    </div>
  );
}

function AIVisual({ accentColor, impact }: { accentColor: string; impact: Project['impact'] }) {
  return (
    <div className={styles.visAI}>
      <div className={styles.visHeader}>
        <div className={styles.visDots}>
          <span className={styles.dotR} /><span className={styles.dotY} /><span className={styles.dotG} />
        </div>
        <span className={styles.visHeaderTitle}>Neural Triage Engine · LIVE</span>
        <span className={styles.visHeaderLive}><span className={styles.visHeaderLiveDot} />INFERRING</span>
      </div>
      <div className={styles.visAILayout}>
        {/* Radial score ring */}
        <div className={styles.visAICenter}>
          <div className={styles.visAIRingOuter} style={{ borderColor: `${accentColor}28` }}>
            <div className={styles.visAIRingInner} style={{ borderColor: accentColor, boxShadow: `0 0 20px ${accentColor}44` }}>
              <span className={styles.visAIScore} style={{ color: accentColor }}>{impact.value}</span>
              <span className={styles.visAIScoreLbl}>{impact.label}</span>
            </div>
          </div>
          <div className={styles.visAIInfBox}>
            <span className={styles.visAIInfVal} style={{ color: accentColor }}>3,200+</span>
            <span className={styles.visAIInfLbl}>daily cases</span>
          </div>
        </div>
        {/* Right panel */}
        <div className={styles.visAIRight}>
          {[
            { label: 'CONFIDENCE', pct: 95, color: accentColor },
            { label: 'RECALL',     pct: 91, color: '#00FFB2' },
            { label: 'FALSE POS',  pct: 5,  color: 'rgba(255,255,255,0.15)' },
          ].map((row, i) => (
            <div key={i} className={styles.visAIBarRow}>
              <div className={styles.visAIBarMeta}>
                <span className={styles.visAIBarLbl}>{row.label}</span>
                <span className={styles.visAIBarPct} style={{ color: row.color }}>{row.pct}%</span>
              </div>
              <div className={styles.visAIBarTrack}>
                <div className={styles.visAIBarFill} style={{ width: `${row.pct}%`, background: row.color }} />
              </div>
            </div>
          ))}
          {/* Live patient feed */}
          <div className={styles.visAIFeed}>
            {[
              { id: 'P-4821', pri: 'CRITICAL', col: '#ef4444' },
              { id: 'P-4822', pri: 'MODERATE', col: '#f59e0b' },
              { id: 'P-4823', pri: 'STANDARD', col: accentColor },
            ].map((p, i) => (
              <div key={i} className={styles.visAIFeedRow}>
                <div className={styles.visAIFeedDot} style={{ background: p.col }} />
                <span className={styles.visAIFeedId}>{p.id}</span>
                <span className={styles.visAIFeedPri} style={{ color: p.col }}>{p.pri}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileVisual({ impact, accentColor }: { impact: Project['impact']; accentColor: string }) {
  return (
    <div className={styles.visMobileScene}>
      {/* Primary phone — dashboard view */}
      <div className={styles.phonePrimary}>
        <div className={styles.phoneNotch} />
        <div className={styles.phoneScreenTall}>
          <div className={styles.phoneAppBar} style={{ borderBottom: `1px solid ${accentColor}22` }}>
            <div className={styles.phoneAppDot} style={{ background: accentColor }} />
            <span className={styles.phoneAppTitle}>Dashboard</span>
          </div>
          <div className={styles.phoneBig} style={{ color: accentColor }}>{impact.value}</div>
          <div className={styles.phoneLbl}>{impact.label}</div>
          {[1,2,3,4].map(i => (
            <div key={i} className={styles.phoneListItem}>
              <div className={styles.phoneListIcon} style={{
                background: i === 1 ? `${accentColor}22` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${i === 1 ? `${accentColor}44` : 'transparent'}`,
              }} />
              <div className={styles.phoneListBody}>
                <div className={styles.phoneListLine1} />
                <div className={styles.phoneListLine2} />
              </div>
              {i === 1 && <div className={styles.phoneListBadge} style={{ background: `${accentColor}22`, color: accentColor }}>NEW</div>}
            </div>
          ))}
        </div>
      </div>
      {/* Secondary phone — analytics view */}
      <div className={styles.phoneSecondary}>
        <div className={styles.phoneNotch} />
        <div className={styles.phoneScreenTall}>
          <div className={styles.phoneAppBar} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div className={styles.phoneAppDot} style={{ background: '#00FFB2' }} />
            <span className={styles.phoneAppTitle}>Analytics</span>
          </div>
          <div className={styles.phoneMiniChart}>
            {[55,75,48,90,65,80,58].map((h, i) => (
              <div key={i} className={styles.phoneMiniBar} style={{ height: `${h}%`, background: i === 3 || i === 5 ? accentColor : 'rgba(255,255,255,0.07)' }} />
            ))}
          </div>
          {[60,85,45].map((w, i) => (
            <div key={i} className={styles.phoneProgRow}>
              <div className={styles.phoneProgFill} style={{ width: `${w}%`, background: i === 1 ? accentColor : 'rgba(255,255,255,0.07)' }} />
            </div>
          ))}
          {[1,2,3].map(i => (
            <div key={i} className={styles.phoneListItem} style={{ opacity: 0.6 }}>
              <div className={styles.phoneListIcon} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid transparent' }} />
              <div className={styles.phoneListBody}>
                <div className={styles.phoneListLine1} />
                <div className={styles.phoneListLine2} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectVisual({ project }: { project: Project }) {
  const color = ACCENT_HEX[project.accent];
  if (project.category === 'desktop') return <TerminalVisual accentColor={color} />;
  if (project.category === 'ai')      return <AIVisual accentColor={color} impact={project.impact} />;
  if (project.category === 'mobile')  return <MobileVisual accentColor={color} impact={project.impact} />;
  return <WebVisual stats={project.stats} accentColor={color} />;
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function WorksPage() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered =
    activeCategory === 'all'
      ? PROJECTS
      : PROJECTS.filter(p => p.category === activeCategory);

  return (
    <>
      <Header />
      <main className={styles.pageRoot}>

        {/* Background */}
        <div className={styles.bgGrid} />
        <div className={styles.bgOrb1} />
        <div className={styles.bgOrb2} />
        <div className={styles.bgOrb3} />

        {/* ── HERO ─────────────────────────────────────────────── */}
        <section className={styles.heroSection}>
          <div className={styles.heroSpotlight} />
          <div className={styles.heroInner}>

            {/* Left column */}
            <div className={styles.heroLeft}>
              <div className={styles.breadcrumb}>
                <Link href="/" className={styles.breadcrumbLink}>Home</Link>
                <ChevronRight size={12} className={styles.breadcrumbChevron} />
                <span className={styles.breadcrumbCurrent}>Our Works</span>
              </div>

              <div className={styles.heroBadge}>
                <span className={styles.heroBadgeDot} />
                PORTFOLIO // CASE STUDIES
              </div>

              <h1 className={styles.heroTitle}>
                Engineering That<br />
                <span className={styles.heroGradient}>Transforms Care</span>
              </h1>

              <p className={styles.heroDesc}>
                48 shipped projects. 200+ healthcare partners. Every system built
                HIPAA-native, sub-5ms, and production-hardened from day one.
              </p>

              <div className={styles.heroChips}>
                {[
                  { icon: <TrendingUp size={11} />,  label: '48+ Projects Shipped' },
                  { icon: <ShieldCheck size={11} />, label: 'HIPAA on Every Build' },
                  { icon: <Zap size={11} />,         label: 'Sub-5ms API Latency' },
                  { icon: <Clock size={11} />,       label: '99.99% Uptime SLA' },
                ].map((chip, i) => (
                  <div key={i} className={styles.heroChip}>
                    <span className={styles.heroChipIcon}>{chip.icon}</span>
                    {chip.label}
                  </div>
                ))}
              </div>

              <Link href="/booking" className={styles.heroCta}>
                Start Your Project
                <ArrowUpRight size={16} />
              </Link>
            </div>

            {/* Right column — JSON terminal */}
            <div className={styles.heroRight}>
              <div className={styles.heroTerminal}>
                <div className={styles.htHeader}>
                  <div className={styles.htDots}>
                    <span className={styles.htDotR} />
                    <span className={styles.htDotY} />
                    <span className={styles.htDotG} />
                  </div>
                  <span className={styles.htTitle}>portfolio_metrics.json</span>
                  <div className={styles.htLive}>
                    <span className={styles.htLiveDot} />LIVE
                  </div>
                </div>
                <div className={styles.htBody}>
                  <div className={styles.htBrace}>{'{'}</div>
                  {[
                    { key: 'projects_shipped',     val: '48',        color: '#00D9FF' },
                    { key: 'hospital_partners',    val: '200+',      color: '#00FFB2' },
                    { key: 'avg_uptime_sla',       val: '"99.99%"',  color: '#00FFB2' },
                    { key: 'breach_events',        val: '0',         color: '#00FFB2' },
                    { key: 'triage_accuracy',      val: '"94.7%"',   color: '#7C3AED' },
                    { key: 'daily_active_records', val: '"1.2M+"',   color: '#3B82F6' },
                    { key: 'avg_api_latency_ms',   val: '"< 3"',     color: '#00D9FF' },
                  ].map((item, i, arr) => (
                    <div key={i} className={styles.htLine} style={{ animationDelay: `${i * 0.12}s` }}>
                      <span className={styles.htKey}>  &quot;{item.key}&quot;:</span>
                      <span className={styles.htVal} style={{ color: item.color }}>{item.val}</span>
                      {i < arr.length - 1 && <span className={styles.htComma}>,</span>}
                    </div>
                  ))}
                  <div className={styles.htBrace}>{'}'}</div>
                  <div className={styles.htCursorLine}>
                    <span className={styles.htCursor}>_</span>
                  </div>
                </div>
              </div>

              <div className={`${styles.heroFloat} ${styles.heroFloat1}`}>
                <CheckCircle2 size={14} color="#00FFB2" />
                <div>
                  <div className={styles.heroFloatTitle}>Latest Deploy</div>
                  <div className={styles.heroFloatSub}>MediSync v4.2.1 — 3 hrs ago</div>
                </div>
              </div>

              <div className={`${styles.heroFloat} ${styles.heroFloat2}`}>
                <Activity size={14} color="#00D9FF" />
                <div>
                  <div className={styles.heroFloatTitle}>All Systems</div>
                  <div className={styles.heroFloatSub}>Operational · 99.99% uptime</div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── PROJECTS ─────────────────────────────────────────── */}
        <section className={styles.projectsSection}>
          <div className={styles.container}>

            {/* Filter bar */}
            <div className={styles.filterBar}>
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  className={`${styles.filterBtn} ${activeCategory === cat.id ? styles.filterBtnActive : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                  <span className={styles.filterBtnCount}>
                    {cat.id === 'all'
                      ? PROJECTS.length
                      : PROJECTS.filter(p => p.category === cat.id).length}
                  </span>
                </button>
              ))}
            </div>

            {/* Meta row */}
            <div className={styles.projectsMeta}>
              <span className={styles.projectsMetaCount}>
                <strong>{filtered.length}</strong>&nbsp;
                {activeCategory === 'all'
                  ? 'projects'
                  : CATEGORIES.find(c => c.id === activeCategory)?.label}
              </span>
              <div className={styles.projectsMetaDivider} />
            </div>

            {/* Grid */}
            <div className={styles.projectsGrid}>
              {filtered.map(project => {
                const color = ACCENT_HEX[project.accent];
                return (
                  <article
                    key={project.id}
                    className={`${styles.projectCard} ${project.featured ? styles.projectCardFeatured : ''}`}
                  >
                    {/* Top glow line */}
                    <div className={styles.cardTopLine}
                      style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
                    />

                    {/* Visual area — real cover image or animated fallback */}
                    <div className={styles.cardVisual}>
                      {project.coverImage ? (
                        <SafeImage
                          src={project.coverImage}
                          alt={project.name}
                          fallback={<ProjectVisual project={project} />}
                        />
                      ) : (
                        <ProjectVisual project={project} />
                      )}
                    </div>

                    {/* Category badge */}
                    <div className={styles.cardCatBadge}
                      style={{ color, borderColor: `${color}30`, background: `${color}0d` }}
                    >
                      {CAT_ICON[project.category]}
                      {project.categoryLabel}
                    </div>

                    {/* Heading */}
                    <h3 className={styles.cardName}>{project.name}</h3>
                    <p className={styles.cardTagline}>{project.tagline}</p>
                    <p className={styles.cardDesc}>{project.description}</p>

                    {/* Impact hero number */}
                    <div className={styles.cardImpact}>
                      <span className={styles.cardImpactVal} style={{ color, filter: `drop-shadow(0 0 16px ${color}88)` }}>
                        {project.impact.value}
                      </span>
                      <span className={styles.cardImpactLbl}>{project.impact.label}</span>
                    </div>

                    {/* Mini stats */}
                    <div className={styles.cardStats}>
                      {project.stats.map((s, i) => (
                        <div key={i} className={styles.cardStat}>
                          <span className={styles.cardStatVal}>{s.value}</span>
                          <span className={styles.cardStatLbl}>{s.label}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech stack */}
                    <div className={styles.cardTech}>
                      {project.tech.map((t, i) => (
                        <span key={i} className={styles.cardTechPill}>{t}</span>
                      ))}
                    </div>

                    {/* Footer CTA */}
                    <div className={styles.cardFooter}>
                      <Link href={`/works/${project.id}`} className={styles.cardCtaLink} style={{ color }}>
                        View Case Study <ArrowUpRight size={13} />
                      </Link>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.cardLiveBtn}
                          data-cursor="LINK"
                        >
                          <span className={styles.cardLiveDot} />
                          Live Site
                        </a>
                      )}
                    </div>

                    {/* Corner HUD brackets */}
                    <span className={styles.hud} data-pos="tl" />
                    <span className={styles.hud} data-pos="tr" />
                    <span className={styles.hud} data-pos="bl" />
                    <span className={styles.hud} data-pos="br" />
                  </article>
                );
              })}
            </div>

          </div>
        </section>

        {/* ── IMPACT STATS ─────────────────────────────────────── */}
        <section className={styles.impactSection}>
          <div className={styles.impactSpotlight} />
          <div className={styles.container}>
            <div className={styles.impactHeader}>
              <div className={styles.impactBadge}>BY THE NUMBERS</div>
              <h2 className={styles.impactTitle}>
                Built to perform.{' '}
                <em>Measured&nbsp;to&nbsp;prove&nbsp;it.</em>
              </h2>
            </div>
            <div className={styles.impactGrid}>
              {IMPACT_STATS.map((s, i) => (
                <div key={i} className={styles.impactCard}>
                  <div className={styles.impactCardGlow} style={{ background: s.color }} />
                  <span className={styles.impactVal} style={{ color: s.color }}>{s.value}</span>
                  <span className={styles.impactLbl}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── PROCESS ──────────────────────────────────────────── */}
        <section className={styles.processSection}>
          <div className={styles.container}>
            <div className={styles.processHeader}>
              <div className={styles.processBadge}>HOW WE BUILD</div>
              <h2 className={styles.processTitle}>
                From discovery to <em>deployment</em>
              </h2>
              <p className={styles.processDesc}>
                Every project follows the same battle-tested six-phase methodology —
                engineered for speed, compliance, and zero post-launch surprises.
              </p>
            </div>

            <div className={styles.processTrack}>
              <div className={styles.processConnector} />
              {PROCESS_STEPS.map((step, i) => (
                <div key={i} className={styles.processStep}>
                  <div className={styles.processNodeWrap}>
                    <div
                      className={styles.processNode}
                      style={{ borderColor: step.color, boxShadow: `0 0 24px ${step.color}33` }}
                    >
                      <span className={styles.processNum} style={{ color: step.color }}>{step.num}</span>
                    </div>
                    <div className={styles.processNodeGlow} style={{ background: step.color }} />
                  </div>
                  <h4 className={styles.processStepTitle}>{step.title}</h4>
                  <p className={styles.processStepDesc}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CTA />
      </main>
      <Footer />
    </>
  );
}
