'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Quote, TrendingUp } from 'lucide-react';
import styles from './Testimonials.module.css';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  quote: string;
  metric: string;
  metricLabel: string;
  audioDuration: string;
  avatarColor: string;
}

export default function Testimonials() {
  const [mounted, setMounted] = useState(false);
  const [activeAudio, setActiveAudio] = useState<number | null>(null);

  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);


  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: 'Dr. Ramesh K. Mehta',
      role: 'Director of Digital Operations',
      company: 'Apollo Pharmacies Group',
      quote: "ShelfCure is the engineering partner we've been seeking. The custom portals and database sync loops they built reduced our administrative overhead by 82%.",
      metric: '+82%',
      metricLabel: 'Admin Overhead Reduc.',
      audioDuration: '0:42',
      avatarColor: 'var(--color-cyan)',
    },
    {
      id: 2,
      name: 'Sunita Deshmukh',
      role: 'Chief Operating Officer',
      company: 'MetroCare Hospital Network',
      quote: "Their custom clinical mobile apps and secure desktop integrations streamlined patient data sharing across our centers, reducing triage delays by 40%.",
      metric: '-40%',
      metricLabel: 'Triage Latency Reduc.',
      audioDuration: '1:15',
      avatarColor: 'var(--color-neon-green)',
    },
    {
      id: 3,
      name: 'Alok R. Singhal',
      role: 'Head of Technology',
      company: 'MedKart Logistics India',
      quote: "ShelfCure designed secure APIs and a custom AI routing core that coordinates scheduling for 15,000+ daily clinical records. System uptime is a perfect 100%.",
      metric: '15,000+',
      metricLabel: 'Daily Record Syncs',
      audioDuration: '0:58',
      avatarColor: 'var(--color-purple)',
    },
  ];

  const handleAudioToggle = (id: number) => {
    setActiveAudio((prev) => (prev === id ? null : id));
  };

  return (
    <section className={styles.testimonialsSection}>
      {/* Moving Ambient Gradient Mesh */}
      <div className={styles.gradientMesh} />

      <div className={styles.wrapper}>
        <div className={styles.header}>
          <div className={styles.sub}>ENTERPRISE VALIDATION</div>
          <h2 className={styles.mainTitle}>Vouched by Leading Operations</h2>
        </div>

        {/* 3D Floating Testimonial Cards */}
        <div className={styles.cardsGrid}>
          {testimonials.map((t, idx) => {
            const isPlaying = activeAudio === t.id;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 50, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{
                  type: 'spring',
                  damping: 20,
                  stiffness: 90,
                  delay: idx * 0.15,
                }}
                className={`glass-panel ${styles.testimonialCard}`}
                style={{
                  // Subtle alternate y-offset float to create height depth
                  transform: `translateY(${idx % 2 === 0 ? '-10px' : '10px'})`,
                }}
                data-cursor={isPlaying ? 'PAUSE' : 'PLAY'}
              >
                {/* Visual Audio Waveform on Card Background */}
                <div className={styles.waveformBackground}>
                  {mounted && Array.from({ length: 24 }).map((_, barIdx) => {
                    const height = (15 + Math.sin(barIdx * 0.4) * 10).toFixed(2);
                    const delay = (barIdx * 0.08).toFixed(2);
                    return (
                      <div
                        key={barIdx}
                        className={`${styles.waveBar} ${isPlaying ? styles.waveBarAnimating : ''}`}
                        style={{
                          height: `${height}px`,
                          animationDelay: `${delay}s`,
                        }}
                      />
                    );
                  })}
                </div>

                <div className={styles.cardHeader}>
                  <div className={styles.quoteIconBox}>
                    <Quote size={20} className={styles.quoteIcon} />
                  </div>
                  <div
                    className={styles.playerTrigger}
                    onClick={() => handleAudioToggle(t.id)}
                  >
                    {isPlaying ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: '1px' }} />}
                    <span>{isPlaying ? 'PLAYING STATEMENT' : 'LISTEN LOG'}</span>
                    <span className={styles.audioDur}>{t.audioDuration}</span>
                  </div>
                </div>

                <p className={styles.quoteText}>&ldquo;{t.quote}&rdquo;</p>

                <div className={styles.clientProfile}>
                  <div className={styles.avatar} style={{ backgroundColor: t.avatarColor }}>
                    {t.name.split(' ').pop()?.[0]}
                  </div>
                  <div className={styles.profileText}>
                    <h4>{t.name}</h4>
                    <p>{t.role}</p>
                    <strong>{t.company}</strong>
                  </div>
                </div>

                {/* Live Count Up Statistics display */}
                <div className={styles.impactMetric}>
                  <div className={styles.metricHeader}>
                    <TrendingUp size={12} className={styles.metricIcon} />
                    <span>SYSTEM IMPACT</span>
                  </div>
                  <div className={styles.metricContent}>
                    <h3>{t.metric}</h3>
                    <span>{t.metricLabel}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
