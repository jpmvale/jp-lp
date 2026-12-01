import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createGlowTexture, hdr } from "./glow";
import { Particles } from "./particles";

/*
 * O diagrama da seção de agentes: um enxame atravessando seis portais.
 *
 * Cada partícula é um pedaço de uma execução. O enxame muda de forma em cada etapa:
 * nuvem difusa na intenção, fila no orquestrador, espiral no modelo, três ramos nas
 * ferramentas, faíscas nos sistemas e um feixe único no resultado. As três camadas
 * de suporte aparecem como comportamento: algumas partículas batem no portal das
 * ferramentas e voltam (guardrails), as que chegam ao fim ficam esverdeadas
 * (avaliação) e uma linha azul varre o enxame (observabilidade).
 *
 * A posição de cada partícula é uma função do seu progresso `s` (0 a 1) e de três
 * sementes, não uma simulação: barato, estável e igual a cada volta.
 *
 * Em telas estreitas o fluxo gira 90° e corre de cima para baixo, com os rótulos ao lado.
 */

const BG = 0x0a0c10;
const AMBER = 0xffb347;
const COOL = 0x7aa2ff;
const X0 = -9;
const X1 = 9;
const HALF = 2.1; // meia altura dos portais
/** Posição x dos seis portais, na ordem da execução. */
const GATES = [-6, -3.2, -0.2, 2.8, 5.4, 8];
const HOT = new Set([1, 3]); // orquestrador e ferramentas: onde a engenharia mora
const TOOLS_GATE = 2.8;
const SYSTEMS_GATE = 5.4;
const REJECT_RATE = 0.05;
const BRIGHTNESS = 2.4;

export interface SwarmLabels {
  /** Um rótulo por portal, na ordem de GATES. */
  gates: HTMLElement[];
  /** Guardrails, avaliação e observabilidade. */
  support: HTMLElement[];
}

export interface Swarm {
  dispose(): void;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createSwarm(canvas: HTMLCanvasElement, labels: SwarmLabels, opts: { reducedMotion: boolean }): Swarm {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(BG, 1); // sem tone mapping: o fundo sai idêntico ao da página
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(BG, 20, 42);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

  // O fluxo vive num grupo: no celular ele gira e corre de cima para baixo.
  const flow = new THREE.Group();
  scene.add(flow);

  scene.add(new THREE.AmbientLight(0x3a4560, 1.4));
  const rim = new THREE.DirectionalLight(COOL, 1.2);
  rim.position.set(-4, 6, 5);
  scene.add(rim);
  const glowLight = new THREE.PointLight(AMBER, 2.5, 0, 2);
  glowLight.position.set(SYSTEMS_GATE - 1.5, 0, 3);
  flow.add(glowLight);

  // ---------- portais ----------
  const gateMaterials: THREE.LineBasicMaterial[] = [];
  const gateGeometry = new THREE.BufferGeometry().setFromPoints(
    [
      [0, -HALF, -HALF],
      [0, HALF, -HALF],
      [0, HALF, HALF],
      [0, -HALF, HALF],
    ].map((p) => new THREE.Vector3(...p)),
  );
  GATES.forEach((x, i) => {
    const material = new THREE.LineBasicMaterial({
      color: HOT.has(i) ? AMBER : 0x8b94a5,
      transparent: true,
      opacity: HOT.has(i) ? 0.5 : 0.24,
    });
    gateMaterials.push(material);
    const rect = new THREE.LineLoop(gateGeometry, material);
    rect.position.x = x;
    flow.add(rect);
  });

  // ---------- sistemas: três blocos que os ramos atingem ----------
  const blockGeometry = new RoundedBoxGeometry(0.5, 0.5, 0.5, 3, 0.07);
  const blocks = [-1.25, 0, 1.25].map((y) => {
    const material = new THREE.MeshStandardMaterial({
      color: 0x161b26,
      roughness: 0.35,
      metalness: 0.6,
      emissive: new THREE.Color(AMBER),
      emissiveIntensity: 0,
    });
    const mesh = new THREE.Mesh(blockGeometry, material);
    mesh.position.set(SYSTEMS_GATE, y, 0);
    flow.add(mesh);
    return { mesh, material };
  });

  // ---------- o enxame ----------
  const small = canvas.clientWidth < 700;
  const N = small ? 620 : 900;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const seedA = new Float32Array(N);
  const seedB = new Float32Array(N);
  const seedC = new Float32Array(N);
  const progress = new Float32Array(N);
  const speed = new Float32Array(N);
  const reject = new Uint8Array(N);
  const bounce = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    seedA[i] = Math.random();
    seedB[i] = Math.random();
    seedC[i] = Math.random();
    progress[i] = Math.random();
    speed[i] = 0.055 + Math.random() * 0.03;
    reject[i] = Math.random() < REJECT_RATE ? 1 : 0;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute("color", new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
  const glow = createGlowTexture(64);
  const pointsMaterial = new THREE.PointsMaterial({
    size: 0.21,
    map: glow,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, pointsMaterial);
  points.frustumCulled = false;
  flow.add(points);

  const sparks = new Particles(small ? 160 : 260, 2.6);
  flow.add(sparks.points);
  const sparkHot = hdr(0xffd9a0, 1.2);
  const sparkCool = new THREE.Color(0x5a2208);
  const rejectHot = hdr(0xff8a5a, 1.1);
  const sparkAt = new THREE.Vector3();

  // observabilidade: uma linha fria que varre o fluxo
  const scanMaterial = new THREE.MeshBasicMaterial({
    color: COOL,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(0.06, HALF * 2.1), scanMaterial);
  scan.rotation.y = Math.PI / 2;
  flow.add(scan);

  // cores de cada etapa
  const cIntent = new THREE.Color(0xcfdcff);
  const cAmber = new THREE.Color(AMBER);
  const cHot = new THREE.Color(0xfff0d8);
  const cOk = new THREE.Color(0x9be8b8);
  const cReject = new THREE.Color(0xff7a4a);
  const tmp = new THREE.Color();

  // ---------- rótulos HTML presos aos portais ----------
  const anchors = [
    ...GATES.map((x, i) => ({ el: labels.gates[i], at: new THREE.Vector3(x, HALF + 0.65, 0), support: false })),
    ...[TOOLS_GATE, X1 - 1, GATES[0]].map((x, i) => ({
      el: labels.support[i],
      at: new THREE.Vector3(x, -HALF - 0.75, 0),
      support: true,
    })),
  ].filter((a) => a.el);
  const projected = new THREE.Vector3();

  // ---------- tamanho e orientação ----------
  let w = 1;
  let h = 1;
  let vertical = false;
  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    vertical = w / h < 1.1;
    if (vertical) {
      // de cima para baixo: o eixo do fluxo vira o eixo vertical da tela
      flow.rotation.set(0, 0, -Math.PI / 2);
      // Câmera mais perto e com campo mais aberto: a perspectiva mostra os portais como
      // trapézios em vez de riscos. Ela desloca o fluxo para a esquerda, abrindo espaço
      // para os rótulos à direita.
      camera.fov = 50;
      camera.position.set(1.9, 0, 20.5);
      camera.lookAt(1.9, 0, 0);
    } else {
      flow.rotation.set(0, 0, 0);
      camera.fov = 32;
      camera.position.set(0, 1.3, 15.5);
      camera.lookAt(0, 0.3, 0);
    }
    camera.updateProjectionMatrix();
    flow.updateMatrixWorld(true);
    sparks.setScale(h * renderer.getPixelRatio());
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const placeLabels = () => {
    for (const a of anchors) {
      projected.copy(a.at);
      if (vertical) {
        // No fluxo vertical todos os rótulos ficam à direita (à esquerda não cabem).
        // Os de suporte descem para o vão entre dois portais, sem encostar nos outros.
        projected.y = HALF + 0.5;
        if (a.support) projected.x += a.at.x > X1 - 1.5 ? -0.45 : 1.3;
      }
      flow.localToWorld(projected).project(camera);
      const x = (projected.x * 0.5 + 0.5) * w;
      const y = (-projected.y * 0.5 + 0.5) * h;
      a.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(${vertical ? "0" : "-50%"}, -50%)`;
    }
  };

  // ---------- simulação ----------
  let t = 0;
  const tick = (dt: number) => {
    t += dt;
    const sysHit = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      let s = progress[i];
      if (bounce[i] > 0) {
        // barrada pelo guardrail: recua e some; depois renasce do começo
        bounce[i] -= dt;
        if (bounce[i] <= 0) {
          s = 0;
          reject[i] = Math.random() < REJECT_RATE ? 1 : 0;
        }
      } else {
        const before = s;
        s += speed[i] * dt;
        const gateS = (TOOLS_GATE - X0) / (X1 - X0);
        if (reject[i] && before < gateS && s >= gateS) {
          bounce[i] = 0.9;
          sparkAt.set(TOOLS_GATE, pos[i * 3 + 1], pos[i * 3 + 2]);
          sparks.emit(sparkAt, { count: 3, speed: [0.6, 1.8], life: [0.25, 0.5], size: [0.05, 0.1], color: rejectHot, cool: sparkCool });
        }
        if (s > 1) {
          s -= 1;
          reject[i] = Math.random() < REJECT_RATE ? 1 : 0;
        }
      }
      progress[i] = s;

      let x = X0 + (X1 - X0) * s;
      if (bounce[i] > 0) x = TOOLS_GATE - (0.9 - bounce[i]) * 2.2;
      const a = seedA[i] * Math.PI * 2;
      const b = seedB[i];

      // nuvem difusa → fila → espiral → três ramos → feixe
      const cloud = smooth(-3.6, -6.6, x);
      let y = (Math.sin(a * 3 + t * 0.7) * 1.6 + (b - 0.5) * 1.2) * cloud;
      let z = Math.cos(a * 2 + t * 0.5) * 1.5 * cloud;
      const lane = smooth(-6.2, -3.2, x) * (1 - smooth(-2.2, -0.6, x));
      y += (b - 0.5) * 0.35 * lane;
      z += (seedC[i] - 0.5) * 0.35 * lane;
      const helix = smooth(-2.2, -0.8, x) * (1 - smooth(0.8, 2.2, x));
      const th = x * 2.4 + a + t * 1.4;
      const rr = 0.55 + b * 0.35;
      y += Math.cos(th) * rr * helix;
      z += Math.sin(th) * rr * helix;
      const branch = Math.floor(seedC[i] * 3) - 1;
      const br = smooth(1.2, 3.4, x) * (1 - smooth(6.2, 7.6, x));
      y += (branch * 1.25 + (b - 0.5) * 0.25) * br;
      z += (seedA[i] - 0.5) * 0.25 * br;
      const conv = smooth(6.4, 8, x);
      y *= 1 - conv * 0.92;
      z *= 1 - conv * 0.92;
      if (Math.abs(x - SYSTEMS_GATE) < 0.06 && bounce[i] <= 0) sysHit[branch + 1]++;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // cor por etapa; quem passa pelo último portal sai aprovado, em verde
      tmp.copy(cIntent).lerp(cAmber, smooth(-5, -3, x)).lerp(cHot, smooth(4.8, 6.2, x));
      if (x > 8 && !reject[i]) tmp.lerp(cOk, smooth(8, 8.6, x));
      // Cores de vértice são lineares: o ganho compensa a conversão para sRGB na saída.
      let level = (0.55 + 0.45 * smooth(-3.5, -2.5, x) + conv * 0.6) * BRIGHTNESS;
      if (bounce[i] > 0) {
        tmp.copy(cReject);
        level = bounce[i] * BRIGHTNESS;
      }
      const fade = smooth(X0, X0 + 0.8, x) * (1 - smooth(X1 - 0.5, X1, x));
      col[i * 3] = tmp.r * level * fade;
      col[i * 3 + 1] = tmp.g * level * fade;
      col[i * 3 + 2] = tmp.b * level * fade;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;

    blocks.forEach((blk, k) => {
      blk.mesh.rotation.x += dt * 0.6;
      blk.mesh.rotation.y += dt * 0.4;
      // acendem de leve a cada partícula que chega, sem virar um quadrado chapado
      blk.material.emissiveIntensity = Math.min(0.22, blk.material.emissiveIntensity * Math.exp(-dt * 4) + sysHit[k] * 0.03);
      if (sysHit[k] && Math.random() < 0.25) {
        sparks.emit(blk.mesh.position, { count: 2, speed: [0.8, 2.2], life: [0.3, 0.55], size: [0.05, 0.1], color: sparkHot, cool: sparkCool });
      }
    });
    scan.position.x = X0 + (X1 - X0) * ((t * 0.12) % 1);
    sparks.update(dt);
  };

  const render = () => {
    renderer.render(scene, camera);
    placeLabels();
  };

  // ---------- laço: só com a seção na tela ----------
  let raf = 0;
  let last = 0;
  let visible = false;
  const loop = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    tick(dt);
    render();
    raf = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    last = 0;
    if (visible && !document.hidden && !opts.reducedMotion) raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  io.observe(canvas);
  const onVisibility = () => run();
  document.addEventListener("visibilitychange", onVisibility);

  // Primeiro quadro já com o enxame formado (e o único, com movimento reduzido).
  for (let k = 0; k < 120; k++) tick(1 / 60);
  render();

  if (process.env.NODE_ENV !== "production") {
    (window as unknown as { __swarm?: object }).__swarm = {
      pause: () => {
        visible = false;
        cancelAnimationFrame(raf);
      },
      advance: (seconds: number) => {
        for (let s = 0; s < seconds; s += 1 / 60) tick(1 / 60);
        render();
      },
    };
  }

  return {
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      gateGeometry.dispose();
      for (const m of gateMaterials) m.dispose();
      blockGeometry.dispose();
      for (const b of blocks) b.material.dispose();
      geometry.dispose();
      pointsMaterial.dispose();
      glow.dispose();
      sparks.dispose();
      scan.geometry.dispose();
      scanMaterial.dispose();
      renderer.dispose();
    },
  };
}
