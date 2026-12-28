import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

/** Medidas do módulo; as mesmas de scripts/cena/salao.py. */
export const VAO = 6;
export const MODULOS = 12;
export const FIM = -VAO * MODULOS;
const FAIXA = 4;
/** Balanço de branco: o sol assado é quente demais para a tela. */
const BRANCO = 'vec3(.95, 1.005, 1.17)';
/** Direção em que o sol viaja. */
export const SOL = new THREE.Vector3(0.62, -1, -0.42).normalize();
export const NEVOA = new THREE.Color('#e9dccb');

export interface MapasDoSalao {
  paredes: THREE.Texture;
  piso: THREE.Texture;
  fundo: THREE.Texture;
  pedestal: THREE.Texture;
  jardim: THREE.Texture;
}

/** Pedra com a luz já calculada: o mapa guarda sqrt(valor / FAIXA). */
export function pedraAssada(mapa: THREE.Texture) {
  const m = new THREE.MeshBasicMaterial({ map: mapa });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `vec3 luz = texture2D(map, vMapUv).rgb;
       diffuseColor.rgb *= luz * luz * ${FAIXA.toFixed(1)} * ${BRANCO};`
    );
  };
  return m;
}

const RUIDO = `
float acaso(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;

/** Piso polido: luz assada + reflexo de verdade, borrado conforme a distância. */
export function criarPiso(mapa: THREE.Texture, vitrines: THREE.Vector3[], largura: number) {
  mapa.wrapT = THREE.RepeatWrapping;
  const comprimento = VAO * (MODULOS + 2);
  const g = new THREE.PlaneGeometry(19.2, comprimento);
  const piso = new Reflector(g, {
    textureWidth: largura,
    textureHeight: Math.round(largura * 0.6),
    multisample: 0,
    shader: {
      name: 'Piso',
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        tMapa: { value: mapa },
        uVitrines: { value: vitrines },
        uNevoa: { value: NEVOA },
      },
      vertexShader: `
        uniform mat4 textureMatrix; varying vec4 vReflexo; varying vec3 vMundo;
        void main() {
          vReflexo = textureMatrix * vec4(position, 1.);
          vec4 m = modelMatrix * vec4(position, 1.);
          vMundo = m.xyz;
          gl_Position = projectionMatrix * viewMatrix * m;
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse, tMapa; uniform vec3 uVitrines[${vitrines.length}]; uniform vec3 uNevoa;
        varying vec4 vReflexo; varying vec3 vMundo;
        ${RUIDO}
        float quadra(vec2 p, float r) { vec2 q = abs(p) - r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
        void main() {
          vec3 c = texture2D(tMapa, vec2(vMundo.x / 19.2 + .5, -vMundo.z / ${VAO.toFixed(1)})).rgb;
          c = c * c * ${FAIXA.toFixed(1)} * ${BRANCO};
          // Sombra dos pedestais: contato em volta e a projeção do sol.
          for (int i = 0; i < ${vitrines.length}; i++) {
            vec2 p = vMundo.xz - uVitrines[i].xz;
            if (abs(p.y) > 4.) continue;
            float perto = quadra(p, .8);
            float longe = min(perto, min(quadra(p - vec2(.24, -.16), .74), quadra(p - vec2(.5, -.33), .7)));
            c *= 1. - .42 * smoothstep(.16, -.06, longe);
            c *= 1. - .34 * exp(-max(perto, 0.) * 3.4);
          }
          vec3 olhar = normalize(cameraPosition - vMundo);
          float f = .045 + .72 * pow(1. - max(olhar.y, 0.), 4.);
          vec2 uv = vReflexo.xy / vReflexo.w;
          // Ondulação mínima da pedra polida e desfoque leve.
          uv += (vec2(vn(vMundo.xz * 2.3), vn(vMundo.xz * 2.3 + 40.)) - .5) * .006;
          vec3 r = vec3(0.);
          for (int i = 0; i < 8; i++) {
            float a = float(i) * 2.4 + acaso(gl_FragCoord.xy) * 6.28;
            float d = sqrt((float(i) + .5) / 8.);
            r += texture2D(tDiffuse, uv + vec2(cos(a), sin(a) * 1.7) * d * .0042).rgb;
          }
          r = min(r / 8., vec3(3.));
          c = mix(c, r, f * .82);
          float dist = distance(cameraPosition, vMundo);
          c = mix(c, uNevoa, smoothstep(14., 95., dist) * .72);
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  });
  piso.rotation.x = -Math.PI / 2;
  piso.position.z = VAO - comprimento / 2;
  return piso;
}

/** Repete o módulo ao longo da nave. */
export function repetir(geometria: THREE.BufferGeometry, material: THREE.Material) {
  const n = MODULOS + 1;
  const malha = new THREE.InstancedMesh(geometria, material, n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) malha.setMatrixAt(i, m.makeTranslation(0, 0, VAO * (1 - i)));
  malha.frustumCulled = false;
  return malha;
}

/** Ferro branco da claraboia: claro por baixo do céu, mais fechado contra a luz. */
export function ferroBranco() {
  const m = new THREE.MeshBasicMaterial({ color: '#d8d0c2' });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvN = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vN;')
      .replace(
        '#include <map_fragment>',
        `vec3 n = normalize(vN);
         diffuseColor.rgb *= .62 + .30 * n.y + .22 * max(dot(n, vec3(${(-SOL.x).toFixed(3)}, ${(-SOL.y).toFixed(3)}, ${(-SOL.z).toFixed(3)})), 0.);`
      );
  };
  return m;
}

/** Céu com nuvens largas, visto pela claraboia. */
export function criarCeu() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uTempo: { value: 0 } },
    vertexShader: `varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `
      uniform float uTempo; varying vec3 vD; ${RUIDO}
      void main() {
        vec3 d = normalize(vD);
        float alto = max(d.y, 0.);
        vec3 c = mix(vec3(1.05, 1.02, .98), vec3(.42, .66, 1.02), pow(alto, .55));
        vec2 p = d.xz / (alto + .25) * 1.5 + uTempo * .006;
        float nuvem = smoothstep(.46, .78, fbm(p + fbm(p * 1.7) * .6));
        c = mix(c, vec3(1.35, 1.28, 1.2), nuvem * .85);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const malha = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), m);
  malha.renderOrder = -10;
  malha.frustumCulled = false;
  return { malha, tempo: m.uniforms.uTempo };
}

/** Jardim atrás do janelão. */
export function criarJardim(foto: THREE.Texture) {
  const m = new THREE.MeshBasicMaterial({ map: foto, fog: false });
  m.color.setScalar(1.5);
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(26, 17.3), m);
  malha.position.set(0, 5.2, FIM - 9);
  return malha;
}

/** Tampa o fim das galerias laterais, que o janelão não cobre. */
export function fecharGalerias() {
  const g = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(3, 6.6),
    new THREE.MeshBasicMaterial({ color: '#8d7862' }),
    2
  );
  const m = new THREE.Matrix4();
  [-1, 1].forEach((l, i) => g.setMatrixAt(i, m.makeTranslation(l * 8.2, 3.3, FIM + 0.02)));
  return g;
}

/** Nome do escritório gravado na pedra, acima do janelão. */
export function criarInscricao(texto: string) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 256;
  const x = c.getContext('2d')!;
  x.font = '150px Forum, serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  if ('letterSpacing' in x) x.letterSpacing = '16px';
  // Entalhe: borda iluminada embaixo, sombra dentro da letra.
  x.fillStyle = 'rgba(255,248,232,.85)';
  x.fillText(texto, 1025, 134);
  x.fillStyle = '#6b4c33';
  x.fillText(texto, 1024, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const malha = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 1.15),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.85 })
  );
  malha.position.set(0, 8.35, FIM + 0.03);
  return malha;
}

/** Poeira que acende quando cruza os feixes de sol. */
export function criarPoeira(n: number) {
  const pos = new Float32Array(n * 3);
  const fase = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos.set([(Math.random() - 0.5) * 10, Math.random() * 5, Math.random() * -16], i * 3);
    fase[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aFase', new THREE.BufferAttribute(fase, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTempo: { value: 0 }, uZ: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `
      attribute float aFase; uniform float uTempo, uZ, uPx; varying float vA;
      void main() {
        vec3 p = position;
        p.x += sin(uTempo * .13 + aFase * 40.) * .5;
        p.y = mod(p.y + uTempo * (.02 + .03 * aFase), 5.);
        p.z = uZ + 1. - mod(uZ - p.z + uTempo * .03, 16.);
        vec4 v = viewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * v;
        gl_PointSize = uPx * (7. + 9. * aFase) / max(-v.z, .6);
        float feixe = .5 + .5 * sin((p.x - p.y * .62) * 2.2 + p.z * .9);
        vA = (.12 + .5 * feixe) * smoothstep(.8, 2.4, -v.z) * (.6 + .4 * sin(uTempo + aFase * 90.));
      }`,
    fragmentShader: `varying float vA; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .88, .68), smoothstep(1., .1, d) * vA * .55); }`,
  });
  const pontos = new THREE.Points(g, m);
  pontos.frustumCulled = false;
  return { pontos, u: m.uniforms };
}

/** Feixes largos de luz que descem da claraboia. */
export function criarFeixes() {
  const n = 9;
  const g = new THREE.PlaneGeometry(1.5, 13);
  g.translate(0, 6.5, 0);
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vU; varying float vD; void main() { vU = uv; vec4 v = modelViewMatrix * instanceMatrix * vec4(position, 1.); vD = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec2 vU; varying float vD; void main() {
      float a = pow(sin(vU.x * 3.1416), 2.) * smoothstep(0., .3, vU.y) * smoothstep(1., .5, vU.y);
      gl_FragColor = vec4(vec3(1., .86, .66), a * .10 * smoothstep(3., 10., vD)); }`,
  });
  const malha = new THREE.InstancedMesh(g, m, n);
  const o = new THREE.Object3D();
  const cima = SOL.clone().negate();
  for (let i = 0; i < n; i++) {
    o.position.set(1.2 + Math.sin(i * 5.3) * 1.6, 0, -4 - i * 7.4);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), cima);
    o.scale.set(1 + (i % 3) * 0.5, 1, 1);
    o.updateMatrix();
    malha.setMatrixAt(i, o.matrix);
  }
  malha.frustumCulled = false;
  malha.renderOrder = 5;
  return malha;
}
