"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type {
  CharacteristicId,
  ChannelId,
  ProjectCategory,
  ProjectId,
  RoleId,
  SectionId,
} from "@/lib/record";

export type Language = "pt" | "en" | "es";

export const LANGUAGES: { code: Language; label: string; htmlLang: string }[] = [
  { code: "pt", label: "PT", htmlLang: "pt-BR" },
  { code: "en", label: "EN", htmlLang: "en" },
  { code: "es", label: "ES", htmlLang: "es" },
];

interface RoleCopy {
  title: string;
  summary: string;
}

/** Every string the page prints. Facts that do not translate live in record.ts. */
export interface Dict {
  nav: {
    label: string;
    skip: string;
    languageLabel: string;
    menu: string;
    close: string;
    sections: Record<SectionId, string>;
  };
  hero: {
    kicker: string;
    experience: string;
    contact: string;
    downloadCv: string;
    seeProjects: string;
  };
  s1: {
    body: string[];
    features: string[];
  };
  s2: {
    headline: string;
    lead: string[];
    diagramLabel: string;
    blocks: {
      input: string;
      orchestrator: string;
      model: string;
      tools: string;
      systems: string;
      guardrails: string;
      evals: string;
      observability: string;
      output: string;
    };
  };
  sProjects: {
    headline: string;
    lead: string;
    /** Texto para leitores de tela: o card abre o produto em outra aba. */
    newTab: string;
    filterLabel: string;
    filters: { all: string; product: string; game: string };
    category: Record<ProjectCategory, string>;
    howItWorks: string;
    live: string;
    private: string;
    source: string;
    privateSource: string;
    /** Convite para a biblioteca dos jogos, ao lado do filtro. */
    library: { text: string; link: string };
    pager: { label: string; prev: string; next: string; page: string; of: string };
    /** `captions`: uma legenda por cena do vídeo, na ordem de `Project.video.cues`. */
    projects: Record<ProjectId, { summary: string; note: string; captions?: string[] }>;
    video: { play: string; pause: string };
  };
  s3: {
    headline: string;
    lead: string;
    rows: Record<CharacteristicId, string>;
    languagesRow: string;
    languagesValue: string[];
  };
  s4: {
    headline: string;
    lead: string;
    present: string;
    roles: Record<RoleId, RoleCopy>;
  };
  s5: {
    headline: string;
    lead: string;
    channels: Record<ChannelId, string>;
    availabilityNote: string;
    copy: string;
    copied: string;
    copyFallback: string;
  };
  footer: {
    madeBy: string;
    top: string;
  };
}

const pt: Dict = {
  nav: {
    label: "Navegação principal",
    skip: "Ir para o conteúdo",
    languageLabel: "Idioma",
    menu: "menu",
    close: "fechar",
    sections: {
      sobre: "sobre",
      agentes: "agentes",
      projetos: "projetos",
      stack: "stack",
      trajetoria: "trajetória",
      contato: "contato",
    },
  },
  hero: {
    kicker: "Engenheiro e arquiteto de software",
    experience: "anos de experiência",
    contact: "Falar comigo",
    downloadCv: "Baixar CV",
    seeProjects: "Ver projetos",
  },
  s1: {
    body: [
      "Construo software profissionalmente desde 2017. Hoje sou engenheiro de software sênior na Trafilea, um grupo internacional de e-commerce dono de marcas como a Shapermint. Lá trabalho na infraestrutura e no core do Trafiflow, uma plataforma SaaS multi-tenant de e-commerce: infraestrutura isolada provisionada automaticamente para cada loja e microsserviços em Go e TypeScript sobre AWS e Terraform.",
      "Meu foco é back end e arquitetura: sistemas distribuídos e orientados a eventos, infraestrutura como código e a parte menos visível de manter tudo estável em produção. Na LWSA, cuidei do motor de rastreio da Melhor Envio, com mais de 25 milhões de atualizações por mês e integrações com 8 transportadoras.",
      "Comecei com realidade virtual e jogos e, desde então, passei por software house, consultoria, um produto de dados públicos de mineração e o setor ferroviário da Vale. Sou formado em Engenharia da Computação pela UEMA e cursei parte do mestrado em Informática da PUC-Rio, com foco em machine learning.",
    ],
    features: [
      "Arquitetura orientada a eventos em escala de dezenas de milhões de eventos por mês",
      "Agentes de IA em produção: MCP, tool calling e orquestração",
      "Back end em Node.js/NestJS, Go, Python, PHP e C#",
      "Coleta e extração de dados de fontes públicas em larga escala",
      "Nove posições em oito organizações desde 2017",
      "Português nativo, inglês avançado, espanhol intermediário",
    ],
  },
  s2: {
    headline: "Agentes de IA em produção",
    lead: [
      "Uma parte crescente do meu trabalho é engenharia de agentes: sistemas em que o modelo decide o próximo passo e a engenharia garante que um erro dele não derrube nada. Construo e opero agentes em produção no trabalho, em projetos próprios e de clientes.",
      "O diagrama abaixo mostra como eu monto um agente. O que o sustenta é a camada de ferramentas, o ciclo de avaliação e a observabilidade, a mesma disciplina de manter uma integração crítica funcionando.",
    ],
    diagramLabel: "Fluxo de um agente em produção",
    blocks: {
      input: "Intenção",
      orchestrator: "Orquestrador",
      model: "Modelo",
      tools: "Ferramentas · MCP",
      systems: "Sistemas",
      guardrails: "Guardrails",
      evals: "Avaliação",
      observability: "Observabilidade",
      output: "Resultado",
    },
  },
  sProjects: {
    headline: "Produtos que eu mantenho no ar",
    lead: "Projetei, construí e opero cada um deles sozinho, do modelo de domínio ao deploy. Todos estão no ar e seguem em desenvolvimento. Quase todos são abertos a qualquer pessoa; os últimos da lista são privados, feitos para o meu uso, e por isso não têm link.",
    newTab: "abre em nova aba",
    filterLabel: "Filtrar projetos",
    filters: { all: "Todos", product: "Produtos", game: "Jogos" },
    category: { product: "Produto", game: "Jogo" },
    howItWorks: "como funciona",
    live: "no ar",
    private: "privado",
    source: "código",
    privateSource: "código fechado",
    library: { text: "Só quer jogar?", link: "Biblioteca de jogos" },
    pager: { label: "Páginas de projetos", prev: "Anterior", next: "Próxima", page: "Página", of: "de" },
    video: { play: "Tocar o vídeo de", pause: "Pausar o vídeo de" },
    projects: {
      coda: {
        summary:
          "Rede social de avaliação de mídias, um Letterboxd da música. Notas de 0,0 a 10,0, resenhas e o histórico de como a sua opinião sobre uma obra muda com o tempo, num feed do que quem você segue está avaliando.",
        note: "API e worker em NestJS compartilhando os mesmos módulos de domínio, front em Next.js. O catálogo é canônico e cresce guiado por interesse real: importa discografias da MusicBrainz sob demanda e enriquece com capas e biografias. Métricas e logs em Grafana Alloy.",
        captions: [
          "Dê nota de 0,0 a 10,0 ao que você ouve",
          "Mudou de ideia? O histórico guarda",
          "O ranking de quem ouve com você",
        ],
      },
      impDaw: {
        summary:
          "DAW de código aberto para macOS, Windows e Linux, com o essencial do FL Studio e do Ableton num app gratuito: piano roll, step sequencer, sintetizadores, efeitos, plugins VST3 e AU, gravação e exportação. Uma versão leve roda no navegador e abre os mesmos projetos.",
        note: "Feito em C++ sobre o JUCE e o Tracktion Engine. Os instrumentos e os kits de bateria são gerados pelo próprio app, sem amostras de terceiros, e os testes renderizam áudio de verdade e conferem o resultado. A cada push, o CI compila os três sistemas e publica a versão web, em TypeScript sobre Web Audio, no GitHub Pages.",
        captions: [
          "Um estúdio inteiro, aberto no navegador",
          "Monte a batida passo a passo",
          "Escolha um estilo e saia tocando",
        ],
      },
      kindred: {
        summary:
          "Cadastro de pessoas e dos vínculos entre elas. A partir de uma pessoa central, calcula sozinho o grau de parentesco de todo mundo (avó, tio, primo em 2º grau), desenha a árvore genealógica navegável e reúne os aniversários num calendário.",
        note: "O cálculo de parentesco é o coração do domínio e roda sobre um grafo de vínculos em PostgreSQL. Monorepo com o schema e o contrato da API isolados em pacotes compartilhados entre a API e o front.",
        captions: [
          "A família inteira numa árvore só",
          "O parentesco de cada um, calculado sozinho",
          "Nenhum aniversário esquecido",
        ],
      },
      steamMetrics: {
        summary:
          "Analytics dos jogos da Steam além do que a loja mostra: satisfação por horas jogadas e por idioma, funil de abandono pelas conquistas, impacto de cada patch em jogadores e reviews, e rankings com histórico, dos em alta aos mais vendidos no Brasil.",
        note: "Só APIs públicas da Steam, coletadas sob demanda: a página responde sempre do banco, e um worker em BullMQ atualiza cada fonte quando ela vence, por um cliente único que respeita o limite da loja e a cota das chaves. De hora em hora, uma amostra de jogadores forma a série histórica que a própria Steam não guarda.",
        captions: [
          "O que a Steam está jogando agora",
          "Quem gosta depois de 50 horas?",
          "O que vende em cada país",
        ],
      },
      financas: {
        summary:
          "Painel de finanças pessoais que junta num lugar só o patrimônio e o fluxo de caixa de Itaú, Nubank e Bradesco: saldos, extratos, faturas de cartão e investimentos, consolidados em reais. É privado, de uso pessoal: os bancos chegam pelo Open Finance e o painel fica atrás de login.",
        note: "Os bancos entram pelo Open Finance, via Pluggy, só para leitura: nenhum adaptador move dinheiro. Extratos OFX e CSV cobrem o histórico antigo e os dias em que a conexão falha. O núcleo guarda dinheiro em inteiros na menor unidade da moeda, reconhece a mesma transação vinda de fontes diferentes e concilia as transferências entre contas; um worker em BullMQ sincroniza, busca a PTAX e fotografa os saldos todo dia.",
        captions: [
          "Tudo num saldo só (dados de exemplo)",
          "O mês, gasto a gasto (dados de exemplo)",
          "E quanto rende o resto (dados de exemplo)",
        ],
      },
      veiculos: {
        summary:
          "Dados de carros do mercado de massa brasileiro num lugar só: preço FIPE e sua variação, consumo do PBEV/Inmetro e ficha técnica, cruzados em métricas como autonomia por tanque, custo por km e quais modelos seguram valor gastando pouco.",
        note: "Um worker em BullMQ coleta a FIPE todo dia e o PBEV toda semana, com 36 meses de histórico. O leitor do PDF do Inmetro e o casamento do mesmo carro entre as três fontes vivem num pacote de domínio compartilhado pela API e pelo worker.",
        captions: [
          "Os carros do Brasil num lugar só",
          "Quem gasta pouco e segura valor",
          "Veja quanto cada um perde por ano",
        ],
      },
      imoveis: {
        summary:
          "Centralizador de imóveis à venda: cadastro, tabela com busca e ordenação, e um mapa com cada imóvel plotado pela sua coordenada.",
        note: "API em NestJS e front em Next.js sobre Postgres com Drizzle, no mesmo formato de monorepo dos projetos irmãos. O cadastro é manual hoje e o modelo de dados já foi desenhado para receber um crawler depois.",
        captions: [
          "Os imóveis da sua busca, lado a lado",
          "Todos no mapa, com preço e metragem",
          "O histórico de preço de cada um",
        ],
      },
      tiro: {
        summary:
          "FPS multiplayer no navegador, rápido e low-poly: oito mapas, modos como captura de bandeira, dominação e corrida armamentista, bots completando as salas e controle por toque no celular.",
        note: "O servidor é autoritativo e roda a 60 Hz: posição, munição e dano são calculados nele, com compensação de lag nos tiros, enquanto o cliente prevê o próprio movimento e se corrige pelo servidor. Física, armas e mapas são o mesmo código nos dois lados, todo o som é sintetizado na hora, e um deploy devolve cada jogador à mesma sala.",
        captions: [
          "Tiro em primeira pessoa no navegador",
          "Capture a bandeira com o seu time",
          "Ou seja o último de pé",
        ],
      },
      brasa: {
        summary:
          "Jogo de sobrevivência noturna no navegador, sozinho ou com até 6 pessoas: manter a fogueira acesa noite após noite numa mata brasileira com folclore próprio, chefes a cada dez noites e o Vulto, que aprende a cada fuga.",
        note: "A simulação é o mesmo código no servidor e no cliente: a partida cooperativa roda no servidor, e o cliente prevê o próprio movimento. Tudo é gerado no código, sem nenhum arquivo de imagem ou de som, da mata e dos bonecos animados à trilha de viola e zabumba, que muda de clima sozinha quando o perigo chega.",
        captions: [
          "Mantenha a Brasa acesa",
          "De dia, explore a mata",
          "De noite, algo vem até você",
        ],
      },
      assassino: {
        summary:
          "Jogo de dedução em primeira pessoa no navegador: inocentes, policiais e assassinos numa fazenda à noite ou num subúrbio. Cada rodada sorteia papéis e codinomes, então ninguém sabe quem é quem, e quem morre vira fantasma.",
        note: "Mesma base do tiro, com outra divisão de autoridade: o movimento vem do cliente, e o servidor confere a velocidade e corrige teleportes, enquanto facadas, arremessos, tiros e itens são decididos no servidor. A voz por proximidade é WebRTC direto entre os navegadores, com o volume caindo com a distância e vindo do lado de quem fala.",
        captions: [
          "Um de vocês é o assassino",
          "Ninguém sabe quem é",
          "Repare em quem anda por perto",
        ],
      },
      fdp: {
        summary:
          "Jogo de cartas de vazas, aposta e blefe para 2 a 8 pessoas, cada uma no próprio aparelho, numa sala com código de convite. Da família do Fodinha: a soma das apostas nunca fecha com as vazas, então alguém sempre se dá mal.",
        note: "O servidor é a única autoridade: motor de regras puro e determinístico, salas em Redis que atravessam um reinício exatamente onde estavam, bots em quatro dificuldades e contas com SSO e histórico em Postgres.",
        captions: [
          "Todos veem a sua carta, menos você",
          "Aposte quantas mãos vai levar",
          "Errou a conta, perdeu vida",
        ],
      },
      domino: {
        summary:
          "Dominó com os amigos no navegador, de 2 a 4 pessoas, em dupla ou cada um por si, nos modos Batida e Múltiplo de 5. Sala com link de convite que chega no WhatsApp como cartão.",
        note: "Mesma arquitetura do FDP: HTTP e WebSocket num processo só, bots em três níveis decidindo com a mesma visão do jogador, reconexão sozinha e um bot que assume o assento de quem sai no meio da mão.",
        captions: [
          "Dominó em dupla, direto no navegador",
          "Feche o jogo com o seu parceiro",
          "Falta alguém? Um bot completa",
        ],
      },
      omiBomba: {
        summary:
          "Jogo de bombas em arena para 2 a 5 pessoas no navegador: solte bombas, quebre caixas, pegue itens e seja o último em pé. Oito personagens próprios, arena nova a cada rodada e controle por teclado ou toque.",
        note: "O servidor simula a arena a 20 quadros por segundo e transmite pelo WebSocket. O motor é puro e determinístico, e os bots enxergam exatamente o que a pessoa enxerga.",
        captions: [
          "Solte a bomba e saia de perto",
          "Quebre caixas e pegue poderes",
          "O último de pé vence a rodada",
        ],
      },
      fronteiras: {
        summary:
          "Jogo de estratégia por turnos no navegador, de 2 a 6 generais: o mapa-múndi repartido em 43 territórios, objetivos secretos ou dominação, e bots completando a mesa, numa sala com link de convite.",
        note: "Mesma arquitetura do FDP e do dominó. Cada pessoa recebe a sala já projetada para ela, então o objetivo e as cartas dos outros nunca saem do servidor, e os bots decidem sobre essa mesma visão. O mapa é desenhado em SVG, e um teste confere que as fronteiras do desenho batem com as do motor.",
        captions: [
          "O mundo em disputa na sua mesa",
          "Escolha a cara do mapa",
          "Ataque, conquiste e avance",
        ],
      },
      blefe: {
        summary:
          "Jogo de cartas de blefe no navegador, de 2 a 6 pessoas: cada um tem duas cartas viradas e diz ser o personagem que quiser. Quem duvida errado perde, e quem é pego no blefe também. Sala com link de convite, chat e bots.",
        note: "Mesma arquitetura do dominó e do fronteiras. A vez é uma máquina de estados com janelas de resposta simultâneas, em que todos podem duvidar ou bloquear ao mesmo tempo, e toda decisão tem prazo, então a partida nunca trava. Os testes jogam mil partidas aleatórias conferindo que nenhuma carta oculta vaza para a visão de outro jogador.",
        captions: [
          "Diga que tem a carta. Tenha ou não",
          "Alguém blefou? Duvide",
          "Perdeu as duas cartas, está fora",
        ],
      },
      piano: {
        summary:
          "Um \"Guitar Hero do piano\" para iniciantes: as notas caem sobre o teclado, com controle total da linha do tempo, modo espera e entrada pelo teclado do computador, pela tela ou por um teclado MIDI.",
        note: "Músicas novas entram por arquivo .mid ou por áudio de piano solo, transcrito no servidor com Transkun. O jogo desenha tudo em Canvas 2D e toca com amostras reais de piano.",
        captions: [
          "As notas caem na tecla certa",
          "Uma cor para cada mão",
        ],
      },
      gas: {
        summary:
          "Medição individualizada de gás para condomínios: cada morador acompanha o próprio consumo e o síndico vê o prédio inteiro.",
        note: "As leituras vêm dos medidores da Aépio; enquanto a API deles não está documentada, uma fonte simulada alimenta o sistema. Um worker em BullMQ sincroniza as leituras, e as regras de medição e consumo vivem num pacote de domínio.",
        captions: [
          "Seu consumo de gás, dia a dia",
          "O síndico vê o prédio inteiro",
          "Do mês até a hora",
        ],
      },
      karaoke: {
        summary:
          "Karaokê no navegador: a pessoa pede uma música por arquivo ou link do YouTube, a voz é separada do instrumental, e o site toca a base com a letra sincronizada. Dá para controlar o volume de cada parte.",
        note: "O site em Node guarda a fila em SQLite, e um worker em Python, num PC com placa de vídeo, busca os pedidos e separa o áudio com RoFormer e Demucs. O worker só faz requisições de saída, então nenhuma porta fica aberta no PC; com ele desligado, os pedidos esperam na fila.",
        captions: [
          "A letra acompanha a música",
          "Suba o tom e tire a voz original",
          "Escolha a próxima e cante",
        ],
      },
      aiReport: {
        summary:
          "Acompanha as empresas de IA e responde a quatro perguntas: o que saiu de novo, quais são os melhores modelos, qual entrega mais pelo que custa e quanto custa cada um hoje.",
        note: "Um binário em Go com SQLite faz tudo: lê os feeds de hora em hora e as notas dos benchmarks uma vez por dia, junta as notícias repetidas e serve as páginas. Toda semana relê as páginas oficiais de preço e avisa por e-mail quando alguma mudou.",
        captions: [
          "Dois anos de lançamentos de IA",
          "Qual modelo é melhor em cada tarefa",
          "E quanto custa cada um",
        ],
      },
      aquarismo: {
        summary:
          "Simulador de aquário em 3D: monte o tanque, ligue o filtro, veja a água circular e escolha entre 247 espécies de peixes. Uma enciclopédia acompanha, com fichas, guias e calculadoras.",
        note: "A simulação calcula a refração em cada face do vidro, a circulação da água em 3D, a química do ciclo do nitrogênio e a temperatura. O aquário montado fica salvo no navegador de cada pessoa, sem conta nem servidor de dados.",
        captions: [
          "Um aquário vivo, em 3D",
          "Do plantado ao recife em um clique",
          "Luz, água e cardume simulados",
          "247 espécies para conhecer",
        ],
      },
      impCifras: {
        summary:
          "Cifras para violão, guitarra, cavaquinho, ukulele, baixo e viola caipira, com troca de tom, capotraste e rolagem automática, além de dicionário de acordes e afinador pelo microfone.",
        note: "Os desenhos dos acordes são calculados, não catalogados, então servem para qualquer afinação. A teoria musical vive num núcleo puro e testado, o som do microfone nunca sai do aparelho, e arquivos do Guitar Pro são lidos no próprio navegador com o alphaTab.",
        captions: [
          "A cifra rola sozinha enquanto você toca",
          "Todo acorde, em todas as posições",
          "Ache a música e comece",
        ],
      },
      guiaImovel: {
        summary:
          "Guia da compra de imóvel em São Luís, do planejamento ao registro, com checklists, glossário e um simulador de financiamento que compara linhas de crédito.",
        note: "O texto vive em Markdown e vira página no build. O motor do simulador é feito de funções puras (SAC, Price, TR, seguros, amortização extra e custo efetivo total), e os testes o conferem contra os exemplos publicados no guia.",
        captions: [
          "Simule a parcela antes de visitar",
          "Onze etapas, do orçamento à escritura",
          "Cada regra com a sua fonte",
        ],
      },
      sucata: {
        summary:
          "Jogo cooperativo para 3 pessoas, cada uma no próprio aparelho: três robôs com defeito precisam desarmar um núcleo prestes a explodir. Um não vê, um não ouve, um não fala.",
        note: "O servidor é a única autoridade e manda a cada pessoa só o que o robô dela percebe, então nenhuma resposta vaza para o navegador errado. O motor de regras é puro e determinístico, e o mesmo código roda no navegador para o treino sozinho.",
        captions: [
          "Um robô vê, mas não ouve",
          "Outro mexe nos fios, mas não vê",
          "O terceiro tem o manual e não fala",
        ],
      },
      tabuleiroDoCaos: {
        summary:
          "Jogo de tabuleiro no navegador para 3 a 10 pessoas, com bots completando a mesa: junte estrelas, abra o baú antes dos outros e dispute um minigame no fim de cada rodada.",
        note: "O servidor decide tudo, do dado ao minigame, e o cliente só pede e desenha. Cada um dos 23 minigames é uma simulação pura com a mesma interface, compartilhada pelos dois lados, e tem o próprio bot.",
        captions: [
          "Um tabuleiro para a turma toda",
          "Role o dado e corra para o baú",
          "E um minigame a cada rodada",
        ],
      },
      camaleao: {
        summary:
          "Esconde-esconde em 3D no navegador, de 2 a 16 pessoas: quem se esconde vira um objeto do mapa e fica imóvel, e quem caça tem quatro minutos para descobrir qual objeto é gente.",
        note: "O servidor é a autoridade das partidas, e as regras, os mapas e o protocolo são um pacote usado pelos dois lados. Texturas, modelos e efeitos são gerados no próprio código, e a conta, opcional, guarda nível e conquistas em Postgres.",
        captions: [
          "Vire um objeto do cenário",
          "Ache um bom lugar e fique parado",
          "O caçador já está vindo",
        ],
      },
      tokens: {
        summary:
          "Mede o meu uso do Claude Code: tokens por projeto, modelo, sessão e máquina, com séries no tempo e o custo equivalente de API. É privado, de uso pessoal, e fica atrás de senha.",
        note: "Os dados chegam por dois caminhos, a telemetria OpenTelemetry do próprio Claude Code e um agente em Go que lê o histórico de cada máquina, e viram uma linha por requisição no Postgres.",
        captions: [
          "Quanto o Claude Code consome",
          "Que modelo pesa em cada dia",
          "E o resumo do mês, pronto",
        ],
      },
      fitness: {
        summary:
          "Painel de corrida e natação com os dados do meu relógio Garmin: treinos, carga, recuperação, evolução e um plano sugerido para a semana. É privado, porque são dados de saúde, e fica atrás de senha.",
        note: "Feito em Node puro, sem nenhuma dependência. Um coletor busca os dados de hora em hora num container separado, o único que tem a chave da Garmin, e o site recebe tudo pronto, com os trajetos em metros a partir da largada, sem coordenadas.",
        captions: [
          "O dia inteiro num relógio só",
          "Um ano de treinos, dia por dia",
          "E a corrida, semana a semana",
        ],
      },
      mangas: {
        summary:
          "Leitor de mangás para a minha coleção: catálogo, rolagem contínua, memória de onde parei e leitura sem internet no celular. É privado, de uso pessoal, e fica atrás de senha.",
        note: "A coleção mora no meu PC e o servidor é um cache com limite: o PC inicia toda conversa, recebe um plano do que falta e envia um capítulo por vez, já comprimido. O que foi lido sai do servidor depois de um dia.",
        captions: [
          "A coleção inteira na estante",
          "Role como num celular",
          "Ou vire página por página",
        ],
      },
    },
  },
  s3: {
    headline: "Tecnologias",
    lead: "O que uso em produção, agrupado por função.",
    rows: {
      backend: "Back end",
      frontend: "Front end",
      data: "Dados",
      infra: "Infraestrutura",
      agents: "IA e agentes",
      architecture: "Arquitetura",
      extraction: "Extração de dados",
    },
    languagesRow: "Idiomas",
    languagesValue: ["Português (nativo)", "Inglês (avançado)", "Espanhol (intermediário)"],
  },
  s4: {
    headline: "Onde trabalhei",
    lead: "Nove posições desde 2017, da realidade virtual a plataformas de e-commerce. Abra uma para ver os detalhes.",
    present: "atual",
    roles: {
      trafilea: {
        title: "Engenheiro de Software Sênior",
        summary:
          "Trafiflow, a plataforma SaaS multi-tenant de e-commerce da Trafilea, em fase final antes do lançamento. Provisionamento automatizado de lojas em infraestrutura isolada via Terraform/Terragrunt, que levou o onboarding de 2 horas para 25 minutos, e mais de 30 microsserviços do core, de produtos e checkout a frete e cupons.",
      },
      melhorEnvio: {
        title: "Desenvolvedor Backend Sênior",
        summary:
          "Motor de rastreio da Melhor Envio, com mais de 25 milhões de atualizações de entregas por mês. Integrações com 8 grandes transportadoras e um dicionário de eventos que normaliza as mensagens de cada uma em status únicos, sobre uma arquitetura orientada a eventos na AWS.",
      },
      alergocenter: {
        title: "Consultor de Software Sênior (meio período)",
        summary:
          "Consultoria para uma clínica: três sistemas full stack projetados do zero para os fluxos que o software legado não cobria, de orçamentos em PDF à vacinação domiciliar e a um CRM de visitação médica. Ciclo completo como desenvolvedor único, do levantamento com os usuários internos até o deploy.",
      },
      tegra: {
        title: "Desenvolvedor Full Stack Sênior",
        summary:
          "Software house: sistemas feitos do zero, um atrás do outro, para clientes de vários setores. Mais de 8 sistemas entregues de ponta a ponta, entre microsserviços, monólitos modulares, aplicações serverless e crawlers, com front end em React quando o projeto pedia.",
      },
      jazida: {
        title: "Desenvolvedor Backend",
        summary:
          "Produto que centraliza os dados públicos de mineração do Brasil. NLP para identificar obrigações, multas e prazos no Diário Oficial da União, com treinamento supervisionado por especialistas, crawlers que extraem dados de PDFs e fontes governamentais, e APIs em Node.js para os assinantes.",
      },
      valeFullStack: {
        title: "Desenvolvedor Full Stack Júnior",
        summary:
          "Telemetria da malha ferroviária para manutenção preditiva, modernização de aplicações legadas com Node.js e React, dashboards no Power BI e análise de dados de sensores com Python e Pandas, além da manutenção dos sistemas .NET.",
      },
      valeIntern: {
        title: "Estagiário de Desenvolvimento de Software",
        summary:
          "Aplicações web em .NET Framework e .NET Core com HTML, CSS, JavaScript e jQuery, um sistema de controle das peças sobressalentes da ferrovia e análise de dados com Python e Pandas para os engenheiros ferroviários.",
      },
      senac: {
        title: "Professor de Desenvolvimento de Jogos",
        summary:
          "Turmas fixas de criação de jogos do zero com Unity e C#, da lógica de programação à publicação, além de palestras sobre carreira e mercado de jogos em escolas, faculdades, shoppings e eventos.",
      },
      educvr: {
        title: "Desenvolvedor Unity 3D – VR (freelance)",
        summary:
          "Mais de 9 experimentos dos laboratórios de Física I, II e III em realidade virtual, com Unity 3D e Google Cardboard, da modelagem no Blender aos scripts em C#, otimizados para rodar em celulares.",
      },
    },
  },
  s5: {
    headline: "Vamos conversar",
    lead: "Estou disponível para posições remotas e para projetos. Respondo e-mails em até 24 horas.",
    channels: {
      email: "E-mail",
      whatsapp: "WhatsApp",
      linkedin: "LinkedIn",
      github: "GitHub",
      cv: "Currículo",
    },
    availabilityNote: "Remoto, fuso do Brasil (UTC−3). Aberto a realocação para projetos.",
    copy: "copiar",
    copied: "copiado",
    copyFallback: "selecionado",
  },
  footer: {
    madeBy: "Escrito e construído por João Pedro Vale",
    top: "Voltar ao topo",
  },
};

const en: Dict = {
  nav: {
    label: "Main navigation",
    skip: "Skip to content",
    languageLabel: "Language",
    menu: "menu",
    close: "close",
    sections: {
      sobre: "about",
      agentes: "agents",
      projetos: "projects",
      stack: "stack",
      trajetoria: "career",
      contato: "contact",
    },
  },
  hero: {
    kicker: "Software engineer and architect",
    experience: "years of experience",
    contact: "Get in touch",
    downloadCv: "Download CV",
    seeProjects: "See projects",
  },
  s1: {
    body: [
      "I have been building software professionally since 2017. Today I am a senior software engineer at Trafilea, an international e-commerce group behind brands such as Shapermint. There I work on the infrastructure and core of Trafiflow, a multi-tenant e-commerce SaaS platform: isolated infrastructure provisioned automatically for each store, and microservices in Go and TypeScript on AWS and Terraform.",
      "My focus is back end and architecture: distributed, event-driven systems, infrastructure as code, and the less visible work of keeping everything stable in production. At LWSA, I owned Melhor Envio's tracking engine, handling more than 25 million updates a month and integrations with 8 carriers.",
      "I started out in virtual reality and games, and since then I have worked at a software house, in consulting, on a public mining-data product and in Vale's railway operations. I hold a B.S. in Computer Engineering from UEMA and completed part of an M.Sc. in Informatics at PUC-Rio, focused on machine learning.",
    ],
    features: [
      "Event-driven architecture at a scale of tens of millions of events a month",
      "AI agents in production: MCP, tool calling and orchestration",
      "Back end in Node.js/NestJS, Go, Python, PHP and C#",
      "Large-scale collection and extraction of public data",
      "Nine positions across eight organisations since 2017",
      "Native Portuguese, advanced English, intermediate Spanish",
    ],
  },
  s2: {
    headline: "AI agents in production",
    lead: [
      "A growing part of my work is agent engineering: systems where the model decides the next step and the engineering makes sure a wrong call doesn't take anything down. I build and run agents in production at work, in my own projects and for clients.",
      "The diagram below shows how I put an agent together. What holds it up is the tool layer, the evaluation loop and observability, the same discipline it takes to keep a critical integration running.",
    ],
    diagramLabel: "Flow of an agent in production",
    blocks: {
      input: "Intent",
      orchestrator: "Orchestrator",
      model: "Model",
      tools: "Tools · MCP",
      systems: "Systems",
      guardrails: "Guardrails",
      evals: "Evaluation",
      observability: "Observability",
      output: "Result",
    },
  },
  sProjects: {
    headline: "Products I keep running",
    lead: "I designed, built and run each one on my own, from the domain model to the deploy. They are all live and still being developed. Almost all are open to anyone; the last ones on the list are private, built for my own use, so they have no link.",
    newTab: "opens in a new tab",
    filterLabel: "Filter projects",
    filters: { all: "All", product: "Products", game: "Games" },
    category: { product: "Product", game: "Game" },
    howItWorks: "how it works",
    live: "live",
    private: "private",
    source: "source",
    privateSource: "closed source",
    library: { text: "Just want to play?", link: "Games library" },
    pager: { label: "Project pages", prev: "Previous", next: "Next", page: "Page", of: "of" },
    video: { play: "Play the video of", pause: "Pause the video of" },
    projects: {
      coda: {
        summary:
          "A social network for rating media, a Letterboxd for music. Scores from 0.0 to 10.0, reviews, and the history of how your opinion on a work changes over time, in a feed of what the people you follow are rating.",
        note: "A NestJS API and worker sharing the same domain modules, with a Next.js front end. The catalogue is canonical and grows on real demand: it imports discographies from MusicBrainz on request and enriches them with covers and biographies. Metrics and logs through Grafana Alloy.",
        captions: [
          "Rate what you hear from 0.0 to 10.0",
          "Changed your mind? The history remembers",
          "Charts made by people who listen like you",
        ],
      },
      impDaw: {
        summary:
          "An open-source DAW for macOS, Windows and Linux, with the essentials of FL Studio and Ableton in a free app: piano roll, step sequencer, synths, effects, VST3 and AU plugins, recording and export. A lighter version runs in the browser and opens the same projects.",
        note: "Written in C++ on JUCE and Tracktion Engine. The instruments and drum kits are generated by the app itself, with no third-party samples, and the tests render real audio and check the result. On every push, CI builds all three platforms and publishes the web version, TypeScript on Web Audio, to GitHub Pages.",
        captions: [
          "A whole studio, right in your browser",
          "Build the beat step by step",
          "Pick a style and start playing",
        ],
      },
      kindred: {
        summary:
          "A register of people and the ties between them. From one central person it works out everyone's degree of kinship on its own (grandmother, uncle, second cousin), draws the navigable family tree, and gathers every birthday into a calendar.",
        note: "The kinship calculation is the heart of the domain and runs over a graph of relationships in PostgreSQL. A monorepo with the schema and the API contract isolated in packages shared by the API and the front end.",
        captions: [
          "The whole family in a single tree",
          "Every relationship, worked out for you",
          "No birthday forgotten",
        ],
      },
      steamMetrics: {
        summary:
          "Analytics for Steam games beyond what the store shows: satisfaction by hours played and by language, the drop-off funnel through achievements, the impact of each patch on players and reviews, and rankings with history, from trending games to Brazil's best sellers.",
        note: "Only Steam's public APIs, collected on demand: the page always answers from the database, and a BullMQ worker refreshes each source when it expires, through a single client that respects the store's rate limit and the keys' quota. Every hour, a sample of player counts builds the history Steam itself doesn't keep.",
        captions: [
          "What Steam is playing right now",
          "Who still likes it after 50 hours?",
          "What sells in each country",
        ],
      },
      financas: {
        summary:
          "A personal finance dashboard that brings together the net worth and cash flow spread across Itaú, Nubank and Bradesco: balances, statements, card bills and investments, consolidated in reais. It is private, for personal use: the banks come in through Open Finance and the dashboard sits behind a login.",
        note: "The banks come in through Open Finance, via Pluggy, read-only: no adapter ever moves money. OFX and CSV statements cover the older history and the days a connection fails. The core stores money as integers in the currency's smallest unit, recognises the same transaction arriving from different sources and reconciles transfers between accounts; a BullMQ worker syncs, fetches the PTAX rate and snapshots the balances every day.",
        captions: [
          "All in one balance (sample data)",
          "The month, by expense (sample data)",
          "And what the rest earns (sample data)",
        ],
      },
      veiculos: {
        summary:
          "Data on Brazil's mass-market cars in one place: FIPE prices and how they move, PBEV/Inmetro fuel economy and spec sheets, crossed into metrics such as range per tank, cost per km and which models hold their value while spending little.",
        note: "A BullMQ worker collects FIPE daily and PBEV weekly, with 36 months of history. The Inmetro PDF reader and the matching of the same car across all three sources live in a domain package shared by the API and the worker.",
        captions: [
          "Brazil's cars, all in one place",
          "Which ones sip fuel and hold value",
          "See how much each one loses per year",
        ],
      },
      imoveis: {
        summary:
          "A hub for properties for sale: listings, a table with search and sorting, and a map with every property plotted at its coordinates.",
        note: "NestJS API and Next.js front end over Postgres with Drizzle, in the same monorepo shape as its sibling projects. Listings are entered by hand today, and the data model was designed to take a crawler later.",
        captions: [
          "Every home in your search, side by side",
          "All on the map, with price and size",
          "The price history of each one",
        ],
      },
      tiro: {
        summary:
          "A fast, low-poly multiplayer FPS in the browser: eight maps, modes such as capture the flag, domination and gun game, bots filling the rooms, and touch controls on phones.",
        note: "The server is authoritative and runs at 60 Hz: position, ammo and damage are computed there, with lag compensation on shots, while the client predicts its own movement and reconciles with the server. Physics, weapons and maps are the same code on both sides, every sound is synthesized on the fly, and a deploy puts each player back in the same room.",
        captions: [
          "A first-person shooter in the browser",
          "Capture the flag with your team",
          "Or be the last one standing",
        ],
      },
      brasa: {
        summary:
          "A night-survival game in the browser, solo or with up to 6 people: keep the campfire burning night after night in a Brazilian forest with its own folklore, a boss every ten nights, and the Vulto, a shadow that learns from every retreat.",
        note: "The simulation is the same code on server and client: the co-op match runs on the server, and the client predicts its own movement. Everything is generated in code, with no image or sound files, from the forest and the animated characters to a viola-and-zabumba soundtrack that changes mood on its own when danger comes near.",
        captions: [
          "Keep the ember burning",
          "By day, explore the woods",
          "By night, something comes for you",
        ],
      },
      assassino: {
        summary:
          "A first-person deduction game in the browser: innocents, police and murderers on a farm at night or in a suburb. Each round draws roles and code names, so nobody knows who is who, and the dead become ghosts.",
        note: "Built on tiro's base with a different split of authority: movement comes from the client, with the server checking speed and correcting teleports, while stabs, throws, shots and items are decided on the server. Proximity voice is WebRTC directly between browsers, with volume falling off with distance and coming from the speaker's side.",
        captions: [
          "One of you is the murderer",
          "Nobody knows who",
          "Watch who is walking near you",
        ],
      },
      fdp: {
        summary:
          "A trick-taking card game of bidding and bluffing for 2 to 8 players, each on their own device, in a room joined by invite code. From the Fodinha family: the bids can never add up to the tricks, so someone always loses.",
        note: "The server is the only authority: a pure, deterministic rules engine, Redis-backed rooms that survive a restart exactly where they were, bots at four difficulty levels, and accounts with SSO and history in Postgres.",
        captions: [
          "Everyone sees your card but you",
          "Bet how many tricks you will take",
          "Miss the count and lose a life",
        ],
      },
      domino: {
        summary:
          "Dominoes with friends in the browser, 2 to 4 players, in pairs or every player for themselves, in Batida and Multiples-of-5 modes. Rooms share an invite link that unfurls as a card on WhatsApp.",
        note: "The same architecture as FDP: HTTP and WebSocket in a single process, bots at three levels deciding from the player's own view, automatic reconnection, and a bot that takes over the seat of anyone who leaves mid-hand.",
        captions: [
          "Dominoes in pairs, in the browser",
          "Close the game with your partner",
          "Short a player? A bot fills in",
        ],
      },
      omiBomba: {
        summary:
          "A bomb arena game for 2 to 5 players in the browser: drop bombs, break crates, grab power-ups and be the last one standing. Eight original characters, a fresh arena every round, keyboard or touch controls.",
        note: "The server simulates the arena at 20 ticks a second and streams it over WebSocket. The engine is pure and deterministic, and the bots see exactly what a person sees.",
        captions: [
          "Drop the bomb and get clear",
          "Break crates and grab power-ups",
          "Last one standing wins the round",
        ],
      },
      fronteiras: {
        summary:
          "A turn-based strategy game in the browser for 2 to 6 generals: the world map split into 43 territories, secret objectives or domination, and bots filling the table, in a room joined by invite link.",
        note: "The same architecture as FDP and domino. Each player receives the room already projected for them, so other players' objectives and cards never leave the server, and the bots decide from that same view. The map is drawn in SVG, and a test checks that the borders in the drawing match the engine's.",
        captions: [
          "The world is up for grabs",
          "Pick how your map looks",
          "Attack, conquer and advance",
        ],
      },
      blefe: {
        summary:
          "A bluffing card game in the browser for 2 to 6 people: everyone holds two face-down cards and claims to be whichever character they like. Call a bluff wrongly and you lose; get caught bluffing and you lose too. Invite-link rooms, chat and bots.",
        note: "The same architecture as domino and fronteiras. Each turn is a state machine with simultaneous response windows, where anyone can challenge or block at once, and every decision has a deadline, so a match never stalls. The tests play a thousand random matches, checking that no hidden card leaks into another player's view.",
        captions: [
          "Say you have the card. True or not",
          "Think it is a bluff? Call it",
          "Lose both cards and you are out",
        ],
      },
      piano: {
        summary:
          "A \"Guitar Hero for piano\" for beginners: notes fall onto the keyboard, with full timeline control, a wait mode, and input from the computer keyboard, the screen or a MIDI keyboard.",
        note: "New songs come in as .mid files or as solo-piano audio, transcribed on the server with Transkun. The game draws everything in Canvas 2D and plays real piano samples.",
        captions: [
          "Notes fall onto the right key",
          "One color for each hand",
        ],
      },
      gas: {
        summary:
          "Per-unit gas metering for apartment buildings: each resident follows their own consumption and the building manager sees the whole building.",
        note: "Readings come from Aépio meters; until their API is documented, a simulated source feeds the system. A BullMQ worker syncs the readings, and the metering and consumption rules live in a domain package.",
        captions: [
          "Your gas use, day by day",
          "The manager sees the whole building",
          "From the month down to the hour",
        ],
      },
      karaoke: {
        summary:
          "Karaoke in the browser: request a song from a file or a YouTube link, the vocals are split from the instrumental, and the site plays the backing track with synced lyrics. Each part has its own volume.",
        note: "The Node site keeps the queue in SQLite, and a Python worker on a PC with a graphics card picks up the requests and separates the audio with RoFormer and Demucs. The worker only makes outgoing requests, so the PC has no open port; while it is off, requests wait in the queue.",
        captions: [
          "The lyrics follow the music",
          "Raise the key, drop the original vocals",
          "Pick the next song and sing",
        ],
      },
      aiReport: {
        summary:
          "Follows the AI companies and answers four questions: what is new, which models are best, which one gives the most for its price, and what each costs today.",
        note: "A single Go binary with SQLite does it all: it reads the feeds every hour and benchmark scores once a day, merges duplicate news and serves the pages. Every week it rereads the official pricing pages and sends an email when one has changed.",
        captions: [
          "Two years of AI launches",
          "Which model is best at each task",
          "And what each one costs",
        ],
      },
      aquarismo: {
        summary:
          "A 3D aquarium simulator: build the tank, turn on the filter, watch the water circulate and choose from 247 fish species. It comes with an encyclopedia of species sheets, guides and calculators.",
        note: "The simulation computes refraction on each glass face, water circulation in 3D, the chemistry of the nitrogen cycle and temperature. Each person's aquarium is saved in their own browser, with no account and no data server.",
        captions: [
          "A living aquarium, in 3D",
          "From planted tank to reef in one click",
          "Light, water and shoals, all simulated",
          "247 species to discover",
        ],
      },
      impCifras: {
        summary:
          "Chord charts for acoustic and electric guitar, cavaquinho, ukulele, bass and the Brazilian viola, with transposition, capo and auto-scroll, plus a chord dictionary and a microphone tuner.",
        note: "Chord shapes are computed rather than catalogued, so they work in any tuning. The music theory lives in a pure, tested core, microphone audio never leaves the device, and Guitar Pro files are read in the browser itself with alphaTab.",
        captions: [
          "The chart scrolls while you play",
          "Every chord, in every position",
          "Find the song and start",
        ],
      },
      guiaImovel: {
        summary:
          "A guide to buying a home in São Luís, Brazil, from planning to registration, with checklists, a glossary and a mortgage simulator that compares credit lines.",
        note: "The text lives in Markdown and becomes pages at build time. The simulator's engine is made of pure functions (Brazil's SAC and Price amortisation systems, index adjustment, insurance, extra payments and total effective cost), and the tests check it against the examples published in the guide.",
        captions: [
          "Work out the payment before you visit",
          "Eleven steps, from budget to deed",
          "Every rule with its source",
        ],
      },
      sucata: {
        summary:
          "A co-op game for 3 people, each on their own device: three faulty robots must defuse a core that is about to explode. One can't see, one can't hear, one can't speak.",
        note: "The server is the only authority and sends each person just what their robot perceives, so no answer leaks to the wrong browser. The rules engine is pure and deterministic, and the same code runs in the browser for solo training.",
        captions: [
          "One robot sees but cannot hear",
          "One can touch the wires but not see",
          "The third has the manual and no voice",
        ],
      },
      tabuleiroDoCaos: {
        summary:
          "A browser board game for 3 to 10 people, with bots filling the table: collect stars, open the chest before the others and compete in a minigame at the end of each round.",
        note: "The server decides everything, from the dice to the minigame; the client only asks and draws. Each of the 23 minigames is a pure simulation with the same interface, shared by both sides, and has its own bot.",
        captions: [
          "A board for the whole crew",
          "Roll the dice and race to the chest",
          "And a minigame every round",
        ],
      },
      camaleao: {
        summary:
          "3D hide-and-seek in the browser for 2 to 16 people: hiders turn into an object on the map and stay still, and hunters have four minutes to work out which object is a person.",
        note: "The server is the authority on every match, and the rules, maps and protocol are one package used by both sides. Textures, models and effects are generated in code, and an optional account keeps levels and achievements in Postgres.",
        captions: [
          "Turn into an object in the room",
          "Find a good spot and stay still",
          "The hunter is on the way",
        ],
      },
      tokens: {
        summary:
          "Measures my own Claude Code usage: tokens by project, model, session and machine, with time series and the equivalent API cost. It is private, for personal use, and sits behind a password.",
        note: "Data arrives two ways, through Claude Code's own OpenTelemetry output and through a Go agent that reads each machine's history, and becomes one row per request in Postgres.",
        captions: [
          "How much Claude Code uses",
          "Which model weighs on each day",
          "And the monthly summary, ready",
        ],
      },
      fitness: {
        summary:
          "A running and swimming dashboard built on data from my Garmin watch: workouts, load, recovery, progress and a suggested plan for the week. It is private, because this is health data, and sits behind a password.",
        note: "Written in plain Node, with no dependencies at all. A collector fetches the data every hour in a separate container, the only one holding the Garmin key, and the site receives everything ready to show, with routes in metres from the start and no coordinates.",
        captions: [
          "The whole day on a single clock",
          "A year of training, day by day",
          "And the running, week by week",
        ],
      },
      mangas: {
        summary:
          "A manga reader for my own collection: catalogue, continuous scrolling, a memory of where I stopped and offline reading on the phone. It is private, for personal use, and sits behind a password.",
        note: "The collection lives on my PC and the server is a size-limited cache: the PC starts every exchange, receives a plan of what is missing and sends one chapter at a time, already compressed. Chapters leave the server a day after being read.",
        captions: [
          "The whole collection on the shelf",
          "Scroll it like a feed",
          "Or turn it page by page",
        ],
      },
    },
  },
  s3: {
    headline: "Technologies",
    lead: "What I use in production, grouped by function.",
    rows: {
      backend: "Back end",
      frontend: "Front end",
      data: "Data",
      infra: "Infrastructure",
      agents: "AI and agents",
      architecture: "Architecture",
      extraction: "Data extraction",
    },
    languagesRow: "Languages",
    languagesValue: ["Portuguese (native)", "English (advanced)", "Spanish (intermediate)"],
  },
  s4: {
    headline: "Where I've worked",
    lead: "Nine positions since 2017, from virtual reality to e-commerce platforms. Open one to see the details.",
    present: "present",
    roles: {
      trafilea: {
        title: "Senior Software Engineer",
        summary:
          "Trafiflow, Trafilea's multi-tenant e-commerce SaaS platform, in its final stage before launch. Automated store provisioning on isolated infrastructure with Terraform/Terragrunt, which cut onboarding from 2 hours to 25 minutes, and more than 30 core microservices, from products and checkout to shipping and coupons.",
      },
      melhorEnvio: {
        title: "Senior Backend Developer",
        summary:
          "Melhor Envio's tracking engine, with more than 25 million shipment updates a month. Integrations with 8 major carriers and an event dictionary that normalises each one's messages into unified statuses, on an event-driven architecture on AWS.",
      },
      alergocenter: {
        title: "Senior Software Consultant (part-time)",
        summary:
          "Consulting for a clinic: three full-stack systems designed from scratch for the workflows the legacy software did not cover, from PDF quotes to home vaccination and a medical visit CRM. The full cycle as sole developer, from requirements with internal users to deployment.",
      },
      tegra: {
        title: "Senior Full Stack Developer",
        summary:
          "Software house: systems built from scratch, one after another, for clients across several industries. More than 8 systems delivered end to end, across microservices, modular monoliths, serverless applications and crawlers, with a React front end when the project called for it.",
      },
      jazida: {
        title: "Backend Developer",
        summary:
          "A product that centralises Brazil's public mining data. NLP to identify obligations, fines and deadlines in the Official Gazette, with supervised training by specialists, crawlers extracting data from PDFs and government sources, and Node.js APIs for subscribers.",
      },
      valeFullStack: {
        title: "Junior Full Stack Developer",
        summary:
          "Railway telemetry for predictive maintenance, modernisation of legacy applications with Node.js and React, Power BI dashboards and sensor data analysis with Python and Pandas, alongside maintenance of the .NET systems.",
      },
      valeIntern: {
        title: "Software Development Intern",
        summary:
          ".NET Framework and .NET Core web applications with HTML, CSS, JavaScript and jQuery, a system to control the railway's spare parts, and data analysis with Python and Pandas for railway engineers.",
      },
      senac: {
        title: "Game Development Instructor",
        summary:
          "Regular classes building games from scratch with Unity and C#, from programming logic to publishing, plus talks on careers and the games market at schools, colleges, malls and events.",
      },
      educvr: {
        title: "Unity 3D VR Developer (freelance)",
        summary:
          "More than 9 experiments from the Physics I, II and III labs in virtual reality, with Unity 3D and Google Cardboard, from modelling in Blender to C# scripts, optimised to run on phones.",
      },
    },
  },
  s5: {
    headline: "Let's talk",
    lead: "I'm available for remote positions and project work. I reply to email within 24 hours.",
    channels: {
      email: "Email",
      whatsapp: "WhatsApp",
      linkedin: "LinkedIn",
      github: "GitHub",
      cv: "Résumé",
    },
    availabilityNote: "Remote, Brazil time (UTC−3). Open to relocation for the right project.",
    copy: "copy",
    copied: "copied",
    copyFallback: "selected",
  },
  footer: {
    madeBy: "Written and built by João Pedro Vale",
    top: "Back to top",
  },
};

const es: Dict = {
  nav: {
    label: "Navegación principal",
    skip: "Ir al contenido",
    languageLabel: "Idioma",
    menu: "menú",
    close: "cerrar",
    sections: {
      sobre: "sobre mí",
      agentes: "agentes",
      projetos: "proyectos",
      stack: "stack",
      trajetoria: "trayectoria",
      contato: "contacto",
    },
  },
  hero: {
    kicker: "Ingeniero y arquitecto de software",
    experience: "años de experiencia",
    contact: "Hablemos",
    downloadCv: "Descargar CV",
    seeProjects: "Ver proyectos",
  },
  s1: {
    body: [
      "Construyo software profesionalmente desde 2017. Hoy soy ingeniero de software senior en Trafilea, un grupo internacional de e-commerce dueño de marcas como Shapermint. Allí trabajo en la infraestructura y el core de Trafiflow, una plataforma SaaS multi-tenant de e-commerce: infraestructura aislada provisionada automáticamente para cada tienda y microservicios en Go y TypeScript sobre AWS y Terraform.",
      "Mi foco es el back end y la arquitectura: sistemas distribuidos y orientados a eventos, infraestructura como código y la parte menos visible de mantener todo estable en producción. En LWSA me encargué del motor de rastreo de Melhor Envio, con más de 25 millones de actualizaciones al mes e integraciones con 8 transportadoras.",
      "Empecé con realidad virtual y videojuegos y, desde entonces, pasé por una software house, consultoría, un producto de datos públicos de minería y el sector ferroviario de Vale. Soy ingeniero en Computación por la UEMA y cursé parte de la maestría en Informática de la PUC-Rio, con foco en machine learning.",
    ],
    features: [
      "Arquitectura orientada a eventos a escala de decenas de millones de eventos al mes",
      "Agentes de IA en producción: MCP, tool calling y orquestación",
      "Back end en Node.js/NestJS, Go, Python, PHP y C#",
      "Recolección y extracción de datos públicos a gran escala",
      "Nueve posiciones en ocho organizaciones desde 2017",
      "Portugués nativo, inglés avanzado, español intermedio",
    ],
  },
  s2: {
    headline: "Agentes de IA en producción",
    lead: [
      "Una parte creciente de mi trabajo es la ingeniería de agentes: sistemas en los que el modelo decide el próximo paso y la ingeniería garantiza que un error suyo no derribe nada. Construyo y opero agentes en producción en el trabajo, en proyectos propios y de clientes.",
      "El diagrama de abajo muestra cómo armo un agente. Lo que lo sostiene es la capa de herramientas, el ciclo de evaluación y la observabilidad, la misma disciplina que exige mantener funcionando una integración crítica.",
    ],
    diagramLabel: "Flujo de un agente en producción",
    blocks: {
      input: "Intención",
      orchestrator: "Orquestador",
      model: "Modelo",
      tools: "Herramientas · MCP",
      systems: "Sistemas",
      guardrails: "Guardrails",
      evals: "Evaluación",
      observability: "Observabilidad",
      output: "Resultado",
    },
  },
  sProjects: {
    headline: "Productos que mantengo en línea",
    lead: "Diseñé, construí y opero cada uno por mi cuenta, del modelo de dominio al deploy. Todos están en línea y siguen en desarrollo. Casi todos están abiertos a cualquier persona; los últimos de la lista son privados, hechos para mi uso, y por eso no tienen enlace.",
    newTab: "abre en una pestaña nueva",
    filterLabel: "Filtrar proyectos",
    filters: { all: "Todos", product: "Productos", game: "Juegos" },
    category: { product: "Producto", game: "Juego" },
    howItWorks: "cómo funciona",
    live: "en línea",
    private: "privado",
    source: "código",
    privateSource: "código cerrado",
    library: { text: "¿Solo quieres jugar?", link: "Biblioteca de juegos" },
    pager: { label: "Páginas de proyectos", prev: "Anterior", next: "Siguiente", page: "Página", of: "de" },
    video: { play: "Reproducir el video de", pause: "Pausar el video de" },
    projects: {
      coda: {
        summary:
          "Red social de evaluación de medios, un Letterboxd de la música. Notas de 0,0 a 10,0, reseñas y el historial de cómo tu opinión sobre una obra cambia con el tiempo, en un feed de lo que evalúa la gente que sigues.",
        note: "API y worker en NestJS compartiendo los mismos módulos de dominio, front en Next.js. El catálogo es canónico y crece guiado por interés real: importa discografías de MusicBrainz bajo demanda y las enriquece con portadas y biografías. Métricas y logs en Grafana Alloy.",
        captions: [
          "Ponle nota de 0,0 a 10,0 a lo que escuchas",
          "¿Cambiaste de idea? El historial lo guarda",
          "El ranking de quienes escuchan contigo",
        ],
      },
      impDaw: {
        summary:
          "DAW de código abierto para macOS, Windows y Linux, con lo esencial de FL Studio y Ableton en una app gratuita: piano roll, step sequencer, sintetizadores, efectos, plugins VST3 y AU, grabación y exportación. Una versión ligera corre en el navegador y abre los mismos proyectos.",
        note: "Hecho en C++ sobre JUCE y Tracktion Engine. Los instrumentos y los kits de batería los genera la propia app, sin muestras de terceros, y las pruebas renderizan audio real y verifican el resultado. En cada push, el CI compila los tres sistemas y publica la versión web, en TypeScript sobre Web Audio, en GitHub Pages.",
        captions: [
          "Un estudio entero, en tu navegador",
          "Arma el ritmo paso a paso",
          "Elige un estilo y empieza a tocar",
        ],
      },
      kindred: {
        summary:
          "Registro de personas y de los vínculos entre ellas. A partir de una persona central calcula solo el grado de parentesco de todos (abuela, tío, primo en segundo grado), dibuja el árbol genealógico navegable y reúne los cumpleaños en un calendario.",
        note: "El cálculo de parentesco es el corazón del dominio y corre sobre un grafo de vínculos en PostgreSQL. Monorepo con el esquema y el contrato de la API aislados en paquetes compartidos entre la API y el front.",
        captions: [
          "Toda la familia en un solo árbol",
          "El parentesco de cada uno, calculado solo",
          "Ningún cumpleaños olvidado",
        ],
      },
      steamMetrics: {
        summary:
          "Analítica de los juegos de Steam más allá de lo que muestra la tienda: satisfacción por horas jugadas y por idioma, embudo de abandono por logros, impacto de cada parche en jugadores y reseñas, y rankings con historial, de los que están en alza a los más vendidos en Brasil.",
        note: "Solo APIs públicas de Steam, recolectadas bajo demanda: la página responde siempre desde la base, y un worker en BullMQ actualiza cada fuente cuando vence, mediante un cliente único que respeta el límite de la tienda y la cuota de las claves. Cada hora, una muestra de jugadores forma el historial que la propia Steam no guarda.",
        captions: [
          "Lo que Steam juega ahora mismo",
          "¿A quién le gusta tras 50 horas?",
          "Lo que se vende en cada país",
        ],
      },
      financas: {
        summary:
          "Panel de finanzas personales que reúne en un solo lugar el patrimonio y el flujo de caja de Itaú, Nubank y Bradesco: saldos, extractos, facturas de tarjeta e inversiones, consolidados en reales. Es privado, de uso personal: los bancos llegan por Open Finance y el panel está detrás de un login.",
        note: "Los bancos entran por Open Finance, vía Pluggy, solo lectura: ningún adaptador mueve dinero. Los extractos OFX y CSV cubren el historial antiguo y los días en que la conexión falla. El núcleo guarda el dinero en enteros en la unidad mínima de la moneda, reconoce la misma transacción llegada de fuentes distintas y concilia las transferencias entre cuentas; un worker en BullMQ sincroniza, busca la cotización PTAX y fotografía los saldos cada día.",
        captions: [
          "Todo en un solo saldo (datos de ejemplo)",
          "El mes, gasto a gasto (datos de ejemplo)",
          "Y cuánto rinde el resto (datos de ejemplo)",
        ],
      },
      veiculos: {
        summary:
          "Datos de los autos del mercado masivo brasileño en un solo lugar: precio FIPE y su variación, consumo del PBEV/Inmetro y ficha técnica, cruzados en métricas como autonomía por tanque, costo por km y qué modelos conservan valor gastando poco.",
        note: "Un worker en BullMQ recolecta la FIPE cada día y el PBEV cada semana, con 36 meses de historial. El lector del PDF del Inmetro y el emparejamiento del mismo auto entre las tres fuentes viven en un paquete de dominio compartido por la API y el worker.",
        captions: [
          "Los autos de Brasil en un solo lugar",
          "Cuáles gastan poco y mantienen su valor",
          "Mira cuánto pierde cada uno por año",
        ],
      },
      imoveis: {
        summary:
          "Centralizador de inmuebles en venta: registro, tabla con búsqueda y orden, y un mapa con cada inmueble ubicado por su coordenada.",
        note: "API en NestJS y front en Next.js sobre Postgres con Drizzle, con el mismo formato de monorepo que sus proyectos hermanos. El registro hoy es manual y el modelo de datos ya está pensado para recibir un crawler más adelante.",
        captions: [
          "Los inmuebles de tu búsqueda, lado a lado",
          "Todos en el mapa, con precio y metros",
          "El historial de precio de cada uno",
        ],
      },
      tiro: {
        summary:
          "FPS multijugador en el navegador, rápido y low-poly: ocho mapas, modos como captura la bandera, dominación y carrera de armas, bots que completan las salas y controles táctiles en el móvil.",
        note: "El servidor es autoritativo y corre a 60 Hz: posición, munición y daño se calculan en él, con compensación de lag en los disparos, mientras el cliente predice su propio movimiento y se corrige con el servidor. Física, armas y mapas son el mismo código en ambos lados, todo el sonido se sintetiza al momento y un deploy devuelve a cada jugador a la misma sala.",
        captions: [
          "Disparos en primera persona en el navegador",
          "Captura la bandera con tu equipo",
          "O sé el último en pie",
        ],
      },
      brasa: {
        summary:
          "Juego de supervivencia nocturna en el navegador, en solitario o con hasta 6 personas: mantener la hoguera encendida noche tras noche en un bosque brasileño con folclore propio, jefes cada diez noches y el Vulto, una sombra que aprende de cada huida.",
        note: "La simulación es el mismo código en el servidor y en el cliente: la partida cooperativa corre en el servidor, y el cliente predice su propio movimiento. Todo se genera en el código, sin ningún archivo de imagen ni de sonido, desde el bosque y los personajes animados hasta la banda sonora de viola y zabumba, que cambia de clima sola cuando llega el peligro.",
        captions: [
          "Mantén la brasa encendida",
          "De día, explora el monte",
          "De noche, algo viene por ti",
        ],
      },
      assassino: {
        summary:
          "Juego de deducción en primera persona en el navegador: inocentes, policías y asesinos en una hacienda de noche o en un suburbio. Cada ronda sortea papeles y nombres en clave, así que nadie sabe quién es quién, y quien muere se vuelve fantasma.",
        note: "La misma base que tiro, con otro reparto de autoridad: el movimiento viene del cliente y el servidor verifica la velocidad y corrige teletransportes, mientras que puñaladas, lanzamientos, disparos e ítems se deciden en el servidor. La voz por proximidad es WebRTC directo entre los navegadores, con el volumen cayendo con la distancia y llegando desde el lado de quien habla.",
        captions: [
          "Uno de ustedes es el asesino",
          "Nadie sabe quién es",
          "Fíjate en quién anda cerca",
        ],
      },
      fdp: {
        summary:
          "Juego de cartas de bazas, apuestas y blufeo para 2 a 8 personas, cada una en su propio dispositivo, en una sala con código de invitación. De la familia del Fodinha: la suma de las apuestas nunca cierra con las bazas, así que siempre alguien pierde.",
        note: "El servidor es la única autoridad: motor de reglas puro y determinista, salas en Redis que sobreviven a un reinicio exactamente donde estaban, bots en cuatro dificultades y cuentas con SSO e historial en Postgres.",
        captions: [
          "Todos ven tu carta, menos tú",
          "Apuesta cuántas manos ganarás",
          "Si fallas la cuenta, pierdes vida",
        ],
      },
      domino: {
        summary:
          "Dominó con amigos en el navegador, de 2 a 4 personas, en parejas o cada uno por su cuenta, en los modos Batida y Múltiplo de 5. Sala con enlace de invitación que llega a WhatsApp como tarjeta.",
        note: "La misma arquitectura que FDP: HTTP y WebSocket en un solo proceso, bots en tres niveles que deciden con la misma vista del jugador, reconexión automática y un bot que ocupa el asiento de quien sale a mitad de la mano.",
        captions: [
          "Dominó en pareja, en el navegador",
          "Cierra la partida con tu compañero",
          "¿Falta alguien? Entra un bot",
        ],
      },
      omiBomba: {
        summary:
          "Juego de bombas en arena para 2 a 5 personas en el navegador: suelta bombas, rompe cajas, toma ítems y sé el último en pie. Ocho personajes propios, arena nueva en cada ronda y control por teclado o táctil.",
        note: "El servidor simula la arena a 20 ciclos por segundo y la transmite por WebSocket. El motor es puro y determinista, y los bots ven exactamente lo que ve la persona.",
        captions: [
          "Suelta la bomba y aléjate",
          "Rompe cajas y toma poderes",
          "El último en pie gana la ronda",
        ],
      },
      fronteiras: {
        summary:
          "Juego de estrategia por turnos en el navegador, de 2 a 6 generales: el mapamundi repartido en 43 territorios, objetivos secretos o dominación, y bots que completan la mesa, en una sala con enlace de invitación.",
        note: "La misma arquitectura que FDP y dominó. Cada persona recibe la sala ya proyectada para ella, así que los objetivos y las cartas de los demás nunca salen del servidor, y los bots deciden con esa misma vista. El mapa se dibuja en SVG, y una prueba verifica que las fronteras del dibujo coinciden con las del motor.",
        captions: [
          "El mundo en disputa en tu mesa",
          "Elige el aspecto del mapa",
          "Ataca, conquista y avanza",
        ],
      },
      blefe: {
        summary:
          "Juego de cartas de farol en el navegador, de 2 a 6 personas: cada uno tiene dos cartas boca abajo y dice ser el personaje que quiera. Quien duda sin razón pierde, y quien es descubierto en un farol, también. Sala con enlace de invitación, chat y bots.",
        note: "La misma arquitectura que el dominó y fronteiras. Cada turno es una máquina de estados con ventanas de respuesta simultáneas, en las que todos pueden dudar o bloquear a la vez, y cada decisión tiene un plazo, así que la partida nunca se traba. Las pruebas juegan mil partidas aleatorias verificando que ninguna carta oculta se filtre a la vista de otro jugador.",
        captions: [
          "Di que tienes la carta. Sea o no verdad",
          "¿Alguien miente? Duda",
          "Sin tus dos cartas, estás fuera",
        ],
      },
      piano: {
        summary:
          "Un \"Guitar Hero del piano\" para principiantes: las notas caen sobre el teclado, con control total de la línea de tiempo, modo espera y entrada por el teclado de la computadora, la pantalla o un teclado MIDI.",
        note: "Las canciones nuevas entran como archivo .mid o como audio de piano solo, transcrito en el servidor con Transkun. El juego dibuja todo en Canvas 2D y suena con muestras reales de piano.",
        captions: [
          "Las notas caen en la tecla correcta",
          "Un color para cada mano",
        ],
      },
      gas: {
        summary:
          "Medición individual de gas para edificios: cada residente sigue su propio consumo y el administrador ve todo el edificio.",
        note: "Las lecturas vienen de los medidores de Aépio; mientras su API no esté documentada, una fuente simulada alimenta el sistema. Un worker en BullMQ sincroniza las lecturas, y las reglas de medición y consumo viven en un paquete de dominio.",
        captions: [
          "Tu consumo de gas, día a día",
          "El administrador ve todo el edificio",
          "Del mes hasta la hora",
        ],
      },
      karaoke: {
        summary:
          "Karaoke en el navegador: la persona pide una canción con un archivo o un enlace de YouTube, la voz se separa del instrumental y el sitio reproduce la base con la letra sincronizada. Se puede controlar el volumen de cada parte.",
        note: "El sitio en Node guarda la cola en SQLite, y un worker en Python, en un PC con tarjeta gráfica, busca los pedidos y separa el audio con RoFormer y Demucs. El worker solo hace solicitudes de salida, así que el PC no abre ningún puerto; si está apagado, los pedidos esperan en la cola.",
        captions: [
          "La letra sigue la música",
          "Sube el tono y quita la voz original",
          "Elige la próxima y canta",
        ],
      },
      aiReport: {
        summary:
          "Sigue a las empresas de IA y responde a cuatro preguntas: qué hay de nuevo, cuáles son los mejores modelos, cuál rinde más por lo que cuesta y cuánto cuesta cada uno hoy.",
        note: "Un binario en Go con SQLite lo hace todo: lee los feeds cada hora y las notas de los benchmarks una vez al día, junta las noticias repetidas y sirve las páginas. Cada semana relee las páginas oficiales de precios y avisa por correo cuando alguna cambió.",
        captions: [
          "Dos años de lanzamientos de IA",
          "Qué modelo es mejor en cada tarea",
          "Y cuánto cuesta cada uno",
        ],
      },
      aquarismo: {
        summary:
          "Simulador de acuario en 3D: arma el tanque, enciende el filtro, mira circular el agua y elige entre 247 especies de peces. Lo acompaña una enciclopedia con fichas, guías y calculadoras.",
        note: "La simulación calcula la refracción en cada cara del vidrio, la circulación del agua en 3D, la química del ciclo del nitrógeno y la temperatura. El acuario de cada persona se guarda en su navegador, sin cuenta ni servidor de datos.",
        captions: [
          "Un acuario vivo, en 3D",
          "Del plantado al arrecife en un clic",
          "Luz, agua y cardumen simulados",
          "247 especies por conocer",
        ],
      },
      impCifras: {
        summary:
          "Acordes de canciones para guitarra acústica y eléctrica, cavaquinho, ukelele, bajo y viola caipira, con cambio de tono, cejilla y desplazamiento automático, además de diccionario de acordes y afinador por micrófono.",
        note: "Los diagramas de acordes se calculan, no se catalogan, así que sirven para cualquier afinación. La teoría musical vive en un núcleo puro y probado, el sonido del micrófono nunca sale del dispositivo, y los archivos de Guitar Pro se leen en el propio navegador con alphaTab.",
        captions: [
          "El cifrado avanza solo mientras tocas",
          "Cada acorde, en todas las posiciones",
          "Encuentra la canción y empieza",
        ],
      },
      guiaImovel: {
        summary:
          "Guía para comprar una vivienda en São Luís, Brasil, de la planificación al registro, con listas de verificación, glosario y un simulador de financiación que compara líneas de crédito.",
        note: "El texto vive en Markdown y se convierte en páginas en el build. El motor del simulador está hecho de funciones puras (los sistemas SAC y Price, indexación, seguros, amortización extra y costo efectivo total), y las pruebas lo verifican contra los ejemplos publicados en la guía.",
        captions: [
          "Simula la cuota antes de visitar",
          "Once etapas, del presupuesto a la escritura",
          "Cada regla con su fuente",
        ],
      },
      sucata: {
        summary:
          "Juego cooperativo para 3 personas, cada una en su propio dispositivo: tres robots averiados deben desactivar un núcleo a punto de explotar. Uno no ve, uno no oye, uno no habla.",
        note: "El servidor es la única autoridad y envía a cada persona solo lo que percibe su robot, así que ninguna respuesta se filtra al navegador equivocado. El motor de reglas es puro y determinista, y el mismo código corre en el navegador para el entrenamiento en solitario.",
        captions: [
          "Un robot ve, pero no oye",
          "Otro toca los cables, pero no ve",
          "El tercero tiene el manual y no habla",
        ],
      },
      tabuleiroDoCaos: {
        summary:
          "Juego de tablero en el navegador para 3 a 10 personas, con bots que completan la mesa: junta estrellas, abre el cofre antes que los demás y compite en un minijuego al final de cada ronda.",
        note: "El servidor lo decide todo, del dado al minijuego, y el cliente solo pide y dibuja. Cada uno de los 23 minijuegos es una simulación pura con la misma interfaz, compartida por ambos lados, y tiene su propio bot.",
        captions: [
          "Un tablero para todo el grupo",
          "Tira el dado y corre al cofre",
          "Y un minijuego en cada ronda",
        ],
      },
      camaleao: {
        summary:
          "Escondite en 3D en el navegador, de 2 a 16 personas: quien se esconde se convierte en un objeto del mapa y se queda inmóvil, y quien caza tiene cuatro minutos para descubrir qué objeto es una persona.",
        note: "El servidor es la autoridad de las partidas, y las reglas, los mapas y el protocolo son un paquete usado por ambos lados. Texturas, modelos y efectos se generan en el propio código, y la cuenta, opcional, guarda nivel y logros en Postgres.",
        captions: [
          "Conviértete en un objeto del lugar",
          "Busca un buen sitio y quédate quieto",
          "El cazador ya viene",
        ],
      },
      tokens: {
        summary:
          "Mide mi uso de Claude Code: tokens por proyecto, modelo, sesión y máquina, con series en el tiempo y el costo equivalente de API. Es privado, de uso personal, y está detrás de una contraseña.",
        note: "Los datos llegan por dos caminos, la telemetría OpenTelemetry del propio Claude Code y un agente en Go que lee el historial de cada máquina, y se convierten en una fila por solicitud en Postgres.",
        captions: [
          "Cuánto consume Claude Code",
          "Qué modelo pesa cada día",
          "Y el resumen del mes, listo",
        ],
      },
      fitness: {
        summary:
          "Panel de carrera y natación con los datos de mi reloj Garmin: entrenamientos, carga, recuperación, evolución y un plan sugerido para la semana. Es privado, porque son datos de salud, y está detrás de una contraseña.",
        note: "Hecho en Node puro, sin ninguna dependencia. Un recolector busca los datos cada hora en un contenedor separado, el único que tiene la clave de Garmin, y el sitio recibe todo listo, con los recorridos en metros desde la salida, sin coordenadas.",
        captions: [
          "El día entero en un solo reloj",
          "Un año de entrenos, día por día",
          "Y la carrera, semana a semana",
        ],
      },
      mangas: {
        summary:
          "Lector de mangas para mi colección: catálogo, desplazamiento continuo, memoria de dónde me quedé y lectura sin internet en el móvil. Es privado, de uso personal, y está detrás de una contraseña.",
        note: "La colección vive en mi PC y el servidor es una caché con límite: el PC inicia toda conversación, recibe un plan de lo que falta y envía un capítulo a la vez, ya comprimido. Lo leído sale del servidor después de un día.",
        captions: [
          "Toda la colección en la estantería",
          "Desliza para leer",
          "O pasa página por página",
        ],
      },
    },
  },
  s3: {
    headline: "Tecnologías",
    lead: "Lo que uso en producción, agrupado por función.",
    rows: {
      backend: "Back end",
      frontend: "Front end",
      data: "Datos",
      infra: "Infraestructura",
      agents: "IA y agentes",
      architecture: "Arquitectura",
      extraction: "Extracción de datos",
    },
    languagesRow: "Idiomas",
    languagesValue: ["Portugués (nativo)", "Inglés (avanzado)", "Español (intermedio)"],
  },
  s4: {
    headline: "Dónde trabajé",
    lead: "Nueve posiciones desde 2017, de la realidad virtual a plataformas de e-commerce. Abre una para ver los detalles.",
    present: "actual",
    roles: {
      trafilea: {
        title: "Ingeniero de Software Senior",
        summary:
          "Trafiflow, la plataforma SaaS multi-tenant de e-commerce de Trafilea, en su fase final antes del lanzamiento. Aprovisionamiento automatizado de tiendas en infraestructura aislada con Terraform/Terragrunt, que redujo el onboarding de 2 horas a 25 minutos, y más de 30 microservicios del core, de productos y checkout a envíos y cupones.",
      },
      melhorEnvio: {
        title: "Desarrollador Backend Senior",
        summary:
          "Motor de rastreo de Melhor Envio, con más de 25 millones de actualizaciones de envíos al mes. Integraciones con 8 grandes transportadoras y un diccionario de eventos que normaliza los mensajes de cada una en estados únicos, sobre una arquitectura orientada a eventos en AWS.",
      },
      alergocenter: {
        title: "Consultor de Software Senior (medio tiempo)",
        summary:
          "Consultoría para una clínica: tres sistemas full stack diseñados desde cero para los flujos que el software heredado no cubría, de presupuestos en PDF a la vacunación a domicilio y un CRM de visitas médicas. Ciclo completo como desarrollador único, del relevamiento con los usuarios internos hasta el despliegue.",
      },
      tegra: {
        title: "Desarrollador Full Stack Senior",
        summary:
          "Software house: sistemas hechos desde cero, uno tras otro, para clientes de varios sectores. Más de 8 sistemas entregados de punta a punta, entre microservicios, monolitos modulares, aplicaciones serverless y crawlers, con front end en React cuando el proyecto lo pedía.",
      },
      jazida: {
        title: "Desarrollador Backend",
        summary:
          "Producto que centraliza los datos públicos de minería de Brasil. NLP para identificar obligaciones, multas y plazos en el Diario Oficial de la Unión, con entrenamiento supervisado por especialistas, crawlers que extraen datos de PDFs y fuentes gubernamentales, y APIs en Node.js para los suscriptores.",
      },
      valeFullStack: {
        title: "Desarrollador Full Stack Junior",
        summary:
          "Telemetría de la red ferroviaria para mantenimiento predictivo, modernización de aplicaciones heredadas con Node.js y React, dashboards en Power BI y análisis de datos de sensores con Python y Pandas, además del mantenimiento de los sistemas .NET.",
      },
      valeIntern: {
        title: "Pasante de Desarrollo de Software",
        summary:
          "Aplicaciones web en .NET Framework y .NET Core con HTML, CSS, JavaScript y jQuery, un sistema de control de los repuestos del ferrocarril y análisis de datos con Python y Pandas para los ingenieros ferroviarios.",
      },
      senac: {
        title: "Profesor de Desarrollo de Videojuegos",
        summary:
          "Clases regulares de creación de videojuegos desde cero con Unity y C#, de la lógica de programación a la publicación, además de charlas sobre carrera y mercado de videojuegos en escuelas, facultades, centros comerciales y eventos.",
      },
      educvr: {
        title: "Desarrollador Unity 3D – VR (freelance)",
        summary:
          "Más de 9 experimentos de los laboratorios de Física I, II y III en realidad virtual, con Unity 3D y Google Cardboard, del modelado en Blender a los scripts en C#, optimizados para celulares.",
      },
    },
  },
  s5: {
    headline: "Hablemos",
    lead: "Estoy disponible para posiciones remotas y proyectos. Respondo correos en menos de 24 horas.",
    channels: {
      email: "Correo",
      whatsapp: "WhatsApp",
      linkedin: "LinkedIn",
      github: "GitHub",
      cv: "Currículum",
    },
    availabilityNote: "Remoto, huso de Brasil (UTC−3). Abierto a reubicación para el proyecto adecuado.",
    copy: "copiar",
    copied: "copiado",
    copyFallback: "seleccionado",
  },
  footer: {
    madeBy: "Escrito y construido por João Pedro Vale",
    top: "Volver arriba",
  },
};

const dictionaries: Record<Language, Dict> = { pt, en, es };

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  d: Dict;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "jpmv-lang";

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("pt");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "pt" || stored === "en" || stored === "es") {
      setLanguageState(stored);
    }
  }, []);

  useEffect(() => {
    const entry = LANGUAGES.find((l) => l.code === language);
    if (entry) {
      document.documentElement.lang = entry.htmlLang;
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    window.localStorage.setItem(STORAGE_KEY, lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, d: dictionaries[language] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
