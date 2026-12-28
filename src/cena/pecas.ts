import * as THREE from 'three';

export type NomeDaPeca = 'temis' | 'trabalho' | 'previdencia' | 'civil' | 'consumidor' | 'balanca';

export const CHAO = 1.08;
const VIDRO = { largura: 1.34, altura: 1.62 };

/** Onde fica cada ponto tocável, no espaço da peça. A ordem é a de AREAS. */
export const PONTOS: Partial<Record<NomeDaPeca, [number, number, number][]>> = {
  trabalho: [
    [0.34, 0.7, -0.24],
    [-0.36, 0.62, -0.26],
    [0.0, 0.88, -0.1],
    [-0.14, 0.33, 0.36],
  ],
  previdencia: [
    [0.0, 0.86, 0.17],
    [0.0, 0.3, 0.17],
    [0.227, 0.59, 0.14],
    [0.0, 0.59, 0.04],
  ],
  civil: [
    [-0.02, 0.84, 0.03],
    [0.18, 0.36, 0.1],
    [-0.36, 0.58, 0.1],
    [0.05, 0.1, 0.08],
  ],
  consumidor: [
    [-0.18, 0.46, 0.2],
    [0.32, 0.4, 0.0],
    [0.0, 1.03, 0.22],
    [0.09, 0.62, 0.25],
  ],
};

function tela(l: number, a: number, desenhar: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = l;
  c.height = a;
  desenhar(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.flipY = false;
  return t;
}

const grao = (x: CanvasRenderingContext2D, l: number, a: number, forca: number) => {
  for (let i = 0; i < (l * a) / 60; i++) {
    const v = Math.random();
    x.fillStyle = v > 0.5 ? `rgba(255,255,255,${forca})` : `rgba(0,0,0,${forca})`;
    x.fillRect(Math.random() * l, Math.random() * a, 1 + v * 2, 1);
  }
};

/** Capa da carteira de trabalho, com letras douradas. */
const capaDaCarteira = () =>
  tela(716, 1000, (x) => {
    x.fillStyle = '#182b57';
    x.fillRect(0, 0, 716, 1000);
    grao(x, 716, 1000, 0.05);
    x.strokeStyle = x.fillStyle = '#d9b667';
    x.lineWidth = 3;
    x.strokeRect(44, 44, 628, 912);
    x.textAlign = 'center';
    x.font = '42px Forum, serif';
    x.fillText('REPÚBLICA FEDERATIVA', 358, 150);
    x.fillText('DO BRASIL', 358, 200);
    // Emblema: engrenagem e ramo.
    x.save();
    x.translate(358, 440);
    x.lineWidth = 9;
    x.beginPath();
    x.arc(0, 0, 92, 0, 7);
    x.stroke();
    x.beginPath();
    x.arc(0, 0, 44, 0, 7);
    x.stroke();
    for (let i = 0; i < 12; i++) {
      x.rotate(Math.PI / 6);
      x.fillRect(-13, -122, 26, 30);
    }
    x.restore();
    x.font = '74px Forum, serif';
    x.fillText('CARTEIRA', 358, 690);
    x.fillText('DE TRABALHO', 358, 768);
    x.font = '36px Forum, serif';
    x.fillText('E PREVIDÊNCIA SOCIAL', 358, 830);
  });

const papelDoContrato = () =>
  tela(1140, 1500, (x) => {
    x.scale(1.5, 1.5);
    x.fillStyle = '#efdfbd';
    x.fillRect(0, 0, 760, 1000);
    for (let i = 0; i < 26; i++) {
      const [a, b, r] = [Math.random() * 760, Math.random() * 1000, 60 + Math.random() * 190];
      const g = x.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, `rgba(150,104,48,${0.05 + Math.random() * 0.07})`);
      g.addColorStop(1, 'rgba(150,104,48,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 760, 1000);
    }
    grao(x, 760, 1000, 0.05);
    x.fillStyle = '#3a2413';
    x.textAlign = 'center';
    x.font = '78px Forum, serif';
    x.fillText('Contrato', 380, 130);
    x.fillRect(300, 160, 160, 3);
    // Linhas manuscritas: laçadas de caligrafia, sem texto legível.
    x.strokeStyle = 'rgba(58,36,19,.82)';
    x.lineWidth = 2;
    for (let l = 0; l < 13; l++) {
      const y = 228 + l * 38;
      const fim = l % 5 === 4 ? 430 : 680;
      let px = 84 + (l % 5 === 0 ? 40 : 0);
      while (px < fim - 24) {
        const letras = 2 + Math.floor(Math.random() * 7);
        x.beginPath();
        x.moveTo(px, y);
        for (let i = 0; i < letras && px < fim; i++) {
          const passo = 8 + Math.random() * 4;
          const sorte = Math.random();
          const sobe = sorte > 0.8 ? 21 : 9;
          const desce = sorte < 0.12 ? 13 : 0;
          x.bezierCurveTo(
            px + passo * 0.9,
            y - 1,
            px + passo * 1.3,
            y - sobe,
            px + passo * 0.7,
            y - sobe
          );
          x.bezierCurveTo(px + passo * 0.1, y - sobe, px + passo * 0.3, y + desce, px + passo, y);
          px += passo;
        }
        x.stroke();
        px += 13;
      }
    }
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(90, 838);
    x.bezierCurveTo(130, 740, 170, 900, 200, 800);
    x.bezierCurveTo(230, 740, 240, 880, 290, 806);
    x.bezierCurveTo(330, 780, 330, 850, 400, 800);
    x.stroke();
    x.fillRect(84, 862, 330, 2);
  });

const papelDaNota = () =>
  tela(256, 1536, (x) => {
    x.fillStyle = '#fbf9f3';
    x.fillRect(0, 0, 256, 1536);
    x.fillStyle = '#26221d';
    x.font = '600 21px "Hanken Grotesk Variable", sans-serif';
    let y = 330;
    const par = (a: string, b: string) => {
      x.textAlign = 'left';
      x.fillText(a, 20, y);
      x.textAlign = 'right';
      x.fillText(b, 236, y);
      y += 36;
    };
    x.textAlign = 'center';
    x.font = '34px Forum, serif';
    x.fillText('NOTA FISCAL', 128, y);
    y += 50;
    x.font = '600 21px "Hanken Grotesk Variable", sans-serif';
    for (let i = 0; i < 9; i++)
      par(
        ['Produto', 'Serviço', 'Taxa', 'Garantia', 'Frete'][i % 5],
        ['89,90', '45,00', '12,50', '129,00', '19,90'][(i * 3) % 5]
      );
    x.fillRect(20, y - 16, 216, 2);
    y += 24;
    x.font = '700 28px "Hanken Grotesk Variable", sans-serif';
    par('Total', 'R$ 612,40');
    y += 14;
    for (let i = 0, p = 24; p < 232; i++) {
      const l = 1 + Math.floor(Math.random() * 4);
      if (i % 2) x.fillRect(p, y, l, 76);
      p += l + 1;
    }
  });

export function materiaisDasPecas() {
  const p = (k: THREE.MeshPhysicalMaterialParameters): THREE.MeshPhysicalMaterial =>
    new THREE.MeshPhysicalMaterial(k);
  const duplo = THREE.DoubleSide;
  return {
    plastico: p({
      color: '#f2b310',
      roughness: 0.34,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      side: duplo,
    }),
    tira: p({ color: '#20201f', roughness: 0.7 }),
    capa: p({ map: capaDaCarteira(), roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.5 }),
    paginas: p({ color: '#e9dcc0', roughness: 0.9, side: duplo }),
    madeira: p({ color: '#5a2a16', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    latao: p({ color: '#d8a955', roughness: 0.22, metalness: 1, envMapIntensity: 1.6 }),
    bronze: p({
      color: '#94704a',
      roughness: 0.27,
      metalness: 1,
      envMapIntensity: 1.7,
      side: duplo,
    }),
    pergaminho: p({ map: papelDoContrato(), roughness: 0.86, side: duplo }),
    lacre: p({ color: '#8a1114', roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
    fita: p({
      color: '#8f1a1c',
      roughness: 0.5,
      sheen: 1,
      sheenColor: new THREE.Color('#ff8f80'),
      side: duplo,
    }),
    sacola: p({ color: '#1d5145', roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.35 }),
    dentro: p({ color: '#e6dcc9', roughness: 0.9, side: duplo }),
    corda: p({ color: '#d9c08c', roughness: 0.9 }),
    nota: p({ map: papelDaNota(), roughness: 0.8, side: duplo }),
    marmore: p({ color: '#ffffff', roughness: 0.46, clearcoat: 0.12, clearcoatRoughness: 0.4 }),
    venda: p({
      color: '#74130f',
      roughness: 0.55,
      sheen: 1,
      sheenColor: new THREE.Color('#d8604f'),
      side: duplo,
    }),
  } as Record<string, THREE.MeshPhysicalMaterial>;
}

/* --- Ampulheta: vidro e areia, que escorre com a rolagem --- */

const MEIO = 0.59;
const raioDoVidro = (y: number) => {
  const t = Math.min(Math.abs(y - MEIO) / 0.482, 1);
  return 0.013 + 0.168 * Math.sin(Math.PI * t * 0.62) ** 1.15;
};

export class Areia {
  grupo = new THREE.Group();
  private cima: THREE.Mesh;
  private baixo: THREE.Mesh;
  private fio: THREE.Mesh;
  private atual = -1;

  constructor(vidro: THREE.Material) {
    const areia = new THREE.MeshStandardMaterial({ color: '#e3b66a', roughness: 1 });
    this.cima = new THREE.Mesh(new THREE.BufferGeometry(), areia);
    this.baixo = new THREE.Mesh(new THREE.BufferGeometry(), areia);
    this.fio = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.006, 1, 8), areia);
    const perfil = Array.from({ length: 61 }, (_, i) => {
      const y = 0.108 + (i / 60) * 0.964;
      return new THREE.Vector2(raioDoVidro(y), y);
    });
    const bulbo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 56), vidro);
    bulbo.renderOrder = 3;
    this.cima.castShadow = this.baixo.castShadow = true;
    this.grupo.add(this.cima, this.baixo, this.fio, bulbo);
  }

  posar(f: number) {
    const passo = Math.round(f * 240) / 240;
    if (passo === this.atual) return;
    this.atual = passo;
    const refaz = (m: THREE.Mesh, pontos: THREE.Vector2[]) => {
      m.geometry.dispose();
      m.geometry = new THREE.LatheGeometry(pontos, 40);
    };
    // Volume cai mais devagar onde o bulbo é largo.
    const nivel = MEIO + 0.03 + 0.345 * (1 - passo) ** 0.62;
    const n = 18;
    const cima: THREE.Vector2[] = [];
    for (let i = 0; i <= n; i++) {
      const y = MEIO - 0.004 + ((nivel - MEIO) * i) / n;
      cima.push(new THREE.Vector2(raioDoVidro(y) - 0.004, y));
    }
    const rc = cima[n].x;
    for (let i = 1; i <= 6; i++) {
      const k = 1 - i / 6;
      cima.push(
        new THREE.Vector2(rc * k, nivel - Math.min(0.055, (nivel - MEIO) * 0.5) * (1 - k) ** 1.4)
      );
    }
    refaz(this.cima, cima);
    const alto = 0.128 + 0.24 * passo ** 0.7;
    const baixo: THREE.Vector2[] = [];
    for (let i = 0; i <= 12; i++) {
      const y = 0.11 + ((alto - 0.11) * i) / 12;
      baixo.push(new THREE.Vector2(raioDoVidro(y) - 0.004, y));
    }
    const rb = baixo[12].x;
    const monte = 0.075;
    for (let i = 1; i <= 8; i++) {
      const k = 1 - i / 8;
      baixo.push(new THREE.Vector2(rb * k, alto + monte * (1 - k) ** 1.25));
    }
    refaz(this.baixo, baixo);
    const comp = MEIO - alto - monte;
    this.fio.scale.y = comp;
    this.fio.position.y = MEIO - comp / 2;
    this.fio.visible = passo > 0.004 && passo < 0.996;
  }
}

/** Vidro das vitrines: só o reflexo, somado ao que está atrás. */
export function vidroDeVitrine(ambiente: THREE.Texture) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { tAmbiente: { value: ambiente } },
    vertexShader: `varying vec3 vP, vN; void main() { vec4 m = modelMatrix * vec4(position, 1.); vP = m.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * m; }`,
    fragmentShader: `
      uniform sampler2D tAmbiente; varying vec3 vP, vN;
      void main() {
        vec3 v = normalize(vP - cameraPosition), n = normalize(vN);
        if (dot(v, n) > 0.) n = -n;
        vec3 r = reflect(v, n);
        vec2 uv = vec2(atan(r.z, r.x) * .1591549 + .5, asin(clamp(r.y, -1., 1.)) * .3183099 + .5);
        float f = .04 + .96 * pow(1. - abs(dot(v, n)), 5.);
        // O tom é convertido antes do Fresnel: a soma acontece já nas cores da tela.
        gl_FragColor = vec4(textureLod(tAmbiente, uv, 0.).rgb, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        f *= gl_FrontFacing ? .8 : .4;
        gl_FragColor = vec4(gl_FragColor.rgb * f + vec3(.004, .010, .008), .012 + f * .5);
      }`,
  });
}

/** Caixa de vidro com quinas polidas. */
export function criarVitrine(vidro: THREE.Material) {
  const g = new THREE.Group();
  const { largura: l, altura: a } = VIDRO;
  const caixa = new THREE.BoxGeometry(l, a, l);
  caixa.translate(0, a / 2, 0);
  // Tira o fundo.
  caixa.setIndex([...caixa.index!.array].filter((_, i) => i < 18 || i >= 24));
  const malha = new THREE.Mesh(caixa, vidro);
  malha.renderOrder = 4;
  g.add(malha);
  const quina = new THREE.MeshStandardMaterial({
    color: '#dfeae6',
    roughness: 0.12,
    metalness: 0.75,
    transparent: true,
    opacity: 0.8,
  });
  const barra = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), quina);
    m.position.set(x, y, z);
    m.renderOrder = 4;
    g.add(m);
  };
  const e = 0.011;
  const h = l / 2;
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) barra(s * h, a / 2, t * h, e, a, e);
    barra(0, a, s * h, l, e, e);
    barra(s * h, a, 0, e, e, l);
    barra(0, 0.004, s * h, l, e, e);
    barra(s * h, 0.004, 0, e, e, l);
  }
  g.position.y = CHAO;
  return g;
}
