'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Calendar, ShieldCheck, Zap, Activity, Cpu, Lock, Rocket } from 'lucide-react';
import styles from './Hero.module.css';

const SECTORS = ['Custom Web Software', 'Healthcare Mobile Apps', 'Desktop Integrations', 'Custom Medical ERPs'];
const PARTNERS = [
  'Apollo Pharmacies',
  'Fortis Healthcare',
  'Max Hospitals',
  'MetroCare Labs',
  'MedKart Logistics',
  'Aster DM Health',
  'Manipal Hospitals',
  'Dr. Reddy\'s Labs'
];

export default function Hero() {
  const router = useRouter();
  const [sectorIndex, setSectorIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Image-sequence scroll refs
  const seqCanvasRef = useRef<HTMLCanvasElement>(null);
  const seqImagesRef = useRef<HTMLImageElement[]>([]);
  const seqRafRef = useRef<number | null>(null);
  const seqCurrentFrameRef = useRef<number>(-1);

  // Set inline (Turbopack strips backdrop-filter from CSS modules)
  const glassBlur = { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' };

  // Hydration state check
  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);

  // Sector text morph cycle
  useEffect(() => {
    const interval = setInterval(() => {
      setSectorIndex((prev) => (prev + 1) % SECTORS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  // 2D Canvas Organic Neural Core & Connection Network Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // ── Starfield (defined before handleResize so it can call initStars) ──
    interface Star {
      x: number; y: number;
      radius: number;
      baseAlpha: number; alpha: number;
      twinkleSpeed: number; twinklePhase: number;
      color: string;
      isGlow: boolean; glowRadius: number;
    }
    interface Shooter {
      x: number; y: number;
      angle: number; speed: number; length: number;
      life: number; maxLife: number;
      color: string;
    }
    const starPalette = ['#ffffff','#ffffff','#ffffff','#aee8ff','#c8f0ff','#00D9FF','#e0f4ff'];
    const glowPalette  = ['#00D9FF','#00FFB2','#7C3AED','#ffffff'];
    const stars: Star[] = [];
    const shooters: Shooter[] = [];

    const initStars = (w: number, h: number) => {
      stars.length = 0;
      for (let i = 0; i < 260; i++) stars.push({ x: Math.random()*w, y: Math.random()*h, radius: 0.3+Math.random()*0.8, baseAlpha: 0.12+Math.random()*0.4, alpha: 0, twinkleSpeed: 0.005+Math.random()*0.016, twinklePhase: Math.random()*Math.PI*2, color: starPalette[Math.floor(Math.random()*starPalette.length)], isGlow: false, glowRadius: 0 });
      for (let i = 0; i < 55; i++)  stars.push({ x: Math.random()*w, y: Math.random()*h, radius: 0.8+Math.random()*1.2, baseAlpha: 0.35+Math.random()*0.4, alpha: 0, twinkleSpeed: 0.009+Math.random()*0.022, twinklePhase: Math.random()*Math.PI*2, color: starPalette[Math.floor(Math.random()*starPalette.length)], isGlow: false, glowRadius: 0 });
      for (let i = 0; i < 16; i++)  stars.push({ x: Math.random()*w, y: Math.random()*h, radius: 1.1+Math.random()*1.5, baseAlpha: 0.5+Math.random()*0.35, alpha: 0, twinkleSpeed: 0.007+Math.random()*0.013, twinklePhase: Math.random()*Math.PI*2, color: glowPalette[Math.floor(Math.random()*glowPalette.length)], isGlow: true, glowRadius: 8+Math.random()*18 });
    };
    const spawnShooter = (w: number, h: number) => {
      const angle = Math.PI/6 + Math.random()*(Math.PI/6);
      shooters.push({ x: Math.random()*w*0.8+w*0.1, y: Math.random()*h*0.28, angle, speed: 6+Math.random()*6, length: 80+Math.random()*110, life: 0, maxLife: 55+Math.floor(Math.random()*30), color: Math.random()>0.5?'#00D9FF':'#ffffff' });
    };
    let starFrame = 0;
    let nextShooter = 150 + Math.floor(Math.random()*200);
    // ─────────────────────────────────────────────────────────────────────

    const handleResize = () => {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      initStars(width, height);
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // also calls initStars with correct dimensions

    // Background floating bio-dust particles
    interface DustParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
    }

    const dust: DustParticle[] = [];
    for (let i = 0; i < 30; i++) {
      dust.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
        size: 0.5 + Math.random() * 1.5,
        opacity: 0.05 + Math.random() * 0.2,
      });
    }

    // Drifting background neural network nodes
    interface NeuralNode {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      baseOpacity: number;
      color: string;
    }

    const nodes: NeuralNode[] = [];
    const colors = ['#00D9FF', '#00FFB2', '#7C3AED', '#3B82F6'];
    for (let i = 0; i < 35; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        radius: 1.2 + Math.random() * 1.8,
        baseOpacity: 0.2 + Math.random() * 0.4,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    // Interactive mouse coordinates tracking (with smooth lerp)
    let targetMouseX = width / 2;
    let targetMouseY = height / 2;
    let currentMouseX = width / 2;
    let currentMouseY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetMouseX = e.clientX - rect.left;
      targetMouseY = e.clientY - rect.top;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Track scroll for parallax
    let scrollYVal = 0;
    const handleScroll = () => {
      scrollYVal = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    let time = 0;

    // Helper to calculate coordinates of the morphing membranes
    const getMembraneRadius = (angle: number, baseRadius: number, timeVal: number, layerIdx: number) => {
      if (layerIdx === 0) {
        // Outer layer: large slow waves
        const w1 = Math.sin(angle * 3 + timeVal * 0.4) * 35;
        const w2 = Math.cos(angle * 5 - timeVal * 0.7) * 20;
        return baseRadius + w1 + w2;
      } else if (layerIdx === 1) {
        // Middle layer: medium waves
        const w1 = Math.sin(angle * 4 - timeVal * 0.6) * 24;
        const w2 = Math.cos(angle * 6 + timeVal * 0.8) * 13;
        return baseRadius + w1 + w2;
      } else {
        // Inner layer: faster smaller waves
        const w1 = Math.sin(angle * 5 + timeVal * 0.9) * 16;
        const w2 = Math.cos(angle * 7 - timeVal * 1.1) * 10;
        return baseRadius + w1 + w2;
      }
    };

    // Internal Synaptic Nodes (inside the pulsing core)
    const synapses = [
      { dx: -30, dy: -20, size: 2.5, phase: 0 },
      { dx: 36, dy: -30, size: 3.2, phase: 1 },
      { dx: 20, dy: 36, size: 2.5, phase: 2 },
      { dx: -36, dy: 30, size: 4.0, phase: 3 },
      { dx: 6, dy: -6, size: 2.5, phase: 4 },
      { dx: 42, dy: 12, size: 2.0, phase: 5 },
    ];

    const draw = () => {
      time += 0.015;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Lerp mouse coordinates for smooth motion
      currentMouseX += (targetMouseX - currentMouseX) * 0.08;
      currentMouseY += (targetMouseY - currentMouseY) * 0.08;

      // ── Draw starfield (bottom-most layer) ──
      stars.forEach((s) => {
        s.twinklePhase += s.twinkleSpeed;
        s.alpha = s.baseAlpha + Math.sin(s.twinklePhase) * (s.baseAlpha * 0.65);
        s.alpha = Math.max(0.02, Math.min(1, s.alpha));
        if (s.isGlow) {
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.glowRadius);
          g.addColorStop(0, s.color); g.addColorStop(0.3, s.color); g.addColorStop(1, 'transparent');
          ctx.globalAlpha = s.alpha * 0.16;
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(s.x, s.y, s.glowRadius, 0, Math.PI*2); ctx.fill();
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, 0, Math.PI*2); ctx.fill();
      });

      // Shooting stars
      starFrame++;
      if (starFrame >= nextShooter) { spawnShooter(width, height); nextShooter = starFrame + 160 + Math.floor(Math.random()*220); }
      for (let i = shooters.length - 1; i >= 0; i--) {
        const sh = shooters[i];
        const prog = sh.life / sh.maxLife;
        const headA = Math.sin(prog * Math.PI);
        const hx = sh.x + Math.cos(sh.angle)*sh.speed*sh.life;
        const hy = sh.y + Math.sin(sh.angle)*sh.speed*sh.life;
        const tx = hx - Math.cos(sh.angle)*sh.length*prog;
        const ty = hy - Math.sin(sh.angle)*sh.length*prog;
        const sg = ctx.createLinearGradient(tx, ty, hx, hy);
        sg.addColorStop(0, 'transparent'); sg.addColorStop(1, sh.color);
        ctx.globalAlpha = headA * 0.88;
        ctx.strokeStyle = sg; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
        const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 5);
        hg.addColorStop(0, sh.color); hg.addColorStop(1, 'transparent');
        ctx.globalAlpha = headA * 0.55;
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, 5, 0, Math.PI*2); ctx.fill();
        sh.life++;
        if (sh.life > sh.maxLife) shooters.splice(i, 1);
      }
      ctx.globalAlpha = 1;
      // ────────────────────────────────────────

      // Draw background dust particles
      dust.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around boundaries
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Parallax scroll shift
        const py = p.y - scrollYVal * 0.02;

        ctx.beginPath();
        ctx.arc(p.x, (py + height) % height, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        ctx.fill();
      });

      // Update and draw neural network nodes
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;

        // Wrap boundaries
        if (n.x < 0) n.x = width;
        if (n.x > width) n.x = 0;
        if (n.y < 0) n.y = height;
        if (n.y > height) n.y = 0;

        // Scroll parallax shift
        const ny = (n.y - scrollYVal * 0.04 + height) % height;

        // Mouse magnetic pull
        const dx = currentMouseX - n.x;
        const dy = currentMouseY - ny;
        const dist = Math.hypot(dx, dy);
        let pullX = 0;
        let pullY = 0;

        if (dist < 180) {
          const force = (180 - dist) / 180;
          pullX = (dx / dist) * force * 15;
          pullY = (dy / dist) * force * 15;
        }

        const renderX = n.x + pullX;
        const renderY = ny + pullY;

        // Draw connecting lines between nodes
        nodes.forEach((other) => {
          if (n === other) return;
          const otherY = (other.y - scrollYVal * 0.04 + height) % height;

          const odx = other.x - n.x;
          const ody = otherY - ny;
          const odist = Math.hypot(odx, ody);

          if (odist < 130) {
            const lineAlpha = (1.0 - odist / 130) * 0.12 * (n.baseOpacity + other.baseOpacity) / 2;
            ctx.beginPath();
            ctx.moveTo(renderX, renderY);
            
            // Connect to other node, including its own mouse pull
            const o_dx = currentMouseX - other.x;
            const o_dy = currentMouseY - otherY;
            const o_dist = Math.hypot(o_dx, o_dy);
            let o_pullX = 0;
            let o_pullY = 0;
            if (o_dist < 180) {
              const o_force = (180 - o_dist) / 180;
              o_pullX = (o_dx / o_dist) * o_force * 15;
              o_pullY = (o_dy / o_dist) * o_force * 15;
            }
            ctx.lineTo(other.x + o_pullX, otherY + o_pullY);
            
            ctx.strokeStyle = n.color === '#7C3AED' ? `rgba(124, 58, 237, ${lineAlpha})` : `rgba(0, 217, 255, ${lineAlpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        });

        // Draw interactive line to mouse cursor
        if (dist < 150) {
          const lineAlpha = (1.0 - dist / 150) * 0.18;
          ctx.beginPath();
          ctx.moveTo(renderX, renderY);
          ctx.lineTo(currentMouseX, currentMouseY);
          ctx.strokeStyle = `rgba(0, 255, 178, ${lineAlpha})`;
          ctx.lineWidth = 1.0;
          ctx.stroke();
        }

        // Draw the node dot
        ctx.beginPath();
        ctx.arc(renderX, renderY, n.radius, 0, Math.PI * 2);
        const nodeAlpha = n.baseOpacity * (dist < 180 ? 1.5 : 1.0);
        ctx.fillStyle = n.color === '#00FFB2' ? `rgba(0, 255, 178, ${nodeAlpha})` : n.color === '#00D9FF' ? `rgba(0, 217, 255, ${nodeAlpha})` : `rgba(124, 58, 237, ${nodeAlpha})`;
        ctx.fill();

        // Node glow ring
        if (dist < 120) {
          ctx.beginPath();
          ctx.arc(renderX, renderY, n.radius * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 217, 255, ${(1.0 - dist / 120) * 0.15})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      });

      // Centered Bio-Nucleus Core Positioning with Parallax
      const coreX = width / 2 + (currentMouseX - width / 2) * 0.04;
      const coreY = height / 2 + (currentMouseY - height / 2) * 0.04 - scrollYVal * 0.08;

      // Draw the 3 morphing membranes
      const baseRadii = [190, 140, 90];
      const strokeStyles = [
        'rgba(0, 217, 255, 0.07)',  // Cyan outer
        'rgba(0, 255, 178, 0.10)',  // Neon green middle
        'rgba(124, 58, 237, 0.14)',  // Purple inner
      ];
      const fillStyles = [
        'rgba(0, 217, 255, 0.01)',
        'rgba(0, 255, 178, 0.015)',
        'rgba(124, 58, 237, 0.02)',
      ];

      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        for (let angleVal = 0; angleVal <= Math.PI * 2 + 0.1; angleVal += Math.PI / 40) {
          const rRadius = getMembraneRadius(angleVal, baseRadii[layer], time, layer);
          const mx = coreX + rRadius * Math.cos(angleVal);
          const my = coreY + rRadius * Math.sin(angleVal) * 0.85; // slightly squashed y for 3D perspective feel
          if (angleVal === 0) {
            ctx.moveTo(mx, my);
          } else {
            ctx.lineTo(mx, my);
          }
        }
        ctx.closePath();
        ctx.fillStyle = fillStyles[layer];
        ctx.fill();
        ctx.strokeStyle = strokeStyles[layer];
        ctx.lineWidth = layer === 1 ? 1.5 : 1.0;
        ctx.stroke();
      }

      // Draw glowing Center Core (Pulsing Medical Light Source)
      const coreRadius = 38 + Math.sin(time * 2.2) * 6;
      ctx.beginPath();
      ctx.arc(coreX, coreY, coreRadius, 0, Math.PI * 2);

      const coreGrad = ctx.createRadialGradient(coreX, coreY, 0, coreX, coreY, coreRadius * 1.5);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.2, 'rgba(0, 255, 178, 0.55)');
      coreGrad.addColorStop(0.6, 'rgba(0, 217, 255, 0.22)');
      coreGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGrad;
      ctx.fill();

      // Draw synapses inside the inner core
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(0, 255, 178, 0.18)';
      ctx.lineWidth = 0.6;
      for (let i = 0; i < synapses.length; i++) {
        const s1 = synapses[i];
        const s1x = coreX + s1.dx + Math.sin(time * 1.4 + s1.phase) * 8;
        const s1y = coreY + (s1.dy + Math.cos(time * 1.1 + s1.phase) * 6) * 0.85;

        for (let j = i + 1; j < synapses.length; j++) {
          const s2 = synapses[j];
          const s2x = coreX + s2.dx + Math.sin(time * 1.4 + s2.phase) * 8;
          const s2y = coreY + (s2.dy + Math.cos(time * 1.1 + s2.phase) * 6) * 0.85;

          const dist = Math.hypot(s1x - s2x, s1y - s2y);
          if (dist < 65) {
            ctx.moveTo(s1x, s1y);
            ctx.lineTo(s2x, s2y);
          }
        }
      }
      ctx.stroke();

      // Draw synapse dots
      synapses.forEach((s) => {
        const sx = coreX + s.dx + Math.sin(time * 1.4 + s.phase) * 8;
        const sy = coreY + (s.dy + Math.cos(time * 1.1 + s.phase) * 6) * 0.85;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 255, 178, 0.7)';
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // ── Preload all 240 image-sequence frames ──────────────────────────────────
  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    for (let i = 1; i <= 240; i++) {
      const img = new window.Image();
      img.src = `/hero-img/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;
      imgs.push(img);
    }
    seqImagesRef.current = imgs;
  }, []);

  // ── Scroll-driven frame renderer ────────────────────────────────────────────
  useEffect(() => {
    const canvas = seqCanvasRef.current;
    const section = containerRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawFrame = (index: number) => {
      const idx = Math.max(0, Math.min(239, index));
      const img = seqImagesRef.current[idx];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const handleSeqResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (seqCurrentFrameRef.current >= 0) drawFrame(seqCurrentFrameRef.current);
    };

    const handleSeqScroll = () => {
      if (seqRafRef.current !== null) cancelAnimationFrame(seqRafRef.current);
      seqRafRef.current = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        if (scrollable <= 0) return;
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const frameIdx = Math.min(239, Math.floor(progress * 240));
        if (frameIdx !== seqCurrentFrameRef.current) {
          seqCurrentFrameRef.current = frameIdx;
          drawFrame(frameIdx);
        }
      });
    };

    window.addEventListener('resize', handleSeqResize);
    window.addEventListener('scroll', handleSeqScroll, { passive: true });
    handleSeqResize();

    // Draw first frame as soon as it loads
    const first = seqImagesRef.current[0];
    if (first) {
      if (first.complete && first.naturalWidth > 0) {
        seqCurrentFrameRef.current = 0;
        drawFrame(0);
      } else {
        first.addEventListener('load', () => {
          seqCurrentFrameRef.current = 0;
          drawFrame(0);
        }, { once: true });
      }
    }

    return () => {
      window.removeEventListener('resize', handleSeqResize);
      window.removeEventListener('scroll', handleSeqScroll);
      if (seqRafRef.current !== null) cancelAnimationFrame(seqRafRef.current);
    };
  }, []);

  const handleScrollClick = () => {
    const nextSection = document.getElementById('trust-section');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section ref={containerRef} className={styles.heroSection}>
      <div className={styles.stickyWrapper}>
      {/* Image-sequence scroll canvas */}
      <canvas ref={seqCanvasRef} className={styles.seqCanvas} />
      {/* Dark tint overlay so text stays readable over frames */}
      <div className={styles.seqOverlay} />
      {/* Background Bio-Nucleus Canvas */}
      <div className={styles.canvasWrapper}>
        <canvas ref={canvasRef} className={styles.nodeCanvas} />
      </div>

      {/* Background Ambient Glowing Color Orbs */}
      <div className={styles.glowingOrbs}>
        <div className={`${styles.orb} ${styles.orb1}`} />
        <div className={`${styles.orb} ${styles.orb2}`} />
      </div>

      {/* Floating Healthcare Decorative Sparks/Crosses */}
      <div className={styles.decorations}>
        <div className={styles.decorCrossWrapper} style={{ left: '12%', top: '25%' }}>
          <svg className={styles.floatCross} viewBox="0 0 24 24" fill="none" stroke="var(--color-neon-green)" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </div>
        <div className={styles.decorSparkWrapper} style={{ right: '14%', top: '35%' }}>
          <svg className={styles.floatSpark} viewBox="0 0 24 24" fill="none" stroke="var(--color-cyan)" strokeWidth="1.5">
            <path d="M12 2C12 7.5 7.5 12 2 12C7.5 12 12 16.5 12 22C12 16.5 16.5 12 22 12C16.5 12 12 7.5 12 2Z" fill="rgba(0, 217, 255, 0.05)" />
          </svg>
        </div>
        <div className={styles.decorPulseWrapper} style={{ left: '18%', bottom: '30%' }}>
          <svg className={styles.floatPulse} viewBox="0 0 40 40" fill="none" stroke="var(--color-electric-blue)" strokeWidth="1.5">
            <path d="M5 20h8l3-10 4 20 3-10h7" />
          </svg>
        </div>
      </div>

      {/* Floating capability cards filling the left/right side margins */}
      {mounted && (
        <div className={styles.floatingCards}>
          {/* Top-left: AI Engine */}
          <motion.div
            initial={{ opacity: 0, x: -40, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6, ease: 'easeOut' }}
            className={`${styles.floatCard} ${styles.cardTopLeft}`}
            style={glassBlur}
          >
            <div className={styles.floatCardIcon} style={{ color: 'var(--color-cyan)' }}>
              <Cpu size={18} />
            </div>
            <div className={styles.floatCardBody}>
              <span className={styles.floatCardTitle}>Custom AI Core</span>
              <span className={styles.floatCardMeta}>Neural triage · LLM routing</span>
            </div>
          </motion.div>

          {/* Bottom-left: Performance */}
          <motion.div
            initial={{ opacity: 0, x: -40, y: -20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease: 'easeOut' }}
            className={`${styles.floatCard} ${styles.cardBottomLeft}`}
            style={glassBlur}
          >
            <div className={styles.floatCardIcon} style={{ color: 'var(--color-neon-green)' }}>
              <Rocket size={18} />
            </div>
            <div className={styles.floatCardBody}>
              <span className={styles.floatCardTitle}>3ms Response</span>
              <span className={styles.floatCardMeta}>99.99% uptime SLA</span>
            </div>
          </motion.div>

          {/* Top-right: Security */}
          <motion.div
            initial={{ opacity: 0, x: 40, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.9, delay: 0.75, ease: 'easeOut' }}
            className={`${styles.floatCard} ${styles.cardTopRight}`}
            style={glassBlur}
          >
            <div className={styles.floatCardIcon} style={{ color: 'var(--color-purple)' }}>
              <Lock size={18} />
            </div>
            <div className={styles.floatCardBody}>
              <span className={styles.floatCardTitle}>HIPAA Secured</span>
              <span className={styles.floatCardMeta}>AES-256 · Zero-trust</span>
            </div>
          </motion.div>

          {/* Bottom-right: Scale */}
          <motion.div
            initial={{ opacity: 0, x: 40, y: -20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.9, delay: 1.05, ease: 'easeOut' }}
            className={`${styles.floatCard} ${styles.cardBottomRight}`}
            style={glassBlur}
          >
            <div className={styles.floatCardIcon} style={{ color: 'var(--color-electric-blue)' }}>
              <Activity size={18} />
            </div>
            <div className={styles.floatCardBody}>
              <span className={styles.floatCardTitle}>1.8M+ Daily Syncs</span>
              <span className={styles.floatCardMeta}>Across 16,420 nodes</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Centered Hero Content Block */}
      <div className={styles.heroContent}>
        
        {/* Live operational badge pill */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={styles.pillBadge}
        >
          <div className={styles.heartbeatContainer}>
            <svg className={styles.heartIcon} viewBox="0 0 24 24" fill="var(--color-neon-green)" stroke="none">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <svg className={styles.heartbeatSvg} viewBox="0 0 50 20" fill="none" stroke="var(--color-neon-green)" strokeWidth="2.5">
              <path d="M 0 10 L 15 10 L 18 3 L 22 17 L 26 10 L 50 10" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className={styles.badgeDetails}>16,420+ Clinical Software Deployed</span>
        </motion.div>

        {/* Large Centered Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
          className={styles.title}
        >
          CRAFTING FUTURE-READY HEALTHCARE SOFTWARE<br />
          FOR THE <span className={styles.gradientText}>AI ERA.</span>
        </motion.h1>

        {/* Dynamic Sector morph sub-headline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          className={styles.subtextContainer}
        >
          <span className={styles.subtextPrefix}>Custom engineering for </span>
          <span className={styles.morphTextWrapper}>
            <AnimatePresence mode="wait">
              <motion.span
                key={sectorIndex}
                initial={{ y: 15, opacity: 0, filter: 'blur(4px)' }}
                animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                exit={{ y: -15, opacity: 0, filter: 'blur(4px)' }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
                className={styles.sectorMorph}
              >
                {SECTORS[sectorIndex]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.div>

        {/* Description paragraph */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className={styles.description}
        >
          ShelfCure develops custom web software, patient mobile apps, secure desktop systems, and tailored integrations that connect clinical operations into unified digital systems.
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className={styles.ctaGroup}
        >
          <button className={styles.btnPrimaryCenter} data-cursor="DEMO" onClick={() => router.push('/booking')}>
            <Calendar size={16} style={{ marginRight: '8px' }} />
            Book Live Demo
          </button>
          <button className={styles.btnSecondaryCenter} data-cursor="EXPLORE" onClick={handleScrollClick}>
            Explore Ecosystem
            <ArrowRight size={16} className={styles.arrowIcon} />
          </button>
        </motion.div>

        {/* Trust stat chips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className={styles.trustChips}
        >
          <div className={styles.trustChip}>
            <ShieldCheck size={14} className={styles.chipIcon} />
            <span><strong>HIPAA</strong> Compliant</span>
          </div>
          <div className={styles.trustChip}>
            <Activity size={14} className={styles.chipIcon} />
            <span><strong>99.99%</strong> Uptime</span>
          </div>
          <div className={styles.trustChip}>
            <Zap size={14} className={styles.chipIcon} />
            <span><strong>16,420+</strong> Deployments</span>
          </div>
        </motion.div>

      </div>

      {/* Infinite scrolling healthcare partners marquee at the bottom */}
      <div className={styles.marqueeContainer}>
        <div className={styles.marqueeTitle}>POWERING DIGITAL INFRASTRUCTURE ACROSS LEADING MEDICAL NETWORKS</div>
        <div className={styles.marqueeTrack}>
          <div className={styles.marqueeList}>
            {PARTNERS.concat(PARTNERS).map((partner, idx) => (
              <span key={idx} className={styles.marqueeItem}>
                <span className={styles.marqueeDot} />
                {partner.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* DNA Helix Scroll Indicator */}
      {mounted && (
        <div className={styles.scrollIndicator} onClick={handleScrollClick} data-cursor="SCROLL">
          <svg viewBox="0 0 60 100" className={styles.dnaSvg}>
            {/* Base DNA structure */}
            <path d="M 15 10 Q 30 50 45 90" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
            <path d="M 45 10 Q 30 50 15 90" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />

            {/* Rotating and glowing base pairs */}
            {[10, 25, 40, 55, 70, 85].map((y, idx) => {
              const delay = (idx * 0.2).toFixed(2);
              return (
                <g key={y} className={styles.dnaPair}>
                  <line
                    x1="15"
                    y1={y}
                    x2="45"
                    y2={y}
                    stroke="var(--color-cyan)"
                    strokeWidth="1.5"
                    opacity="0.3"
                    className={styles.dnaLine}
                    style={{ animationDelay: `${delay}s` }}
                  />
                  <circle
                    cx="15"
                    cy={y}
                    r="3"
                    fill="var(--color-neon-green)"
                    className={styles.dnaDotLeft}
                    style={{ animationDelay: `${delay}s` }}
                  />
                  <circle
                    cx="45"
                    cy={y}
                    r="3"
                    fill="var(--color-purple)"
                    className={styles.dnaDotRight}
                    style={{ animationDelay: `${delay}s` }}
                  />
                </g>
              );
            })}
          </svg>
          <span className={styles.scrollText}>DESCENT</span>
        </div>
      )}
      </div>{/* /stickyWrapper */}
    </section>
  );
}
