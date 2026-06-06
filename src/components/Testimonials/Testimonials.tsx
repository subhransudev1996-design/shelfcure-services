'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, ArrowRight, Play } from 'lucide-react';
import Link from 'next/link';
import styles from './Testimonials.module.css';

const FEED = [
  { day: 'MON', date: '2 JUN',  name: 'Apollo Pharmacies',  type: 'Project kickoff call',     time: '9:30 – 10:30 AM',  dur: '1hr',  color: '#00D9FF', initials: 'AP' },
  { day: 'TUE', date: '3 JUN',  name: 'MetroCare Network',  type: 'System deployment review', time: '10:00 – 11:00 AM', dur: '1hr',  color: '#00FFB2', initials: 'MC' },
  { day: 'TUE', date: '3 JUN',  name: 'MedKart Logistics',  type: 'API integration sync',     time: '2:00 – 2:30 PM',   dur: '30m', color: '#7C3AED', initials: 'ML' },
  { day: 'THU', date: '5 JUN',  name: 'HealthFirst Clinic', type: 'ERP onboarding session',   time: '11:00 AM – 12:00', dur: '1hr',  color: '#00D9FF', initials: 'HF' },
  { day: 'FRI', date: '6 JUN',  name: 'CityMed Hospital',   type: 'Mobile app handoff',       time: '3:00 – 4:00 PM',   dur: '1hr',  color: '#00FFB2', initials: 'CM' },
  { day: 'FRI', date: '6 JUN',  name: 'NovaCare Systems',   type: 'Desktop software demo',    time: '4:30 – 5:00 PM',   dur: '30m', color: '#7C3AED', initials: 'NC' },
];

const CYCLE = 22; // seconds per full loop

const PARTNERS = [
  { initials: 'AP', color: '#00D9FF' },
  { initials: 'MC', color: '#00FFB2' },
  { initials: 'ML', color: '#7C3AED' },
  { initials: 'HF', color: '#F59E0B' },
];

export default function Testimonials() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);

  return (
    <section className={styles.section}>
      {/* distinct section bg */}
      <div className={styles.sectionBg} />

      <div className={styles.wrapper}>

        {/* ── LEFT ──────────────────────────────────────────────── */}
        <motion.div
          className={styles.left}
          initial={{ opacity: 0, x: -36 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            TAKING NEW PROJECTS
          </div>

          <h2 className={styles.headline}>
            Trusted by clinics,{' '}
            <span className={styles.accent}>hospitals</span>
            {' '}&amp; health networks
          </h2>

          <p className={styles.sub}>
            From EMR portals to patient-facing mobile apps, we ship
            clinical-grade software that scales across India's
            healthcare infrastructure.
          </p>

          <div className={styles.ctaRow}>
            <Link href="/contact" className={styles.ctaPrimary} data-cursor="CONNECT">
              Start a Project <ArrowRight size={14} />
            </Link>
            <Link href="/works" className={styles.ctaGhost} data-cursor="SELECT">
              <Play size={11} fill="currentColor" /> View Our Work
            </Link>
          </div>

          <div className={styles.proof}>
            <div className={styles.proofBlock}>
              <div className={styles.avatarStack}>
                {PARTNERS.map((p, i) => (
                  <div
                    key={i}
                    className={styles.avatar}
                    style={{ background: p.color, zIndex: PARTNERS.length - i }}
                  >
                    {p.initials}
                  </div>
                ))}
              </div>
              <div className={styles.proofMeta}>
                <span className={styles.proofLabel}>TRUSTED PARTNERS</span>
                <span className={styles.proofSub}>Healthcare enterprises</span>
              </div>
            </div>

            <div className={styles.proofDivider} />

            <div className={styles.proofBlock}>
              <div className={styles.stars}>
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={15} fill="#F59E0B" stroke="none" />
                ))}
              </div>
              <div className={styles.proofMeta}>
                <span className={styles.proofLabel}>RATED EXCELLENT: 5/5</span>
                <span className={styles.proofSub}>Client satisfaction score</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── RIGHT — free-floating card loop ───────────────────── */}
        <div className={styles.feedWrap}>
          {/* fade masks — no box, just soft edges */}
          <div className={styles.fadeTop} />
          <div className={styles.fadeBottom} />

          {mounted && FEED.map((item, i) => (
            <div
              key={i}
              className={styles.card}
              style={{
                animationDelay: `-${(i / FEED.length) * CYCLE}s`,
                animationDuration: `${CYCLE}s`,
              }}
            >
              {/* day pill */}
              <span className={styles.dayPill}>{item.day} · {item.date}</span>

              <div className={styles.cardInner}>
                <div
                  className={styles.cardAvatar}
                  style={{ background: item.color }}
                >
                  {item.initials}
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.cardTitle}>
                    {item.type}:{' '}
                    <strong style={{ color: '#fff' }}>{item.name}</strong>
                  </div>
                  <div className={styles.cardTime}>{item.time}</div>
                </div>

                <div
                  className={styles.cardDur}
                  style={{ color: item.color, borderColor: `${item.color}40` }}
                >
                  {item.dur}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
