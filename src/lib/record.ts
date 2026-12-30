/**
 * Language-independent facts. Proper nouns, dates, stacks and addresses live
 * here so they are stated once; only prose is translated.
 * Every entry is confirmed product truth (see PRODUCT.md). Career facts — roles,
 * titles, dates, stacks — follow CARREIRA.md, which the CV and LinkedIn follow too.
 */

/** Facts about the person that more than one section states. */
export const PROFILE = {
  location: "São Luís, MA, BR",
  since: 2017,
  timezone: "UTC−3",
} as const;

export type RoleId =
  | "trafilea"
  | "alergocenter"
  | "melhorEnvio"
  | "tegra"
  | "jazida"
  | "valeFullStack"
  | "valeIntern"
  | "senac"
  | "educvr";

export interface Role {
  id: RoleId;
  rev: string;
  /**
   * Manufacturer mark, used wherever no vector exists. Only EducVR falls back
   * here now: its domain is gone, so there is nothing left to fetch.
   */
  initials: string;
  /**
   * Organisation mark, used as a CSS mask and painted with currentColor, so it
   * prints in the plate's own ink on both schemes. Null only for EducVR.
   *
   * Vale and Jazida were both written off as "publishes no vector" — wrongly.
   * The search had looked for a *file*: asset paths, the JS bundle, Wikimedia.
   * Both sites inline the logo as `<svg>` in the DOM, so no path exists to
   * return 200 and none returns 404 either; the vector is there, rendered, and
   * invisible to a search for files. Read the rendered DOM before concluding an
   * organisation publishes nothing.
   *
   * Masking flattens every path to one colour, which is safe here only because
   * neither mark uses a white shape to knock a counter out of a darker one —
   * Vale's yellow stroke sits *over* the teal V rather than cutting into it, so
   * flattened it gives the solid V of Vale's own monochrome lockup. Check that
   * before adding a mark: a knockout survives as a blob.
   */
  logo: { src: string; aspect: number } | null;
  from: string;
  to: string | null;
  company: string;
  location: string;
  tech: string[];
}

export const ROLES: Role[] = [
  {
    id: "trafilea",
    initials: "TF",
    logo: { src: "/logos/orgs/trafilea.svg", aspect: 4.3 },
    rev: "09",
    from: "2026-03",
    to: null,
    company: "Trafilea",
    location: "Montevidéu, UY (remoto)",
    tech: ["Go", "TypeScript", "gRPC", "AWS", "Terraform", "Terragrunt", "PostgreSQL", "Datadog", "Event-driven"],
  },
  {
    // Antes da Alergocenter, embora tenha começado antes: a ordem é pela data de fim,
    // a mesma que o LinkedIn mostra (CARREIRA.md).
    id: "melhorEnvio",
    initials: "LW",
    logo: { src: "/logos/orgs/lwsa.svg", aspect: 2.76 },
    rev: "08",
    from: "2024-05",
    to: "2026-03",
    company: "LWSA",
    location: "Pelotas, RS (remoto)",
    tech: ["NestJS", "Go", "Laravel", "GraphQL", "PostgreSQL", "MongoDB", "Redis", "AWS", "Event-driven"],
  },
  {
    id: "alergocenter",
    initials: "AC",
    logo: { src: "/logos/orgs/alergocenter.svg", aspect: 0.94 },
    rev: "07",
    from: "2025-09",
    to: "2026-02",
    company: "Alergocenter",
    location: "São Luís, MA (híbrido)",
    tech: ["NestJS", "React", "PostgreSQL", "Docker", "AWS"],
  },
  {
    id: "tegra",
    initials: "TG",
    logo: { src: "/logos/orgs/tegra.svg", aspect: 1.09 },
    rev: "06",
    from: "2023-05",
    to: "2024-05",
    company: "Tegra",
    location: "São Paulo, SP (remoto)",
    tech: ["NestJS", "React", "PostgreSQL", "MongoDB", "AWS", "Serverless"],
  },
  {
    id: "jazida",
    initials: "JZ",
    logo: { src: "/logos/orgs/jazida.svg", aspect: 0.94 },
    rev: "05",
    from: "2021-05",
    to: "2023-05",
    company: "Jazida",
    location: "Brasília, DF (remoto)",
    tech: ["Node.js", "Python", "Go", "SQL Server", "Azure", "NLP", "Web scraping"],
  },
  {
    id: "valeFullStack",
    initials: "VS",
    logo: { src: "/logos/orgs/vale.svg", aspect: 1.96 },
    rev: "04",
    from: "2020-01",
    to: "2021-05",
    company: "Vale S/A",
    location: "São Luís, MA (presencial)",
    tech: ["Node.js", "React", "C#", ".NET", "Python", "Pandas", "Power BI", "SQL Server"],
  },
  {
    id: "valeIntern",
    initials: "VS",
    logo: { src: "/logos/orgs/vale.svg", aspect: 1.96 },
    rev: "03",
    from: "2019-01",
    to: "2020-01",
    company: "Vale S/A",
    location: "São Luís, MA (presencial)",
    tech: ["C#", ".NET Framework", "JavaScript", "jQuery", "Python", "SQL Server"],
  },
  {
    id: "senac",
    initials: "SN",
    logo: { src: "/logos/orgs/senac.svg", aspect: 1.71 },
    rev: "02",
    from: "2018-04",
    to: "2019-01",
    company: "Senac Maranhão",
    location: "São Luís, MA (presencial)",
    tech: ["Unity", "C#", "Blender"],
  },
  {
    id: "educvr",
    initials: "EV",
    logo: null,
    rev: "01",
    from: "2017-03",
    to: "2018-11",
    company: "EducVR",
    location: "São Luís, MA (híbrido)",
    tech: ["Unity", "C#", "Blender", "Google Cardboard", "VR"],
  },
];

export type ProjectId =
  | "coda"
  | "impDaw"
  | "veiculos"
  | "imoveis"
  | "financas"
  | "kindred"
  | "steamMetrics"
  | "tiro"
  | "brasa"
  | "assassino"
  | "fdp"
  | "domino"
  | "omiBomba"
  | "fronteiras"
  | "blefe"
  | "piano"
  | "gas"
  | "karaoke"
  | "aiReport"
  | "aquarismo"
  | "impCifras"
  | "guiaImovel"
  | "sucata"
  | "tabuleiroDoCaos"
  | "camaleao"
  | "tokens"
  | "fitness"
  | "mangas";

export type ProjectCategory = "product" | "game";

/** Short silent loop of the real app, shown on the card's cover. See DESIGN.md, "Vídeos". */
export interface ProjectVideo {
  /** Path without extension: `.webm` (AV1), `.mp4` (H.264) and `.webp` (first frame). */
  src: string;
  /** Second at which each scene starts; the captions follow the same order. */
  cues: number[];
  /** Second at which the closing brand card takes over, with no caption. */
  end: number;
}

export interface Project {
  id: ProjectId;
  /** Drives the filter on the projects section. */
  category: ProjectCategory;
  /** Main colour of the product's own logo; tints the card's cover. */
  color: string;
  name: string;
  /** The product's own favicon, copied from its repository. */
  logo: string;
  stack: string[];
  /** Public repository, or null when the source is private. */
  repo: string | null;
  /** Live production URL. Null until a real one is confirmed — never invent one. */
  url: string | null;
  /** Cards without one keep the logo on the cover. */
  video?: ProjectVideo;
  /** In production but for the owner alone, so there is no link: the cover says "private". */
  private?: boolean;
}

/**
 * Ordered by importance, as ranked by the owner (2026-11-02): the grid shows them
 * in this order, so the first card is always the headline product. The two added
 * on 2026-12-04 sit next to their siblings, by the owner's choice: steam-metrics
 * closes the products block, fronteiras follows the other room games. On 2026-12-06
 * the owner put the newest ones up front, each at the head of its group: imp-daw
 * right after coda, tiro opening the games; blefe joins its room-game siblings.
 * brasa and assassino (2026-12-07) follow tiro, the game whose base they share.
 * On 2026-12-11 financas took expense-analyzer's place: it replaces it completely,
 * and expense-analyzer was shut down.
 * On 2026-12-29 the owner added everything else in production: the open products close
 * the products block, the new games follow assassino, and the private ones (financas
 * included) moved to the end of the list, where their copy says they are private.
 * On 2026-12-30 the owner chose seven products to get a video and asked for more
 * visibility for aquarismo: they lead the list in the order they were named. ai-report
 * then moved ahead of guia-imovel, which keeps the two yellow covers from touching.
 * Later that day he asked for a video on every other project; the order did not change.
 */
export const PROJECTS: Project[] = [
  {
    id: "coda",
    category: "product",
    color: "#C96F4A",
    name: "coda",
    logo: "/logos/coda.svg",
    stack: ["TypeScript", "NestJS", "Next.js", "Worker", "Docker", "Grafana Alloy", "MusicBrainz"],
    repo: null,
    url: "https://coda.imp-software.cloud",
    video: { src: "/videos/coda", cues: [0, 2.66, 7.07], end: 9.23 },
  },
  {
    // A desktop DAW, so it is the one product that does not run on the VPS: the link
    // opens Imp LITE, its browser version on GitHub Pages, and the full app ships
    // as releases on the repository.
    id: "impDaw",
    category: "product",
    // The app's theme has two accents, orange and blue. Orange would sit beside
    // coda's and aquarismo's on the first page.
    color: "#4FC3F7",
    name: "imp-daw",
    // The app icon (resources/icon.png, drawn by resources/make_icon.py) redrawn as SVG
    // from the same geometry, cropped to the squircle and without the drop shadow.
    logo: "/logos/imp-daw.svg",
    stack: ["C++20", "JUCE", "Tracktion Engine", "CMake", "TypeScript", "Vite", "Web Audio", "GitHub Actions"],
    repo: "https://github.com/jpmvale/imp-daw",
    url: "https://jpmvale.github.io/imp-daw/",
    video: { src: "/videos/imp-daw", cues: [0, 3.16, 5.73], end: 8.19 },
  },
  {
    id: "aquarismo",
    category: "product",
    color: "#FF8A4C",
    name: "aquarismo",
    logo: "/logos/aquarismo.svg",
    stack: ["JavaScript", "Three.js", "Vite", "Vitest"],
    repo: null,
    url: "https://aquarismo.imp-software.cloud",
    video: { src: "/videos/aquarismo", cues: [0, 2.86, 5.77, 9.03], end: 12.69 },
  },
  {
    id: "kindred",
    category: "product",
    color: "#6366F1",
    name: "kindred",
    logo: "/logos/kindred.svg",
    stack: ["TypeScript", "NestJS", "Prisma", "PostgreSQL", "React", "Vite"],
    repo: "https://github.com/jpmvale/kindred",
    url: "https://kindred.imp-software.cloud",
    video: { src: "/videos/kindred", cues: [0, 4.36, 6.82], end: 9.08 },
  },
  {
    id: "veiculos",
    category: "product",
    color: "#C2410C",
    name: "veiculos",
    logo: "/logos/veiculos.svg",
    stack: ["TypeScript", "NestJS", "Next.js", "BullMQ", "Redis", "PostgreSQL", "Drizzle"],
    repo: null,
    url: "https://veiculos.imp-software.cloud",
    video: { src: "/videos/veiculos", cues: [0, 2.86, 6.12], end: 9.08 },
  },
  {
    id: "imoveis",
    category: "product",
    color: "#059669",
    name: "imoveis",
    logo: "/logos/imoveis.svg",
    stack: ["TypeScript", "NestJS", "Next.js", "PostgreSQL", "Drizzle", "Tailwind"],
    repo: null,
    url: "https://imoveis.imp-software.cloud",
    video: { src: "/videos/imoveis", cues: [0, 2.66, 5.92], end: 8.68 },
  },
  {
    id: "karaoke",
    category: "product",
    color: "#FF3D7F",
    name: "karaoke",
    logo: "/logos/karaoke.svg",
    stack: ["TypeScript", "Hono", "React", "Vite", "SQLite", "Python", "RoFormer", "Demucs"],
    repo: "https://github.com/jpmvale/karaoke",
    url: "https://karaoke.imp-software.cloud",
    video: { src: "/videos/karaoke", cues: [0, 3.16, 6.02], end: 8.48 },
  },
  {
    id: "steamMetrics",
    category: "product",
    color: "#C4EE3A",
    name: "steam-metrics",
    logo: "/logos/steam-metrics.svg",
    stack: ["TypeScript", "NestJS", "Next.js", "BullMQ", "Redis", "PostgreSQL", "Drizzle", "Recharts"],
    repo: null,
    url: "https://steam-metrics.imp-software.cloud",
    video: { src: "/videos/steam-metrics", cues: [0, 2.86, 5.62], end: 8.58 },
  },
  {
    id: "aiReport",
    category: "product",
    color: "#3F9BD8",
    name: "ai-report",
    logo: "/logos/ai-report.svg",
    stack: ["Go", "SQLite", "htmx", "ECharts", "Docker"],
    repo: null,
    url: "https://ai-report.imp-software.cloud",
    video: { src: "/videos/ai-report", cues: [0, 2.75, 5.81], end: 8.57 },
  },
  {
    id: "guiaImovel",
    category: "product",
    color: "#F2C14E",
    name: "guia-imovel",
    logo: "/logos/guia-imovel.svg",
    stack: ["TypeScript", "React", "Vite", "Recharts", "Markdown"],
    repo: null,
    url: "https://guia-imovel.imp-software.cloud",
    video: { src: "/videos/guia-imovel", cues: [0, 4.26, 6.92], end: 9.38 },
  },
  {
    id: "impCifras",
    category: "product",
    color: "#F2C14E",
    name: "imp-cifras",
    logo: "/logos/imp-cifras.svg",
    stack: ["TypeScript", "Hono", "React", "Vite", "SQLite", "Web Audio", "alphaTab"],
    repo: null,
    url: "https://imp-cifras.imp-software.cloud",
    video: { src: "/videos/imp-cifras", cues: [0, 4.06, 7.42], end: 11.58 },
  },
  {
    id: "tiro",
    category: "game",
    // The logo is an orange crosshair, but the game is Orange × Blue, and at the head
    // of the games filter orange would sit beside fdp's amber, with omi-bomba's red on
    // the same page.
    color: "#4CC3FF",
    name: "tiro",
    logo: "/logos/tiro.svg",
    stack: ["JavaScript", "Node.js", "WebSocket", "Three.js", "Web Audio", "SQLite", "Docker"],
    repo: null,
    url: "https://tiro.imp-software.cloud",
    video: { src: "/videos/tiro", cues: [0, 3.26, 6.02], end: 8.68 },
  },
  {
    id: "brasa",
    category: "game",
    color: "#E2582A",
    name: "brasa",
    logo: "/logos/brasa.svg",
    stack: ["JavaScript", "Node.js", "WebSocket", "Three.js", "Web Audio", "Docker"],
    repo: null,
    url: "https://brasa.imp-software.cloud",
    video: { src: "/videos/brasa", cues: [0, 2.86, 5.92], end: 9.28 },
  },
  {
    id: "assassino",
    category: "game",
    // The logo is a red knife, but the game paints its three roles: innocents green,
    // police blue, murderers red. Red would sit beside brasa's flame and blue beside
    // tiro, so the cover takes the innocents' green.
    color: "#7FD17F",
    name: "assassino",
    logo: "/logos/assassino.svg",
    stack: ["JavaScript", "Node.js", "WebSocket", "Three.js", "WebRTC", "Web Audio", "Docker"],
    repo: null,
    url: "https://assassino.imp-software.cloud",
    video: { src: "/videos/assassino", cues: [0, 3.06, 6.12], end: 9.38 },
  },
  {
    id: "sucata",
    category: "game",
    color: "#FF6A2B",
    name: "sucata",
    logo: "/logos/sucata.svg",
    stack: ["TypeScript", "Hono", "WebSocket", "React", "Vite", "Zod"],
    repo: "https://github.com/jpmvale/sucata",
    url: "https://sucata.imp-software.cloud",
    video: { src: "/videos/sucata", cues: [0, 2.76, 5.52], end: 8.38 },
  },
  {
    // The game ships only an inline favicon; this logo is the one the games library uses.
    id: "tabuleiroDoCaos",
    category: "game",
    color: "#A78BFA",
    name: "tabuleiro-do-caos",
    logo: "/logos/tabuleiro-do-caos.svg",
    stack: ["JavaScript", "Node.js", "WebSocket", "Canvas 2D", "Web Audio", "Docker"],
    repo: "https://github.com/jpmvale/tabuleiro-do-caos",
    url: "https://tabuleiro-do-caos.imp-software.cloud",
    video: { src: "/videos/tabuleiro-do-caos", cues: [0, 3.26, 6.92], end: 10.58 },
  },
  {
    id: "camaleao",
    category: "game",
    color: "#3CC48A",
    name: "camaleao",
    logo: "/logos/camaleao.svg",
    stack: ["TypeScript", "Express", "WebSocket", "Three.js", "Vite", "PostgreSQL"],
    repo: null,
    url: "https://camaleao.imp-software.cloud",
    video: { src: "/videos/camaleao", cues: [0, 3.46, 6.32], end: 9.78 },
  },
  {
    id: "fdp",
    category: "game",
    color: "#E0A33A",
    name: "fdp",
    logo: "/logos/fdp.svg",
    stack: ["TypeScript", "Node.js", "WebSocket", "React", "Vite", "Redis", "PostgreSQL"],
    repo: "https://github.com/jpmvale/fdp",
    url: "https://fdp.imp-software.cloud",
    video: { src: "/videos/fdp", cues: [0, 3.46, 6.72], end: 9.78 },
  },
  {
    id: "domino",
    category: "game",
    color: "#9184D9",
    name: "domino",
    logo: "/logos/domino.svg",
    stack: ["TypeScript", "Hono", "WebSocket", "React", "Vite", "Redis"],
    repo: "https://github.com/jpmvale/domino",
    url: "https://domino.imp-software.cloud",
    video: { src: "/videos/domino", cues: [0, 3.26, 6.32], end: 9.58 },
  },
  {
    id: "omiBomba",
    category: "game",
    color: "#E2574C",
    name: "omi-bomba",
    logo: "/logos/omi-bomba.svg",
    stack: ["TypeScript", "Node.js", "WebSocket", "React", "Vite", "Redis"],
    repo: "https://github.com/jpmvale/omi-bomba",
    url: "https://omi-bomba.imp-software.cloud",
    video: { src: "/videos/omi-bomba", cues: [0, 3.36, 6.42], end: 9.48 },
  },
  {
    // The repository and the subdomain say `guerra`; the game calls itself Fronteiras,
    // and that is the name a visitor meets on arrival.
    id: "fronteiras",
    category: "game",
    // The logo splits its map three ways (blue, red, yellow). Red would sit beside
    // omi-bomba's and blue on the same page as gas and piano; yellow only meets fdp's
    // amber, and only under the games filter.
    color: "#D9B42B",
    name: "fronteiras",
    logo: "/logos/fronteiras.svg",
    stack: ["TypeScript", "Hono", "WebSocket", "React", "Vite", "Redis", "SVG"],
    repo: null,
    url: "https://guerra.imp-software.cloud",
    video: { src: "/videos/fronteiras", cues: [0, 3.06, 6.12], end: 8.98 },
  },
  {
    id: "blefe",
    category: "game",
    // The same amber as fdp: both use the Nocturne design system. They never share a
    // page, under any filter.
    color: "#E0A33A",
    name: "blefe",
    logo: "/logos/blefe.svg",
    stack: ["TypeScript", "Hono", "WebSocket", "React", "Vite", "Redis", "Zod"],
    repo: "https://github.com/jpmvale/blefe",
    url: "https://blefe.imp-software.cloud",
    video: { src: "/videos/blefe", cues: [0, 2.76, 5.82], end: 8.88 },
  },
  {
    id: "piano",
    category: "game",
    color: "#5BB7E5",
    name: "piano",
    logo: "/logos/piano.svg",
    stack: ["TypeScript", "Vite", "Canvas 2D", "Web MIDI", "Python", "Transkun"],
    repo: "https://github.com/jpmvale/piano",
    url: "https://piano.imp-software.cloud",
    video: { src: "/videos/piano", cues: [0, 4.06], end: 7.72 },
  },
  {
    id: "gas",
    category: "product",
    color: "#4F86F0",
    name: "gas-individualizado",
    logo: "/logos/gas.svg",
    stack: ["TypeScript", "NestJS", "Next.js", "BullMQ", "PostgreSQL", "Drizzle"],
    repo: "https://github.com/jpmvale/gas-individualizado",
    url: "https://gas.imp-software.cloud",
    video: { src: "/videos/gas", cues: [0, 4.16, 7.22], end: 9.68 },
  },
  {
    id: "financas",
    category: "product",
    color: "#F2C14E",
    name: "financas",
    logo: "/logos/financas.svg",
    stack: ["TypeScript", "NestJS", "Next.js", "BullMQ", "PostgreSQL", "Drizzle", "Pluggy", "Open Finance"],
    repo: null,
    // In production, but for the owner alone, behind a password and a login: a link
    // would only open a sign-in prompt, so the card has none and its copy says why.
    url: null,
    video: { src: "/videos/financas", cues: [0, 3.02, 6.08], end: 9.54 },
    private: true,
  },
  {
    // The logo is white bars on graphite: a cool grey keeps the cover from washing out.
    id: "tokens",
    category: "product",
    color: "#AEB8C8",
    name: "tokens",
    logo: "/logos/tokens.svg",
    stack: ["TypeScript", "NestJS", "Next.js", "PostgreSQL", "Drizzle", "Go", "OpenTelemetry", "Recharts"],
    repo: null,
    url: null,
    video: { src: "/videos/tokens", cues: [0, 2.66, 6.12], end: 8.58 },
    private: true,
  },
  {
    id: "fitness",
    category: "product",
    color: "#F47230",
    name: "fitness",
    logo: "/logos/fitness.svg",
    stack: ["JavaScript", "Node.js", "HTML/CSS", "Garmin API", "Open-Meteo", "Docker"],
    repo: null,
    url: null,
    video: { src: "/videos/fitness", cues: [0, 2.71, 5.17], end: 8.43 },
    private: true,
  },
  {
    id: "mangas",
    category: "product",
    color: "#8B95FF",
    name: "mangas",
    logo: "/logos/mangas.svg",
    stack: ["TypeScript", "Hono", "React", "Vite", "SQLite", "sharp", "PWA"],
    repo: null,
    url: null,
    video: { src: "/videos/mangas", cues: [0, 2.46, 5.82], end: 8.98 },
    private: true,
  },
];

/** The library that gathers the browser games; a link in the section, not a card. */
export const GAMES_LIBRARY = "https://jogos.imp-software.cloud";

/** Products per page in the section; the first page is the owner's top five. */

export type CharacteristicId =
  | "backend"
  | "frontend"
  | "data"
  | "infra"
  | "agents"
  | "architecture"
  | "extraction";

export const CHARACTERISTICS: { id: CharacteristicId; symbol: string; values: string[] }[] = [
  {
    id: "backend",
    symbol: "BE",
    values: ["Node.js", "NestJS", "Go", "Python", "PHP/Laravel", "C#/.NET", "gRPC", "GraphQL"],
  },
  {
    id: "frontend",
    symbol: "FE",
    values: ["React", "Next.js", "Vue.js", "React Native", "Tailwind", "TypeScript"],
  },
  {
    id: "data",
    symbol: "DB",
    values: ["PostgreSQL", "MongoDB", "Redis", "MySQL", "SQL Server", "Elasticsearch"],
  },
  {
    id: "infra",
    symbol: "OPS",
    values: ["AWS", "Terraform", "Terragrunt", "GitHub Actions", "Docker", "Datadog", "Azure", "GCP", "Kafka"],
  },
  {
    id: "agents",
    symbol: "AI",
    values: ["MCP", "Tool calling", "RAG", "Evals", "OpenAI", "Claude", "Gemini"],
  },
  {
    id: "architecture",
    symbol: "ARCH",
    values: [
      "Event-driven",
      "Microservices",
      "Modular monolith",
      "Serverless",
      "Observability",
    ],
  },
  {
    id: "extraction",
    symbol: "ETL",
    values: ["Crawlers", "Web scraping", "Pandas", "Pipelines"],
  },
];

export type ChannelId = "email" | "whatsapp" | "linkedin" | "github" | "cv";

export const CHANNELS: { id: ChannelId; code: string; value: string; href: string }[] = [
  {
    id: "email",
    code: "EML",
    value: "jpmvale@gmail.com",
    href: "mailto:jpmvale@gmail.com",
  },
  {
    id: "whatsapp",
    code: "WPP",
    value: "+55 98 99245-1236",
    href: "https://wa.me/5598992451236",
  },
  {
    id: "linkedin",
    code: "LKD",
    value: "/in/joao-pedro-vale",
    href: "https://www.linkedin.com/in/joao-pedro-vale/",
  },
  {
    id: "github",
    code: "GHB",
    value: "/jpmvale",
    href: "https://github.com/jpmvale",
  },
  {
    id: "cv",
    code: "PDF",
    value: "cv.pdf",
    href: "/cv.pdf",
  },
];

/** Page sections, in reading order. The nav numbers them from this list. */
export const SECTIONS = ["sobre", "agentes", "projetos", "stack", "trajetoria", "contato"] as const;

export type SectionId = (typeof SECTIONS)[number];
