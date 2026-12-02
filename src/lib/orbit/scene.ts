import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { createGlowTexture, hdr } from "./glow";
import { Trail } from "./trail";
import { Sky } from "./sky";
import { Flashes, Particles } from "./particles";
import { collideAll, integrate, resolve, type Body, type Contact } from "./physics";
import { Governor, detectTier, wantsAntialias } from "./device";

/*
 * A cena do hero.
 *
 * Um campo de blocos arredondados flutua preso a molas invisíveis. Um cometa (núcleo,
 * coma, duas caudas e poeira) é a única luz quente: percorre o campo sozinho ou segue
 * o cursor, e empurra os blocos em que encosta. De tempos em tempos um meteoro pequeno
 * cruza a cena e acerta um dos blocos grandes. Toda batida solta faíscas e um clarão,
 * e o bloco atingido esquenta por um instante.
 *
 * A física roda em passo fixo (1/90 s) para o resultado não depender da taxa de quadros.
 */

const BG = 0x0a0c10;
const STEP = 1 / 90;
const AMBER = 0xffb347;

export interface OrbitOptions {
  reducedMotion: boolean;
}

export interface Orbit {
  /** Começa a animar depois que os shaders compilam (sem travar a página). */
  start(): Promise<void>;
  stop(): void;
  dispose(): void;
}

interface Meteor {
  mesh: THREE.Mesh;
  trail: Trail;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  w: THREE.Vector3;
  r: number;
  state: "idle" | "flying" | "fading";
  fade: number;
}

interface Debris {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  w: THREE.Vector3;
  life: number;
  max: number;
  size: number;
}

/** Gerador com semente: a composição dos blocos é a mesma em toda visita. */
function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Rocha: icosaedro com o raio deformado por uma soma de senos da direção. */
function rockGeometry(detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const k =
      1 +
      0.22 * Math.sin(v.x * 3.1 + v.y * 1.7) +
      0.16 * Math.sin(v.y * 4.3 - v.z * 2.2) +
      0.12 * Math.sin(v.z * 5.1 + v.x * 3.7);
    p.setXYZ(i, v.x * k, v.y * k * 0.82, v.z * k);
  }
  g.computeVertexNormals();
  return g;
}

export function createOrbit(canvas: HTMLCanvasElement, host: HTMLElement, opts: OrbitOptions): Orbit {
  const small = window.innerWidth < 700;
  const rnd = seeded(7);

  // ---------- renderer, cor e luz ambiente ----------
  // Em aparelho fraco (ver device.ts): resolução 1x, sem mapa de ambiente, material mais
  // simples e sem bloom desde o início. O resto da cena é o mesmo.
  // Sem GPU (WebGL por software) a cena não chega a 20 fps e só criar o contexto trava a
  // página por segundos: o navegador recusa na hora e o hero fica com o brilho em CSS, como
  // quem não tem WebGL. O Chrome atual nem oferece WebGL por software; o Firefox no Linux
  // sem aceleração, sim.
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: wantsAntialias(),
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  const tier = detectTier(renderer.getContext());
  const low = tier === "low";
  let dpr = low ? 1 : Math.min(window.devicePixelRatio, small ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(BG, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 11, 27);

  // Um estúdio neutro só para os reflexos: dá aos blocos um gradiente suave em vez de
  // uma face acesa e outra apagada. Fica fraco para não clarear o fundo.
  // No aparelho fraco o estúdio sai (gerá-lo trava a página por segundos numa GPU lenta) e
  // a luz de preenchimento sobe para compensar.
  let envTexture: THREE.Texture | null = null;
  if (!low) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.2;
    pmrem.dispose();
  }

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
  camera.position.set(0, 0, 13);

  // Preenchimento frio por cima e um pouco de calor refletido por baixo.
  scene.add(new THREE.HemisphereLight(0x4a5f8f, 0x1a1208, low ? 0.95 : 0.55));
  const rim = new THREE.DirectionalLight(0x7aa2ff, 1.25);
  rim.position.set(-6, 7, -4);
  scene.add(rim);

  // Tudo o que se move vive neste grupo; a rolagem da página o desloca inteiro.
  const world = new THREE.Group();
  scene.add(world);

  const glow = createGlowTexture();

  // ---------- céu de fundo ----------
  // Estrelas e estrelas cadentes: cenário puro, sem física e sem luz (ver sky.ts).
  const sky = new Sky({ small, rnd, glow });
  scene.add(sky.group);

  // ---------- blocos ----------
  // Arestas arredondadas: a luz do cometa desliza de uma face para a outra em vez de
  // cortar o bloco numa linha seca.
  const boxGeometry = new RoundedBoxGeometry(1, 1, 1, 5, 0.16);
  const palette = [
    { color: 0x1a1f2b, metalness: 0.72, roughness: 0.3, clearcoat: 0.55 },
    { color: 0x2a3141, metalness: 0.28, roughness: 0.52, clearcoat: 0.3 },
    { color: 0x1c2740, metalness: 0.5, roughness: 0.36, clearcoat: 0.65 },
  ];
  const bodies: Body[] = [];
  const count = small ? 14 : 26;
  const spreadX = small ? 0.72 : 1.3;

  // A composição é decidida com a câmera de repouso: os blocos grandes ficam longe do
  // nome (canto inferior esquerdo), da barra de navegação e da frente da lente.
  camera.aspect = (canvas.clientWidth || 1440) / (host.clientHeight || 900);
  camera.lookAt(0, 0.6, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const fits = (home: THREE.Vector3, r: number) => {
    if (home.z > (r > 0.7 ? -1.2 : 0.4)) return false;
    const p = home.clone().project(camera);
    if (Math.abs(p.x) > 1.05 || p.y > 1 || p.y < -1) return false;
    if (r <= 0.42) return true; // os pequenos podem passar por trás do texto
    if (p.y > 0.74) return false; // navegação
    if (Math.abs(p.x) > 0.86) return false; // grande e cortado pela borda distrai
    if (small ? p.y < 0.05 : p.x < 0.2 && p.y < 0.1) return false; // nome e botões
    return true;
  };

  const place = (size: number, at?: THREE.Vector3) => {
    // Raio de colisão entre a esfera inscrita (0,5) e a dos cantos arredondados (~0,8).
    const r = size * 0.68;
    let home = at ?? new THREE.Vector3();
    for (let tries = 0; !at && tries < 80; tries++) {
      const a = rnd() * Math.PI * 2;
      const rad = 3 + rnd() * 4.4;
      home = new THREE.Vector3(Math.cos(a) * rad * spreadX, (rnd() - 0.5) * 6.2 * (small ? 1.15 : 0.9) + 1.1, Math.sin(a) * rad - 2.6);
      if (fits(home, r) && bodies.every((b) => b.home.distanceTo(home) > b.r + r + 0.25)) break;
    }
    const spec = palette[bodies.length % palette.length];
    const shared = {
      color: spec.color,
      metalness: spec.metalness,
      roughness: spec.roughness,
      emissive: new THREE.Color(AMBER),
      emissiveIntensity: 0,
    };
    // O verniz (clearcoat) é uma segunda camada de reflexo: bonito, e o dobro do custo por pixel.
    const material = low
      ? new THREE.MeshStandardMaterial(shared)
      : new THREE.MeshPhysicalMaterial({ ...shared, clearcoat: spec.clearcoat, clearcoatRoughness: 0.36 });
    const mesh = new THREE.Mesh(boxGeometry, material);
    mesh.scale.setScalar(size);
    mesh.quaternion.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3));
    mesh.position.copy(home);
    world.add(mesh);
    const m = size * size * size;
    const body: Body = {
      mesh,
      material,
      pos: home.clone(),
      vel: new THREE.Vector3(),
      w: new THREE.Vector3(),
      baseW: new THREE.Vector3((rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.12),
      home,
      r,
      m,
      invM: 1 / m,
      phase: new THREE.Vector3(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3),
      heat: 0,
    };
    body.w.copy(body.baseW);
    bodies.push(body);
    return body;
  };

  // Muitos pequenos, poucos grandes.
  for (let i = 0; i < count; i++) place(0.32 + Math.pow(rnd(), 2.1) * 1.9);
  // Alguns pequenos ficam colados a um grande: o vagar faz os dois se tocarem de vez em quando.
  const big = [...bodies].sort((a, b) => b.r - a.r).slice(0, small ? 2 : 4);
  for (const b of big) {
    const size = 0.34 + rnd() * 0.3;
    const dir = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    place(size, b.home.clone().addScaledVector(dir, b.r + size * 0.68 + 0.1));
  }

  // ---------- partículas e clarões ----------
  const sparks = new Particles(small ? 420 : 700, 2.4);
  const dust = new Particles(small ? 220 : 380, 0.9);
  const flashes = new Flashes(glow, 10);
  world.add(sparks.points, dust.points, flashes.group);

  const sparkHot = hdr(0xfff0d8, 3.2);
  const sparkCool = hdr(0xff5a14, 0.7);
  const flashColor = hdr(0xffc890, 1.8);

  // Clarão de impacto como luz de verdade: ilumina só a face atingida e o que está em
  // volta. Fica sempre na cena (intensidade zero em repouso) para não recompilar shaders.
  const impactLight = new THREE.PointLight(0xffa860, 0, 0, 2);
  world.add(impactLight);
  let impactLevel = 0;
  const lightUp = (at: THREE.Vector3, normal: THREE.Vector3, level: number) => {
    if (level < impactLevel * 0.6) return; // não rouba a luz de um impacto maior em curso
    impactLight.position.copy(at).addScaledVector(normal, 0.35);
    impactLevel = level;
  };

  const onContact = (c: Contact) => {
    if (c.speed < 0.45) return;
    const s = c.speed;
    sparks.emit(c.point, {
      count: Math.round(THREE.MathUtils.clamp(s * 12, 5, 60)),
      speed: [0.4 + s * 0.4, 1 + s * 1.3],
      life: [0.25, 0.75],
      size: [0.05, 0.13],
      color: sparkHot,
      cool: sparkCool,
    });
    if (s > 1.2) {
      flashes.fire(c.point, flashColor, Math.min(0.6 + s * 0.45, 3));
      lightUp(c.point, c.normal.clone().negate(), Math.min(s * 14, 60));
    }
    c.b.heat = Math.max(c.b.heat, Math.min(1, s * 0.22));
    if (c.a) c.a.heat = Math.max(c.a.heat, Math.min(1, s * 0.22));
  };

  // ---------- cometa ----------
  const comet = new THREE.Group();
  world.add(comet);
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 24, 24),
    new THREE.MeshBasicMaterial({ color: hdr(0xfff3dc, 3.4), toneMapped: false }),
  );
  comet.add(core);
  const coma = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, color: hdr(0xffa850, 0.75), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  );
  coma.scale.set(2.1, 2.1, 1);
  comet.add(coma);
  const corona = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, color: hdr(0xfff0d0, 1.5), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  );
  corona.scale.set(0.7, 0.7, 1);
  comet.add(corona);
  // Luz física com queda pelo quadrado da distância: ilumina forte o que está perto e
  // apaga suave com a distância, sem o círculo duro de uma luz com alcance fixo.
  const light = new THREE.PointLight(0xffb066, 62, 0, 2);
  comet.add(light);

  // Duas caudas, como num cometa de verdade: a de poeira, larga, curva e âmbar, e a
  // de íons, fina, reta e quente. Ambas nascem estreitas na cabeça e se abrem.
  const dustTail = new Trail({
    points: 170,
    width: 0.55,
    head: hdr(0xffd9a0, 0.9),
    mid: hdr(0xff9a3c, 0.6),
    tail: new THREE.Color(0x2a0e04),
    falloff: 1.05,
    taper: 0.55,
    flare: 0.22,
  });
  const ionTail = new Trail({
    points: 130,
    width: 0.09,
    head: hdr(0xfff6e8, 2.6),
    mid: hdr(0xffc27a, 1.1),
    tail: hdr(0xff8a3a, 0.2),
    falloff: 1.5,
    taper: 0.35,
    flare: 0.45,
  });
  world.add(dustTail.mesh, ionTail.mesh);

  const cometPos = new THREE.Vector3(10, 6, -3); // entra pelo canto de cima, à direita
  const cometVel = new THREE.Vector3(-3, -1.5, 1);
  const cometTarget = new THREE.Vector3();
  const autoTarget = new THREE.Vector3();
  const pointerTarget = new THREE.Vector3();
  const COMET_R = 0.3;
  dustTail.reset(cometPos);
  ionTail.reset(cometPos);
  // "Vento" que mantém a cauda estendida para cima e para trás quando o cometa para.
  // O deslocamento acumulado na ponta é ~n/2 vezes o passo: com 170 pontos, ~4 unidades.
  const wind = new THREE.Vector3(0.78, 0.42, -0.46).normalize().multiplyScalar(0.046);
  const ionWind = wind.clone().multiplyScalar(1.35); // a de íons é mais reta e corre mais
  const dustHot = hdr(0xffd29a, 2.2);
  const dustCool = new THREE.Color(0x6a2408);
  const dustInherit = new THREE.Vector3();

  // ---------- meteoros ----------
  const rock = rockGeometry(1);
  const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a221c,
    roughness: 0.85,
    metalness: 0.1,
    emissive: new THREE.Color(0xff6a1a),
    emissiveIntensity: 1.6,
    flatShading: true,
  });
  const meteors: Meteor[] = Array.from({ length: 3 }, () => {
    const mesh = new THREE.Mesh(rock, rockMaterial);
    mesh.visible = false;
    world.add(mesh);
    const trail = new Trail({
      points: 34,
      width: 0.2,
      head: hdr(0xfff0d0, 3),
      mid: hdr(0xff8a2a, 1.2),
      tail: new THREE.Color(0x2a0a04),
      falloff: 1.4,
      taper: 0.1,
    });
    trail.mesh.visible = false;
    world.add(trail.mesh);
    return { mesh, trail, pos: new THREE.Vector3(), vel: new THREE.Vector3(), w: new THREE.Vector3(), r: 0.16, state: "idle", fade: 0 };
  });

  const debrisMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a2a20,
    roughness: 0.9,
    emissive: new THREE.Color(0xff7a2a),
    emissiveIntensity: 1.2,
    flatShading: true,
  });
  const debris: Debris[] = Array.from({ length: 18 }, () => {
    const mesh = new THREE.Mesh(rock, debrisMaterial);
    mesh.visible = false;
    world.add(mesh);
    return { mesh, vel: new THREE.Vector3(), w: new THREE.Vector3(), life: 0, max: 1, size: 0.05 };
  });
  let debrisCursor = 0;

  const ndc = new THREE.Vector3();
  const worldPos = new THREE.Vector3();
  const onScreen = (b: Body) => {
    worldPos.copy(b.pos);
    world.localToWorld(worldPos);
    ndc.copy(worldPos).project(camera);
    return ndc.z < 1 && Math.abs(ndc.x) < 0.8 && ndc.y > -0.35 && ndc.y < 0.85;
  };

  const launch = () => {
    const m = meteors.find((x) => x.state === "idle");
    if (!m) return;
    // Alvo: um bloco grande que esteja à vista.
    const candidates = bodies.filter((b) => b.r > 0.55 && onScreen(b));
    if (!candidates.length) return;
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    const dir = new THREE.Vector3(-0.62 + (Math.random() - 0.5) * 0.3, -0.55 + (Math.random() - 0.5) * 0.24, 0.32 + (Math.random() - 0.5) * 0.4).normalize();
    const speed = 10 + Math.random() * 4;
    m.r = 0.12 + Math.random() * 0.08;
    m.mesh.scale.setScalar(m.r);
    // Mira um pouco fora do centro: o choque de raspão faz o bloco girar.
    const aim = target.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * target.r, (Math.random() - 0.5) * target.r, 0));
    m.pos.copy(aim).addScaledVector(dir, -16);
    m.vel.copy(dir).multiplyScalar(speed);
    m.w.set(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3);
    m.state = "flying";
    m.mesh.visible = true;
    m.trail.reset(m.pos);
    m.trail.opacity = 1;
    m.trail.mesh.visible = true;
  };

  const impact = (m: Meteor, b: Body) => {
    const normal = new THREE.Vector3().subVectors(m.pos, b.pos).normalize();
    const point = b.pos.clone().addScaledVector(normal, b.r);
    const speed = m.vel.length();
    const dir = m.vel.clone().divideScalar(speed);

    // empurrão e giro proporcionais à massa do bloco
    b.vel.addScaledVector(dir, (speed * 0.42) / Math.cbrt(b.m * 3));
    const arm = new THREE.Vector3().subVectors(point, b.pos);
    b.w.add(new THREE.Vector3().crossVectors(arm, dir).multiplyScalar((speed * 0.55) / (b.m + 0.5)));
    b.heat = 1;

    sparks.emit(point, {
      count: small ? 55 : 90,
      normal,
      spread: 0.8,
      speed: [2, 7.5],
      life: [0.35, 1.1],
      size: [0.05, 0.16],
      color: sparkHot,
      cool: sparkCool,
    });
    flashes.fire(point, hdr(0xffd2a0, 2), 3.6, 0.45);
    flashes.fire(point, hdr(0xffffff, 2.4), 1.2, 0.18);
    lightUp(point, normal, 160);

    // estilhaços: voltam na direção de onde o meteoro veio, abertos em leque
    const reflected = dir.clone().reflect(normal);
    for (let k = 0; k < (small ? 4 : 7); k++) {
      const d = debris[debrisCursor];
      debrisCursor = (debrisCursor + 1) % debris.length;
      d.mesh.position.copy(point);
      d.vel
        .copy(reflected)
        .multiplyScalar(1.5 + Math.random() * 2.5)
        .add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(2.4));
      d.w.set(Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * 10 - 5);
      d.life = d.max = 1.2 + Math.random() * 1.2;
      d.size = 0.03 + Math.random() * 0.05;
      d.mesh.visible = true;
    }

    m.state = "fading";
    m.fade = 0.5;
    m.mesh.visible = false;
  };

  // Primeiro meteoro logo depois da entrada do cometa; depois, de vez em quando.
  let nextMeteor = 2.6;
  const scheduleNext = () => {
    nextMeteor = t + 4.5 + Math.random() * 4.5;
  };

  // ---------- pós-processamento ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), small ? 0.55 : 0.65, 0.5, 0.88);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  let useBloom = !low;

  // ---------- entrada do usuário ----------
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.2);
  const pointerNdc = new THREE.Vector2();
  const parallax = new THREE.Vector2();
  let pointerAt = -Infinity;
  let pointerWeight = 0;
  const onMove = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    pointerNdc.set(((e.clientX - b.left) / b.width) * 2 - 1, -(((e.clientY - b.top) / b.height) * 2 - 1));
    pointerAt = t;
  };
  host.addEventListener("pointermove", onMove);

  // ---------- tamanho ----------
  let heightPx = 1;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    // O canvas é mais alto que o hero (o céu desce além dele). O enquadramento continua
    // sendo o do hero: o pedaço de baixo é a mesma projeção, só que estendida.
    const frameH = Math.min(host.clientHeight || h, h);
    if (!w || !h) return;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    camera.aspect = w / frameH;
    camera.setViewOffset(w, frameH, 0, 0, w, h);
    camera.updateProjectionMatrix();
    heightPx = frameH * dpr;
    sparks.setScale(heightPx);
    sky.setScale(heightPx);
    dust.setScale(heightPx);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // ---------- simulação ----------
  let t = 0;
  let acc = 0;
  const eye = new THREE.Vector3();

  const step = (dt: number, withMeteors: boolean) => {
    // alvo do cometa: o caminho automático, puxado para o cursor quando ele se mexe
    const ax = small ? 1.7 : 4.3;
    autoTarget.set(
      (small ? 0.3 : 1.1) + Math.sin(t * 0.23) * ax,
      // no celular o céu útil é a faixa acima do nome, abaixo do menu
      1.5 + Math.sin(t * 0.31 + 1) * (small ? 1.5 : 1.9),
      1 + Math.sin(t * 0.17 + 2) * 1.6,
    );
    const active = t - pointerAt < 2.5 ? 1 : 0;
    pointerWeight += (active - pointerWeight) * (1 - Math.exp(-dt * 2.5));
    cometTarget.copy(autoTarget).lerp(pointerTarget, pointerWeight * 0.85);
    cometTarget.y = Math.max(cometTarget.y, -1.4); // não passa por cima do nome

    // mola levemente subamortecida: o cometa faz curvas, não anda em linha reta
    const k = 7.5;
    const c = 2 * Math.sqrt(k) * 0.72;
    cometVel.x += ((cometTarget.x - cometPos.x) * k - cometVel.x * c) * dt;
    cometVel.y += ((cometTarget.y - cometPos.y) * k - cometVel.y * c) * dt;
    cometVel.z += ((cometTarget.z - cometPos.z) * k - cometVel.z * c) * dt;
    const sp = cometVel.length();
    if (sp > 13) cometVel.multiplyScalar(13 / sp);
    cometPos.addScaledVector(cometVel, dt);

    integrate(bodies, dt, t);
    collideAll(bodies, onContact);
    for (const b of bodies) {
      const c2 = resolve(null, cometPos, cometVel, COMET_R, b);
      if (c2) onContact({ ...c2, speed: c2.speed * 1.3 });
    }

    // meteoros
    for (const m of meteors) {
      if (m.state === "flying") {
        m.pos.addScaledVector(m.vel, dt);
        const hit = bodies.find((b) => b.pos.distanceToSquared(m.pos) < (b.r + m.r) ** 2);
        if (hit) impact(m, hit);
        else if (m.pos.y < -12 || m.pos.x < -18 || m.pos.z > 9) {
          m.state = "fading";
          m.fade = 0.3;
          m.mesh.visible = false;
        }
        m.trail.push(m.pos);
      } else if (m.state === "fading") {
        m.fade -= dt;
        m.trail.push(m.pos); // a cabeça parou: a fita se recolhe até o ponto do impacto
        m.trail.opacity = Math.max(m.fade / 0.5, 0);
        if (m.fade <= 0) {
          m.state = "idle";
          m.trail.mesh.visible = false;
        }
      }
    }
    if (withMeteors && t > nextMeteor) {
      launch();
      if (Math.random() < 0.25) setTimeout(launch, 450 + Math.random() * 500);
      scheduleNext();
    }

    dustTail.push(cometPos, wind);
    ionTail.push(cometPos, ionWind);
    t += dt;
  };

  const frame = (dtReal: number, withMeteors = true) => {
    const dt = Math.min(dtReal, 0.05);

    // cursor → ponto no plano do cometa
    if (t - pointerAt < 2.5) {
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(plane, pointerTarget)) world.worldToLocal(pointerTarget);
    }

    acc += dt;
    while (acc >= STEP) {
      step(STEP, withMeteors);
      acc -= STEP;
    }
    for (const b of bodies) {
      b.mesh.position.copy(b.pos);
      // só um resquício de brasa: o clarão em si vem da luz de impacto
      b.material.emissiveIntensity = b.heat * b.heat * 0.22;
    }

    comet.position.copy(cometPos);
    const flicker = 1 + Math.sin(t * 13.7) * 0.03 + Math.sin(t * 7.1) * 0.04;
    light.intensity = 62 * flicker;
    coma.scale.setScalar(2.1 * flicker);

    // poeira: mais quando o cometa corre
    const speed = cometVel.length();
    dustInherit.copy(cometVel).multiplyScalar(-0.12);
    dust.emit(cometPos, {
      count: speed > 2 ? 3 : 1,
      speed: [0.08, 0.45],
      life: [0.9, 2],
      size: [0.05, 0.15],
      color: dustHot,
      cool: dustCool,
      inherit: dustInherit,
    });

    for (const m of meteors) {
      if (m.state !== "flying") continue;
      m.mesh.position.copy(m.pos);
      m.mesh.rotation.x += m.w.x * dt;
      m.mesh.rotation.y += m.w.y * dt;
      m.mesh.rotation.z += m.w.z * dt;
    }
    for (const d of debris) {
      if (!d.mesh.visible) continue;
      d.life -= dt;
      if (d.life <= 0) {
        d.mesh.visible = false;
        continue;
      }
      d.vel.multiplyScalar(Math.exp(-dt * 0.8));
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.w.x * dt;
      d.mesh.rotation.y += d.w.y * dt;
      d.mesh.scale.setScalar(d.size * Math.min(1, (d.life / d.max) * 2));
    }

    impactLevel *= Math.exp(-dt * 7);
    impactLight.intensity = impactLevel;

    sparks.update(dt);
    dust.update(dt);
    flashes.update(dt);

    // câmera: paralaxe leve com o cursor
    parallax.lerp(t - pointerAt < 2.5 ? pointerNdc : zero2, 1 - Math.exp(-dt * 1.5));
    camera.position.set(parallax.x * 0.55, parallax.y * 0.35, 13);
    camera.lookAt(0, 0.6, 0);
    sky.group.position.set(-parallax.x * 0.8, -parallax.y * 0.5, 0);
    sky.group.updateMatrixWorld();
    sky.update(dt, t, camera, withMeteors);

    // rolagem: o campo sobe e gira um pouco
    const scroll = window.scrollY;
    world.position.y = scroll * 0.004;
    world.rotation.y = Math.sin(t * 0.05) * 0.12 + scroll * 0.0006;
    world.updateMatrixWorld();

    eye.copy(camera.position);
    world.worldToLocal(eye);
    dustTail.update(eye);
    ionTail.update(eye);
    for (const m of meteors) if (m.state !== "idle") m.trail.update(eye);

    if (useBloom) composer.render(dt);
    else renderer.render(scene, camera);
  };
  const zero2 = new THREE.Vector2();

  // ---------- qualidade adaptativa ----------
  // Degraus, do mais barato de perder ao mais caro: o bloom, a nitidez em tela retina, um
  // pouco de resolução e, por último, a animação (fica o quadro parado, como no movimento
  // reduzido). O estado vai para data-quality do canvas, para diagnóstico.
  let frozen = false;
  const setDpr = (value: number) => {
    if (dpr <= value) return;
    dpr = value;
    resize();
  };
  const governor = new Governor(
    [
      { below: 45, apply: () => (useBloom = false) },
      { below: 45, apply: () => setDpr(1) },
      { below: 38, apply: () => setDpr(0.75) },
      { below: 18, windows: 3, apply: () => (frozen = true) },
    ],
    (level) => (canvas.dataset.quality = `${tier}:${level}`),
  );
  canvas.dataset.quality = `${tier}:0`;

  // ---------- laço ----------
  let raf = 0;
  let running = false;
  let visible = true;
  let last = 0;
  const loop = (now: number) => {
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    governor.sample(dt);
    frame(dt);
    if (frozen) return;
    raf = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (!running || frozen || !visible || document.hidden || opts.reducedMotion) return;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) run();
    else cancelAnimationFrame(raf);
  });
  io.observe(canvas);
  const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : run());
  document.addEventListener("visibilitychange", onVisibility);

  if (opts.reducedMotion) {
    // Quadro parado, mas já "assentado": cometa no meio do caminho e cauda formada.
    cometPos.set(2.4, 2.2, 1);
    cometVel.set(-1.5, 0.4, 0);
    dustTail.reset(cometPos);
    ionTail.reset(cometPos);
    for (let i = 0; i < 260; i++) step(STEP, false);
    frame(0, false);
  }
  // Compila os shaders em paralelo (KHR_parallel_shader_compile, quando existe) antes do
  // primeiro quadro: sem isso a compilação acontece dentro do primeiro render e trava a
  // página inteira por segundos numa GPU lenta.
  const compiled = renderer.compileAsync(scene, camera).catch(() => undefined);

  // Só em desenvolvimento: avança a simulação em passos fixos, para inspecionar um
  // momento exato (a entrada do cometa, um impacto) sem depender da taxa de quadros.
  if (process.env.NODE_ENV !== "production") {
    (window as unknown as { __orbit?: object }).__orbit = {
      pause: () => {
        running = false;
        cancelAnimationFrame(raf);
      },
      advance: (seconds: number) => {
        for (let s = 0; s < seconds; s += 1 / 60) frame(1 / 60);
      },
      pointer: (x: number, y: number) => {
        pointerNdc.set(x, y);
        pointerAt = t;
      },
      launch,
      shootingStar: () => sky.launch(camera),
      time: () => t,
    };
  }

  return {
    async start() {
      await compiled;
      if (!opts.reducedMotion) frame(1 / 60);
      running = true;
      run();
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      host.removeEventListener("pointermove", onMove);
      boxGeometry.dispose();
      for (const b of bodies) b.material.dispose();
      rock.dispose();
      rockMaterial.dispose();
      debrisMaterial.dispose();
      core.geometry.dispose();
      (core.material as THREE.Material).dispose();
      (coma.material as THREE.Material).dispose();
      (corona.material as THREE.Material).dispose();
      dustTail.dispose();
      ionTail.dispose();
      for (const m of meteors) m.trail.dispose();
      sparks.dispose();
      dust.dispose();
      flashes.dispose();
      sky.dispose();
      glow.dispose();
      envTexture?.dispose();
      bloom.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
