import * as THREE from "three";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  uniform float uScale;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    // núcleo forte e halo curto: lê como uma brasa, não como um disco
    float a = (smoothstep(1.0, 0.0, d) * 0.6 + smoothstep(0.35, 0.0, d) * 0.4) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`;

export interface EmitOptions {
  count: number;
  /** Direção preferida; sem ela, as partículas saem em todas as direções. */
  normal?: THREE.Vector3;
  /** 0 = todas na direção da normal, 1 = hemisfério inteiro. */
  spread?: number;
  speed: [number, number];
  life: [number, number];
  size: [number, number];
  color: THREE.Color;
  /** Cor para onde cada partícula esfria ao longo da vida. */
  cool?: THREE.Color;
  /** Velocidade herdada (a poeira do cometa vem com parte da velocidade dele). */
  inherit?: THREE.Vector3;
}

/**
 * Pool fixo de partículas aditivas: faíscas das colisões e a poeira que o cometa solta.
 * Nenhuma alocação por quadro; partícula morta só fica com alfa zero até ser reusada.
 */
export class Particles {
  readonly points: THREE.Points;
  private readonly max: number;
  private cursor = 0;
  private readonly pos: Float32Array;
  private readonly vel: Float32Array;
  private readonly life: Float32Array;
  private readonly maxLife: Float32Array;
  private readonly size0: Float32Array;
  private readonly size: Float32Array;
  private readonly alpha: Float32Array;
  private readonly color: Float32Array;
  private readonly hot: Float32Array;
  private readonly cold: Float32Array;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.ShaderMaterial;
  private readonly drag: number;
  private readonly tmp = new THREE.Vector3();
  private readonly tmp2 = new THREE.Vector3();

  constructor(max: number, drag = 2.2) {
    this.max = max;
    this.drag = drag;
    this.pos = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max).fill(1);
    this.size0 = new Float32Array(max);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.color = new Float32Array(max * 3);
    this.hot = new Float32Array(max * 3);
    this.cold = new Float32Array(max * 3);

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute("aSize", new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute("aAlpha", new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute("aColor", new THREE.BufferAttribute(this.color, 3).setUsage(THREE.DynamicDrawUsage));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { uScale: { value: 300 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  /** Escala do tamanho em pixels: acompanha a altura do canvas e o pixel ratio. */
  setScale(heightPx: number) {
    this.material.uniforms.uScale.value = heightPx * 0.9;
  }

  emit(at: THREE.Vector3, o: EmitOptions) {
    const cool = o.cool ?? o.color;
    for (let k = 0; k < o.count; k++) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.max;

      // direção: aleatória na esfera, puxada para a normal conforme o spread
      const d = this.tmp.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
      if (d.lengthSq() < 1e-4) d.set(0, 1, 0);
      d.normalize();
      if (o.normal) {
        if (d.dot(o.normal) < 0) d.negate();
        d.lerp(o.normal, 1 - (o.spread ?? 1)).normalize();
      }
      const speed = o.speed[0] + Math.random() * (o.speed[1] - o.speed[0]);
      const v = this.tmp2.copy(d).multiplyScalar(speed);
      if (o.inherit) v.add(o.inherit);

      this.pos[i * 3] = at.x;
      this.pos[i * 3 + 1] = at.y;
      this.pos[i * 3 + 2] = at.z;
      this.vel[i * 3] = v.x;
      this.vel[i * 3 + 1] = v.y;
      this.vel[i * 3 + 2] = v.z;
      const life = o.life[0] + Math.random() * (o.life[1] - o.life[0]);
      this.life[i] = life;
      this.maxLife[i] = life;
      this.size0[i] = o.size[0] + Math.random() * (o.size[1] - o.size[0]);
      this.hot[i * 3] = o.color.r;
      this.hot[i * 3 + 1] = o.color.g;
      this.hot[i * 3 + 2] = o.color.b;
      this.cold[i * 3] = cool.r;
      this.cold[i * 3 + 1] = cool.g;
      this.cold[i * 3 + 2] = cool.b;
    }
  }

  update(dt: number) {
    const damp = Math.exp(-this.drag * dt);
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) {
        this.alpha[i] = 0;
        continue;
      }
      this.life[i] -= dt;
      const t = Math.max(this.life[i], 0) / this.maxLife[i]; // 1 ao nascer, 0 ao morrer
      const o = i * 3;
      this.vel[o] *= damp;
      this.vel[o + 1] *= damp;
      this.vel[o + 2] *= damp;
      this.pos[o] += this.vel[o] * dt;
      this.pos[o + 1] += this.vel[o + 1] * dt;
      this.pos[o + 2] += this.vel[o + 2] * dt;
      this.alpha[i] = t * t;
      this.size[i] = this.size0[i] * (0.35 + 0.65 * t);
      // esfria: do branco quente para a cor de brasa
      this.color[o] = this.cold[o] + (this.hot[o] - this.cold[o]) * t;
      this.color[o + 1] = this.cold[o + 1] + (this.hot[o + 1] - this.cold[o + 1]) * t;
      this.color[o + 2] = this.cold[o + 2] + (this.hot[o + 2] - this.cold[o + 2]) * t;
    }
    const a = this.geometry.attributes;
    a.position.needsUpdate = true;
    a.aSize.needsUpdate = true;
    a.aAlpha.needsUpdate = true;
    a.aColor.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

/** Clarões de impacto: sprites que crescem e somem em uma fração de segundo. */
export class Flashes {
  readonly group = new THREE.Group();
  private readonly items: { sprite: THREE.Sprite; life: number; max: number; scale: number }[] = [];
  private cursor = 0;

  constructor(texture: THREE.Texture, count = 8) {
    for (let i = 0; i < count; i++) {
      const material = new THREE.SpriteMaterial({
        map: texture,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        toneMapped: false,
      });
      const sprite = new THREE.Sprite(material);
      sprite.visible = false;
      this.group.add(sprite);
      this.items.push({ sprite, life: 0, max: 1, scale: 1 });
    }
  }

  fire(at: THREE.Vector3, color: THREE.Color, scale: number, life = 0.35) {
    const it = this.items[this.cursor];
    this.cursor = (this.cursor + 1) % this.items.length;
    it.sprite.position.copy(at);
    (it.sprite.material as THREE.SpriteMaterial).color.copy(color);
    it.life = it.max = life;
    it.scale = scale;
    it.sprite.visible = true;
  }

  update(dt: number) {
    for (const it of this.items) {
      if (!it.sprite.visible) continue;
      it.life -= dt;
      if (it.life <= 0) {
        it.sprite.visible = false;
        continue;
      }
      const t = 1 - it.life / it.max; // 0 → 1
      const s = it.scale * (0.35 + 0.65 * Math.sqrt(t));
      it.sprite.scale.set(s, s, 1);
      (it.sprite.material as THREE.SpriteMaterial).opacity = Math.pow(1 - t, 1.6);
    }
  }

  dispose() {
    for (const it of this.items) (it.sprite.material as THREE.SpriteMaterial).dispose();
  }
}
