'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import styles from './CustomCursor.module.css';

export default function CustomCursor() {
  const pathname = usePathname();
  const isAdminPanel = pathname.startsWith('/admin');

  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [cursorText, setCursorText] = useState('');

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Spring physics config for smooth trailing motion
  const springConfig = { damping: 30, stiffness: 300, mass: 0.6 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    // The admin panel keeps the native cursor; it's a data-dense UI, not a marketing surface.
    if (isAdminPanel) {
      return;
    }

    // Disable custom cursor on mobile/touch devices
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) {
      return;
    }

    // Hide the native cursor only now that we know we'll render a replacement.
    document.body.classList.add('custom-cursor-active');

    requestAnimationFrame(() => {
      setIsVisible(true);
    });

    const moveCursor = (e: MouseEvent) => {
      // Offset by half of cursor base width (32px / 2 = 16px)
      cursorX.set(e.clientX - 16);
      cursorY.set(e.clientY - 16);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      const interactiveEl = target.closest('a, button, [role="button"], input, select, textarea, .interactive, [data-cursor]');
      
      if (interactiveEl) {
        setIsHovered(true);
        const text = interactiveEl.getAttribute('data-cursor');
        setCursorText(text || '');
      } else {
        setIsHovered(false);
        setCursorText('');
      }
    };

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [cursorX, cursorY, isAdminPanel]);

  if (!isVisible) return null;

  return (
    <>
      {/* Outer Glowing Ring */}
      <motion.div
        className={`${styles.cursorRing} ${isHovered ? styles.hovered : ''}`}
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
        }}
      >
        {cursorText && (
          <span className={styles.cursorText}>{cursorText}</span>
        )}
      </motion.div>

      {/* Inner Pinpoint Dot */}
      <motion.div
        className={styles.cursorDot}
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          // Minor offset so it's centered inside the ring (16px base, dot is 6px, offset is 16 - 3 = 13px)
          marginLeft: '13px',
          marginTop: '13px',
        }}
      />
    </>
  );
}
