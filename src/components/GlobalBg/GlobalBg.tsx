import styles from './GlobalBg.module.css';

// Five key frames from the Veo healthcare AI sequence
const FRAMES = [
  '/hero-img/ezgif-frame-003.jpg',
  '/hero-img/ezgif-frame-060.jpg',
  '/hero-img/ezgif-frame-120.jpg',
  '/hero-img/ezgif-frame-180.jpg',
  '/hero-img/ezgif-frame-220.jpg',
];

export default function GlobalBg() {
  return (
    <div className={styles.globalBg} aria-hidden="true">
      {FRAMES.map((src, i) => (
        <div
          key={i}
          className={styles.slide}
          style={{
            backgroundImage: `url(${src})`,
            animationDelay: `${i * 8}s`,
          }}
        />
      ))}
      <div className={styles.ambientLeft} />
      <div className={styles.ambientRight} />
      <div className={styles.grid} />
    </div>
  );
}
