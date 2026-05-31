'use client';

import { useEffect, useState } from 'react';
import { Mail, Phone, MapPin, ArrowUp, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './Footer.module.css';

const stats = [
  { value: '16,420+', label: 'Clinical Deployments', color: '#00D9FF' },
  { value: '200+',    label: 'Hospital Partners',    color: '#00FFB2' },
  { value: '99.99%',  label: 'Uptime SLA',           color: '#7C3AED' },
  { value: '8',       label: 'States Covered',       color: '#00D9FF' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleScrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className={styles.footer}>
      {/* Background grid */}
      <div className={styles.gridOverlay} />

      {/* Ambient orbs */}
      <div className={styles.footerGlowOrb1} />
      <div className={styles.footerGlowOrb2} />
      <div className={styles.footerGlowOrb3} />

      {/* ECG heartbeat divider */}
      <div className={styles.dividerContainer}>
        <svg className={styles.ecgSvg} viewBox="0 0 1440 40" preserveAspectRatio="none">
          <path
            d="M0,20 L320,20 L340,20 L348,5 L356,35 L364,20 L380,20 L720,20 L740,20 L748,5 L756,35 L764,20 L780,20 L1100,20 L1120,20 L1128,5 L1136,35 L1144,20 L1160,20 L1440,20"
            className={styles.ecgBgPath}
          />
          <path
            d="M0,20 L320,20 L340,20 L348,5 L356,35 L364,20 L380,20 L720,20 L740,20 L748,5 L756,35 L764,20 L780,20 L1100,20 L1120,20 L1128,5 L1136,35 L1144,20 L1160,20 L1440,20"
            className={styles.ecgPulsePath}
          />
        </svg>
      </div>

      <div className={styles.wrapper}>

        {/* ── Stats strip ── */}
        <div className={styles.statsStrip}>
          {stats.map((s, i) => (
            <div key={i} className={styles.statCard}>
              <div className={styles.statCardInner}>
                <span className={styles.statValue} style={{ color: s.color }}>
                  {s.value}
                </span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
              {i < stats.length - 1 && <div className={styles.statDivider} />}
            </div>
          ))}
        </div>

        {/* ── Main columns ── */}
        <div className={styles.topSection}>

          {/* Brand col */}
          <div className={styles.brandCol}>
            <div
              className={styles.logoRow}
              onClick={handleScrollToTop}
              style={{ cursor: 'pointer' }}
              data-cursor="HOME"
            >
              <Image
                src="/logo.png"
                alt="ShelfCure Logo"
                width={130}
                height={30}
                className={styles.logoImage}
              />
            </div>

            <p className={styles.brandDesc}>
              ShelfCure develops custom web applications, patient mobile apps, secure desktop systems,
              and tailored integrations that unite healthcare operations.
            </p>

            {/* HIPAA badge */}
            <div className={styles.hipaaBadge}>
              <ShieldCheck size={12} className={styles.hipaaIcon} />
              <span>HIPAA COMPLIANT INFRASTRUCTURE</span>
            </div>

            {/* Social icons */}
            <div className={styles.socialRow}>
              {[
                {
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                    </svg>
                  ),
                  link: '#',
                  label: 'Twitter',
                },
                {
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect x="2" y="9" width="4" height="12" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                  ),
                  link: '#',
                  label: 'LinkedIn',
                },
                {
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                      <path d="M9 18c-4.51 2-5-2-7-2" />
                    </svg>
                  ),
                  link: '#',
                  label: 'GitHub',
                },
              ].map((soc, idx) => (
                <div key={idx} className={styles.socialWrapper}>
                  <a href={soc.link} className={styles.socialIcon} data-cursor="LINK" aria-label={soc.label}>
                    <div className={styles.hudRingOuter} />
                    <div className={styles.hudRingInner} />
                    <div className={styles.iconContainer}>{soc.icon}</div>
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Col: Services */}
          <div className={styles.linksCol}>
            <div className={styles.colHeader}>
              <span className={styles.colHeaderDot} />
              <h4>DEVELOPMENT SERVICES</h4>
            </div>
            <ul>
              <li><Link href="/services?tab=web"     data-cursor="SELECT">Web &amp; Clinical Portals</Link></li>
              <li><Link href="/services?tab=mobile"  data-cursor="SELECT">Mobile App Development</Link></li>
              <li><Link href="/services?tab=desktop" data-cursor="SELECT">Desktop Client Systems</Link></li>
              <li><Link href="/services?tab=ai"      data-cursor="SELECT">Custom Software &amp; AI Core</Link></li>
            </ul>
          </div>

          {/* Col: Ecosystem */}
          <div className={styles.linksCol}>
            <div className={styles.colHeader}>
              <span className={styles.colHeaderDot} />
              <h4>Ecosystem</h4>
            </div>
            <ul>
              <li><Link href="/#ecosystem" data-cursor="SELECT">National Map</Link></li>
              <li><Link href="/about"      data-cursor="SELECT">Company Manifesto</Link></li>
              <li><Link href="/booking"   data-cursor="SELECT">Booking Scheduler</Link></li>
              <li><Link href="/contact"   data-cursor="SELECT">Contact Us</Link></li>
            </ul>
          </div>

          {/* Col: Contact */}
          <div className={styles.linksCol}>
            <div className={styles.colHeader}>
              <span className={styles.colHeaderDot} />
              <h4>NERVOUS CENTERS</h4>
            </div>
            <ul className={styles.contactDetails}>
              <li>
                <span className={styles.contactItemIcon}><MapPin size={12} /></span>
                <span>Bengaluru, Karnataka, India</span>
              </li>
              <li>
                <a href="mailto:ops@shelfcure.com" data-cursor="SELECT">
                  <span className={styles.contactItemIcon}><Mail size={12} /></span>
                  <span>ops@shelfcure.com</span>
                </a>
              </li>
              <li>
                <span className={styles.contactItemIcon}><Phone size={12} /></span>
                <span>+91 80 4920 1832</span>
              </li>
            </ul>

            {/* Mini CTA */}
            <Link href="/contact" className={styles.footerCtaBtn} data-cursor="CONNECT">
              Start a Project
              <span className={styles.footerCtaArrow}>→</span>
            </Link>
          </div>

        </div>

        {/* ── Bottom bar ── */}
        <div className={styles.bottomSection}>
          <div className={styles.bottomLeft}>
            <span className={styles.copyright}>
              &copy; {currentYear} ShelfCure Services. All architectural rights reserved.
            </span>
            <div className={styles.legalLinks}>
              <a href="#" data-cursor="SELECT">Privacy Policy</a>
              <span className={styles.legalDot} />
              <a href="#" data-cursor="SELECT">Terms of Use</a>
              <span className={styles.legalDot} />
              <Link href="/contact" data-cursor="SELECT">Contact</Link>
            </div>
          </div>

          <button className={styles.backToTop} onClick={handleScrollToTop} data-cursor="UP" aria-label="Back to top">
            <ArrowUp size={14} />
            <span>Back to top</span>
          </button>
        </div>

      </div>
    </footer>
  );
}
