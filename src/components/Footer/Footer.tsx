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
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  ),
                  link: 'https://www.instagram.com/shelfcureservice/',
                  label: 'Instagram',
                },
                {
                  icon: (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  ),
                  link: 'https://x.com/ShelfcureServic',
                  label: 'X (Twitter)',
                },
                {
                  icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect x="2" y="9" width="4" height="12" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                  ),
                  link: 'https://www.linkedin.com/company/shelfcure-services/',
                  label: 'LinkedIn',
                },
              ].map((soc, idx) => (
                <div key={idx} className={styles.socialWrapper}>
                  <a href={soc.link} className={styles.socialIcon} data-cursor="LINK" aria-label={soc.label} target="_blank" rel="noopener noreferrer">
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
                <span>Bhubaneswar, Odisha, India</span>
              </li>
              <li>
                <a href="mailto:info@shelfcure.com" data-cursor="SELECT">
                  <span className={styles.contactItemIcon}><Mail size={12} /></span>
                  <span>info@shelfcure.com</span>
                </a>
              </li>
              <li>
                <span className={styles.contactItemIcon}><Phone size={12} /></span>
                <span>+91 7064844320</span>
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
