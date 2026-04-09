import React from 'react';
import { motion } from 'motion/react';
import styles from './WhyUs.module.css';
import { Coffee, Globe, Wallet, Award } from 'lucide-react';

interface FeatureItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  reversed?: boolean;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ icon, title, description, reversed }) => {
  return (
    <motion.div
      className={`${styles.featureItem} ${reversed ? styles.reversed : ''}`}
      initial={{ opacity: 0, x: reversed ? 50 : -50 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      <div className={styles.iconBox}>{icon}</div>
      <div className={styles.textBox}>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </motion.div>
  );
};

const WhyUs: React.FC = () => {
  return (
    <section id="why-us" className={styles.whyUsSection}>
      <div className="container">
        <div className={styles.header}>
          <motion.span
            className={styles.subtitle}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Diferenciais
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Por que nos escolher?
          </motion.h2>
        </div>

        <div className={styles.featuresList}>
          <FeatureItem
            icon={<Coffee size={40} />}
            title="Primeira consulta gratuita"
            description="Entendemos que seu primeiro contato é fundamental. Oferecemos uma análise inicial detalhada do seu caso sem custos, para que você conheça seus direitos."
          />
          <FeatureItem
            icon={<Globe size={40} />}
            title="Atendimento 100% online"
            description="Tecnologia a favor da sua comodidade. Realizamos reuniões por vídeo e assinaturas digitais, permitindo que você resolva tudo de onde estiver."
            reversed
          />
          <FeatureItem
            icon={<Wallet size={40} />}
            title="Só pagamos se você ganhar"
            description="Em diversas áreas, trabalhamos com honorários 'ad exitum'. Isso significa que nossa remuneração está atrelada ao sucesso da sua causa."
          />
          <FeatureItem
            icon={<Award size={40} />}
            title="Equipe especializada"
            description="Contamos com advogados focados exclusivamente em suas áreas de atuação, garantindo um conhecimento profundo e atualizado da legislação."
            reversed
          />
        </div>
      </div>
    </section>
  );
};

export default WhyUs;
