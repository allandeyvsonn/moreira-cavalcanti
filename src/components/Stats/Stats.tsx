import React, { useEffect, useState, useRef } from 'react';
import { useInView } from 'motion/react';
import styles from './Stats.module.css';

interface StatItemProps {
  value: number;
  suffix: string;
  label: string;
  duration?: number;
}

const StatItem: React.FC<StatItemProps> = ({ value, suffix, label, duration = 2 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const end = value;
      const totalFrames = duration * 60;
      const increment = end / totalFrames;

      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 1000 / 60);

      return () => clearInterval(timer);
    }
  }, [isInView, value, duration]);

  return (
    <div className={styles.statItem} ref={ref}>
      <div className={styles.number}>
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className={styles.label}>{label}</div>
    </div>
  );
};

const Stats: React.FC = () => {
  return (
    <section className={styles.statsSection}>
      <div className={`container ${styles.statsContainer}`}>
        <StatItem value={3000} suffix="+" label="Processos Ganhos" />
        <StatItem value={10} suffix="+" label="Anos de Atuação" />
        <StatItem value={98} suffix="%" label="Aprovação" />
        <StatItem value={50} suffix="M+" label="Recuperados para Clientes" />
      </div>
    </section>
  );
};

export default Stats;
