'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './Header.module.css';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Scroll threshold detection for scrolled styling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle smooth scroll when landing on root page with a hash (e.g. redirecting from /booking)
  useEffect(() => {
    if (pathname === '/' && typeof window !== 'undefined' && window.location.hash) {
      const id = window.location.hash.substring(1);
      const timer = setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          const yOffset = -90;
          const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const handleLogoClick = (e: React.MouseEvent) => {
    setMobileMenuOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      router.push('/');
    }
  };

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
      <div
        className={styles.container}
        style={{
          // Set here (not in the .module.css) because Next/Turbopack's CSS
          // compiler strips backdrop-filter from the compiled rule. Inline
          // styles bypass the compiler so the blur actually reaches the DOM.
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
        }}
      >
        
        {/* Left: Brand logo */}
        <div className={styles.logoGroup}>
          <div className={styles.logo} onClick={handleLogoClick} data-cursor="HOME">
            <Image
              src="/logo.png"
              alt="ShelfCure Logo"
              width={110}
              height={26}
              className={styles.logoImage}
              priority
            />
          </div>
        </div>

        {/* Center: Desktop Menu Track */}
        <nav className={styles.desktopNav}>
          <Link 
            href="/" 
            onClick={handleLogoClick}
            className={`${styles.navLink} ${pathname === '/' ? styles.activeNavLink : ''}`} 
            data-cursor="SELECT"
          >
            Home
          </Link>
          <Link 
            href="/services" 
            className={`${styles.navLink} ${pathname.startsWith('/services') ? styles.activeNavLink : ''}`} 
            data-cursor="SELECT"
          >
            Services
          </Link>
          <Link
            href="/about"
            className={`${styles.navLink} ${pathname.startsWith('/about') ? styles.activeNavLink : ''}`}
            data-cursor="SELECT"
          >
            About
          </Link>
          <Link
            href="/works"
            className={`${styles.navLink} ${pathname.startsWith('/works') ? styles.activeNavLink : ''}`}
            data-cursor="SELECT"
          >
            Works
          </Link>
          <Link
            href="/contact"
            className={`${styles.navLink} ${pathname.startsWith('/contact') ? styles.activeNavLink : ''}`}
            data-cursor="SELECT"
          >
            Contact
          </Link>
        </nav>

        {/* Right: CTA Action Pill & Hamburger */}
        <div className={styles.actions}>
          <Link 
            className={styles.headerCta} 
            href="/booking"
            data-cursor="DEMO"
          >
            Book Demo
          </Link>
          
          {/* Mobile menu icon */}
          <button 
            className={styles.mobileMenuToggle} 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-cursor="MENU"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className={styles.mobileMenuPanel}>
          <Link href="/" onClick={handleLogoClick} className={`${styles.mobileNavLink} ${pathname === '/' ? styles.mobileActiveLink : ''}`}>Home</Link>
          <Link href="/services" onClick={() => setMobileMenuOpen(false)} className={`${styles.mobileNavLink} ${pathname.startsWith('/services') ? styles.mobileActiveLink : ''}`}>Services</Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)} className={`${styles.mobileNavLink} ${pathname.startsWith('/about') ? styles.mobileActiveLink : ''}`}>About</Link>
          <Link href="/works" onClick={() => setMobileMenuOpen(false)} className={`${styles.mobileNavLink} ${pathname.startsWith('/works') ? styles.mobileActiveLink : ''}`}>Works</Link>
          <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className={`${styles.mobileNavLink} ${pathname.startsWith('/contact') ? styles.mobileActiveLink : ''}`}>Contact</Link>
          <Link 
            href="/booking"
            onClick={() => setMobileMenuOpen(false)}
            className={styles.mobileCta}
          >
            Book Demo
          </Link>
        </div>
      )}
    </header>
  );
}
