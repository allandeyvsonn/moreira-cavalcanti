import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import {
  Areia,
  CHAO,
  criarVitrine,
  materiaisDasPecas,
  PONTOS,
  vidroDeVitrine,
  type NomeDaPeca,
} from './pecas';
import {
  criarCeu,
  criarFeixes,
  criarInscricao,
  criarJardim,
  criarPiso,
  criarPoeira,
  fecharGalerias,
  ferroBranco,
  FIM,
  NEVOA,
  pedraAssada,
  repetir,
  SOL,
} from './salao';

export type Modo = 'jornada' | 'final';

interface Opcoes {
  canvas: HTMLCanvasElement;
  raiz: HTMLElement;
  reduzido: boolean;
}

/** Peça de cada capítulo, na ordem da caminhada. */
const PECAS: NomeDaPeca[] = ['temis', 'trabalho', 'previdencia', 'civil', 'consumidor'];
const ULTIMO = PECAS.length - 1;
const LADO = 1.35;
const posicaoDaVitrine = (i: number) => new THREE.Vector3(i % 2 ? -LADO : LADO, 0, -(9 + 12 * i));
const FOV = 40;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const FAIXA_AMBIENTE = 16;

const { lerp, clamp, damp } = THREE.MathUtils;
const suave = (v: number, a = 0, b = 1) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const saida = (t: number) => 1 - (1 - clamp(t, 0, 1)) ** 4;

/** Para que lado o ponto olha: todos ficam na frente da peça, abertos em leque. */
const frenteDoPonto = (p: THREE.Vector3) => Math.atan2(p.x, 0.6);

interface Pose {
  p: THREE.Vector3;
  yaw: number;
  pitch: number;
}

interface Peca {
  nome: NomeDaPeca;
  grupo: THREE.Group;
  /** Giro pedido por quem arrasta, somado ao da rolagem. */
  giro: number;
  alvo: number;
  base: number;
  regua?: HTMLInputElement | null;
  pontos: { el: HTMLElement; lugar: THREE.Vector3 }[];
}

/**
 * O salão visto por dentro: a câmera caminha de vitrine em vitrine conforme a
 * rolagem e termina diante da balança, embaixo do janelão.
 */
export class Cena {
  private renderer: THREE.WebGLRenderer;
  private cena = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 220);
  private sol = new THREE.DirectionalLight('#ffe2b8', 2.8);
  private ceu = criarCeu();
  private poeira = criarPoeira(220);
  private piso?: Reflector;
  private pecas: Peca[] = [];
  private areia?: Areia;
  private balanca?: {
    travessao: THREE.Object3D;
    pratos: THREE.Object3D[];
    angulo: number;
    veloz: number;
  };

  private capitulos: HTMLElement[];
  private modo: Modo = 'jornada';
  private visivel = false;
  private pronto = false;
  private quadro = 0;
  private ultimo = 0;
  private inicio = 0;
  private rolagem = window.scrollY;
  private ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
  private arrasto?: { peca: Peca; x: number; id: number };
  private medidas: { topo: number; altura: number }[] = [];
  private marcados: string[] = [];
  private largura = 1;
  private altura = 1;
  private lentos = 0;
  private dpr: number;
  private descartar: (() => void)[] = [];

  constructor(private op: Opcoes) {
    this.capitulos = [...document.querySelectorAll<HTMLElement>('[data-capitulo]')];
    this.renderer = new THREE.WebGLRenderer({
      canvas: op.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.shadowMap.enabled = true;
    this.dpr = Math.min(window.devicePixelRatio, window.innerWidth < 860 ? 1.5 : 1.75);
    this.cena.fog = new THREE.Fog(NEVOA, 18, 150);

    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(1024, 1024);
    this.sol.shadow.radius = 5;
    this.sol.shadow.normalBias = 0.012;
    const s = this.sol.shadow.camera;
    [s.left, s.right, s.top, s.bottom, s.near, s.far] = [-1.3, 1.3, 1.3, -1.3, 1, 9];
    this.cena.add(this.sol, this.sol.target, this.ceu.malha, this.poeira.pontos, criarFeixes());
    this.escutar();
  }

  private escutar() {
    const ouvir = <K extends keyof WindowEventMap>(
      nome: K,
      fn: (e: WindowEventMap[K]) => void,
      alvo: Window | Document = window
    ) => {
      alvo.addEventListener(nome, fn as EventListener, { passive: true });
      this.descartar.push(() => alvo.removeEventListener(nome, fn as EventListener));
    };
    ouvir('pointermove', (e) => {
      if (this.arrasto?.id === e.pointerId) {
        const passo = ((e.clientX - this.arrasto.x) / this.largura) * 6.5;
        this.arrasto.x = e.clientX;
        this.arrasto.peca.alvo += passo;
        this.agendar();
      }
      if (e.pointerType === 'touch') return;
      this.ponteiro.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.ponteiro.y = (e.clientY / window.innerHeight) * 2 - 1;
    });
    ouvir('pointerdown', (e) => {
      const alvo = e.target as HTMLElement;
      const cap = alvo.closest<HTMLElement>('[data-capitulo]');
      if (!cap || alvo.closest('a, button, input, [data-placa]')) return;
      const peca = this.pecas[this.capitulos.indexOf(cap)];
      if (!peca) return;
      this.arrasto = { peca, x: e.clientX, id: e.pointerId };
      this.op.raiz.dataset.arrastando = '';
    });
    const soltar = () => {
      this.arrasto = undefined;
      delete this.op.raiz.dataset.arrastando;
    };
    ouvir('pointerup', soltar);
    ouvir('pointercancel', soltar);
    ouvir('scroll', () => this.op.reduzido && this.agendar());
    const visibilidade = () => this.agendar();
    document.addEventListener('visibilitychange', visibilidade);
    this.descartar.push(() => document.removeEventListener('visibilitychange', visibilidade));
  }

  async carregar() {
    const imagens = new THREE.TextureLoader();
    // Nos modelos glTF a origem da textura fica em cima.
    const mapa = async (nome: string, vira = false) => {
      const t = await imagens.loadAsync(`/cena/${nome}.webp`);
      t.anisotropy = 8;
      t.flipY = vira;
      this.descartar.push(() => t.dispose());
      return t;
    };
    const modelos = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const modelo = async (nome: string) => (await modelos.loadAsync(`/cena/${nome}.glb`)).scene;
    const primeira = (g: THREE.Object3D) => {
      let achada: THREE.Mesh | undefined;
      g.traverse((o) => {
        if (!achada && o instanceof THREE.Mesh) achada = o;
      });
      g.updateMatrixWorld(true);
      return (achada!.geometry as THREE.BufferGeometry).applyMatrix4(achada!.matrixWorld);
    };

    const [mParedes, mPiso, mFundo, mPedestal, mJardim, mCor, mNormal, ambiente, ...g] =
      await Promise.all([
        mapa('paredes'),
        mapa('piso', true),
        mapa('fundo'),
        mapa('pedestal'),
        mapa('jardim', true),
        mapa('temis-cor'),
        mapa('temis-normal'),
        imagens.loadAsync('/cena/ambiente.webp'),
        modelo('paredes'),
        modelo('claraboia'),
        modelo('fundo'),
        modelo('caixilhos'),
        modelo('pedestal'),
        ...PECAS.map(modelo),
        modelo('balanca'),
        document.fonts.ready,
      ] as const);
    mJardim.colorSpace = mCor.colorSpace = THREE.SRGBColorSpace;
    const [gParedes, gClaraboia, gFundo, gCaixilhos, gPedestal] = g
      .slice(0, 5)
      .map((o) => primeira(o as THREE.Object3D));

    const panorama = this.lerAmbiente(ambiente.image as HTMLImageElement);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = pmrem.fromEquirectangular(panorama);
    pmrem.dispose();
    this.cena.environment = env.texture;
    this.cena.environmentIntensity = 0.72;
    this.descartar.push(
      () => env.dispose(),
      () => panorama.dispose()
    );

    const ferro = ferroBranco();
    const fundo = new THREE.Mesh(gFundo, pedraAssada(mFundo));
    const caixilhos = new THREE.Mesh(gCaixilhos, ferro);
    // No Blender o fundo fica no fim do terceiro módulo.
    fundo.position.z = caixilhos.position.z = FIM + 18;
    const vitrines = PECAS.map((_, i) => posicaoDaVitrine(i));
    this.piso = criarPiso(mPiso, vitrines, window.innerWidth < 860 ? 640 : 1024);
    this.cena.add(
      repetir(gParedes, pedraAssada(mParedes)),
      repetir(gClaraboia, ferro),
      fundo,
      caixilhos,
      this.piso,
      criarJardim(mJardim),
      fecharGalerias(),
      criarInscricao('MOREIRA & CAVALCANTI')
    );

    const materiais = materiaisDasPecas();
    materiais.marmore.map = mCor;
    materiais.marmore.normalMap = mNormal;
    // Metal vive de reflexo: recebe o panorama direto, com mais força.
    materiais.latao.envMap = materiais.bronze.envMap = env.texture;
    const vidro = vidroDeVitrine(panorama);
    const pedestalMat = pedraAssada(mPedestal);
    const vestir = (o: THREE.Object3D) =>
      o.traverse((m) => {
        if (!(m instanceof THREE.Mesh)) return;
        const nome = (m.material as THREE.Material).name;
        m.material = materiais[nome] ?? materiais.marmore;
        m.castShadow = m.receiveShadow = true;
      });

    PECAS.forEach((nome, i) => {
      const lugar = new THREE.Group();
      lugar.position.copy(vitrines[i]);
      lugar.add(new THREE.Mesh(gPedestal, pedestalMat), criarVitrine(vidro));
      const tampo = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2),
        new THREE.ShadowMaterial({ color: '#4a2f1c', opacity: 0.55 })
      );
      tampo.position.y = CHAO + 0.003;
      tampo.receiveShadow = true;
      lugar.add(tampo);

      const grupo = new THREE.Group();
      grupo.position.y = CHAO + 0.004;
      const corpo = g[5 + i] as THREE.Object3D;
      vestir(corpo);
      grupo.add(corpo);
      if (nome === 'previdencia') {
        this.areia = new Areia(vidro);
        grupo.add(this.areia.grupo);
      }
      lugar.add(grupo);
      this.cena.add(lugar);
      this.ligarControles(nome, grupo, i);
    });
    this.montarBalanca(g[5 + PECAS.length] as THREE.Object3D, vestir, gPedestal, pedestalMat);

    this.medir();
    this.areia?.posar(0);
    await this.renderer.compileAsync(this.cena, this.camera);
    this.pronto = true;
    this.inicio = performance.now();
    this.medir();
    this.rolagem = window.scrollY;
    this.desenhar(performance.now());
    this.agendar();
  }

  /** Panorama do salão em luz linear, a partir da imagem comprimida em raiz. */
  private lerAmbiente(img: HTMLImageElement) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    const px = new Uint16Array(c.width * c.height * 4);
    const tabela = Array.from({ length: 256 }, (_, i) =>
      THREE.DataUtils.toHalfFloat((i / 255) ** 2 * FAIXA_AMBIENTE)
    );
    const um = THREE.DataUtils.toHalfFloat(1);
    for (let l = 0; l < c.height; l++)
      for (let k = 0; k < c.width; k++) {
        const de = (l * c.width + k) * 4;
        const para = ((c.height - 1 - l) * c.width + k) * 4;
        px[para] = tabela[d[de]];
        px[para + 1] = tabela[d[de + 1]];
        px[para + 2] = tabela[d[de + 2]];
        px[para + 3] = um;
      }
    const t = new THREE.DataTexture(px, c.width, c.height, THREE.RGBAFormat, THREE.HalfFloatType);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.colorSpace = THREE.LinearSRGBColorSpace;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.wrapS = THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  }

  private ligarControles(nome: NomeDaPeca, grupo: THREE.Group, i: number) {
    const cap = this.capitulos[i];
    const peca: Peca = {
      nome,
      grupo,
      giro: 0,
      alvo: 0,
      base: 0,
      regua: cap?.querySelector<HTMLInputElement>('[data-regua]'),
      pontos: (PONTOS[nome] ?? []).flatMap((p, k) => {
        const el = document.querySelector<HTMLElement>(`[data-ponto="${nome}:${k}"]`);
        return el ? [{ el, lugar: new THREE.Vector3(...p) }] : [];
      }),
    };
    this.pecas.push(peca);
    const ouvir = (el: Element | null | undefined, tipo: string, fn: () => void) => {
      if (!el) return;
      el.addEventListener(tipo, fn);
      this.descartar.push(() => el.removeEventListener(tipo, fn));
    };
    ouvir(peca.regua, 'input', () => {
      const graus = THREE.MathUtils.degToRad(Number(peca.regua!.value));
      peca.alvo = this.maisPerto(graus - peca.base, peca.alvo);
      this.agendar();
    });
    peca.pontos.forEach(({ el, lugar }, k) => {
      const virar = () => {
        const camera = Math.atan2(
          this.camera.position.x - posicaoDaVitrine(i).x,
          this.camera.position.z - posicaoDaVitrine(i).z
        );
        const ponto = frenteDoPonto(lugar);
        peca.alvo = this.maisPerto(camera - ponto - peca.base, peca.alvo);
        this.agendar();
      };
      ouvir(el, 'click', virar);
      ouvir(document.querySelector(`[data-item="${nome}:${k}"]`), 'click', virar);
    });
  }

  /** O ângulo equivalente que exige menos volta. */
  private maisPerto(a: number, de: number) {
    const volta = Math.PI * 2;
    return a + Math.round((de - a) / volta) * volta;
  }

  private montarBalanca(
    o: THREE.Object3D,
    vestir: (o: THREE.Object3D) => void,
    gPedestal: THREE.BufferGeometry,
    pedra: THREE.Material
  ) {
    vestir(o);
    const lugar = new THREE.Group();
    lugar.position.set(0, 0, FIM + 5);
    const base = new THREE.Mesh(gPedestal, pedra);
    base.scale.set(1.15, 0.75, 1.15);
    o.position.y = CHAO * 0.75;
    lugar.add(base, o);
    const travessao = new THREE.Group();
    travessao.position.y = 1.33;
    const peca = o.getObjectByName('travessao')!;
    const dono = peca.parent!;
    dono.add(travessao);
    peca.position.y -= 1.33;
    travessao.add(peca);
    const pratos = ['prato-e', 'prato-d'].map((n) => {
      const p = o.getObjectByName(n)!;
      dono.add(p);
      return p;
    });
    this.balanca = { travessao, pratos, angulo: 0.22, veloz: 0 };
    this.cena.add(lugar);
  }

  definirModo(modo: Modo, visivel: boolean) {
    if (modo === 'final' && visivel && !(this.modo === 'final' && this.visivel) && this.balanca)
      this.balanca.angulo = this.op.reduzido ? 0 : 0.24;
    this.modo = modo;
    this.visivel = visivel;
    this.medir();
    this.agendar();
  }

  medir() {
    const caixa = this.op.canvas.parentElement;
    if (!caixa) return;
    this.largura = caixa.clientWidth || 1;
    this.altura = caixa.clientHeight || 1;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.largura, this.altura, false);
    this.camera.aspect = this.largura / this.altura;
    this.camera.updateProjectionMatrix();
    this.poeira.u.uPx.value = (this.altura * this.dpr) / 500;
    this.medidas = this.capitulos.map((el) => ({
      topo: el.getBoundingClientRect().top + window.scrollY,
      altura: el.offsetHeight,
    }));
    this.agendar();
  }

  private agendar() {
    if (this.quadro || !this.pronto || !this.visivel || document.hidden) return;
    this.ultimo = 0;
    this.quadro = requestAnimationFrame(this.ciclo);
  }

  private ciclo = (agora: number) => {
    this.quadro = 0;
    if (!this.visivel || document.hidden) return;
    this.desenhar(agora);
    if (this.op.reduzido) return;
    this.quadro = requestAnimationFrame(this.ciclo);
  };

  private desenhar(agora: number) {
    const dt = this.ultimo ? Math.min((agora - this.ultimo) / 1000, 0.1) : 0.016;
    if (this.ultimo) this.ajustarQualidade(dt);
    this.ultimo = agora;
    const alvo = window.scrollY;
    // Longe demais (clique em âncora): acompanha direto em vez de atravessar tudo.
    if (this.op.reduzido || Math.abs(alvo - this.rolagem) > this.altura * 2.5) this.rolagem = alvo;
    else this.rolagem = damp(this.rolagem, alvo, 9, dt);
    const p = this.ponteiro;
    if (!this.op.reduzido) {
      p.sx = damp(p.sx, p.x, 3, dt);
      p.sy = damp(p.sy, p.y, 3, dt);
    }
    const tempo = this.op.reduzido ? 0 : (agora - this.inicio) / 1000;
    this.ceu.tempo.value = this.poeira.u.uTempo.value = tempo;
    if (this.modo === 'final') this.posarFinal(tempo, dt);
    else this.posarJornada(tempo, dt);
    this.ceu.malha.position.copy(this.camera.position);
    this.poeira.u.uZ.value = this.camera.position.z;
    this.renderer.render(this.cena, this.camera);
  }

  /** Reduz a resolução se o aparelho não sustentar a taxa de quadros. */
  private ajustarQualidade(dt: number) {
    this.lentos = dt > 0.022 ? this.lentos + 1 : Math.max(0, this.lentos - 2);
    if (this.lentos <= 24 || this.dpr <= 0.8) return;
    this.dpr = Math.max(0.8, this.dpr * 0.8);
    this.lentos = 0;
    this.medir();
  }

  /** entra: 0→1 enquanto o bloco sobe na tela. fica: 0→1 enquanto está preso. */
  private progresso(i: number) {
    const m = this.medidas[i];
    if (!m) return { entra: 0, fica: 0 };
    const vh = this.altura;
    const entra = i === 0 ? 1 : clamp((this.rolagem - (m.topo - vh)) / vh, 0, 1);
    const fica = clamp((this.rolagem - m.topo) / Math.max(m.altura - vh, 1), 0, 1);
    if (this.op.reduzido) return { entra: entra > 0.5 ? 1 : 0, fica: 0.5 };
    return { entra, fica };
  }

  /** Onde a câmera para diante de cada vitrine. */
  private parada(i: number, fica: number): Pose {
    const v = posicaoDaVitrine(i);
    const estreito = this.camera.aspect < 0.85;
    const meia = TAN * this.camera.aspect;
    const lado = Math.sign(v.x);
    // Precisa caber a vitrine; no celular ela fica sozinha na metade de cima.
    const longe = estreito ? Math.max(4.6, 0.92 / meia) : Math.max(4.35, 2.05 / meia);
    const z = v.z + longe - fica * 0.45;
    const x = estreito ? v.x * 0.62 : -lado * 0.15;
    const naTela = estreito ? 0 : lado * (i === 0 ? 0.4 : 0.36);
    const yaw = -(Math.atan2(v.x - x, z - v.z) - Math.atan(naTela * meia));
    const y = estreito ? 1.85 : 1.72;
    const dist = Math.hypot(v.x - x, z - v.z);
    const alturaNaTela = estreito ? 0.36 : 0.0;
    const pitch = Math.atan2(CHAO + 0.52 - y, dist) - Math.atan(alturaNaTela * TAN);
    return { p: new THREE.Vector3(x, y, z), yaw, pitch };
  }

  /** Passagem ao lado da vitrine, olhando para o fundo do salão. */
  private passagem(i: number): Pose {
    const v = posicaoDaVitrine(i);
    return {
      p: new THREE.Vector3(v.x - Math.sign(v.x) * 2.05, 1.72, v.z - 0.4),
      yaw: Math.sign(v.x) * 0.1,
      pitch: 0.01,
    };
  }

  private posarJornada(tempo: number, dt: number) {
    const c = PECAS.map((_, i) => this.progresso(i));
    let atual = 0;
    while (atual < ULTIMO && c[atual + 1].entra >= 1) atual++;
    const passa = atual < ULTIMO ? c[atual + 1].entra : 0;
    this.capitulos.forEach((el, i) => {
      const v = `${c[i].fica.toFixed(3)}`;
      if (this.marcados[i] === v) return;
      this.marcados[i] = v;
      el.style.setProperty('--fica', v);
    });
    const cena = passa > 0.5 ? atual + 1 : atual;
    this.op.raiz.dataset.cena = String(cena);

    const a = this.parada(atual, c[atual].fica);
    let pose = a;
    if (passa > 0 && atual < ULTIMO) {
      const b = this.parada(atual + 1, 0);
      const m = this.passagem(atual);
      const t = suave(passa) * 0.55 + passa * 0.45;
      // Bézier que passa pela lateral da vitrine.
      const q = (x: number, y: number, z: number) => {
        const meio = 2 * y - (x + z) / 2;
        return (1 - t) * (1 - t) * x + 2 * t * (1 - t) * meio + t * t * z;
      };
      pose = {
        p: new THREE.Vector3(q(a.p.x, m.p.x, b.p.x), q(a.p.y, m.p.y, b.p.y), lerp(a.p.z, b.p.z, t)),
        yaw: q(a.yaw, m.yaw, b.yaw),
        pitch: q(a.pitch, m.pitch, b.pitch),
      };
    }
    const chega = this.op.reduzido ? 0 : 1 - saida(tempo / 3.2);
    const { sx, sy } = this.ponteiro;
    const parado = 1 - Math.sin(Math.PI * passa);
    // Balanço leve de quem anda.
    const passoDoCorpo = this.op.reduzido ? 0 : Math.sin(pose.p.z * 2.1) * 0.012 * (1 - parado);
    this.camera.position.copy(pose.p);
    this.camera.position.x += sx * 0.16 * parado;
    this.camera.position.y += -sy * 0.07 * parado + passoDoCorpo + chega * 0.5;
    this.camera.position.z += chega * 5;
    this.camera.rotation.set(
      pose.pitch - sy * 0.012 - chega * 0.05,
      pose.yaw + sx * 0.012,
      0,
      'YXZ'
    );
    this.camera.updateMatrixWorld();

    this.pecas.forEach((peca, i) => {
      const perto = Math.abs(i - cena) <= 1;
      peca.grupo.visible = perto || i > cena;
      if (!perto) return this.marcarPontos(peca, 0);
      const entra = i === 0 ? 1 : c[i].entra;
      const sentido = i % 2 || !i ? -1 : 1;
      peca.base =
        sentido * (0.42 + (1 - suave(entra)) * 2.2 - c[i].fica * 0.95) + (i ? 0 : -chega * 1.6);
      if (i !== atual || passa > 0.6) peca.alvo = damp(peca.alvo, 0, 2, dt);
      peca.giro = this.op.reduzido ? peca.alvo : damp(peca.giro, peca.alvo, 7, dt);
      peca.grupo.rotation.y = peca.base + peca.giro;
      this.marcarPontos(
        peca,
        i === atual ? (1 - clamp(passa * 5, 0, 1)) * clamp((entra - 0.85) * 8, 0, 1) : 0
      );
      if (peca.regua && document.activeElement !== peca.regua) this.lerRegua(peca);
      else if (peca.regua) this.mostrarGraus(peca);
    });
    if (this.areia)
      this.areia.posar(this.op.reduzido ? 0.5 : clamp(c[2].entra * 0.12 + c[2].fica * 0.88, 0, 1));

    const v = posicaoDaVitrine(cena);
    this.iluminar(v.x, v.z);
  }

  private iluminar(x: number, z: number, y = CHAO + 0.6) {
    this.sol.target.position.set(x, y, z);
    this.sol.position.copy(this.sol.target.position).addScaledVector(SOL, -5);
  }

  private graus(peca: Peca) {
    const g = Math.round(THREE.MathUtils.radToDeg(peca.base + peca.giro)) % 360;
    return g < 0 ? g + 360 : g;
  }

  private lerRegua(peca: Peca) {
    const g = String(this.graus(peca));
    if (peca.regua!.value !== g) peca.regua!.value = g;
    this.mostrarGraus(peca);
  }

  private mostrarGraus(peca: Peca) {
    const t = `${this.graus(peca)}°`;
    const o = peca.regua!.nextElementSibling;
    if (o && o.textContent !== t) o.textContent = t;
  }

  private marcarPontos(peca: Peca, mostra: number) {
    const v = new THREE.Vector3();
    const fora = new THREE.Vector3();
    const olho = new THREE.Vector3();
    for (const { el, lugar } of peca.pontos) {
      const some = mostra < 0.02;
      if (el.hidden !== some) el.hidden = some;
      if (some) continue;
      peca.grupo.localToWorld(v.copy(lugar));
      fora.setFromSphericalCoords(1, Math.PI / 2, frenteDoPonto(lugar));
      fora.applyQuaternion(peca.grupo.quaternion);
      olho.copy(this.camera.position).sub(v).setY(0).normalize();
      const frente = clamp((fora.dot(olho) + 0.15) * 3, 0, 1);
      v.project(this.camera);
      el.style.opacity = (mostra * (0.18 + 0.82 * frente)).toFixed(2);
      el.style.transform = `translate3d(${(((v.x + 1) / 2) * this.largura).toFixed(1)}px, ${(((1 - v.y) / 2) * this.altura).toFixed(1)}px, 0)`;
    }
  }

  private posarFinal(tempo: number, dt: number) {
    const estreito = this.camera.aspect < 0.85;
    const { sx, sy } = this.ponteiro;
    const caixa = this.op.canvas.parentElement!.getBoundingClientRect();
    const sobe = this.op.reduzido ? 0.5 : clamp(1 - caixa.top / this.altura, 0, 2) / 2;
    const z = FIM + 5;
    this.camera.position.set(
      sx * 0.35 + (estreito ? 0 : -0.2),
      1.62 - sy * 0.1,
      z + (estreito ? 7.4 : 6.1) - sobe * 1.3
    );
    this.camera.rotation.set(
      estreito ? -0.13 : 0.115,
      sx * 0.045 + (estreito ? 0 : 0.27),
      0,
      'YXZ'
    );
    this.camera.updateMatrixWorld();
    this.pecas.forEach((p) => (p.grupo.visible = false));
    const b = this.balanca;
    if (b) {
      // Pêndulo amortecido: o ponteiro pesa num dos pratos.
      const alvo = this.op.reduzido ? 0 : -sx * 0.13 + Math.sin(tempo * 0.6) * 0.012;
      b.veloz += ((alvo - b.angulo) * 9 - b.veloz * 1.5) * dt;
      b.angulo += b.veloz * dt;
      b.travessao.rotation.z = b.angulo;
      b.pratos.forEach((p, i) => {
        const l = i ? 1 : -1;
        p.position.set(
          l * 0.645 * Math.cos(b.angulo) - 0.035 * Math.sin(b.angulo),
          1.33 + l * 0.645 * Math.sin(b.angulo) + 0.015,
          0
        );
        p.rotation.z = -b.veloz * 0.12;
      });
    }
    this.iluminar(0, z, 1.6);
  }

  destruir() {
    cancelAnimationFrame(this.quadro);
    this.visivel = this.pronto = false;
    this.descartar.forEach((d) => d());
    this.piso?.dispose();
    this.cena.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat() as THREE.Material[]) m.dispose();
    });
    this.renderer.dispose();
  }
}
