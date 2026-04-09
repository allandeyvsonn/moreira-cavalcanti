import React from 'react';
import styles from './Footer.module.css';
import { Scale, Instagram, Linkedin, Facebook, MapPin, Phone, Mail } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.brand}>
            <div className={styles.logo}>
              <Scale className={styles.logoIcon} size={32} />
              <div className={styles.logoText}>
                <span className={styles.name}>Moreira & Cavalcanti</span>
                <span className={styles.sub}>Advogados Associados</span>
              </div>
            </div>
            <p className={styles.brandDesc}>
              Compromisso com a justiça e excelência jurídica em Direito Trabalhista e
              Previdenciário. Atendimento personalizado e focado em resultados.
            </p>
            <div className={styles.socials}>
              <a href="#" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="#" aria-label="LinkedIn">
                <Linkedin size={20} />
              </a>
              <a href="#" aria-label="Facebook">
                <Facebook size={20} />
              </a>
            </div>
          </div>

          <div className={styles.links}>
            <h4>Links Rápidos</h4>
            <ul>
              <li>
                <a href="#home">Início</a>
              </li>
              <li>
                <a href="#areas">Áreas de Atuação</a>
              </li>
              <li>
                <a href="#why-us">Diferenciais</a>
              </li>
              <li>
                <a href="#how-it-works">Como Funciona</a>
              </li>
              <li>
                <a href="#contact">Contato</a>
              </li>
            </ul>
          </div>

          <div className={styles.contact}>
            <h4>Informações</h4>
            <ul>
              <li>
                <MapPin size={18} /> Av. Paulista, 1000 - São Paulo, SP
              </li>
              <li>
                <Phone size={18} /> (11) 99999-9999
              </li>
              <li>
                <Mail size={18} /> contato@moreiracavalcanti.adv.br
              </li>
              <li className={styles.oab}>OAB/SP 000.000</li>
            </ul>
          </div>
        </div>

        <p className={styles.disclaimer}>
          Este site tem caráter informativo e não constitui aconselhamento jurídico. O conteúdo está
          em conformidade com o Código de Ética e Disciplina da OAB.
        </p>

        <div className={styles.bottom}>
          <p className={styles.footerNote}>
            &copy; {currentYear} Moreira & Cavalcanti Advogados Associados. Todos os direitos
            reservados.
            <span className={styles.separator}>|</span>
            <span className={styles.devLink}>
              Desenvolvido por{' '}
              <a
                href="https://www.linkedin.com/in/allandeyvson/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Allan Deyvson
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
