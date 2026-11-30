import * as THREE from "three";
import { hdr } from "./glow";
import { Trail } from "./trail";

/*
 * O céu de fundo: estrelas que cintilam e, de vez em quando, uma estrela cadente.
 *
 * Tudo aqui é cenário. Vive num grupo próprio, muito atrás do campo de blocos, não
 * entra na física e não é iluminado por nada: o cometa e os meteoros da frente não o
 * tocam, e ele não os toca.
 *
 * O objetivo é discrição. Nenhuma estrela passa muito do branco (o bloom mal as
 * alcança), a cintilação é lenta e de pouca amplitude, e as estrelas cadentes são
 * finas, rápidas e espaçadas.
 */

const starVertex = /* glsl */ `
  attribute float aSize;
  attribute float aBright;
  attribute float aPhase;
  attribute float aRate;
  attribute float aAmp;
  attribute float aSpike;
  attribute vec3 aCore;
  attribute vec3 aHalo;
  uniform float uTime;
  uniform float uScale;
  varying float vB;
  varying float vSpike;
  varying vec3 vCore;
  varying vec3 vHalo;
  void main() {
    // Cintilação: duas senoides de períodos incomensuráveis, para não parecer um pisca.
    float tw = sin(uTime * aRate + aPhase) * 0.6 + sin(uTime * aRate * 2.31 + aPhase * 1.7) * 0.4;
    vB = aBright * (1.0 + aAmp * tw);
    vSpike = aSpike;
    vCore = aCore;
    vHalo = aHalo;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = max(aSize * uScale / -mv.z * (1.0 + aAmp * 0.35 * tw), 1.5);
    gl_Position = projectionMatrix * mv;
  }
`;

const starFragment = /* glsl */ `
  varying float vB;
  varying float vSpike;
  varying vec3 vCore;
  varying vec3 vHalo;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p) * 2.0;
    // Núcleo quase branco; o halo é que carrega a cor (azulada, esverdeada, quente).
    float core = smoothstep(0.34, 0.0, d);
    float halo = exp(-d * d * 5.5) * 0.5;
    // Raios de difração só nas mais brilhantes, finos e curtos.
    float spikes = vSpike * (exp(-abs(p.x) * 70.0) + exp(-abs(p.y) * 70.0)) * smoothstep(1.0, 0.15, d) * 0.45;
    vec3 color = vCore * core + vHalo * (halo + spikes);
    float a = (core + halo + spikes) * vB;
    if (a < 0.003) discard;
    gl_FragColor = vec4(color * vB, a);
  }
`;

/** Tipos de estrela pela cor: proporção, cor do núcleo e cor do halo. */
const STAR_KINDS = [
  { share: 0.55, core: 0xf4f6ff, halo: 0xc9d4ff }, // branca
  { share: 0.2, core: 0xe6efff, halo: 0x86aaff }, // branco-azulada
  { share: 0.12, core: 0xeefff4, halo: 0x84e2b0 }, // branco-esverdeada
  { share: 0.13, core: 0xfff3e4, halo: 0xffbf86 }, // quente
];

/** Cores das estrelas cadentes, como as de verdade: magnésio, níquel, sódio. */
const SHOOTING_KINDS = [
  { head: hdr(0xf2f6ff, 1.35), mid: hdr(0xa9c8ff, 0.75), tail: new THREE.Color(0x0a1428) }, // branco-azulada
  { head: hdr(0xf0fff4, 1.35), mid: hdr(0x9cf0c0, 0.7), tail: new THREE.Color(0x061e10) }, // branco-esverdeada
  { head: hdr(0xfff4e0, 1.35), mid: hdr(0xffc98a, 0.7), tail: new THREE.Color(0x221004) }, // amarelada
  { head: hdr(0xf6f0ff, 1.25), mid: hdr(0xc6b4ff, 0.65), tail: new THREE.Color(0x120a24) }, // violácea, rara
];
const SHOOTING_WEIGHTS = [0.35, 0.3, 0.25, 0.1];

const STEP = 1 / 90;
const FOV_TAN = Math.tan(THREE.MathUtils.degToRad(19)); // metade do campo vertical de 38°

interface Shooting {
  trail: Trail;
  head: THREE.Sprite;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  /** Quanto tempo a cabeça brilha antes de se apagar. */
  life: number;
  /** Instante (0–1 da vida) de um clarão breve; negativo quando não há. */
  flareAt: number;
  peak: number;
  state: "idle" | "burning" | "fading";
  fade: number;
  /** Opacidade do rastro no instante em que a cabeça apagou; o rastro some a partir dela. */
  trailLevel: number;
}

export interface SkyOptions {
  small: boolean;
  rnd: () => number;
  glow: THREE.Texture;
}

export class Sky {
  readonly group = new THREE.Group();
  private readonly starGeometry: THREE.BufferGeometry;
  private readonly starMaterial: THREE.ShaderMaterial;
  private readonly shooting: Shooting[];
  private next = 4.5 + Math.random() * 2;
  private acc = 0;
  private readonly eye = new THREE.Vector3();

  constructor({ small, rnd, glow }: SkyOptions) {
    // ---------- estrelas ----------
    const count = small ? 420 : 820;
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const bright = new Float32Array(count);
    const phase = new Float32Array(count);
    const rate = new Float32Array(count);
    const amp = new Float32Array(count);
    const spike = new Float32Array(count);
    const core = new Float32Array(count * 3);
    const halo = new Float32Array(count * 3);
    const c = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // casca atrás do campo de blocos, mais larga que alta
      const r = 32 + rnd() * 30;
      const a = rnd() * Math.PI * 2;
      const y = (rnd() * 2 - 1) * 0.7;
      const q = Math.sqrt(1 - y * y);
      pos[i * 3] = Math.cos(a) * q * r;
      pos[i * 3 + 1] = y * r;
      pos[i * 3 + 2] = -Math.abs(Math.sin(a) * q * r) - 8;

      // Poucas brilhantes, muitas fracas: a cauda da distribuição é que dá profundidade.
      const b = 0.22 + 0.78 * Math.pow(rnd(), 3.2);
      bright[i] = b;
      size[i] = 0.1 + rnd() * 0.12 + b * 0.32;
      spike[i] = b > 0.86 ? 1 : 0;
      if (spike[i]) size[i] *= 2.2; // os raios precisam de espaço no sprite
      phase[i] = rnd() * Math.PI * 2;
      rate[i] = 0.35 + rnd() * 1.4;
      // as brilhantes cintilam menos; umas poucas fracas oscilam mais, como variáveis
      amp[i] = rnd() < 0.06 ? 0.45 : (0.06 + rnd() * 0.22) * (1.1 - b);

      let pick = rnd();
      const kind = STAR_KINDS.find((k) => (pick -= k.share) < 0) ?? STAR_KINDS[0];
      c.set(kind.core);
      core[i * 3] = c.r;
      core[i * 3 + 1] = c.g;
      core[i * 3 + 2] = c.b;
      c.set(kind.halo);
      halo[i * 3] = c.r;
      halo[i * 3 + 1] = c.g;
      halo[i * 3 + 2] = c.b;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aBright", new THREE.BufferAttribute(bright, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    g.setAttribute("aRate", new THREE.BufferAttribute(rate, 1));
    g.setAttribute("aAmp", new THREE.BufferAttribute(amp, 1));
    g.setAttribute("aSpike", new THREE.BufferAttribute(spike, 1));
    g.setAttribute("aCore", new THREE.BufferAttribute(core, 3));
    g.setAttribute("aHalo", new THREE.BufferAttribute(halo, 3));
    this.starGeometry = g;
    this.starMaterial = new THREE.ShaderMaterial({
      vertexShader: starVertex,
      fragmentShader: starFragment,
      uniforms: { uTime: { value: 0 }, uScale: { value: 800 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const stars = new THREE.Points(g, this.starMaterial);
    stars.frustumCulled = false;
    this.group.add(stars);

    // ---------- estrelas cadentes ----------
    this.shooting = Array.from({ length: 2 }, () => {
      const k = SHOOTING_KINDS[0];
      const trail = new Trail({
        points: 30,
        width: 0.1,
        head: k.head.clone(),
        mid: k.mid.clone(),
        tail: k.tail.clone(),
        falloff: 1.25,
        taper: 0.05,
        flare: 0.5,
      });
      trail.mesh.visible = false;
      const head = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glow,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          toneMapped: false,
        }),
      );
      head.visible = false;
      this.group.add(trail.mesh, head);
      return {
        trail,
        head,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        age: 0,
        life: 1,
        flareAt: -1,
        peak: 1,
        state: "idle",
        fade: 0,
        trailLevel: 0,
      };
    });
  }

  setScale(heightPx: number) {
    this.starMaterial.uniforms.uScale.value = heightPx * 0.9;
  }

  /** Lança uma estrela cadente agora (usado também pela inspeção em desenvolvimento). */
  launch(camera: THREE.PerspectiveCamera) {
    const s = this.shooting.find((x) => x.state === "idle");
    if (!s) return;
    const kindIndex = pickWeighted(SHOOTING_WEIGHTS);
    const kind = SHOOTING_KINDS[kindIndex];

    // Bem ao fundo, numa profundidade que o campo de blocos nunca alcança.
    const z = -36 - Math.random() * 14;
    const halfH = (camera.position.z - z) * FOV_TAN;
    const halfW = halfH * camera.aspect;

    // Direções variadas, mas a maioria caindo: até ±150° em torno de "para baixo".
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.65;
    const dir = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
    const speed = 22 + Math.random() * 14;
    s.life = 0.42 + Math.random() * 0.5;
    const length = speed * s.life;

    // Centro do traço na parte de cima do céu, acima do nome; começa meio traço antes.
    const center = new THREE.Vector3(
      (Math.random() * 2 - 1) * halfW * 0.8,
      (0.1 + Math.random() * 0.8) * halfH * 0.85,
      z,
    );
    s.pos.copy(center).addScaledVector(dir, -length / 2);
    s.vel.copy(dir).multiplyScalar(speed);
    s.age = 0;
    s.flareAt = Math.random() < 0.22 ? 0.55 + Math.random() * 0.3 : -1;
    s.peak = 0.75 + Math.random() * 0.35;
    s.state = "burning";
    s.trailLevel = 0;

    s.trail.width = 0.08 + Math.random() * 0.06;
    s.trail.setColors(kind.head, kind.mid, kind.tail);
    s.trail.reset(s.pos);
    s.trail.opacity = 0;
    s.trail.mesh.visible = true;
    (s.head.material as THREE.SpriteMaterial).color.copy(kind.head);
    s.head.visible = true;
  }

  /** Brilho da cabeça ao longo da vida: acende rápido, sustenta, apaga, com clarão eventual. */
  private envelope(s: Shooting) {
    const u = s.age / s.life;
    let e = THREE.MathUtils.smoothstep(u, 0, 0.12) * (1 - THREE.MathUtils.smoothstep(u, 0.65, 1));
    if (s.flareAt > 0) e *= 1 + 0.9 * Math.exp(-Math.pow((u - s.flareAt) / 0.05, 2));
    return e * s.peak;
  }

  private stepShooting(s: Shooting, dt: number) {
    if (s.state === "burning") {
      s.age += dt;
      s.pos.addScaledVector(s.vel, dt);
      s.trail.push(s.pos);
      if (s.age >= s.life) {
        s.state = "fading";
        s.fade = 0.35;
      }
    } else if (s.state === "fading") {
      s.fade -= dt;
      s.trail.push(s.pos); // a cabeça apagou: o rastro se recolhe e some
      if (s.fade <= 0) s.state = "idle";
    }
  }

  update(dt: number, t: number, camera: THREE.PerspectiveCamera, meteors: boolean) {
    this.starMaterial.uniforms.uTime.value = t;

    if (meteors && t > this.next) {
      this.launch(camera);
      this.next = t + 8 + Math.random() * 2;
    }

    this.acc += dt;
    while (this.acc >= STEP) {
      for (const s of this.shooting) this.stepShooting(s, STEP);
      this.acc -= STEP;
    }

    this.eye.copy(camera.position);
    this.group.worldToLocal(this.eye);
    for (const s of this.shooting) {
      if (s.state === "idle") {
        s.trail.mesh.visible = false;
        s.head.visible = false;
        continue;
      }
      const e = s.state === "burning" ? this.envelope(s) : 0;
      if (s.state === "burning") {
        // O rastro acende com a cabeça mas não apaga com ela: fica um instante no céu.
        const u = s.age / s.life;
        s.trailLevel = Math.max(s.trailLevel * 0.97, THREE.MathUtils.smoothstep(u, 0, 0.12) * s.peak * 0.85, e * 0.85);
        s.trail.opacity = s.trailLevel;
      } else {
        s.trail.opacity = s.trailLevel * Math.max(s.fade / 0.35, 0);
      }
      s.head.visible = s.state === "burning";
      s.head.position.copy(s.pos);
      const hs = 0.55 + e * 0.5;
      s.head.scale.set(hs, hs, 1);
      (s.head.material as THREE.SpriteMaterial).opacity = Math.min(e, 1);
      s.trail.update(this.eye);
    }
  }

  dispose() {
    this.starGeometry.dispose();
    this.starMaterial.dispose();
    for (const s of this.shooting) {
      s.trail.dispose();
      (s.head.material as THREE.SpriteMaterial).dispose();
    }
  }
}

function pickWeighted(weights: number[]) {
  let r = Math.random();
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r < 0) return i;
  }
  return weights.length - 1;
}
