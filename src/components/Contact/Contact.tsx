import React from 'react';
import { motion } from 'motion/react';
import styles from './Contact.module.css';
import { MapPin, Phone, Mail, MessageSquare } from 'lucide-react';

const Contact: React.FC = () => {
  const [whatsapp, setWhatsapp] = React.useState('');
  const [email, setEmail] = React.useState('');

  const handleWhatsappChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    if (value.length > 6) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
    } else if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    setWhatsapp(value);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value.toLowerCase().replace(/\s/g, ''));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Mensagem enviada com sucesso! Entraremos em contato em breve. (protótipo)');
  };

  return (
    <section id="contact" className={styles.contactSection}>
      <div className="container">
        <div className={styles.grid}>
          <motion.div
            className={styles.infoSide}
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <span className={styles.subtitle}>Contato</span>
            <h2>Conte-nos seu caso</h2>
            <p className={styles.description}>
              Estamos prontos para ouvir você e oferecer a melhor orientação jurídica. Sua
              privacidade é nossa prioridade.
            </p>

            <div className={styles.contactInfo}>
              <div className={styles.infoItem}>
                <div className={styles.iconBox}>
                  <MapPin size={24} />
                </div>
                <div>
                  <h4>Endereço</h4>
                  <p>Av. Paulista, 1000 - Bela Vista, São Paulo - SP</p>
                </div>
              </div>
              <div className={styles.infoItem}>
                <div className={styles.iconBox}>
                  <Phone size={24} />
                </div>
                <div>
                  <h4>Telefone / WhatsApp</h4>
                  <p>(11) 99999-9999</p>
                </div>
              </div>
              <div className={styles.infoItem}>
                <div className={styles.iconBox}>
                  <Mail size={24} />
                </div>
                <div>
                  <h4>Email</h4>
                  <p>contato@moreiracavalcanti.adv.br</p>
                </div>
              </div>
              <div className={styles.infoItem}>
                <div className={styles.iconBox}>
                  <MessageSquare size={24} />
                </div>
                <div>
                  <h4>OAB Responsável</h4>
                  <p>OAB/SP 000.000 - Dr. Arthur Moreira</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className={styles.formSide}
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label htmlFor="name">Nome Completo</label>
                <input type="text" id="name" required placeholder="Seu nome" />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="whatsapp">WhatsApp</label>
                  <input
                    type="tel"
                    id="whatsapp"
                    required
                    placeholder="(00) 00000-0000"
                    value={whatsapp}
                    onChange={handleWhatsappChange}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    required
                    placeholder="seu@email.com"
                    value={email}
                    onChange={handleEmailChange}
                  />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="area">Área de Interesse</label>
                <select id="area" required>
                  <option value="">Selecione uma área</option>
                  <option value="trabalhista">Direito Trabalhista</option>
                  <option value="previdenciario">Direito Previdenciário</option>
                  <option value="civil">Direito Civil</option>
                  <option value="consumidor">Direito do Consumidor</option>
                  <option value="outro">Outro</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="message">Descrição breve do caso</label>
                <textarea
                  id="message"
                  rows={4}
                  required
                  placeholder="Como podemos ajudar?"
                ></textarea>
              </div>
              <button type="submit" className={styles.submitBtn}>
                Solicitar análise gratuita
                <div className={styles.btnFill}></div>
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
