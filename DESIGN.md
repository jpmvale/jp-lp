# Design: Órbita

Direção escolhida pelo dono em 2026-11-30, entre três propostas (Órbita, Fluxo e Bento), para
substituir a "folha de dados de componente" (JPMV-01). O pedido foi um site mais moderno, com
animação em JavaScript, na linha de tamalsen.dev, mantendo todo o conteúdo e expondo todos os
projetos.

## Ideia

Uma cena 3D escura abre a página: blocos arredondados flutuando (os serviços), atravessados por um
cometa, a única luz quente, que segue o cursor e empurra os blocos em que encosta. De vez em quando
um meteoro pequeno acerta um bloco grande. Depois do hero, a página fica calma: tipografia larga,
cartões discretos e a mesma luz âmbar como único acento quente. O movimento se concentra no hero e
em poucos detalhes que reagem ao leitor; o resto só entra com a rolagem.

## Cores

Tema escuro único, por decisão. Não há versão clara: a cena 3D e o brilho dependem do fundo escuro.
Os tokens ficam em `:root`, em [globals.css](src/app/globals.css).

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#0a0c10` | fundo, quase preto puxado para o azul |
| `--surface`, `--surface-2` | `#12151b`, `#171b23` | cartões, nós do diagrama |
| `--line`, `--line-strong` | branco a 9% e 22% | divisórias e bordas |
| `--fg`, `--fg-2` | `#e9ecf1`, `#c5cbd5` | texto principal e corrido |
| `--muted` | `#8b94a5` | rótulos e texto secundário (6,1:1 no fundo) |
| `--accent` | `#ffb347` | a luz do orbe: eyebrows, CTA, pontos, linha da trajetória |
| `--cool` | `#7aa2ff` | contraluz da cena; camadas de suporte no diagrama de agentes |
| `--live` | `#4ade80` | só o indicador "no ar" |

Cada projeto tinge a capa do seu cartão com a cor principal do próprio logo (`Project.color` em
[record.ts](src/lib/record.ts)).

## Tipografia

- **Archivo** com eixo de largura (`wdth`): o nome no hero em 125% e peso 800, os títulos em 110–120%.
- **Martian Mono** para navegação, eyebrows (`// 03 · projetos`), rótulos, chips e botões.
- O corpo é Archivo em largura normal, com no máximo uns 64 caracteres por linha.

O nome no hero escala para a linha "JOÃO PEDRO" caber na largura da tela, do celular até o teto de
8,6rem.

## Estrutura

1. **Hero**: cena 3D ([OrbitScene](src/components/OrbitScene.tsx)), nome entrando letra a letra,
   anos de experiência (contados da primeira posição) e três CTAs.
2. **Sobre**: os dois parágrafos ao lado das seis características. Sem foto, por decisão do dono.
3. **Agentes**: título, os dois parágrafos e o Enxame ([swarm.ts](src/lib/orbit/swarm.ts)):
   centenas de partículas atravessam seis portais (intenção, orquestrador, modelo, ferramentas,
   sistemas, resultado) e mudam de forma a cada etapa: nuvem, fila, espiral, três ramos, faíscas e
   um feixe único. As camadas de suporte aparecem como comportamento: algumas partículas batem no
   portal das ferramentas e voltam (guardrails), as que chegam ao fim ficam verdes (avaliação) e um
   portal azul varre o fluxo e risca o trilho que corre por baixo de tudo (observabilidade).
   Os rótulos são anotações, não caixas: número da etapa, nome e uma linha-guia que termina num
   ponto encostado no portal. Guardrails e avaliação aparecem dentro do rótulo do portal onde agem,
   nas cores das partículas barradas e aprovadas (o ponto do guardrail pulsa a cada partícula
   barrada); observabilidade é o nome do trilho. No celular o fluxo corre de cima para baixo, os
   rótulos formam uma coluna à direita e o trilho corre à esquerda. Quando um nome não cabe até o
   portal seguinte, a Martian Mono condensa pelo eixo de largura e só depois diminui (mínimo 9 px).
   A cena só carrega perto da
   seção; sem WebGL volta o diagrama em HTML.
4. **Projetos**: filtro Todos / Produtos / Jogos e grade de duas colunas, paginada de 4 em 4
   para a seção não exigir uma rolagem longa.
   Cada cartão inclina sob o cursor, mostra o "como funciona" sob demanda e leva ao app no ar e ao
   código quando ele é público. Os privados fecham a lista, sem link e com a explicação no texto;
   a biblioteca de jogos é uma linha com link, não um cartão.
   Todos têm um vídeo curto na capa, no lugar do logo (ver "Vídeos dos projetos").
5. **Stack**: linhas por função, com a linha de idiomas no fim.
6. **Trajetória**: linha do tempo que se preenche com a rolagem; a posição atual começa aberta.
7. **Contato**: chamada grande, e-mail com botão de copiar e os outros canais.

## A cena do hero

O código vive em [src/lib/orbit](src/lib/orbit): `scene.ts` monta tudo, `physics.ts` cuida dos
blocos, `trail.ts` das caudas e `particles.ts` das faíscas e dos clarões.

- **Blocos**: cubos de arestas arredondadas, tamanhos de 0,3 a 2,2 (muitos pequenos, poucos
  grandes). Cada um fica preso a uma mola no seu lugar e vagueia; vizinhos próximos se tocam de vez
  em quando. Colidem como esferas com massa proporcional ao volume, e um choque de raspão vira giro.
  Os grandes ficam longe do nome, do menu, das bordas e da frente da lente.
- **Cometa**: núcleo, coma, cauda de poeira (larga, âmbar) e cauda de íons (fina, quente), mais a
  poeira que ele solta. Faz um caminho próprio e é puxado pelo cursor; empurra os blocos sem ser
  empurrado.
- **Meteoros**: o primeiro aos ~2,6 s, depois um a cada 4,5–9 s (às vezes dois seguidos). Miram um
  bloco grande à vista, um pouco fora do centro. O impacto solta faíscas, estilhaços e um clarão, e
  empurra e gira o bloco conforme a massa dele.
- **Céu** ([sky.ts](src/lib/orbit/sky.ts)): cenário puro, atrás de tudo, sem física e sem luz.
  O canvas desce 110 px (72 px no celular) além do hero, com o mesmo enquadramento estendido, e uma
  máscara em degradê leva tudo ao fundo da página antes do eyebrow da seção 01.
  Estrelas com brilho variado (poucas fortes, muitas fracas), cintilação lenta e halo colorido
  (branco, branco-azulado, branco-esverdeado, quente); as mais fortes têm raios finos. A cada 8–10 s
  passa uma estrela cadente bem ao fundo, em direção e cor variadas (azulada, esverdeada, amarelada,
  rara violácea), às vezes com um clarão breve. Ela sempre atravessa a área renderizada de uma borda
  à outra (entra e sai fora da tela, em 0,9–1,6 s em qualquer resolução) e fica sempre atrás de
  tudo: passa por trás dos cubos e reaparece do outro lado.
  O brilho de reserva em CSS (`.hero-glow`) some quando a cena carrega; se ficasse, apareceria
  pelo degradê do canvas como uma linha na borda de baixo do hero.
- **Luz**: a do cometa cai com o quadrado da distância, um estúdio neutro e fraco dá os reflexos, e
  o tone mapping ACES segura os brilhos. O clarão de impacto é uma luz pontual momentânea que acende
  só a face atingida. O bloom pega apenas o que passa do branco (núcleo, faíscas, caudas).
- **Desempenho** ([device.ts](src/lib/orbit/device.ts)), o mesmo nas duas cenas:
  - A cena só nasce depois que o hero foi pintado e o navegador ficou ocioso, e os shaders compilam
    em paralelo antes do primeiro quadro: montar a cena não trava a página.
  - Logo depois de criar o renderer, o aparelho é classificado pela GPU do próprio contexto
    (WebGL por software, Mali/Adreno antigos, Intel HD antiga), pela memória, pelos núcleos e pela
    economia de dados. O fraco começa sem mapa de ambiente, com material sem verniz, sem bloom e em
    1x. No celular de tela densa o antialias sai.
  - Depois, um regulador mede a mediana dos quadros em janelas de 1 s e desce um degrau por vez:
    bloom, resolução 1x, 0,75x e, abaixo de 18 fps por 3 s, o quadro parado. Nunca sobe de volta,
    e um aparelho preso a 30 Hz (iPhone em economia de energia) não conta como lento. O degrau
    atual fica em `data-quality` do canvas (`high:0`, `low:2`...).
  - Sem GPU, o hero recusa o WebGL por software e fica com o brilho em CSS; o Enxame, que é leve,
    roda mesmo assim. Sem WebGL nenhum, o Enxame volta ao diagrama em HTML.
  - Física em passo fixo de 1/90 s, no máximo 0,05 s de simulação por quadro.
- **Inspeção**: em desenvolvimento, `window.__orbit` pausa a cena, avança o tempo em passos fixos e
  lança um meteoro, para capturar um momento exato. Não existe no build de produção.

## Movimento

- A cena 3D carrega o three.js por import dinâmico, depois do primeiro desenho. Antes dela (e sem
  WebGL) fica o brilho em CSS de `.hero-glow`.
- A cena só anima com o canvas na tela e a aba visível.
- As entradas de seção usam `animation-timeline: view()`. Navegador sem suporte mostra tudo parado
  e visível.
- `prefers-reduced-motion`: a cena desenha um quadro parado, a inclinação dos cartões desliga e as
  animações de CSS ficam instantâneas.

## Vídeos dos projetos

Todos os projetos têm um comercial de 9 a 15 segundos na capa (pedido do dono em 2026-12-30: primeiro
sete produtos, depois os outros 21). Projeto novo entra com o logo e ganha vídeo depois.

- **Um por vez.** No PC toca o cartão em que o mouse (ou o foco do teclado) parou, e ele continua
  depois que o mouse sai; no celular, o que está mais perto do meio da tela durante a rolagem. Capa
  fora da tela perde a vez. A regra vive em [useVideoDaVez.ts](src/lib/useVideoDaVez.ts).
- **Começa no app.** O primeiro quadro já é uma tela real, e é ele a imagem parada dos cartões que
  esperam a vez. A marca só aparece no cartão final, que se dissolve no primeiro quadro e fecha o loop.
- **Legenda é texto da página**, nos três idiomas (`captions` no dicionário), trocada nos tempos de
  `Project.video.cues`. Ao reeditar um vídeo, atualizar `cues` e `end`.
- **Só o vídeo da vez é baixado.** AV1 em WebM primeiro, H.264 em MP4 para quem não toca AV1. Sem
  som, 1280×640 (a proporção da capa), 30 qps.
- **Movimento é opcional.** Com `prefers-reduced-motion` ou economia de dados nada toca sozinho, e o
  botão na capa toca e pausa.
- **Nada de dado pessoal na tela.** Site público só onde não há conta nem pessoa: veiculos, aquarismo,
  imp-daw, steam-metrics, ai-report e guia-imovel. O resto foi gravado em cópias locais:
  - coda, kindred e imoveis, com pessoas, notas e imóveis fictícios (fotos do Unsplash); gas, com o
    condomínio de demonstração do próprio repositório; karaoke e piano, com músicas em domínio público;
    imp-cifras, com o acervo do repositório, que só tem harmonia.
  - Jogos, em partidas contra bots.
  - Privados (financas, tokens, fitness, mangas), sempre com dado inventado: lançamentos e saldos
    gerados, a semente sintética do tokens, os dados de exemplo do fitness e quadrinhos desenhados só
    para o vídeo. Nunca gravar a versão real de nenhum deles. As legendas do
    financas dizem "dados de exemplo", para ninguém ler o saldo como real (pedido do dono).

## Favicon

"j com ponto" ([favicon.svg](public/favicon.svg)): a inicial do "jpvale._" com o pingo do j
trocado por um ponto âmbar aceso, em fundo escuro. Desenhado para a aba de 16 px. Os PNGs
(`favicon-32`, `apple-touch-icon` 180, `icon-192`, `icon-512` e `icon-maskable-512`, este com
margem de segurança para o Android) saem do SVG; regerar todos quando ele mudar.

## Regras

- A cidade (São Luís, MA) aparece só no contato, junto da disponibilidade para trabalho remoto.
- Todo texto vem do dicionário em [LanguageContext](src/contexts/LanguageContext.tsx), nos três
  idiomas; fatos que não se traduzem (datas, stacks, URLs) vivem em `record.ts`.
- Um acento quente só. Cor nova entra como token, não como valor solto num componente.
- Números na página são contados dos dados (`ROLES.length`, `PROJECTS.length`), não escritos à mão.
- Logo de organização que já é o nome escrito (proporção ≥ 2,5) aparece sem o nome ao lado; o nome
  continua no texto para leitores de tela.

## Métricas

Visitas, seções vistas e cliques vão para o Umami da VPS (`pulso.imp-software.cloud`, configurado
no `vps-infra`), sem cookie. O site só carrega o script (`src/components/Pulso.tsx`) e marca o que
interessa com `evento()` (`src/lib/pulso.ts`). Eventos:

| evento | propriedades | quando |
|---|---|---|
| `secao` | `secao` | a seção entra nos dois terços de cima da tela, uma vez por visita |
| `cta` | `alvo`: `contato`, `cv`, `projetos` | botões da hero |
| `menu` | `secao` | link do menu |
| `projeto` | `projeto` (id), `alvo`: `card`, `site`, `codigo`, `detalhes`, `video`, `biblioteca` | card e links de cada produto; `video` é o botão de tocar da capa; `biblioteca` é o link para os jogos (`projeto`: `jogos`) |
| `filtro` | `filtro` | filtro da grade de projetos |
| `cargo` | `cargo` (id) | abrir um cargo na trajetória |
| `contato` | `canal`: `email`, `copiar-email`, `whatsapp`, `linkedin`, `github`, `cv` | canais de contato |
| `idioma` | `idioma` | troca de idioma |

O script e a coleta têm nomes neutros (`/p.js`, `/api/p`); `script.js` e `/api/send` estão nas
listas dos bloqueadores. Para o dono não contar a si mesmo: no console do navegador, em
`jp-vale.dev`, `localStorage.setItem("umami.disabled", "1")`.
