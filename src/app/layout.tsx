import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/contexts/LanguageContext";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
});

const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian-mono",
  // a largura variável deixa os rótulos do Enxame condensarem quando falta espaço
  axes: ["wdth"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0a0c10",
  colorScheme: "dark",
  viewportFit: "cover",
};

const description =
  "Engenheiro e arquiteto de software: sistemas distribuídos, arquitetura orientada a eventos, agentes de IA em produção e produtos e jogos próprios no ar.";

export const metadata: Metadata = {
  title: "João Pedro Vale | Engenheiro de Software",
  description,
  keywords: [
    "engenheiro de software",
    "arquiteto de software",
    "engenharia de agentes",
    "agentes de IA",
    "MCP",
    "arquitetura orientada a eventos",
    "node",
    "golang",
  ],
  authors: [{ name: "João Pedro Vale" }],
  creator: "João Pedro Vale",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/favicon-32.png",
    // O iOS não aceita SVG como ícone da tela inicial.
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "João Pedro Vale | Engenheiro de Software",
    description,
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "João Pedro Vale | Engenheiro de Software",
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // As variáveis das fontes ficam no <html>: o :root de globals.css monta --display e
    // --mono a partir delas, e um var() só enxerga o que está no próprio elemento ou acima.
    <html lang="pt-BR" className={`${archivo.variable} ${martianMono.variable}`}>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
