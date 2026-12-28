# Moreira & Cavalcanti — Advogados Associados

Landing page do escritório. A página é a visita a um salão de mármore em 3D: a
rolagem leva a câmera de vitrine em vitrine, uma para cada área do Direito.

## Começando

```bash
yarn install
yarn dev
```

## Checks

```bash
yarn lint:check
yarn type:check
yarn format:check
```

> O projeto usa Husky com pre-commit. Ao rodar `yarn install`, o Husky é configurado automaticamente. Antes de cada commit, os checks de lint, type e format são executados — o commit só passa se tudo estiver OK.

## Como está organizado

```
src/
├── cena/                # Salão, peças, câmera e interação (Three.js)
├── components/          # Seções da página
├── conteudo.ts          # Textos, contatos e perguntas
└── entrada-servidor.tsx # HTML e JSON-LD gerados no build
scripts/
├── prerender.mjs        # Último passo do build
├── quadros.cjs          # Imagens usadas quando o 3D não roda
└── cena/                # Modelagem e iluminação no Blender (bpy)
```

`yarn build` grava o HTML completo em `dist/index.html`. O 3D só é baixado depois
da página pronta. `?3d=1` no endereço força o 3D em máquinas sem placa de vídeo.

## Créditos

- Busto: Afrodite, The Usher Gallery (Lincoln), digitalizado pelo projeto
  [Three D Scans](https://threedscans.com/lincoln/aphrodite/). A venda e a base são
  modelagem própria.
- Jardim atrás da janela: foto do [Unsplash](https://unsplash.com/license).
