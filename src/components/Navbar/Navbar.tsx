import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { conversar } from '../../conteudo';
import styles from './Navbar.module.css';

const LINKS = [
  ['Áreas de atuação', '#areas'],
  ['Diferenciais', '#why-us'],
  ['Como funciona', '#how-it-works'],
  ['Depoimentos', '#testimonials'],
  ['Contato', '#contact'],
];

export default function Navbar() {
  const [aberto, setAberto] = useState(false);
  const [tinta, setTinta] = useState('escura');
  const [solta, setSolta] = useState(true);
  const botao = useRef<HTMLButtonElement>(null);

  // Cor do menu conforme a seção que passa por baixo dele.
  useEffect(() => {
    let pedido = 0;
    const ver = () => {
      pedido = 0;
      const atual = [...document.querySelectorAll<HTMLElement>('[data-tinta]')].find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= 36 && r.bottom > 36;
      });
      if (atual) setTinta(atual.dataset.tinta!);
      setSolta(Boolean(atual?.hasAttribute('data-solta')));
    };
    const rolar = () => {
      pedido ||= requestAnimationFrame(ver);
    };
    ver();
    window.addEventListener('scroll', rolar, { passive: true });
    window.addEventListener('resize', rolar);
    return () => {
      cancelAnimationFrame(pedido);
      window.removeEventListener('scroll', rolar);
      window.removeEventListener('resize', rolar);
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAberto(false);
      botao.current?.focus();
    };
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', tecla);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', tecla);
    };
  }, [aberto]);

  return (
    <header
      className={styles.barra}
      data-tinta-menu={aberto ? 'clara' : tinta}
      data-solta={(solta && !aberto) || undefined}
    >
      <a href="#conteudo" className={styles.pular}>
        Pular para o conteúdo
      </a>
      <a href="#home" className={styles.marca} onClick={() => setAberto(false)}>
        Moreira & Cavalcanti
      </a>
      <nav aria-label="Principal" className={styles.links}>
        <ul>
          {LINKS.map(([nome, href]) => (
            <li key={href}>
              <a href={href}>{nome}</a>
            </li>
          ))}
        </ul>
      </nav>
      <a href={conversar()} target="_blank" rel="noopener noreferrer" className={styles.falar}>
        Falar<span className={styles.resto}>&nbsp;com especialista</span>
      </a>
      <button
        ref={botao}
        type="button"
        className={styles.alternar}
        aria-expanded={aberto}
        aria-controls="menu-celular"
        aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setAberto((a) => !a)}
      >
        {aberto ? <X size={26} /> : <Menu size={26} />}
      </button>
      <nav id="menu-celular" aria-label="Menu" className={styles.celular} hidden={!aberto}>
        <ul>
          {LINKS.map(([nome, href]) => (
            <li key={href}>
              <a href={href} onClick={() => setAberto(false)}>
                {nome}
              </a>
            </li>
          ))}
        </ul>
        <a href={conversar()} target="_blank" rel="noopener noreferrer" className="botao">
          Falar com especialista
        </a>
      </nav>
    </header>
  );
}
