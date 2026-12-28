import { EMAIL, ENDERECO, TELEFONE } from '../../conteudo';
import styles from './Rodape.module.css';

const LINKS = [
  ['Início', '#home'],
  ['Áreas de atuação', '#areas'],
  ['Diferenciais', '#why-us'],
  ['Como funciona', '#how-it-works'],
  ['Contato', '#contact'],
];

export default function Rodape() {
  return (
    <footer data-tinta="clara" className={`${styles.rodape} verde-antigo`}>
      <div className={`conteudo ${styles.grade}`}>
        <div className={styles.marca}>
          <p>Moreira & Cavalcanti</p>
          <p>
            Compromisso com a justiça e excelência jurídica em Direito Trabalhista e Previdenciário.
            Atendimento personalizado e focado em resultados.
          </p>
        </div>
        <nav aria-label="Rodapé">
          <ul>
            {LINKS.map(([nome, href]) => (
              <li key={href}>
                <a href={href}>{nome}</a>
              </li>
            ))}
          </ul>
        </nav>
        <address>
          <p>{ENDERECO}</p>
          <a href="tel:+5511999999999">{TELEFONE}</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <p>OAB/SP 000.000</p>
        </address>
      </div>
      <div className={`conteudo ${styles.fim}`}>
        <p>
          Este site tem caráter informativo e não constitui aconselhamento jurídico. O conteúdo está
          em conformidade com o Código de Ética e Disciplina da OAB.
        </p>
        <p>
          © {new Date().getFullYear()} Moreira & Cavalcanti Advogados Associados. Todos os direitos
          reservados.
        </p>
        <p>
          Desenvolvido por{' '}
          <a
            href="https://www.linkedin.com/in/allandeyvson/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Allan Deyvson
          </a>
        </p>
      </div>
    </footer>
  );
}
