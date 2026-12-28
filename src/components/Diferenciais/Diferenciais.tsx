import { useEffect, useRef, useState } from 'react';
import { DIFERENCIAIS } from '../../conteudo';
import styles from './Diferenciais.module.css';

/** Um detalhe das peças do salão para cada diferencial; troca com a leitura. */
export default function Diferenciais() {
  const lista = useRef<HTMLOListElement>(null);
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    const itens = [...lista.current!.children];
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setAtual(itens.indexOf(e.target));
      },
      { rootMargin: '-48% 0px -48%' }
    );
    itens.forEach((i) => observador.observe(i));
    return () => observador.disconnect();
  }, []);

  return (
    <section
      id="why-us"
      data-tinta="clara"
      aria-labelledby="diferenciais-titulo"
      className={`${styles.diferenciais} verde-antigo`}
    >
      <div className={`conteudo ${styles.grade}`}>
        <div className={styles.vitrine} aria-hidden="true">
          {DIFERENCIAIS.map((d, i) => (
            <img
              key={d.id}
              src={`/detalhes/${d.id}.webp`}
              alt={d.imagem}
              width="1080"
              height="1350"
              loading="lazy"
              data-atual={i === atual || undefined}
            />
          ))}
        </div>
        <div className={styles.texto}>
          <h2 id="diferenciais-titulo">Por que nos escolher?</h2>
          <ol ref={lista}>
            {DIFERENCIAIS.map((d, i) => (
              <li key={d.id} data-atual={i === atual || undefined}>
                <img
                  className={styles.miudo}
                  src={`/detalhes/${d.id}.webp`}
                  alt={d.imagem}
                  width="1080"
                  height="1350"
                  loading="lazy"
                />
                <h3>{d.titulo}</h3>
                <p>{d.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
