'use client';

import React, { useState, useCallback, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronRight, ArrowLeft, ArrowRight, ArrowUpRight, X, ZoomIn,
} from 'lucide-react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import CTA from '@/components/CTA/CTA';
import { PROJECTS, ACCENT_HEX, CAT_ICON, type Screenshot } from '../data';
import styles from './slug.module.css';

// ─── SafeImage ───────────────────────────────────────────────────────────────

function SafeImage({
  src, alt, fill, width, height, priority, sizes, className, style,
}: {
  src: string; alt: string; fill?: boolean; width?: number; height?: number;
  priority?: boolean; sizes?: string; className?: string; style?: React.CSSProperties;
}) {
  const [err, setErr] = useState(false);

  if (!src || err) {
    return (
      <div className={styles.imgPlaceholder}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.25">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className={styles.imgPlaceholderText}>Screenshot pending</span>
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={src} alt={alt} fill
        sizes={sizes ?? '100vw'}
        style={{ objectFit: 'cover', ...style }}
        className={className}
        priority={priority}
        onError={() => setErr(true)}
      />
    );
  }

  return (
    <Image
      src={src} alt={alt}
      width={width ?? 1200} height={height ?? 800}
      sizes={sizes}
      style={style}
      className={className}
      priority={priority}
      onError={() => setErr(true)}
    />
  );
}

// ─── Screenshot type label map ───────────────────────────────────────────────

const SHOT_LABEL: Record<Screenshot['type'], string> = {
  fullpage:   'Full Page',
  panel:      'Panel',
  automation: 'Automation',
  mobile:     'Mobile',
};

// ─── Hero visual fallback (used when no heroImage) ───────────────────────────

function HeroFallback({ accentColor, category }: { accentColor: string; category: string }) {
  const lines =
    category === 'desktop'
      ? ['[COM3] DEVICE CONNECTED', 'protocol: HL7 v2.5', 'stream: ACTIVE · 0 errors', 'packets_recv: 48,291', 'throughput: 4.8 kB/s', 'checksum: OK']
      : category === 'ai'
      ? ['model: neural-triage-v3', 'inference_time: 187ms', 'accuracy: 94.7%', 'confidence: HIGH', 'route: CRITICAL → ICU', 'status: PROCESSED']
      : category === 'mobile'
      ? ['app_version: 3.1.4', 'sync_status: ONLINE', 'events_today: 8,241', 'inventory_alerts: 3', 'last_sync: 12s ago', 'offline_queue: 0']
      : ['api_latency: 2.8ms', 'active_sessions: 2,411', 'uptime: 99.99%', 'db_queries/s: 1,240', 'cache_hit_rate: 94%', 'alerts: 0'];

  return (
    <div className={styles.heroFallback}>
      <div className={styles.heroFallbackGlow} style={{ background: accentColor }} />
      <div className={styles.heroFallbackGrid} />
      <div className={styles.heroFallbackTerminal}>
        <div className={styles.hftHeader}>
          <span className={styles.hftDot} style={{ background: '#ef4444' }} />
          <span className={styles.hftDot} style={{ background: '#f59e0b' }} />
          <span className={styles.hftDot} style={{ background: '#10b981' }} />
          <span className={styles.hftTitle}>system_status.log</span>
          <span className={styles.hftLive} style={{ color: accentColor }}>● LIVE</span>
        </div>
        <div className={styles.hftBody}>
          {lines.map((line, i) => (
            <div key={i} className={styles.hftLine} style={{ animationDelay: `${i * 0.1}s` }}>
              <span className={styles.hftPrompt} style={{ color: i % 2 === 0 ? accentColor : '#00FFB2' }}>›</span>
              <span className={styles.hftText}>{line}</span>
            </div>
          ))}
          <div className={styles.hftCursor} style={{ color: accentColor }}>_</div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const project = PROJECTS.find(p => p.id === slug);
  const projectIndex = PROJECTS.findIndex(p => p.id === slug);
  const prevProject = projectIndex > 0 ? PROJECTS[projectIndex - 1] : null;
  const nextProject = projectIndex < PROJECTS.length - 1 ? PROJECTS[projectIndex + 1] : null;

  const [activeShotType, setActiveShotType] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = useCallback((i: number) => setLightboxIndex(i), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const prevShot = useCallback(() =>
    setLightboxIndex(i => (i !== null && i > 0 ? i - 1 : i)), []);
  const nextShot = useCallback((total: number) =>
    setLightboxIndex(i => (i !== null && i < total - 1 ? i + 1 : i)), []);

  if (!project) {
    return (
      <>
        <Header />
        <main className={styles.notFound}>
          <h1>Project not found</h1>
          <Link href="/works">← Back to Works</Link>
        </main>
        <Footer />
      </>
    );
  }

  const color = ACCENT_HEX[project.accent];
  const shots = project.screenshots ?? [];
  const filteredShots =
    activeShotType === 'all' ? shots : shots.filter(s => s.type === activeShotType);
  const shotTypes: string[] = ['all', ...Array.from(new Set(shots.map(s => s.type)))];

  return (
    <>
      <Header />
      <main className={styles.pageRoot}>

        {/* Background */}
        <div className={styles.bgGrid} />
        <div className={styles.bgOrb1} />
        <div className={styles.bgOrb2} />

        {/* ── HERO ─────────────────────────────────────────────── */}
        <section className={styles.heroSection}>
          {/* Image / fallback */}
          <div className={styles.heroImageWrap}>
            {project.heroImage ? (
              <SafeImage
                src={project.heroImage}
                alt={project.name}
                fill priority
                sizes="100vw"
              />
            ) : (
              <HeroFallback accentColor={color} category={project.category} />
            )}
          </div>
          <div className={styles.heroOverlay} />

          {/* Content overlay */}
          <div className={styles.heroContent}>
            {/* Breadcrumb */}
            <div className={styles.breadcrumb}>
              <Link href="/" className={styles.breadcrumbLink}>Home</Link>
              <ChevronRight size={12} className={styles.breadcrumbChevron} />
              <Link href="/works" className={styles.breadcrumbLink}>Works</Link>
              <ChevronRight size={12} className={styles.breadcrumbChevron} />
              <span className={styles.breadcrumbCurrent}>{project.name}</span>
            </div>

            {/* Category badge */}
            <div
              className={styles.catBadge}
              style={{ color, borderColor: `${color}35`, background: `${color}10` }}
            >
              {CAT_ICON[project.category]}
              {project.categoryLabel}
            </div>

            {/* Title + tagline */}
            <h1 className={styles.heroTitle}>{project.name}</h1>
            <p className={styles.heroTagline}>{project.tagline}</p>

            {/* Inline stats */}
            <div className={styles.heroStats}>
              <div className={styles.heroStat}>
                <span className={styles.heroStatVal} style={{ color }}>{project.impact.value}</span>
                <span className={styles.heroStatLbl}>{project.impact.label}</span>
              </div>
              <div className={styles.heroStatDivider} />
              {project.stats.map((s, i) => (
                <React.Fragment key={i}>
                  <div className={styles.heroStat}>
                    <span className={styles.heroStatVal}>{s.value}</span>
                    <span className={styles.heroStatLbl}>{s.label}</span>
                  </div>
                  {i < project.stats.length - 1 && (
                    <div className={styles.heroStatDivider} />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Action buttons */}
            <div className={styles.heroActions}>
              <Link href="/works" className={styles.backBtn}>
                <ArrowLeft size={15} />
                All Works
              </Link>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.liveBtn}
                  style={{ borderColor: `${color}50`, color }}
                  data-cursor="LINK"
                >
                  <span className={styles.liveBtnDot} style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
                  Visit Live Site
                  <ArrowUpRight size={13} />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ── OVERVIEW ─────────────────────────────────────────── */}
        <section className={styles.overviewSection}>
          <div className={styles.container}>
            <div className={styles.overviewGrid}>

              {/* Left — description, challenge, solution */}
              <div className={styles.overviewLeft}>
                <div className={styles.sectionLabel}>About This Project</div>
                <p className={styles.overviewDesc}>{project.description}</p>

                {project.challenge && (
                  <div className={styles.overviewBlock}>
                    <div className={styles.overviewBlockLabel} style={{ color }}>
                      The Challenge
                    </div>
                    <p className={styles.overviewBlockText}>{project.challenge}</p>
                  </div>
                )}

                {project.solution && (
                  <div className={styles.overviewBlock}>
                    <div className={styles.overviewBlockLabel} style={{ color: '#00FFB2' }}>
                      Our Solution
                    </div>
                    <p className={styles.overviewBlockText}>{project.solution}</p>
                  </div>
                )}
              </div>

              {/* Right — facts card */}
              <div className={styles.overviewRight}>
                <div className={styles.factsCard}>
                  <div
                    className={styles.factsCardTopLine}
                    style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
                  />

                  <div className={styles.factsImpact}>
                    <span className={styles.factsImpactVal} style={{ color, filter: `drop-shadow(0 0 20px ${color}88)` }}>
                      {project.impact.value}
                    </span>
                    <span className={styles.factsImpactLbl}>{project.impact.label}</span>
                  </div>

                  <div className={styles.factsDivider} />

                  <div className={styles.factsList}>
                    {project.client && (
                      <div className={styles.factsItem}>
                        <span className={styles.factsKey}>Client</span>
                        <span className={styles.factsVal}>{project.client}</span>
                      </div>
                    )}
                    {project.year && (
                      <div className={styles.factsItem}>
                        <span className={styles.factsKey}>Year</span>
                        <span className={styles.factsVal}>{project.year}</span>
                      </div>
                    )}
                    {project.duration && (
                      <div className={styles.factsItem}>
                        <span className={styles.factsKey}>Duration</span>
                        <span className={styles.factsVal}>{project.duration}</span>
                      </div>
                    )}
                    {project.stats.map((s, i) => (
                      <div key={i} className={styles.factsItem}>
                        <span className={styles.factsKey}>{s.label}</span>
                        <span className={styles.factsVal}>{s.value}</span>
                      </div>
                    ))}
                  </div>

                  <div className={styles.factsDivider} />

                  <div className={styles.factsTechLabel}>Tech Stack</div>
                  <div className={styles.factsTech}>
                    {project.tech.map((t, i) => (
                      <span
                        key={i}
                        className={styles.factsTechPill}
                        style={{ borderColor: `${color}25` }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── SCREENSHOTS ──────────────────────────────────────── */}
        <section className={styles.screenshotsSection}>
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionLabel}>Visual Documentation</div>
              <h2 className={styles.sectionTitle}>
                Screenshots &amp; <em style={{ color }}>Recordings</em>
              </h2>
            </div>

            {/* Filter tabs — only shown when there are shots of multiple types */}
            {shots.length > 0 && shotTypes.length > 2 && (
              <div className={styles.shotTabs}>
                {shotTypes.map(t => (
                  <button
                    key={t}
                    className={`${styles.shotTab} ${activeShotType === t ? styles.shotTabActive : ''}`}
                    style={activeShotType === t
                      ? { background: color, color: '#050816', borderColor: color }
                      : {}}
                    onClick={() => setActiveShotType(t)}
                  >
                    {t === 'all' ? 'All' : SHOT_LABEL[t as Screenshot['type']]}
                    <span className={styles.shotTabCount}>
                      {t === 'all' ? shots.length : shots.filter(s => s.type === t).length}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Grid */}
            {filteredShots.length > 0 ? (
              <div className={styles.shotsGrid}>
                {filteredShots.map((shot, i) => (
                  <div
                    key={i}
                    className={`${styles.shotCard} ${i === 0 ? styles.shotCardFeatured : ''}`}
                    onClick={() => openLightbox(i)}
                  >
                    <div className={styles.shotImageWrap}>
                      <SafeImage src={shot.src} alt={shot.caption} fill sizes="(max-width:768px) 100vw, 33vw" />
                      <div className={styles.shotOverlay}>
                        <div className={styles.shotZoomBtn}>
                          <ZoomIn size={18} />
                        </div>
                      </div>
                      <div
                        className={styles.shotTypeBadge}
                        style={{ background: `${color}18`, color, borderColor: `${color}40` }}
                      >
                        {SHOT_LABEL[shot.type]}
                      </div>
                    </div>
                    <div className={styles.shotCaption}>{shot.caption}</div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty state */
              <div className={styles.shotsEmpty}>
                <div className={styles.shotsEmptyIcon} style={{ color }}>
                  <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                </div>
                <div className={styles.shotsEmptyTitle}>Screenshots coming soon</div>
                <div className={styles.shotsEmptyDesc}>
                  Add images to{' '}
                  <code className={styles.shotsEmptyCode}>public/works/{project.id}/</code>
                  {' '}and register them in{' '}
                  <code className={styles.shotsEmptyCode}>src/app/works/data.tsx</code>
                  {' '}under{' '}
                  <code className={styles.shotsEmptyCode}>screenshots</code>.
                </div>
                <div className={styles.shotsEmptyTypes}>
                  <span>Supported types:</span>
                  {(['fullpage', 'panel', 'automation', 'mobile'] as Screenshot['type'][]).map(t => (
                    <span key={t} className={styles.shotsEmptyType} style={{ color, borderColor: `${color}30`, background: `${color}0a` }}>
                      {SHOT_LABEL[t]}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── VIDEO ────────────────────────────────────────────── */}
        {project.videoUrl && (
          <section className={styles.videoSection}>
            <div className={styles.container}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionLabel}>Demo</div>
                <h2 className={styles.sectionTitle}>
                  See It in <em style={{ color }}>Action</em>
                </h2>
              </div>
              <div className={styles.videoWrap}>
                <iframe
                  src={project.videoUrl}
                  title={`${project.name} demo`}
                  className={styles.videoFrame}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </section>
        )}

        {/* ── PROJECT NAVIGATION ───────────────────────────────── */}
        <section className={styles.projectNav}>
          <div className={styles.container}>
            <Link href="/works" className={styles.navBackAll}>
              <ArrowLeft size={15} />
              Back to All Works
            </Link>

            <div className={styles.navPrevNext}>
              {prevProject ? (
                <Link href={`/works/${prevProject.id}`} className={styles.navPrev}>
                  <ArrowLeft size={14} />
                  <div>
                    <div className={styles.navPrevNextLabel}>Previous Project</div>
                    <div className={styles.navPrevNextName}>{prevProject.name}</div>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {nextProject ? (
                <Link href={`/works/${nextProject.id}`} className={styles.navNext}>
                  <div>
                    <div className={styles.navPrevNextLabel}>Next Project</div>
                    <div className={styles.navPrevNextName}>{nextProject.name}</div>
                  </div>
                  <ArrowRight size={14} />
                </Link>
              ) : (
                <div />
              )}
            </div>
          </div>
        </section>

        <CTA />

        {/* ── LIGHTBOX ─────────────────────────────────────────── */}
        {lightboxIndex !== null && filteredShots[lightboxIndex] && (
          <div className={styles.lightbox} onClick={closeLightbox}>
            <button className={styles.lightboxClose} onClick={closeLightbox}>
              <X size={20} />
            </button>

            <button
              className={styles.lightboxNav}
              data-dir="prev"
              onClick={e => { e.stopPropagation(); prevShot(); }}
              disabled={lightboxIndex === 0}
            >
              <ArrowLeft size={20} />
            </button>

            <div className={styles.lightboxContent} onClick={e => e.stopPropagation()}>
              <div className={styles.lightboxImageWrap}>
                <SafeImage
                  src={filteredShots[lightboxIndex].src}
                  alt={filteredShots[lightboxIndex].caption}
                  fill
                  sizes="90vw"
                  priority
                />
              </div>
              <div className={styles.lightboxMeta}>
                <span
                  className={styles.lightboxTypeBadge}
                  style={{ color, background: `${color}15`, borderColor: `${color}35` }}
                >
                  {SHOT_LABEL[filteredShots[lightboxIndex].type]}
                </span>
                <span className={styles.lightboxCaption}>
                  {filteredShots[lightboxIndex].caption}
                </span>
                <span className={styles.lightboxCounter}>
                  {lightboxIndex + 1} / {filteredShots.length}
                </span>
              </div>
            </div>

            <button
              className={styles.lightboxNav}
              data-dir="next"
              onClick={e => { e.stopPropagation(); nextShot(filteredShots.length); }}
              disabled={lightboxIndex === filteredShots.length - 1}
            >
              <ArrowRight size={20} />
            </button>
          </div>
        )}

      </main>
      <Footer />
    </>
  );
}
