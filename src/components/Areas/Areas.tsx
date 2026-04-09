import React from 'react';
import { motion } from 'motion/react';
import styles from './Areas.module.css';
import { Briefcase, HeartPulse, ShieldCheck, Users } from 'lucide-react';

interface AreaCardProps {
  icon: React.ReactNode;
  title: string;
  items: string[];
  index: number;
}

const AreaCard: React.FC<AreaCardProps> = ({ icon, title, items, index }) => {
  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
    >
      <div className={styles.cardIcon}>{icon}</div>
      <h3>{title}</h3>
      <ul className={styles.itemList}>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
      <div className={styles.cardBorder}></div>
    </motion.div>
  );
};

const Areas: React.FC = () => {
  const areas = [
    {
      icon: <Briefcase size={32} />,
      title: 'Direito Trabalhista',
      items: [
        'Rescisão de contrato',
        'Horas extras',
        'Assédio moral/sexual',
        'Acidente de trabalho',
      ],
    },
    {
      icon: <HeartPulse size={32} />,
      title: 'Direito Previdenciário',
      items: ['Aposentadoria', 'Auxílio-doença', 'BPC/LOAS', 'Revisão de benefício'],
    },
    {
      icon: <ShieldCheck size={32} />,
      title: 'Direito Civil',
      items: ['Contratos', 'Indenizações', 'Direito de Família', 'Sucessões e Inventário'],
    },
    {
      icon: <Users size={32} />,
      title: 'Direito do Consumidor',
      items: ['Práticas abusivas', 'Danos morais', 'Atraso de voos', 'Negativação indevida'],
    },
  ];

  return (
    <section id="areas" className={styles.areasSection}>
      <div className="container">
        <div className={styles.header}>
          <motion.span
            className={styles.subtitle}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Especialidades
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            Nossas Áreas de Atuação
          </motion.h2>
          <motion.div
            className={styles.separator}
            initial={{ width: 0 }}
            whileInView={{ width: '80px' }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
          ></motion.div>
        </div>

        <div className={styles.grid}>
          {areas.map((area, index) => (
            <AreaCard key={index} {...area} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Areas;
