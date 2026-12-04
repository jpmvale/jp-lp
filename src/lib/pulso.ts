/*
 * Métricas de acesso: o Umami da VPS (pulso.imp-software.cloud, configurado no vps-infra).
 *
 * Sem cookie e sem dado pessoal: o Umami conta visitante único por um hash diário de IP,
 * navegador e site, que ele não guarda. Por isso não há banner de consentimento.
 *
 * O script e a coleta têm nomes neutros (`/p.js`, `/api/p`) porque `script.js` e `/api/send`
 * estão nas listas dos bloqueadores. Se mudarem lá, mudam aqui.
 *
 * As variáveis de ambiente só existem para testar contra outro Umami (um túnel até a VPS,
 * por exemplo). Em produção valem os padrões abaixo.
 */
export const PULSO_HOST = process.env.NEXT_PUBLIC_PULSO_HOST ?? "https://pulso.imp-software.cloud";
export const PULSO_SCRIPT = `${PULSO_HOST}/p.js`;
export const PULSO_WEBSITE = "0f0c31be-fe3a-4f80-a928-10f6dcc11800";
/**
 * Só conta visita destes domínios: o `next dev` e as prévias da Vercel ficam de fora. Os dois
 * porque a Vercel serve o site nos dois, sem redirecionar o www.
 */
export const PULSO_DOMAINS = process.env.NEXT_PUBLIC_PULSO_DOMAINS ?? "jp-vale.dev,www.jp-vale.dev";

type Props = Record<string, string>;

declare global {
  interface Window {
    umami?: { track: (name: string, data?: Props) => void };
  }
}

/**
 * Atributos que fazem o script do Umami registrar o clique sozinho (ele escuta o documento):
 * `<a {...evento("contato", { canal: "linkedin" })}>`. Nada a fazer no onClick, e um link
 * que abre na mesma aba espera o envio antes de navegar.
 */
export function evento(name: string, props: Props = {}) {
  const attrs: Record<string, string> = { "data-umami-event": name };
  for (const [k, v] of Object.entries(props)) attrs[`data-umami-event-${k}`] = v;
  return attrs;
}

/** Para o que não é clique (a seção que entrou na tela). Sem script carregado, não faz nada. */
export function registrar(name: string, props?: Props) {
  window.umami?.track(name, props);
}
