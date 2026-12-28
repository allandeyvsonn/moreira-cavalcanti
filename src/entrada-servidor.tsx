import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { AREAS, DUVIDAS, EMAIL, ESCRITORIO, SITE } from './conteudo';

export const html = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  );

/** Dados estruturados gerados do mesmo conteúdo que aparece na página. */
export const dadosEstruturados = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#site`,
      url: `${SITE}/`,
      name: ESCRITORIO,
      inLanguage: 'pt-BR',
      publisher: { '@id': `${SITE}/#escritorio` },
    },
    {
      '@type': 'LegalService',
      '@id': `${SITE}/#escritorio`,
      name: ESCRITORIO,
      url: `${SITE}/`,
      image: `${SITE}/compartilhar.jpg`,
      logo: `${SITE}/favicon.svg`,
      description:
        'Escritório de advocacia em São Paulo com atuação em Direito Trabalhista, Previdenciário, Civil e do Consumidor. Atendimento presencial e online.',
      telephone: '+55-11-99999-9999',
      email: EMAIL,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Av. Paulista, 1000, Bela Vista',
        addressLocality: 'São Paulo',
        addressRegion: 'SP',
        addressCountry: 'BR',
      },
      areaServed: { '@type': 'Country', name: 'Brasil' },
      knowsAbout: AREAS.map((a) => a.nome),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Áreas de atuação',
        itemListElement: AREAS.map((a) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: a.nome,
            description: `${a.casos.join(', ')}.`,
            provider: { '@id': `${SITE}/#escritorio` },
          },
        })),
      },
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE}/#duvidas`,
      mainEntity: DUVIDAS.map((d) => ({
        '@type': 'Question',
        name: d.pergunta,
        acceptedAnswer: { '@type': 'Answer', text: d.resposta },
      })),
    },
  ],
});
