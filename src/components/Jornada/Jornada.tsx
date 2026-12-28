import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { AREAS, conversar } from '../../conteudo';
import styles from './Jornada.module.css';

/** Quadro parado da cena: aparece até o 3D carregar e quando ele não roda. */
export function Reserva({
  nome,
  alt,
  primeira = false,
}: {
  nome: string;
  alt: string;
  primeira?: boolean;
}) {
  return (
    <picture className={styles.reserva}>
      <source media="(max-width: 859px)" srcSet={`/quadros/${nome}-celular.webp`} />
      <img
        src={`/quadros/${nome}.webp`}
        alt={alt}
        width="1600"
        height="1000"
        fetchPriority={primeira ? 'high' : 'auto'}
        loading={primeira ? 'eager' : 'lazy'}
      />
    </picture>
  );
}

/** Gira a peça da vitrine; quem escuta é a cena (src/cena/cena.ts). */
function Regua({ nome }: { nome: string }) {
  return (
    <label className={styles.regua}>
      <span className="so-leitor">Girar a peça: {nome}</span>
      <MoveHorizontal size={20} aria-hidden="true" />
      <input type="range" min="0" max="359" defaultValue="0" data-regua="" />
      <output aria-hidden="true">0°</output>
    </label>
  );
}

/**
 * O salão: a cena 3D fica fixa atrás do texto e cada bloco é uma parada da
 * caminhada, com a vitrine de um lado e a placa do outro.
 */
export default function Jornada() {
  const [ativo, setAtivo] = useState('');
  const alternar = (chave: string) => setAtivo((a) => (a === chave ? '' : chave));

  return (
    <div className={styles.jornada} id="home">
      <div className={styles.trilho} aria-hidden="true">
        <div className={styles.palco} data-lugar="jornada" />
      </div>
      <div className={`${styles.trilho} ${styles.frente}`} aria-hidden="true">
        <div className={styles.palco}>
          {AREAS.flatMap((a) =>
            a.casos.map((caso, i) => (
              <button
                key={`${a.id}:${i}`}
                type="button"
                tabIndex={-1}
                className={styles.ponto}
                data-ponto={`${a.id}:${i}`}
                data-ativo={ativo === `${a.id}:${i}` || undefined}
                hidden
                onClick={() => alternar(`${a.id}:${i}`)}
              >
                <span>{caso}</span>
              </button>
            ))
          )}
        </div>
      </div>

      <section
        data-capitulo
        data-tinta="escura"
        data-solta
        className={`${styles.etapa} ${styles.primeira}`}
      >
        <div className={styles.cena}>
          <Reserva
            nome="abertura"
            alt="Busto de Têmis em mármore, de olhos vendados, numa vitrine do salão"
            primeira
          />
          <div className={styles.apresenta}>
            <h1>Excelência jurídica para o seu futuro</h1>
            <p>
              Moreira & Cavalcanti Advogados Associados. Defendendo seus direitos com estratégia,
              ética e resultados comprovados.
            </p>
            <div className={styles.acoes}>
              <a href={conversar()} target="_blank" rel="noopener noreferrer" className="botao">
                Falar com especialista
              </a>
              <a href="#contact" className="botao contorno">
                Agendar consulta gratuita
              </a>
            </div>
          </div>
          <Regua nome="Têmis, a Justiça" />
        </div>
      </section>

      <div id="areas">
        <h2 className="so-leitor">Áreas de atuação dos nossos advogados</h2>
        {AREAS.map((a, n) => (
          <section
            key={a.id}
            id={a.id}
            data-capitulo
            data-tinta="escura"
            data-solta
            data-lado={n % 2 ? 'esquerda' : 'direita'}
            aria-labelledby={`${a.id}-titulo`}
            className={styles.etapa}
          >
            <div className={styles.cena}>
              <Reserva nome={a.id} alt={`${a.peca} na vitrine de ${a.nome}`} />
              <div className={styles.placa} data-placa>
                <h3 id={`${a.id}-titulo`}>{a.nome}</h3>
                <p className={styles.peca}>{a.peca}</p>
                <ul>
                  {a.casos.map((caso, i) => (
                    <li key={caso}>
                      <button
                        type="button"
                        data-item={`${a.id}:${i}`}
                        aria-pressed={ativo === `${a.id}:${i}`}
                        onClick={() => alternar(`${a.id}:${i}`)}
                      >
                        {caso}
                      </button>
                    </li>
                  ))}
                </ul>
                <a
                  href={conversar(`Olá! Quero falar sobre ${a.nome}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="botao"
                >
                  Falar sobre o meu caso
                </a>
              </div>
              <Regua nome={a.peca} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
