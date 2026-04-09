import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import styles from './FAQ.module.css';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'Quanto custa a consulta?',
    answer:
      'Oferecemos uma análise inicial gratuita para casos trabalhistas e previdenciários. Para outros tipos de consultoria, os valores seguem a tabela da OAB e são discutidos de forma transparente antes de qualquer contratação.',
  },
  {
    question: 'Como funciona o atendimento online?',
    answer:
      'O atendimento é realizado via plataformas de videoconferência (Google Meet, Zoom ou WhatsApp). Toda a documentação pode ser enviada digitalmente e as assinaturas de contratos e procurações são feitas através de certificados digitais seguros.',
  },
  {
    question: 'Quanto tempo demora um processo trabalhista?',
    answer:
      'O tempo varia conforme a complexidade do caso e a comarca onde tramita. Em média, processos em primeira instância podem levar de 6 meses a 2 anos. Nossa equipe trabalha para agilizar todas as etapas processuais.',
  },
  {
    question: 'Preciso ir presencialmente ao escritório?',
    answer:
      'Não é obrigatório. Nosso escritório é totalmente digitalizado, permitindo que você resolva tudo do conforto da sua casa. No entanto, se preferir um atendimento presencial, nossa sede em São Paulo está à disposição.',
  },
  {
    question: 'Quais documentos preciso reunir?',
    answer:
      'Para casos trabalhistas: CTPS, termos de rescisão, holerites e extrato do FGTS. Para previdenciários: RG/CPF, comprovante de residência, CNIS e laudos médicos (se for o caso). Orientamos sobre cada documento na primeira consulta.',
  },
];

const AccordionItem: React.FC<{
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
}> = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className={`${styles.accordionItem} ${isOpen ? styles.open : ''}`}>
      <button className={styles.question} onClick={onClick}>
        <span>{question}</span>
        <ChevronDown size={20} className={styles.arrow} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.answer}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            exit={{ scaleY: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ transformOrigin: 'top' }}
          >
            <div className={styles.answerContent}>{answer}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className={styles.faqSection}>
      <div className="container">
        <div className={styles.header}>
          <span className={styles.subtitle}>Dúvidas</span>
          <h2>Perguntas Frequentes</h2>
        </div>

        <div className={styles.accordion}>
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
