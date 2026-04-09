import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import styles from './HowItWorks.module.css';

const Step: React.FC<{ number: string; title: string; description: string; index: number }> = ({
  number,
  title,
  description,
  index,
}) => {
  return (
    <motion.div
      className={styles.step}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: index * 0.2 }}
    >
      <div className={styles.stepNumber}>{number}</div>
      <div className={styles.stepContent}>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </motion.div>
  );
};

const HowItWorks: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end center'],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const steps = [
    {
      number: '01',
      title: 'Entre em contato',
      description:
        'Envie uma mensagem pelo WhatsApp ou preencha nosso formulário. Nossa equipe responderá prontamente para agendar sua consulta.',
    },
    {
      number: '02',
      title: 'Análise do seu caso',
      description:
        'Em uma reunião (presencial ou online), analisamos detalhadamente sua situação e os documentos necessários para fundamentar o pedido.',
    },
    {
      number: '03',
      title: 'Estratégia jurídica',
      description:
        'Desenvolvemos uma estratégia personalizada e técnica, focada em garantir a máxima eficiência e os melhores resultados para você.',
    },
    {
      number: '04',
      title: 'Resolução',
      description:
        'Atuamos de forma incisiva até a conclusão do processo, mantendo você informado sobre cada passo e vitória conquistada.',
    },
  ];

  return (
    <section id="how-it-works" className={styles.howItWorksSection}>
      <div className="container">
        <div className={styles.header}>
          <motion.span
            className={styles.subtitle}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Processo
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Como Funciona
          </motion.h2>
        </div>

        <div className={styles.timelineContainer} ref={containerRef}>
          <motion.div className={styles.timelineLine} style={{ scaleY, originY: 0 }} />
          <div className={styles.stepsList}>
            {steps.map((step, index) => (
              <Step key={index} {...step} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
