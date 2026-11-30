import * as THREE from "three";

const vertexShader = /* glsl */ `
  attribute float aT;   // 0 na cabeça, 1 na ponta da cauda
  attribute float aS;   // -1 e 1: as duas bordas da fita
  varying float vT;
  varying float vS;
  void main() {
    vT = aT;
    vS = aS;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uHead;
  uniform vec3 uMid;
  uniform vec3 uTail;
  uniform float uOpacity;
  uniform float uFalloff;
  varying float vT;
  varying float vS;
  void main() {
    vec3 color = mix(uHead, uMid, smoothstep(0.0, 0.22, vT));
    color = mix(color, uTail, smoothstep(0.22, 1.0, vT));
    // Some ao longo da cauda e nas bordas; o quadrado do vS dá borda macia, sem serrilhado.
    float along = pow(1.0 - vT, uFalloff);
    float across = 1.0 - vS * vS;
    float a = along * across * uOpacity;
    gl_FragColor = vec4(color * a, a);
  }
`;

export interface TrailOptions {
  points: number;
  width: number;
  head: THREE.Color;
  mid: THREE.Color;
  tail: THREE.Color;
  /** Expoente do desvanecimento ao longo da cauda; maior = cauda mais curta. */
  falloff?: number;
  /** Quanto da largura sobra na ponta (0 a 1). */
  taper?: number;
  /** Largura na cabeça, em fração da largura cheia: < 1 faz a fita se abrir a partir dela. */
  flare?: number;
}

/**
 * Fita voltada para a câmera que segue um ponto: a cauda do cometa e o rastro dos
 * meteoros. Guarda as últimas N posições e reconstrói a malha a cada quadro.
 */
export class Trail {
  readonly mesh: THREE.Mesh;
  private readonly pts: THREE.Vector3[];
  private readonly positions: Float32Array;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.ShaderMaterial;
  /** Largura cheia da fita; pode mudar a cada uso (os meteoros de fundo variam). */
  width: number;
  private readonly taper: number;
  private readonly flare: number;
  private readonly tangent = new THREE.Vector3();
  private readonly lastTangent = new THREE.Vector3(1, 0, 0);
  private readonly view = new THREE.Vector3();
  private readonly side = new THREE.Vector3();

  constructor(opts: TrailOptions) {
    const n = opts.points;
    this.width = opts.width;
    this.taper = opts.taper ?? 0.05;
    this.flare = opts.flare ?? 1;
    this.pts = Array.from({ length: n }, () => new THREE.Vector3());
    this.positions = new Float32Array(n * 2 * 3);

    const aT = new Float32Array(n * 2);
    const aS = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      aT[i * 2] = aT[i * 2 + 1] = t;
      aS[i * 2] = -1;
      aS[i * 2 + 1] = 1;
    }
    const index: number[] = [];
    for (let i = 0; i < n - 1; i++) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
    this.geometry.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
    this.geometry.setIndex(index);

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uHead: { value: opts.head },
        uMid: { value: opts.mid },
        uTail: { value: opts.tail },
        uOpacity: { value: 1 },
        uFalloff: { value: opts.falloff ?? 1.6 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
  }

  set opacity(v: number) {
    this.material.uniforms.uOpacity.value = v;
  }

  get opacity() {
    return this.material.uniforms.uOpacity.value;
  }

  /** Troca as três cores do degradê (cabeça, meio e ponta). */
  setColors(head: THREE.Color, mid: THREE.Color, tail: THREE.Color) {
    const u = this.material.uniforms;
    u.uHead.value.copy(head);
    u.uMid.value.copy(mid);
    u.uTail.value.copy(tail);
  }

  /** Recolhe a fita inteira num ponto (ao nascer um meteoro, por exemplo). */
  reset(p: THREE.Vector3) {
    for (const q of this.pts) q.copy(p);
  }

  /**
   * Avança a fita: a cabeça vai para `head` e o resto anda uma posição. `drift`
   * empurra o corpo da cauda (o "vento" que a mantém estendida com o cometa parado).
   */
  push(head: THREE.Vector3, drift?: THREE.Vector3) {
    const last = this.pts.pop()!;
    last.copy(head);
    this.pts.unshift(last);
    if (drift) {
      const n = this.pts.length;
      for (let i = 1; i < n; i++) this.pts[i].addScaledVector(drift, i / n);
    }
  }

  /** Reconstrói a malha. `eye` é a posição da câmera no espaço local da fita. */
  update(eye: THREE.Vector3) {
    const n = this.pts.length;
    for (let i = 0; i < n; i++) {
      const p = this.pts[i];
      const prev = this.pts[Math.max(i - 1, 0)];
      const next = this.pts[Math.min(i + 1, n - 1)];
      this.tangent.subVectors(prev, next);
      if (this.tangent.lengthSq() < 1e-8) this.tangent.copy(this.lastTangent);
      else this.lastTangent.copy(this.tangent);
      this.view.subVectors(eye, p);
      this.side.crossVectors(this.tangent, this.view);
      const len = this.side.length();
      const t = i / (n - 1);
      const open = this.flare + (1 - this.flare) * THREE.MathUtils.smoothstep(t, 0, 0.3);
      const w = this.width * open * (this.taper + (1 - this.taper) * Math.pow(1 - t, 0.7));
      if (len > 1e-6) this.side.multiplyScalar(w / len);
      const o = i * 6;
      this.positions[o] = p.x + this.side.x;
      this.positions[o + 1] = p.y + this.side.y;
      this.positions[o + 2] = p.z + this.side.z;
      this.positions[o + 3] = p.x - this.side.x;
      this.positions[o + 4] = p.y - this.side.y;
      this.positions[o + 5] = p.z - this.side.z;
    }
    this.geometry.attributes.position.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
