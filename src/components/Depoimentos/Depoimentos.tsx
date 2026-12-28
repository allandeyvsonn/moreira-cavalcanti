import { DEPOIMENTOS } from '../../conteudo';
import styles from './Depoimentos.module.css';

/** Depoimentos como cartas lacradas sobre o mármore. */
export default function Depoimentos() {
  return (
    <section
      id="testimonials"
      data-tinta="clara"
      aria-labelledby="depoimentos-titulo"
      className={`${styles.depoimentos} verde-antigo`}
    >
      <div className="conteudo">
        <h2 id="depoimentos-titulo">O que dizem nossos clientes</h2>
        <ul className={styles.cartas}>
          {DEPOIMENTOS.map((d) => (
            <li key={d.nome}>
              <figure>
                <blockquote>
                  <p>{d.texto}</p>
                </blockquote>
                <figcaption>
                  <strong>{d.nome}</strong>
                  <span>{d.caso}</span>
                </figcaption>
                <img
                  src="/detalhes/selo.webp"
                  alt="Selo de cera vermelha com a balança da justiça"
                  width="280"
                  height="280"
                  loading="lazy"
                  className={styles.selo}
                />
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
