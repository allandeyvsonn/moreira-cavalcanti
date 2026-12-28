import { PASSOS } from '../../conteudo';
import styles from './ComoFunciona.module.css';

/** Quatro etapas, quatro degraus: a escadaria sobe conforme a rolagem. */
export default function ComoFunciona() {
  return (
    <section
      id="how-it-works"
      data-tinta="escura"
      aria-labelledby="passos-titulo"
      className={`${styles.passos} travertino`}
    >
      <div className={`conteudo ${styles.cabeca}`}>
        <h2 id="passos-titulo">Como funciona</h2>
      </div>
      <ol className={styles.escada}>
        {PASSOS.map((p, i) => (
          <li key={p.titulo} style={{ '--n': i } as React.CSSProperties}>
            <div className={styles.degrau}>
              <span aria-hidden="true">{i + 1}</span>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
