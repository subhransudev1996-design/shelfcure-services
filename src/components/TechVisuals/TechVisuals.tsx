'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Brain, Zap, ShieldCheck, Activity } from 'lucide-react';
import styles from './TechVisuals.module.css';

const SLIDES = [
  {
    src: '/hero-img/ezgif-frame-003.jpg',
    label: 'Neural Clinical Intelligence',
    desc: 'AI triage routing engine analysing patient vitals in real time',
    accent: '#00D9FF',
  },
  {
    src: '/hero-img/ezgif-frame-060.jpg',
    label: 'Adaptive Healthcare Interface',
    desc: 'Live ECG monitoring with predictive anomaly detection',
    accent: '#00FFB2',
  },
  {
    src: '/hero-img/ezgif-frame-120.jpg',
    label: 'Real-time Diagnostics Core',
    desc: 'Sub-200ms inference processing across all connected facilities',
    accent: '#7C3AED',
  },
  {
    src: '/hero-img/ezgif-frame-200.jpg',
    label: 'Clinical AI Operations',
    desc: 'Seamless integration across 200+ healthcare partner networks',
    accent: '#3B82F6',
  },
];

const STATS = [
  { icon: <Brain size={14} />,       value: '94.7%',  label: 'Triage Accuracy' },
  { icon: <Zap size={14} />,         value: '<200ms', label: 'AI Inference' },
  { icon: <ShieldCheck size={14} />, value: 'HIPAA',  label: 'Compliant' },
  { icon: <Activity size={14} />,    value: '1M+',    label: 'Daily Records' },
];

export default function TechVisuals() {
  const [active, setActive] = useState(0);

  // Auto-advance every 4 s; resets whenever `active` changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setActive(a => (a + 1) % SLIDES.length);
    }, 4000);
    return () => clearTimeout(timer);
  }, [active]);

  const slide = SLIDES[active];

  const handleThumb = (i: number) => {
    setActive(i);
  };

  return (
    <section className={styles.section}>
      {/* Ambient background orbs */}
      <div className={styles.bgLeft} />
      <div className={styles.bgRight} />

      <div className={styles.inner}>

        {/* ── Left: text column ──────────────────────────────── */}
        <div className={styles.textCol}>
          <div className={styles.badge}>
            <Brain size={12} />
            AI-POWERED TECHNOLOGY
          </div>

          <h2 className={styles.title}>
            Built for the<br />
            <span className={styles.titleAccent}>AI Era</span> of Healthcare
          </h2>

          <p className={styles.desc}>
            Every system we ship is engineered with neural intelligence at its
            core — from real-time triage routing to predictive diagnostics,
            running across 200+ clinical networks today.
          </p>

          <div className={styles.statsGrid}>
            {STATS.map((s, i) => (
              <div key={i} className={styles.stat}>
                <div className={styles.statIcon}>{s.icon}</div>
                <div className={styles.statBody}>
                  <span className={styles.statVal}>{s.value}</span>
                  <span className={styles.statLbl}>{s.label}</span>
                </div>
              </div>
            ))}
          </div>

          <Link href="/works" className={styles.cta}>
            Explore All Projects
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* ── Right: visual column ───────────────────────────── */}
        <div className={styles.visualCol}>

          {/* Reactive ambient glow */}
          <div
            className={styles.glow}
            style={{
              background: `radial-gradient(ellipse 70% 60% at 50% 45%, ${slide.accent}28, transparent 70%)`,
            }}
          />

          {/* Browser-chrome image card */}
          <div className={styles.imageCard}>

            {/* Browser top bar */}
            <div className={styles.browserBar}>
              <div className={styles.browserDots}>
                <span className={styles.dot} style={{ background: '#ef4444' }} />
                <span className={styles.dot} style={{ background: '#f59e0b' }} />
                <span className={styles.dot} style={{ background: '#10b981' }} />
              </div>
              <div className={styles.browserUrl}>
                shelfcure.app &nbsp;—&nbsp; {slide.label}
              </div>
              <div className={styles.browserLive} style={{ color: slide.accent }}>
                <span className={styles.liveDot} style={{ background: slide.accent }} />
                LIVE
              </div>
            </div>

            {/* Image crossfade area */}
            <div className={styles.imageArea}>
              {SLIDES.map((s, i) => (
                <div
                  key={i}
                  className={`${styles.imageSlide} ${i === active ? styles.imageSlideActive : ''}`}
                >
                  <Image
                    src={s.src}
                    alt={s.label}
                    fill
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    style={{ objectFit: 'cover' }}
                    priority={i === 0}
                  />
                </div>
              ))}

              {/* Auto-progress bar */}
              <div className={styles.progressBar}>
                <div
                  key={active}
                  className={styles.progressFill}
                  style={{ background: slide.accent }}
                />
              </div>

              {/* Caption overlay */}
              <div className={styles.caption}>
                <span className={styles.captionLabel}>{slide.label}</span>
                <span className={styles.captionDesc}>{slide.desc}</span>
              </div>

              {/* Slide counter */}
              <div className={styles.counter}>
                {String(active + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Thumbnail strip */}
          <div className={styles.thumbs}>
            {SLIDES.map((s, i) => (
              <button
                key={i}
                onClick={() => handleThumb(i)}
                className={`${styles.thumb} ${i === active ? styles.thumbActive : ''}`}
                style={i === active
                  ? { borderColor: slide.accent, boxShadow: `0 0 14px ${slide.accent}44` }
                  : {}
                }
                aria-label={s.label}
              >
                <Image
                  src={s.src}
                  alt={s.label}
                  fill
                  sizes="120px"
                  style={{ objectFit: 'cover' }}
                />
              </button>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
