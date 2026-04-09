import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import styles from './Hero.module.css';
import { Scale } from 'lucide-react';

const Hero: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Parallax and scale effects
  const y = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);
  const opacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  // Background color shift
  const bgColor = useTransform(
    scrollYProgress,
    [0, 0.8],
    ['rgba(10, 22, 40, 1)', 'rgba(184, 134, 11, 0.15)']
  );

  const springY = useSpring(y, { stiffness: 100, damping: 30 });

  return (
    <section id="home" className={styles.hero} ref={containerRef}>
      <motion.div className={styles.bgWrapper} style={{ scale, backgroundColor: bgColor }}>
        <div className={styles.overlay}></div>
        <div className={styles.noise}></div>
        <div className={styles.gradientBeam}></div>
      </motion.div>

      {/* Decorative Floating Elements */}
      <motion.div
        className={styles.decorCircle}
        style={{ y: useTransform(scrollYProgress, [0, 1], [0, -200]), opacity }}
      />

      <div className={`container ${styles.heroContainer}`}>
        <motion.div className={styles.content} style={{ y: springY, opacity }}>
          <motion.div
            className={styles.iconWrapper}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.5 }}
          >
            <div className={styles.iconCircle}>
              <Scale size={48} className={styles.heroIcon} />
            </div>
          </motion.div>

          <div className={styles.titleWrapper}>
            <motion.h1
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1, ease: [0.6, 0.05, -0.01, 0.9] }}
            >
              Excelência Jurídica <br />
              <motion.span
                initial={{ color: '#f5f5f5' }}
                animate={{ color: '#b8860b' }}
                transition={{ duration: 1, delay: 1 }}
              >
                para o seu Futuro.
              </motion.span>
            </motion.h1>
          </div>

          <motion.div
            className={styles.subTextWrapper}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
          >
            <div className={styles.verticalLine}></div>
            <p>
              Moreira & Cavalcanti Advogados Associados. <br />
              Defendendo seus direitos com estratégia, ética e resultados comprovados.
            </p>
          </motion.div>

          <motion.div
            className={styles.actions}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.5 }}
          >
            <a
              href="https://wa.me/5500000000000"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.primaryBtn}
            >
              <span>Falar com especialista</span>
              <div className={styles.btnFill}></div>
            </a>
            <a href="#contact" className={styles.secondaryBtn}>
              Agendar consulta gratuita
            </a>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        className={styles.scrollIndicator}
        style={{ opacity }}
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className={styles.scrollLine}></div>
      </motion.div>

      {/* Ticker with practice areas */}
      <div className={styles.ticker}>
        <div className={styles.tickerTrack}>
          <span className={styles.tickerItem}>Direito Civil</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito Trabalhista</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito Empresarial</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito de Família</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito Previdenciário</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito do Consumidor</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito Imobiliário</span>
          <span className={styles.tickerDot}>•</span>
          {/* Duplicate for seamless loop */}
          <span className={styles.tickerItem}>Direito Civil</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito Trabalhista</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito Empresarial</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito de Família</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito Previdenciário</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito do Consumidor</span>
          <span className={styles.tickerDot}>•</span>
          <span className={styles.tickerItem}>Direito Imobiliário</span>
          <span className={styles.tickerDot}>•</span>
        </div>
      </div>
    </section>
  );
};

export default Hero;
