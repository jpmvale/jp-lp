import * as THREE from "three";

/**
 * Um bloco flutuante. A colisão usa uma esfera de raio `r` (entre a esfera inscrita
 * e a circunscrita do cubo arredondado): barata, estável e convincente à distância.
 */
export interface Body {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  /** Velocidade angular em rad/s, eixos do mundo. */
  w: THREE.Vector3;
  /** Rotação de repouso, para onde a velocidade angular volta depois de um choque. */
  baseW: THREE.Vector3;
  home: THREE.Vector3;
  r: number;
  /** Massa ∝ volume. */
  m: number;
  invM: number;
  /** Fases do vagar, uma por eixo. */
  phase: THREE.Vector3;
  /** Calor do último impacto, de 1 a 0: acende a emissão do material. */
  heat: number;
}

export interface Contact {
  point: THREE.Vector3;
  normal: THREE.Vector3;
  /** Velocidade relativa ao longo da normal no instante do choque. */
  speed: number;
  a: Body | null;
  b: Body;
}

/** Mola que segura cada bloco perto do seu lugar; sem ela o campo se espalharia. */
const SPRING = 0.55;
const DAMPING = 0.75;
/** Força do vagar: grande o bastante para vizinhos próximos se tocarem de vez em quando. */
const WANDER = 0.32;
const RESTITUTION = 0.55;
const SPIN_TRANSFER = 0.9;
const SPIN_RETURN = 0.35;
/** Tetos: o cometa tem massa infinita e, sem eles, arremessaria um bloco pequeno para fora da cena. */
const MAX_SPEED = 7;
const MAX_SPIN = 6;

const n = new THREE.Vector3();
const rel = new THREE.Vector3();
const tangential = new THREE.Vector3();
const spin = new THREE.Vector3();
const axis = new THREE.Vector3();
const dq = new THREE.Quaternion();
const contactPoint = new THREE.Vector3();

export function integrate(bodies: Body[], dt: number, t: number) {
  for (const b of bodies) {
    const ax = (b.home.x - b.pos.x) * SPRING - b.vel.x * DAMPING + Math.sin(t * 0.31 + b.phase.x) * WANDER;
    const ay = (b.home.y - b.pos.y) * SPRING - b.vel.y * DAMPING + Math.sin(t * 0.27 + b.phase.y) * WANDER;
    const az = (b.home.z - b.pos.z) * SPRING - b.vel.z * DAMPING + Math.sin(t * 0.23 + b.phase.z) * WANDER;
    b.vel.x += ax * dt;
    b.vel.y += ay * dt;
    b.vel.z += az * dt;
    b.vel.clampLength(0, MAX_SPEED);
    b.pos.addScaledVector(b.vel, dt);

    b.w.lerp(b.baseW, 1 - Math.exp(-dt * SPIN_RETURN));
    b.w.clampLength(0, MAX_SPIN);
    const speed = b.w.length();
    if (speed > 1e-6) {
      dq.setFromAxisAngle(axis.copy(b.w).divideScalar(speed), speed * dt);
      b.mesh.quaternion.premultiply(dq);
    }
    b.heat *= Math.exp(-dt * 1.8);
    b.mesh.position.copy(b.pos);
  }
}

/**
 * Resolve o contato entre `b` e um corpo `a` (ou um corpo cinemático, quando `a` é
 * nulo: o cometa, que empurra sem ser empurrado). Devolve o contato se houve choque.
 */
export function resolve(
  a: Body | null,
  aPos: THREE.Vector3,
  aVel: THREE.Vector3,
  aR: number,
  b: Body,
): Contact | null {
  n.subVectors(b.pos, aPos);
  const dist = n.length();
  const min = aR + b.r;
  if (dist >= min || dist < 1e-6) return null;
  n.divideScalar(dist);

  const invA = a ? a.invM : 0;
  const invB = b.invM;
  const invSum = invA + invB;

  // separa os dois na proporção das massas, para não ficarem grudados
  const overlap = min - dist;
  if (a) a.pos.addScaledVector(n, (-overlap * invA) / invSum);
  b.pos.addScaledVector(n, (overlap * invB) / invSum);

  rel.subVectors(b.vel, aVel);
  const vn = rel.dot(n);
  if (vn >= 0) return null; // já estão se afastando

  const j = (-(1 + RESTITUTION) * vn) / invSum;
  if (a) a.vel.addScaledVector(n, -j * invA);
  b.vel.addScaledVector(n, j * invB);

  // atrito: a componente tangencial vira giro, então um choque de raspão faz rodar
  tangential.copy(rel).addScaledVector(n, -vn);
  spin.crossVectors(n, tangential).multiplyScalar(SPIN_TRANSFER);
  b.w.addScaledVector(spin, (invB / invSum) / b.r);
  if (a) a.w.addScaledVector(spin, -(invA / invSum) / a.r);

  contactPoint.copy(b.pos).addScaledVector(n, -b.r);
  return { point: contactPoint.clone(), normal: n.clone(), speed: -vn, a, b };
}

export function collideAll(bodies: Body[], onContact: (c: Contact) => void) {
  for (let i = 0; i < bodies.length; i++) {
    for (let k = i + 1; k < bodies.length; k++) {
      const a = bodies[i];
      const c = resolve(a, a.pos, a.vel, a.r, bodies[k]);
      if (c) onContact(c);
    }
  }
}
