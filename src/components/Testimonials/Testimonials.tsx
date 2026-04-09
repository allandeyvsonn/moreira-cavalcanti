import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import styles from './Testimonials.module.css';
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';

const testimonials = [
  {
    text: 'Excelente atendimento. O escritório Moreira & Cavalcanti resolveu meu problema trabalhista com uma agilidade que eu não esperava. Sempre transparentes e atenciosos.',
    name: 'Ricardo Oliveira',
    case: 'Processo Trabalhista',
  },
  {
    text: 'Consegui minha aposentadoria graças ao trabalho impecável da equipe. Eles cuidaram de toda a burocracia e me mantiveram informada em cada etapa do processo.',
    name: 'Maria Santos',
    case: 'Aposentadoria Especial',
  },
  {
    text: 'Profissionais de altíssimo nível. A análise do meu caso foi muito criteriosa e a estratégia adotada foi fundamental para a vitória na justiça. Recomendo fortemente.',
    name: 'Carlos Eduardo',
    case: 'Danos Morais',
  },
];

const Testimonials: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleDragEnd = (_: unknown, info: { offset: { x: number } }) => {
    if (info.offset.x < -50) next();
    else if (info.offset.x > 50) prev();
  };

  return (
    <section id="testimonials" className={styles.testimonialsSection}>
      <div className="container">
        <div className={styles.header}>
          <motion.span
            className={styles.subtitle}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Feedback
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            O que dizem nossos clientes
          </motion.h2>
        </div>

        <div className={styles.carouselWrapper}>
          <button className={styles.navBtn} onClick={prev} aria-label="Anterior">
            <ChevronLeft size={32} />
          </button>

          <div className={styles.carouselContent}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                className={styles.testimonialCard}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.15}
                onDragEnd={handleDragEnd}
              >
                <Quote className={styles.quoteIcon} size={60} />
                <p className={styles.text}>{testimonials[currentIndex].text}</p>
                <div className={styles.author}>
                  <span className={styles.name}>{testimonials[currentIndex].name}</span>
                  <span className={styles.case}>{testimonials[currentIndex].case}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <button className={styles.navBtn} onClick={next} aria-label="Próximo">
            <ChevronRight size={32} />
          </button>
        </div>

        <div className={styles.dots}>
          {testimonials.map((_, index) => (
            <button
              key={index}
              className={`${styles.dot} ${index === currentIndex ? styles.activeDot : ''}`}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
