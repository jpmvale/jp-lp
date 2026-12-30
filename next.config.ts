import type { NextConfig } from "next";
import { PULSO_HOST } from "./src/lib/pulso";

/*
 * Cabeçalhos de segurança. Os mesmos que o Caddy da VPS põe nos outros projetos
 * (vps-infra/caddy/Caddyfile, bloco `seguranca`), mais uma CSP.
 *
 * A CSP aceita 'unsafe-inline' em script-src, ao contrário do guia da VPS (§4.4). Lá a regra
 * é nonce por requisição, o que obriga a página a ser renderizada a cada visita. Aqui a página
 * é estática e sai do cache da Vercel: um nonce acabaria com isso e pioraria o tempo de
 * resposta, sem ganho real, porque o site não tem entrada de usuário, sessão, cookie nem
 * formulário. O resto da política continua fechado: nada de origem externa, de eval, de
 * <object>, de <base> trocado ou de o site ser embutido em iframe.
 *
 * A única origem de fora é o Umami da VPS (src/lib/pulso.ts): o script vem de lá e a
 * coleta vai para lá, daí ele em script-src e connect-src.
 *
 * Em desenvolvimento o Next precisa de eval e de websocket para o recarregamento, então a
 * CSP só vale no build de produção.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${PULSO_HOST}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${PULSO_HOST}`,
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), usb=(), payment=(), serial=(), bluetooth=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: csp }] : []),
];

const nextConfig: NextConfig = {
  // Não anunciar o framework em toda resposta (o scanner começa pela lista de CVE dele).
  poweredByHeader: false,
  // Nenhuma imagem passa pelo otimizador (os logos são SVG com `unoptimized`). Desligado, o
  // endpoint /_next/image deixa de existir, e com ele a classe de falhas que já deu RCE.
  images: { unoptimized: true },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Sem isto, cada volta do mouse a um card revalidaria o vídeo no servidor.
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  // Um endereço só: o www servia o mesmo site com 200, o que divide a reputação nos buscadores
  // e as contas nas métricas. 308 permanente, mantendo caminho e query. Na Vercel isto vira
  // regra de roteamento na borda, sem executar função.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.jp-vale.dev" }],
        destination: "https://jp-vale.dev/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
