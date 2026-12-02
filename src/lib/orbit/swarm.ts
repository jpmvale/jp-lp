import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createGlowTexture, hdr } from "./glow";
import { Particles } from "./particles";
import { Governor, detectTier, wantsAntialias } from "./device";

/*
 * O diagrama da seção de agentes: um enxame atravessando seis portais.
 *
 * Cada partícula é um pedaço de uma execução. O enxame muda de forma em cada etapa:
 * nuvem difusa na intenção, fila no orquestrador, espiral no modelo, três ramos nas
 * ferramentas, faíscas nos sistemas e um feixe único no resultado. As três camadas
 * de suporte aparecem como comportamento, e cada rótulo fica preso ao lugar onde ela
 * age: algumas partículas batem no portal das ferramentas e voltam (guardrails, no
 * rótulo desse portal), as que chegam ao fim ficam esverdeadas (avaliação, no rótulo
 * do resultado) e um portal azul varre o fluxo de ponta a ponta, marcando o trilho
 * que corre por baixo de tudo (observabilidade).
 *
 * A posição de cada partícula é uma função do seu progresso `s` (0 a 1) e de três
 * sementes, não uma simulação: barato, estável e igual a cada volta.
 *
 * Os rótulos são HTML, ligados aos portais por linhas-guia. A câmera não se move, então
 * eles só são posicionados quando o tamanho muda.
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
/** Altura do trilho de observabilidade, logo abaixo dos portais. */
const RAIL_Y = -HALF - 0.6;
const RAIL_X0 = X0 + 0.3;

export interface SwarmLabels {
  /** Um rótulo por portal, na ordem de GATES. */
  gates: HTMLElement[];
  /** O rótulo do trilho de observabilidade. */
  rail: HTMLElement | null;
  /** O ponto do guardrail, que pulsa quando uma partícula é barrada. */
  guard: HTMLElement | null;
}

export interface Swarm {
  dispose(): void;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createSwarm(
  canvas: HTMLCanvasElement,
  labels: SwarmLabels,
  opts: { reducedMotion: boolean },
): Swarm {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: wantsAntialias(), powerPreference: "low-power" });
  const tier = detectTier(renderer.getContext());
  const low = tier === "low";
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
  const N = low ? (small ? 380 : 520) : small ? 620 : 900;
  // quantas partículas são calculadas e desenhadas; o regulador pode cortar pela metade
  let live = N;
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

  // ---------- observabilidade: um portal azul que varre o fluxo e risca o trilho ----------
  const coolLine = (opacity: number) =>
    new THREE.LineBasicMaterial({ color: COOL, transparent: true, opacity, depthWrite: false });
  const railMaterial = coolLine(0.22);
  const railGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(RAIL_X0, RAIL_Y, 0),
    new THREE.Vector3(X1, RAIL_Y, 0),
    // uma marca por portal: o trilho é a régua do fluxo
    ...GATES.flatMap((x) => [new THREE.Vector3(x, RAIL_Y - 0.09, 0), new THREE.Vector3(x, RAIL_Y + 0.09, 0)]),
  ]);
  const rail = new THREE.LineSegments(railGeometry, railMaterial);
  flow.add(rail);
  // o trecho já varrido nesta volta fica mais aceso
  const tracedMaterial = coolLine(0.6);
  const tracedGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 0, 0)]);
  const traced = new THREE.Line(tracedGeometry, tracedMaterial);
  traced.position.set(RAIL_X0, RAIL_Y, 0);
  flow.add(traced);

  const scan = new THREE.Group();
  const scanEdge = coolLine(0.5);
  scan.add(new THREE.LineLoop(gateGeometry, scanEdge));
  const scanFillMaterial = new THREE.MeshBasicMaterial({
    color: COOL,
    transparent: true,
    opacity: 0.05,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const scanFill = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), scanFillMaterial);
  scanFill.rotation.y = Math.PI / 2;
  scan.add(scanFill);
  // a haste que liga o portal ao trilho, e o cursor no trilho
  const dropMaterial = coolLine(0.45);
  const dropGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -HALF, 0), new THREE.Vector3(0, RAIL_Y, 0)]);
  scan.add(new THREE.Line(dropGeometry, dropMaterial));
  const cursorMaterial = new THREE.SpriteMaterial({
    map: glow,
    color: hdr(COOL, 1.6),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const cursor = new THREE.Sprite(cursorMaterial);
  cursor.scale.setScalar(0.42);
  cursor.position.y = RAIL_Y;
  scan.add(cursor);
  flow.add(scan);

  // cores de cada etapa
  const cIntent = new THREE.Color(0xcfdcff);
  const cAmber = new THREE.Color(AMBER);
  const cHot = new THREE.Color(0xfff0d8);
  const cOk = new THREE.Color(0x9be8b8);
  const cReject = new THREE.Color(0xff7a4a);
  const tmp = new THREE.Color();

  // ---------- rótulos HTML ----------
  const layer = labels.gates[0]?.parentElement ?? null;
  const projected = new THREE.Vector3();
  /** Ponto do fluxo (coordenadas locais) em pixels do canvas. */
  const toScreen = (x: number, y: number) => {
    projected.set(x, y, 0);
    flow.localToWorld(projected).project(camera);
    return { x: (projected.x * 0.5 + 0.5) * w, y: (-projected.y * 0.5 + 0.5) * h };
  };
  const px = (n: number) => `${n.toFixed(1)}px`;

  // ---------- tamanho e orientação ----------
  let maxDpr = low ? 1 : 1.75;
  let w = 1;
  let h = 1;
  let vertical = false;
  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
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
      // Um pouco acima do centro: sobra a faixa de cima para os rótulos.
      camera.position.set(0, 1.6, 15.5);
      camera.lookAt(0, 0.6, 0);
    }
    camera.updateProjectionMatrix();
    flow.updateMatrixWorld(true);
    sparks.setScale(h * renderer.getPixelRatio());
    placeLabels();
  };
  /*
   * Cada rótulo de portal tem uma linha-guia (--lead) que termina num ponto encostado
   * no portal. No desktop os rótulos ficam numa faixa acima, e a guia desce até o meio
   * da aresta de cima; a largura de cada um vai até o portal seguinte. No fluxo vertical
   * eles formam uma coluna à direita, e a guia é horizontal.
   */
  function placeLabels() {
    if (!layer || !w || !h) return;
    layer.dataset.dir = vertical ? "v" : "h";
    layer.style.fontSize = "";
    layer.style.fontStretch = "";
    // No fluxo girado, o y local positivo é o lado direito da tela.
    const tops = GATES.map((x) => toScreen(x, HALF));
    if (vertical) {
      const column = Math.max(...tops.map((p) => p.x)) + 22;
      labels.gates.forEach((el, i) => {
        const p = tops[i];
        el.style.transform = `translate(${px(column)}, ${px(p.y)})`;
        el.style.setProperty("--lead", px(column - p.x));
        el.style.maxWidth = px(w - column - 4);
      });
    } else {
      // a faixa fica perto dos portais, para a guia ser curta
      const row = Math.max(4, tops[0].y - 84);
      const room = tops.map((p, i) => (i < tops.length - 1 ? tops[i + 1].x : w) - p.x - 12);
      labels.gates.forEach((el, i) => {
        const p = tops[i];
        el.style.transform = `translate(${px(p.x)}, ${px(row)})`;
        el.style.setProperty("--lead", px(p.y - row));
        el.style.maxWidth = "none";
      });
      // Cada nome precisa caber até o portal seguinte. Quando não cabe, a fonte primeiro
      // condensa (eixo de largura da Martian Mono) e só depois diminui.
      const size = Math.min(12.5, Math.max(10, w / 94));
      layer.style.fontSize = px(size);
      const fit = () => Math.min(...labels.gates.map((el, i) => room[i] / el.getBoundingClientRect().width));
      let ratio = fit();
      if (ratio < 1) {
        layer.style.fontStretch = `${Math.max(75, Math.floor(100 * ratio))}%`;
        ratio = fit();
        if (ratio < 1) layer.style.fontSize = px(Math.max(9, size * ratio));
      }
      labels.gates.forEach((el, i) => (el.style.maxWidth = px(Math.max(48, room[i]))));
    }
    if (labels.rail) {
      // o rótulo encosta no começo do trilho, como o nome de um eixo
      const p = toScreen(RAIL_X0, RAIL_Y);
      labels.rail.style.transform = `translate(${px(p.x)}, ${px(p.y)})`;
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  // A fonte do rótulo pode chegar depois do primeiro posicionamento, e a troca de idioma
  // muda o texto sem mudar o tamanho do canvas: nos dois casos os rótulos são refeitos.
  document.fonts?.ready.then(() => placeLabels());
  const mo = new MutationObserver(() => placeLabels());
  if (layer) mo.observe(layer, { childList: true, subtree: true, characterData: true });

  // ---------- simulação ----------
  let t = 0;
  let lastPulse = -10;
  const pulseGuard = () => {
    if (!labels.guard || t - lastPulse < 1.2 || !labels.guard.animate) return;
    lastPulse = t;
    labels.guard.animate(
      [
        { transform: "scale(1)", opacity: 0.85 },
        { transform: "scale(1.7)", opacity: 1, offset: 0.2 },
        { transform: "scale(1)", opacity: 0.85 },
      ],
      { duration: 650, easing: "ease-out" },
    );
  };
  const tick = (dt: number) => {
    t += dt;
    const sysHit = [0, 0, 0];
    for (let i = 0; i < live; i++) {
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
          pulseGuard();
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
    const sweep = (t * 0.1) % 1;
    const sx = RAIL_X0 + (X1 - RAIL_X0) * sweep;
    scan.position.x = sx;
    // aparece e some nas pontas, sem saltar de um lado para o outro
    const sf = smooth(0, 0.06, sweep) * (1 - smooth(0.92, 1, sweep));
    scanEdge.opacity = 0.5 * sf;
    scanFillMaterial.opacity = 0.05 * sf;
    dropMaterial.opacity = 0.45 * sf;
    cursorMaterial.opacity = sf;
    traced.scale.x = Math.max(0.001, sx - RAIL_X0);
    tracedMaterial.opacity = 0.6 * (1 - smooth(0.9, 1, sweep));
    sparks.update(dt);
  };

  const render = () => renderer.render(scene, camera);

  // ---------- laço: só com a seção na tela ----------
  let raf = 0;
  let last = 0;
  let visible = false;
  // Mesmos degraus do hero (ver device.ts): nitidez, metade do enxame, quadro parado.
  let frozen = false;
  const governor = new Governor(
    [
      {
        below: 45,
        apply: () => {
          maxDpr = 1;
          resize();
        },
      },
      {
        below: 40,
        apply: () => {
          live = N >> 1;
          geometry.setDrawRange(0, live);
        },
      },
      { below: 18, windows: 3, apply: () => (frozen = true) },
    ],
    (level) => (canvas.dataset.quality = `${tier}:${level}`),
  );
  canvas.dataset.quality = `${tier}:0`;

  const loop = (now: number) => {
    const real = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    governor.sample(real);
    tick(Math.min(real, 0.05));
    render();
    if (frozen) return;
    raf = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    last = 0;
    if (visible && !frozen && !document.hidden && !opts.reducedMotion) raf = requestAnimationFrame(loop);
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
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      gateGeometry.dispose();
      for (const m of gateMaterials) m.dispose();
      blockGeometry.dispose();
      for (const b of blocks) b.material.dispose();
      geometry.dispose();
      pointsMaterial.dispose();
      glow.dispose();
      sparks.dispose();
      railGeometry.dispose();
      railMaterial.dispose();
      tracedGeometry.dispose();
      tracedMaterial.dispose();
      scanEdge.dispose();
      scanFill.geometry.dispose();
      scanFillMaterial.dispose();
      dropGeometry.dispose();
      dropMaterial.dispose();
      cursorMaterial.dispose();
      renderer.dispose();
    },
  };
}
