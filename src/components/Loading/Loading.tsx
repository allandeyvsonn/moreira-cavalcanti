import React from 'react';
import { motion } from 'motion/react';
import styles from './Loading.module.css';
import { Scale } from 'lucide-react';

const Loading: React.FC = () => {
  return (
    <motion.div
      className={styles.loadingScreen}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className={styles.logoWrapper}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Scale className={styles.icon} size={60} />
        <div className={styles.text}>
          <span className={styles.name}>Moreira & Cavalcanti</span>
          <div className={styles.line}></div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Loading;
