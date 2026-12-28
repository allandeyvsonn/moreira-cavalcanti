import { Plus } from 'lucide-react';
import { DUVIDAS } from '../../conteudo';
import styles from './Duvidas.module.css';

export default function Duvidas() {
  return (
    <section
      id="duvidas"
      data-tinta="escura"
      aria-labelledby="duvidas-titulo"
      className={styles.duvidas}
    >
      <div className={`conteudo ${styles.grade}`}>
        <h2 id="duvidas-titulo">Perguntas frequentes</h2>
        <div>
          {DUVIDAS.map((d, i) => (
            <details key={d.pergunta} name="duvidas" open={i === 0}>
              <summary>
                <h3>{d.pergunta}</h3>
                <Plus size={24} aria-hidden="true" />
              </summary>
              <p>{d.resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
