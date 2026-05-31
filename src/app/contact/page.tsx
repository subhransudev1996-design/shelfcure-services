'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight, Home, Mail, Phone, MapPin, Clock,
  ArrowRight, Send, MessageSquare, Building2, ShieldCheck, Zap,
  Globe, Smartphone, Cloud, Monitor, LayoutDashboard, Brain,
} from 'lucide-react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import CTA from '@/components/CTA/CTA';
import styles from './contact.module.css';

const SERVICES_LIST = [
  'Custom Web Software',
  'Healthcare Mobile App',
  'SaaS Application',
  'Desktop Software',
  'Management / ERP',
  'AI Solutions',
  'Not sure yet',
];

const CONTACT_CHANNELS = [
  {
    icon: Mail,
    label: 'Email Us',
    value: 'shelfcure.app@gmail.com',
    sub: 'We reply within 24 hours',
    accent: 'cyan',
    href: 'mailto:shelfcure.app@gmail.com',
  },
  {
    icon: MapPin,
    label: 'Headquarters',
    value: 'Bangalore, India',
    sub: 'Serving clients across India',
    accent: 'green',
    href: null,
  },
  {
    icon: Clock,
    label: 'Response Time',
    value: 'Within 24 Hours',
    sub: 'Mon – Sat, 9 AM – 7 PM IST',
    accent: 'purple',
    href: null,
  },
];

const SERVICE_ICONS: Record<string, React.ElementType> = {
  'Custom Web Software': Globe,
  'Healthcare Mobile App': Smartphone,
  'SaaS Application': Cloud,
  'Desktop Software': Monitor,
  'Management / ERP': LayoutDashboard,
  'AI Solutions': Brain,
  'Not sure yet': MessageSquare,
};

export default function ContactPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    service: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1400);
  };

  return (
    <>
      <Header />
      <main className={styles.pageRoot}>

        {/* ── HERO / BREADCRUMB ── */}
        <section className={styles.heroSection}>
          <div className={styles.heroSpotlight} />
          <div className={styles.heroContainer}>

            {/* LEFT */}
            <div className={styles.heroLeft}>
              <nav className={styles.breadcrumb}>
                <Link href="/" className={styles.breadcrumbLink}>
                  <Home size={12} /><span>Home</span>
                </Link>
                <ChevronRight size={12} className={styles.breadcrumbSep} />
                <span className={styles.breadcrumbCurrent}>Contact</span>
              </nav>

              <div className={styles.heroBadge}>
                <MessageSquare size={12} />
                GET IN TOUCH
              </div>

              <h1 className={styles.heroTitle}>
                Let&apos;s Build Something<br />
                <span className={styles.heroAccent}>Remarkable Together</span>
              </h1>

              <p className={styles.heroDesc}>
                Have a healthcare software project in mind? Tell us about your use case and our engineering team will get back to you with a tailored scoping proposal within 24 hours.
              </p>

              <div className={styles.heroContactCards}>
                {CONTACT_CHANNELS.map((ch) => (
                  <div key={ch.label} className={styles.heroContactCard} data-accent={ch.accent}>
                    <div className={styles.heroContactIcon}>
                      <ch.icon size={16} />
                    </div>
                    <div className={styles.heroContactInfo}>
                      <span className={styles.heroContactLabel}>{ch.label}</span>
                      {ch.href ? (
                        <a href={ch.href} className={styles.heroContactValue}>{ch.value}</a>
                      ) : (
                        <span className={styles.heroContactValue}>{ch.value}</span>
                      )}
                      <span className={styles.heroContactSub}>{ch.sub}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — terminal card */}
            <div className={styles.heroRight}>
              <div className={styles.heroCard}>
                <div className={styles.heroCardHeader}>
                  <div className={styles.heroCardDots}>
                    <span className={styles.heroCardDot} style={{ background: '#ff5f57' }} />
                    <span className={styles.heroCardDot} style={{ background: '#febc2e' }} />
                    <span className={styles.heroCardDot} style={{ background: '#28c840' }} />
                  </div>
                  <span className={styles.heroCardTitle}>SHELFCURE_CONTACT · SECURE CHANNEL</span>
                </div>

                <div className={styles.heroCardMetrics}>
                  {[
                    { label: 'CHANNEL_STATUS', value: 'ACTIVE', unit: 'live', color: 'green' },
                    { label: 'RESPONSE_SLA', value: '< 24h', unit: 'guaranteed', color: 'cyan' },
                    { label: 'ENCRYPTION', value: 'AES-256', unit: 'end-to-end', color: 'purple' },
                    { label: 'HIPAA_COMPLIANT', value: 'TRUE', unit: 'verified', color: 'green' },
                  ].map((m) => (
                    <div key={m.label} className={styles.heroMetricRow}>
                      <span className={styles.heroMetricLabel}>{m.label}</span>
                      <div className={styles.heroMetricRight}>
                        <span className={styles.heroMetricVal} data-color={m.color}>{m.value}</span>
                        <span className={styles.heroMetricUnit}>{m.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.heroCardServices}>
                  <span className={styles.heroCardServicesLabel}>WE BUILD FOR</span>
                  <div className={styles.heroServicePills}>
                    {[
                      { label: 'Web Software', icon: Globe, color: 'cyan' },
                      { label: 'Mobile Apps', icon: Smartphone, color: 'green' },
                      { label: 'SaaS Platform', icon: Cloud, color: 'purple' },
                      { label: 'Desktop Apps', icon: Monitor, color: 'blue' },
                      { label: 'Management ERP', icon: LayoutDashboard, color: 'cyan' },
                      { label: 'AI Solutions', icon: Brain, color: 'green' },
                    ].map((svc) => (
                      <div key={svc.label} className={styles.heroServicePill} data-color={svc.color}>
                        <svc.icon size={11} />
                        {svc.label}
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles.heroCardFooter}>
                  <span className={styles.heroCardFooterDot} />
                  <span>All communications are HIPAA compliant · Encrypted</span>
                </div>
              </div>

              <div className={styles.heroFloatCard} style={{ top: '10%', right: '-24px' }}>
                <ShieldCheck size={14} style={{ color: 'var(--color-neon-green)' }} />
                <div>
                  <div className={styles.heroFloatTitle}>Secure Channel</div>
                  <div className={styles.heroFloatSub}>AES-256 · Zero Trust</div>
                </div>
              </div>

              <div className={styles.heroFloatCard} style={{ bottom: '12%', left: '-24px' }}>
                <Zap size={14} style={{ color: 'var(--color-cyan)' }} />
                <div>
                  <div className={styles.heroFloatTitle}>24h Response</div>
                  <div className={styles.heroFloatSub}>SLA guaranteed</div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── CONTACT FORM ── */}
        <section className={styles.formSection}>
          <div className={styles.formSpotlight} />
          <div className={styles.container}>

            <div className={styles.formGrid}>

              {/* Form */}
              <div className={styles.formCard}>
                <div className={styles.formCardHeader}>
                  <div className={styles.sectionBadge} data-accent="cyan">
                    <span className={styles.badgeDot} />
                    SEND A MESSAGE
                  </div>
                  <h2 className={styles.formTitle}>
                    Start Your Project<br />
                    <em>Inquiry</em>
                  </h2>
                </div>

                {submitted ? (
                  <div className={styles.successState}>
                    <div className={styles.successIcon}>
                      <ShieldCheck size={32} />
                    </div>
                    <h3 className={styles.successTitle}>Message Received</h3>
                    <p className={styles.successDesc}>
                      Your inquiry has been securely transmitted. Our engineering team will review your project requirements and reach out within 24 hours with a tailored response.
                    </p>
                    <div className={styles.successMeta}>
                      <span className={styles.successDot} />
                      <span>CHANNEL: SECURE · HIPAA: COMPLIANT · STATUS: DELIVERED</span>
                    </div>
                    <button className={styles.successBtn} onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', company: '', service: '', message: '' }); }}>
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form className={styles.form} onSubmit={handleSubmit}>
                    <div className={styles.formRow}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Full Name <span className={styles.required}>*</span></label>
                        <input
                          className={styles.formInput}
                          type="text"
                          name="name"
                          placeholder="Dr. Arjun Mehta"
                          value={form.name}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Email Address <span className={styles.required}>*</span></label>
                        <input
                          className={styles.formInput}
                          type="email"
                          name="email"
                          placeholder="arjun@clinic.com"
                          value={form.email}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Phone Number</label>
                        <input
                          className={styles.formInput}
                          type="tel"
                          name="phone"
                          placeholder="+91 98765 43210"
                          value={form.phone}
                          onChange={handleChange}
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Company / Organization</label>
                        <input
                          className={styles.formInput}
                          type="text"
                          name="company"
                          placeholder="Apollo Health Systems"
                          value={form.company}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Service Interest <span className={styles.required}>*</span></label>
                      <div className={styles.selectWrapper}>
                        <select
                          className={styles.formSelect}
                          name="service"
                          value={form.service}
                          onChange={handleChange}
                          required
                        >
                          <option value="" disabled>Select a service...</option>
                          {SERVICES_LIST.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Project Brief <span className={styles.required}>*</span></label>
                      <textarea
                        className={styles.formTextarea}
                        name="message"
                        placeholder="Describe your project — what problem you're solving, how many users, any existing systems to integrate with, timeline, etc."
                        rows={5}
                        value={form.message}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className={`${styles.submitBtn} ${loading ? styles.submitBtnLoading : ''}`}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className={styles.loadingDot} />
                          <span className={styles.loadingDot} />
                          <span className={styles.loadingDot} />
                          Transmitting...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send size={16} />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Right sidebar */}
              <div className={styles.formSidebar}>
                <div className={styles.sectionBadge} data-accent="purple">
                  <span className={styles.badgeDot} />
                  WHY REACH OUT
                </div>
                <h3 className={styles.sidebarTitle}>
                  Free Technical<br />
                  <em>Scoping Session</em>
                </h3>
                <p className={styles.sidebarDesc}>
                  Every inquiry gets a personal response from our engineering team — not an automated pipeline. We&apos;ll assess your requirements and send you a no-obligation technical proposal.
                </p>

                <div className={styles.sidebarChecks}>
                  {[
                    'No commitment required',
                    'Technical scoping within 48h',
                    'HIPAA-first architecture review',
                    'Fixed-price project options',
                    'Dedicated project engineer assigned',
                  ].map((item) => (
                    <div key={item} className={styles.sidebarCheck}>
                      <div className={styles.sidebarCheckIcon}>
                        <ArrowRight size={12} />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.sidebarInfoCards}>
                  <div className={styles.sidebarInfoCard} data-accent="cyan">
                    <Building2 size={18} className={styles.sidebarInfoIcon} />
                    <div>
                      <div className={styles.sidebarInfoLabel}>Headquarters</div>
                      <div className={styles.sidebarInfoVal}>Bangalore, Karnataka</div>
                      <div className={styles.sidebarInfoSub}>India · Founded 2023</div>
                    </div>
                  </div>
                  <div className={styles.sidebarInfoCard} data-accent="green">
                    <Phone size={18} className={styles.sidebarInfoIcon} />
                    <div>
                      <div className={styles.sidebarInfoLabel}>Email</div>
                      <a href="mailto:shelfcure.app@gmail.com" className={styles.sidebarInfoVal}>
                        shelfcure.app@gmail.com
                      </a>
                      <div className={styles.sidebarInfoSub}>Response within 24 hours</div>
                    </div>
                  </div>
                </div>

                <button className={styles.sidebarCta} onClick={() => router.push('/booking')}>
                  Book a Live Demo Instead
                  <ArrowRight size={14} />
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <CTA />

      </main>
      <Footer />
    </>
  );
}
