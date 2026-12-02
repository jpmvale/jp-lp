/*
 * Quanto o aparelho aguenta, para as duas cenas (hero e Enxame).
 *
 * Duas camadas:
 * - `detectTier` decide logo depois de criar o renderer, antes de montar a cena: material
 *   físico, mapa de ambiente, bloom, resolução. Usa só sinais baratos e conservadores.
 * - `Governor` mede os quadros de verdade e desce um degrau de qualidade por vez quando o
 *   aparelho não acompanha. É ele que resolve o caso que a detecção não pega.
 */

export type Tier = "high" | "low";

interface NavigatorHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** GPUs que sabidamente não dão conta de bloom e material físico em tela cheia. */
const WEAK_GPU = [
  /swiftshader|llvmpipe|softpipe|software|basic render/i, // sem GPU: tudo na CPU
  /mali-[24]\d\d|mali-t[678]\d\d|mali-g[57]1\b/i, // Android de entrada e antigos
  /adreno.{0,8}\b[2345]\d\d\b/i,
  /powervr|sgx|videocore|vivante/i,
  /intel.{0,20}hd graphics(?! [56]\d\d)|gma|ironlake|sandybridge|ivybridge|haswell/i, // Intel antiga
];

let cachedGpu: string | null = null;

/**
 * Nome da GPU, lido do contexto que a cena já criou ("Apple GPU" no iPhone diz pouco).
 * Não abre um contexto só para perguntar: numa GPU lenta, criar um contexto WebGL custa
 * de 0,3 a 1 s de página travada.
 */
export function gpuName(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  if (cachedGpu !== null) return cachedGpu;
  try {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    cachedGpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
  } catch {
    cachedGpu = "";
  }
  return cachedGpu;
}

/** Sinais que não dependem de WebGL: economia de dados, pouca memória, poucos núcleos. */
export function lowByHints(): boolean {
  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return true;
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) return true;
  return nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2;
}

/**
 * Antialias é a única escolha que precisa ser feita antes do contexto existir. No celular
 * de tela densa ele quase não aparece e custa caro numa GPU que já é a mais apertada; no
 * computador (retina ou não) fica ligado, salvo nos aparelhos que já se denunciam pelos
 * sinais.
 */
export function wantsAntialias(): boolean {
  if (lowByHints()) return false;
  return !(window.devicePixelRatio >= 2 && window.innerWidth < 700);
}

export function detectTier(gl: WebGLRenderingContext | WebGL2RenderingContext): Tier {
  if (lowByHints()) return "low";
  return WEAK_GPU.some((re) => re.test(gpuName(gl))) ? "low" : "high";
}

interface Step {
  /** Abaixo deste fps (mediana de uma janela) o degrau é aplicado. */
  below: number;
  /** Quantas janelas ruins seguidas exige. O degrau que para a animação pede mais de uma. */
  windows?: number;
  apply: () => void;
}

/**
 * Desce a qualidade em degraus quando os quadros não acompanham.
 *
 * Mede por tempo (janelas de 1 s), não por número de quadros: a 10 fps, contar 120
 * quadros lentos levaria 12 s, e o visitante já teria desistido. Usa a mediana do
 * intervalo entre quadros, não a média: um soluço isolado (a fonte chegando, a troca de
 * idioma, a coleta de lixo) não pode custar o bloom de um computador rápido. Depois de
 * cada degrau espera a cena assentar e nunca sobe de volta, para não ficar oscilando.
 *
 * Um aparelho preso a 30 Hz (iPhone em economia de energia, monitor de 30 Hz) entrega
 * quadros certinhos de 33 ms: isso é limite da tela, não falta de fôlego, e não conta.
 */
export class Governor {
  level = 0;
  private window: number[] = [];
  private elapsed = 0;
  private bad = 0;
  private settle: number;

  constructor(
    private readonly steps: Step[],
    private readonly onChange?: (level: number) => void,
    warmup = 1.2,
  ) {
    this.settle = warmup;
  }

  get exhausted() {
    return this.level >= this.steps.length;
  }

  /** Chamado a cada quadro com o intervalo real desde o anterior, em segundos. */
  sample(dt: number) {
    if (this.exhausted || dt <= 0 || dt > 0.5) return; // aba voltou do segundo plano
    if (this.settle > 0) {
      this.settle -= dt;
      return;
    }
    this.window.push(dt);
    this.elapsed += dt;
    if (this.elapsed < 1) return;

    const sorted = this.window.sort((a, b) => a - b);
    const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
    const fps = 1 / at(0.5);
    const spread = at(0.75) - at(0.25);
    this.window = [];
    this.elapsed = 0;

    const lockedAt30 = fps > 27 && fps < 33 && spread < 0.004;
    const step = this.steps[this.level];
    if (fps >= step.below || lockedAt30) {
      this.bad = 0;
      return;
    }
    if (++this.bad < (step.windows ?? 1)) return;
    step.apply();
    this.bad = 0;
    this.level++;
    this.settle = 0.6;
    this.onChange?.(this.level);
  }
}
