import { useState, type FormEvent } from 'react';
import { AREAS, conversar, EMAIL, ENDERECO, TELEFONE } from '../../conteudo';
import styles from './Contato.module.css';

const mascara = (valor: string) => {
  const n = valor.replace(/\D/g, '').slice(0, 11);
  if (n.length > 6) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length > 2) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  return n && `(${n}`;
};

export default function Contato() {
  const [whatsapp, setWhatsapp] = useState('');
  const [enviado, setEnviado] = useState('');

  // Sem servidor: a mensagem sai pronta no WhatsApp do escritório.
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const link = conversar(
      [
        `Olá! Meu nome é ${d.get('nome')} e quero uma análise gratuita.`,
        `Área: ${d.get('area')}`,
        `WhatsApp: ${d.get('whatsapp')}`,
        `E-mail: ${d.get('email')}`,
        '',
        String(d.get('mensagem')),
      ].join('\n')
    );
    window.open(link, '_blank', 'noopener');
    setEnviado(link);
  };

  return (
    <section
      id="contact"
      data-tinta="escura"
      aria-labelledby="contato-titulo"
      className={`${styles.contato} travertino`}
    >
      <div className={`conteudo ${styles.grade}`}>
        <div className={styles.lado}>
          <h2 id="contato-titulo">Conte-nos seu caso</h2>
          <p>
            Estamos prontos para ouvir você e oferecer a melhor orientação jurídica. Sua privacidade
            é nossa prioridade.
          </p>
          <address>
            <dl>
              <div>
                <dt>Endereço</dt>
                <dd>{ENDERECO}</dd>
              </div>
              <div>
                <dt>Telefone e WhatsApp</dt>
                <dd>
                  <a href="tel:+5511999999999">{TELEFONE}</a>
                </dd>
              </div>
              <div>
                <dt>E-mail</dt>
                <dd>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </dd>
              </div>
              <div>
                <dt>OAB responsável</dt>
                <dd>OAB/SP 000.000, Dr. Arthur Moreira</dd>
              </div>
            </dl>
          </address>
        </div>

        <form className={styles.folha} onSubmit={enviar}>
          <label>
            Nome completo
            <input name="nome" autoComplete="name" required />
          </label>
          <div className={styles.dupla}>
            <label>
              WhatsApp
              <input
                name="whatsapp"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="(00) 00000-0000"
                pattern="\(\d{2}\) \d{4,5}-\d{4}"
                title="Número com DDD, por exemplo (11) 99999-9999"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(mascara(e.target.value))}
              />
            </label>
            <label>
              E-mail
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="seu@email.com"
                required
              />
            </label>
          </div>
          <label>
            Área de interesse
            <select name="area" required defaultValue="">
              <option value="" disabled>
                Selecione uma área
              </option>
              {AREAS.map((a) => (
                <option key={a.id}>{a.nome}</option>
              ))}
              <option>Outro</option>
            </select>
          </label>
          <label>
            Descrição breve do caso
            <textarea name="mensagem" rows={4} required placeholder="Como podemos ajudar?" />
          </label>
          <button type="submit" className="botao">
            Solicitar análise gratuita
          </button>
          <p role="status" className={styles.aviso}>
            {enviado ? (
              <>
                Sua mensagem está pronta no WhatsApp, falta só enviar. Não abriu?{' '}
                <a href={enviado} target="_blank" rel="noopener noreferrer">
                  Abrir o WhatsApp
                </a>
              </>
            ) : (
              'O botão abre o WhatsApp com a sua mensagem já escrita.'
            )}
          </p>
        </form>
      </div>
    </section>
  );
}
