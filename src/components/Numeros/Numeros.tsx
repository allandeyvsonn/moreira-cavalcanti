import { NUMEROS } from '../../conteudo';
import styles from './Numeros.module.css';

/** Números gravados na pedra, como a inscrição de uma fachada. */
export default function Numeros() {
  return (
    <section
      data-tinta="escura"
      aria-labelledby="numeros-titulo"
      className={`${styles.numeros} travertino`}
    >
      <div className="conteudo">
        <h2 id="numeros-titulo" className="so-leitor">
          Resultados do escritório
        </h2>
        <dl>
          {NUMEROS.map((n) => (
            <div key={n.nome}>
              <dt>{n.nome}</dt>
              <dd>{n.valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
