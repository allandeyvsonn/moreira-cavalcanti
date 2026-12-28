import { conversar } from '../../conteudo';
import { Reserva } from '../Jornada/Jornada';
import styles from './ChamadaFinal.module.css';

/** Fim do salão: a balança, que pende para onde o ponteiro vai. */
export default function ChamadaFinal() {
  return (
    <section
      data-tinta="escura"
      data-solta
      aria-labelledby="chamada-titulo"
      className={styles.chamada}
    >
      <div className={styles.palco} data-lugar="final">
        <Reserva nome="final" alt="Balança da justiça em bronze diante de uma janela em arco" />
      </div>
      <div className={`conteudo ${styles.texto}`}>
        <h2 id="chamada-titulo">Cada dia sem agir pode significar perder seus direitos</h2>
        <p>
          Não deixe para amanhã a proteção do seu futuro. Nossa equipe está pronta para lutar por
          você agora mesmo.
        </p>
        <a href={conversar()} target="_blank" rel="noopener noreferrer" className="botao">
          Falar pelo WhatsApp
        </a>
      </div>
    </section>
  );
}
