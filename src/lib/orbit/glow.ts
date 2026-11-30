import * as THREE from "three";

/**
 * Textura de brilho radial, desenhada uma vez num canvas: o halo do cometa, os
 * clarões de impacto e o núcleo das faíscas usam a mesma.
 */
export function createGlowTexture(size = 128) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,255,255,0.55)");
  g.addColorStop(0.45, "rgba(255,255,255,0.14)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Cor em HDR (componentes acima de 1): é o que o bloom reconhece como fonte de luz. */
export const hdr = (hex: number, intensity: number) => new THREE.Color(hex).multiplyScalar(intensity);
