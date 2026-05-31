'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import styles from './CTA.module.css';

export default function CTA() {
  const router = useRouter();
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Intersection observer for triggering typewriter (triggers as soon as CTA enters screen)
  const isInView = useInView(sectionRef, { once: true, amount: 0.05 });
  
  // Scroll triggered scrub scale & opacity
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"]
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.85, 1.0]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [0.5, 1.0]);

  // Typewriter effect state
  const fullTitle = "Let's Build the Future of Healthcare Together";
  const [typedTitle, setTypedTitle] = useState("");

  useEffect(() => {
    if (isInView) {
      let index = 0;
      const interval = setInterval(() => {
        setTypedTitle(fullTitle.slice(0, index + 1));
        index++;
        if (index >= fullTitle.length) {
          clearInterval(interval);
        }
      }, 40);
      return () => clearInterval(interval);
    }
  }, [isInView]);

  // Starlight canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.offsetWidth || window.innerWidth;
    let height = canvas.offsetHeight || 500;
    canvas.width = width;
    canvas.height = height;

    interface Star {
      x: number;
      y: number;
      radius: number;
      baseAlpha: number;
      alpha: number;
      twinkleSpeed: number;
      twinklePhase: number;
      color: string;
      isGlow: boolean;
      glowRadius: number;
    }

    interface Shooter {
      x: number;
      y: number;
      angle: number;       // radians
      speed: number;
      length: number;
      life: number;        // current frames remaining
      maxLife: number;
      color: string;
    }

    const starColors = ['#ffffff', '#ffffff', '#ffffff', '#aee8ff', '#c8f0ff', '#00D9FF', '#e0f4ff'];
    const glowColors = ['#00D9FF', '#00FFB2', '#7C3AED', '#ffffff'];

    const stars: Star[] = [];
    const shooters: Shooter[] = [];

    const initStars = (w: number, h: number) => {
      stars.length = 0;
      // Dense field of tiny dim stars
      for (let i = 0; i < 280; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: 0.3 + Math.random() * 0.8,
          baseAlpha: 0.15 + Math.random() * 0.45,
          alpha: 0,
          twinkleSpeed: 0.006 + Math.random() * 0.018,
          twinklePhase: Math.random() * Math.PI * 2,
          color: starColors[Math.floor(Math.random() * starColors.length)],
          isGlow: false,
          glowRadius: 0,
        });
      }
      // Medium brighter stars
      for (let i = 0; i < 60; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: 0.8 + Math.random() * 1.2,
          baseAlpha: 0.4 + Math.random() * 0.45,
          alpha: 0,
          twinkleSpeed: 0.01 + Math.random() * 0.025,
          twinklePhase: Math.random() * Math.PI * 2,
          color: starColors[Math.floor(Math.random() * starColors.length)],
          isGlow: false,
          glowRadius: 0,
        });
      }
      // Large glow stars with bloom
      for (let i = 0; i < 18; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: 1.2 + Math.random() * 1.6,
          baseAlpha: 0.55 + Math.random() * 0.35,
          alpha: 0,
          twinkleSpeed: 0.008 + Math.random() * 0.015,
          twinklePhase: Math.random() * Math.PI * 2,
          color: glowColors[Math.floor(Math.random() * glowColors.length)],
          isGlow: true,
          glowRadius: 8 + Math.random() * 20,
        });
      }
    };

    const spawnShooter = (w: number, h: number) => {
      const angle = (Math.PI / 6) + Math.random() * (Math.PI / 6); // ~30–60 degrees downward
      shooters.push({
        x: Math.random() * w * 0.8 + w * 0.1,
        y: Math.random() * h * 0.3,
        angle,
        speed: 6 + Math.random() * 6,
        length: 80 + Math.random() * 120,
        life: 0,
        maxLife: 55 + Math.floor(Math.random() * 30),
        color: Math.random() > 0.5 ? '#00D9FF' : '#ffffff',
      });
    };

    initStars(width, height);

    const handleResize = () => {
      const w = canvas.offsetWidth || window.innerWidth;
      const h = canvas.offsetHeight || 500;
      if (w !== width || h !== height) {
        width = canvas.width = w;
        height = canvas.height = h;
        initStars(width, height);
      }
    };
    window.addEventListener('resize', handleResize);

    let frame = 0;
    let nextShooterIn = 120 + Math.floor(Math.random() * 180);
    let animId: number;

    const draw = () => {
      const cw = canvas.offsetWidth;
      const ch = canvas.offsetHeight;
      if (cw > 0 && ch > 0 && (cw !== width || ch !== height)) {
        width = canvas.width = cw;
        height = canvas.height = ch;
        initStars(width, height);
      }

      ctx.clearRect(0, 0, width, height);

      // Draw stars
      stars.forEach((s) => {
        s.twinklePhase += s.twinkleSpeed;
        s.alpha = s.baseAlpha + Math.sin(s.twinklePhase) * (s.baseAlpha * 0.7);
        s.alpha = Math.max(0.02, Math.min(1, s.alpha));

        if (s.isGlow) {
          // Bloom halo
          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.glowRadius);
          grad.addColorStop(0, s.color);
          grad.addColorStop(0.3, s.color);
          grad.addColorStop(1, 'transparent');
          ctx.globalAlpha = s.alpha * 0.18;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Star core
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Spawn shooting star
      frame++;
      if (frame >= nextShooterIn) {
        spawnShooter(width, height);
        nextShooterIn = frame + 160 + Math.floor(Math.random() * 220);
      }

      // Draw shooting stars
      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i];
        const progress = s.life / s.maxLife;
        const headAlpha = Math.sin(progress * Math.PI); // fade in then out

        const hx = s.x + Math.cos(s.angle) * s.speed * s.life;
        const hy = s.y + Math.sin(s.angle) * s.speed * s.life;
        const tx = hx - Math.cos(s.angle) * s.length * progress;
        const ty = hy - Math.sin(s.angle) * s.length * progress;

        const grad = ctx.createLinearGradient(tx, ty, hx, hy);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, s.color);

        ctx.globalAlpha = headAlpha * 0.9;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        // Bright head glow
        ctx.globalAlpha = headAlpha * 0.6;
        const hGrad = ctx.createRadialGradient(hx, hy, 0, hx, hy, 5);
        hGrad.addColorStop(0, s.color);
        hGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = hGrad;
        ctx.beginPath();
        ctx.arc(hx, hy, 5, 0, Math.PI * 2);
        ctx.fill();

        s.life++;
        if (s.life > s.maxLife) shooters.splice(i, 1);
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} className={styles.downloadSectionContainer}>
      <div className={styles.gridContainer}>
        <div className={styles.gridRow}>
          <div className={`${styles.gridCol} ${styles.colMd12}`}>
            <motion.div
              className={styles.downloadSection}
              style={{ scale, opacity }}
            >
              {/* Spotlight layer */}
              <div className={styles.downloadSectionBackdrop} />
              {/* Drifting particles */}
              <canvas ref={canvasRef} className={styles.particleCanvas} />
              {/* Edge vignette */}
              <div className={styles.radialMask} />

              {/* Relative Content overlay */}
              <div className={styles.downloadSectionContent}>
                <div className={styles.badge}>
                  <Sparkles size={12} className={styles.sparkleIcon} />
                  SYSTEM INITIALIZATION TERMINAL
                </div>

                <div className={styles.header}>
                  <h2 className={styles.title}>
                    {typedTitle}
                    <span className={styles.cursor}>|</span>
                  </h2>
                  <p className={styles.description}>
                    Deploy custom clinical databases, high-speed mobile apps, and secure device integrations tailored for modern enterprise healthcare networks.
                  </p>
                </div>

                <div className={styles.downloadSectionCta}>
                  <button className={`${styles.button} ${styles.buttonPrimaryInverse}`} data-cursor="CONNECT" onClick={() => router.push('/booking')}>
                    Schedule Enterprise Briefing
                    <ArrowRight size={18} style={{ marginLeft: '8px' }} />
                  </button>
                  <button className={`${styles.button} ${styles.buttonSecondaryInverse}`} data-cursor="EXPLORE" onClick={handleScrollToTop}>
                    Back to Top
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

