# Portfólio — João Gabriel Lopes Trindade

Landing page profissional de página única, construída com **Angular 22** (componentes standalone, signals, OnPush), **TypeScript** e **SCSS**. Sem backend, banco de dados ou autenticação: todo o conteúdo é estático e tipado.

- Idiomas: português e inglês (troca sem recarregar; `lang`, título e meta tags acompanham o idioma).
- Temas: escuro e claro (respeita `prefers-color-scheme` na primeira visita e salva a escolha em `localStorage`).
- Hero em duas variantes: com fotografia (padrão) e tipográfica.
- Header em barra cheia no topo da página que, ao rolar, vira uma bolha flutuante em vidro (estilo tab bar do iOS), com a aba da seção em leitura destacada; no celular, o menu abre numa bolha de vidro compacta, alinhada à direita sob o botão.
- Textura de malha triangular no topo, nas seções Experiência, Tecnologias e Contato (mais suave) e no canto dos cards de projeto.
- Movimento discreto: entrada animada do topo, seções surgindo ao rolar e hover nos cards e tags — tudo desativado com `prefers-reduced-motion`.
- Projetos em carrossel: card ativo no centro, vizinhos menores dos lados; setas, indicadores, teclado (← →) e deslize no celular.
- Ícones monocromáticos das tecnologias, embutidos no site (sem requisições externas).
- Responsivo (desktop, tablet, celular) e acessível (landmarks, um único H1, foco visível, `prefers-reduced-motion`, menu mobile com `aria-expanded`).

Documentação de produto e conteúdo: [docs/DOCUMENTACAO_PORTFOLIO.md](docs/DOCUMENTACAO_PORTFOLIO.md).

## Requisitos

- Node.js compatível com Angular 22 (testado com Node 26 e npm 11)

## Desenvolvimento

```bash
npm install
npm start          # http://localhost:4200
```

### Painel de estilos

Com `?dev=true` na URL (ex.: `https://jgltrindade.github.io/portfolio/?dev=true`) aparece, no canto inferior esquerdo, um painel para escolher a malha, o fundo das seções, o topo com ou sem foto de perfil e a versão da seção de projetos. Em `npm start` ele aparece sempre. As escolhas ficam na URL, valem ao recarregar e podem ser compartilhadas; o padrão do site continua sendo o de `portfolio-content.ts`.

### Novas seções de projetos (em teste)

O painel de estilos ou o parâmetro `projetos` na URL trocam o carrossel por uma das versões em teste (ex.: `http://localhost:4200/?projetos=baralho#projects`):

| Valor | Versão | Pasta em `src/app/features/projects/` |
| --- | --- | --- |
| `persianas` | Um projeto aberto e uma lâmina para cada um dos outros. | `blinds/` |
| `baralho` | Um monte de cartas: a de cima é jogada para o lado e, virada, mostra as outras telas do projeto. | `deck/` |
| `sintonia` | Um rádio de botão giratório em que cada projeto é uma estação. Fora dela, a tela e o texto viram chiado de triângulos. | `tuner/` |
| `codigo` | A capa e, na frente dela, um trecho de código do repositório, diferente a cada vez que o projeto é aberto. A beira de triângulos é arrastável. | `code/` |
| `marca` | Uma faixa na cor do projeto, com o nome gigante e a capa. | `brand/` |
| `grade` | Um mosaico de capas com filtros por tecnologia. A escolhida cresce. | `grid/` |
| `api` | Cada projeto é a resposta de um pedido (`GET /projetos/vagaaqui`), digitada ao lado da capa. | `api/` |
| `detalhe` | Uma fileira de recortes das capas, centralizada nas telas grandes. O escolhido abre a capa inteira. | `close-up/` |
| `legenda` | Todas as capas em uma grade, com um só texto. Um clique na capa abre os detalhes. | `caption/` |

Nas Persianas e na Sintonia, as imagens do projeto trocam sozinhas a cada 5 s (pausam com o mouse em cima). As versões, menos o carrossel e as Persianas, dividem as peças de `shared/`. Da versão Código em diante, a capa (primeira imagem do projeto) vem sempre antes das outras telas. Sem o parâmetro, o site continua com o carrossel e nem baixa o código das outras versões. A lista fica em `src/app/models/projects-layout.model.ts`.

## Testes e build

```bash
npm test -- --watch=false   # testes unitários (Vitest)
npm run build               # build de produção em dist/portfolio/browser
```

## Onde editar o conteúdo

Todo o conteúdo fica em arquivos tipados, separados dos componentes:

| Arquivo | Conteúdo |
|---|---|
| `src/app/data/portfolio-content.ts` | Perfil, disponibilidade, foto, experiências, projetos, tecnologias, formação e idiomas |
| `src/app/data/project-extras.ts` | O que só as versões em teste da seção de projetos usam: frase curta, enquadramento da capa, cores da marca, linguagens e número de testes. É opcional: um projeto novo funciona sem isto |
| `src/app/data/code-samples.ts` | Trechos de código dos projetos (cinco de cada), copiados dos repositórios sem alterações, com o link para as linhas no GitHub. Também é opcional |
| `src/app/core/i18n/ui-text.ts` | Textos de interface PT/EN (navegação, hero, títulos de seção, rótulos, acessibilidade, SEO) |
| `src/styles.scss` | Tokens de design (cores dos temas, tipografia, espaçamento, raio, movimento), malha de fundo (`.mesh-bg`), entrada (`.enter`) e surgimento ao rolar (`.reveal`) |
| `src/app/shared/components/tech-icon/tech-icons.ts` | Ícones das tecnologias e o mapa nome → ícone (tecnologia sem entrada aparece sem ícone) |
| `src/index.html` | Meta tags iniciais, Open Graph, fontes e script anti-flash do tema |
| `angular.json` | Build. Deixe `inlineCritical` em `false`: os desenhos em canvas leem as cores do tema no CSS e, se ele chegar depois, ficam com as do tema escuro |

Regras de integridade: campos vazios (`''` ou `[]`) são **ocultados** no site. Não preencha links, stacks, instituições ou status sem confirmação — nunca use URLs fictícias.

### Disponibilidade

`profile.availability` aceita `'open'` (Aberto a novas oportunidades), `'employed'` (Analista de Desenvolvimento de Produtos Jr.) ou `'hidden'` (não exibe nada).

### Hero com foto

1. Coloque a imagem otimizada (ex.: WebP, ~960×1200) em `public/images/`.
2. Em `portfolio-content.ts`, defina `profile.photo.src = 'images/sua-foto.webp'`.
3. Escolha a variante padrão com `profile.heroVariant = 'photo'` ou `'typographic'`.

Para comparar sem alterar o código, use o painel de estilos (`/?dev=true`) ou a URL: `/?hero=photo` ou `/?hero=typographic`.

Como a foto aparece na variante `photo`:

- **A partir de 768px (tablet e desktop):** retrato circular com anel na cor de destaque, ao lado do título, com o selo de disponibilidade preso à foto.
- **Celular:** avatar circular, com uma versão menor da moldura de triângulos, junto ao nome, ao cargo atual e à localização, com os ícones das redes logo abaixo, sem foto grande antes do texto.
- **Ao rolar a página:** quando a foto sai da tela, o "JG." do cabeçalho dá lugar ao avatar — com nome completo e cargo no desktop, só o avatar no tablet e o nome curto (`profile.shortName`) no celular. Ao voltar ao topo, o "JG." retorna.

O enquadramento do rosto nos recortes circulares é controlado por `object-position: 50% 22%` em `hero.scss` e `header.scss`; ajuste se trocar a foto.

### Fundo das seções

As seções Sobre, Projetos e Formação têm um fundo animado de triângulos. Por padrão (`profile.sectionBackdrop = 'random'`, em `portfolio-content.ts`), cada carregamento da página sorteia um fundo diferente para cada seção, com no máximo um dos gigantes (Baleia, Buraco negro ou Águas-vivas) por vez. Para usar sempre o mesmo em todas, troque `'random'` por um destes valores:

| Letra | Valor | Desenho |
|---|---|---|
| A | `'arc'` | Arco: a moldura da foto ampliada, com anéis e satélites, saindo da borda |
| B | `'scatter'` | Soltos: espalhados pelos espaços vazios |
| C | `'stream'` | Corrente: faixa diagonal atrás do conteúdo |
| D | `'sparks'` | Faíscas: soltam-se das linhas que abrem e fecham a seção |
| E | `'tide'` | Maré: fileiras na base (e no topo das seções altas) que sobem e descem como ondas |
| F | `'flock'` | Revoada: bandos em V que atravessam a seção |
| G | `'constellation'` | Constelação: ligados por linhas |
| H | `'bunting'` | Bandeirinhas: varais no alto da seção (e na base das altas) e confetes caindo |
| I | `'comets'` | Cometas: riscam a seção e deixam um rastro |
| J | `'helix'` | Hélice: duas fileiras enroladas na margem, um pouco inclinadas |
| K | `'kaleidoscope'` | Caleidoscópio: espelhados em 12 fatias; dois nas seções altas |
| L | `'tumble'` | Cambalhota: rolam pelas linhas que abrem e fecham a seção |
| M | `'whale'` | Baleia: atravessa a seção com o filhote, no meio do plâncton |
| N | `'black-hole'` | Buraco negro: um disco gira em volta dele e curva a imagem de quem passa por trás |
| O | `'jellyfish'` | Águas-vivas: atravessam a seção pulsando e acendem os tentáculos |
| P | `'christmas'` | Natal: pinheiro com pisca-pisca e neve que se acumula em cima do conteúdo (nos projetos, só em cima do título) |
| Q | `'gift'` | Natal: a seção vira um presente, com fita, laço e presentinhos que caem no chão e abrem a tampa soltando triângulos |
| R | `'sleigh'` | Natal: as renas, com a do nariz que brilha na ponta, puxam o trenó do Papai Noel pela seção e deixam um rastro de pó de estrela |
| – | `'none'` | Sem fundo |

Os fundos de Natal (P, Q e R) ficam fora do sorteio comum. Em dezembro, um deles, também sorteado, sempre aparece em uma das seções sorteadas, e nunca há mais de um na página; no resto do ano, só aparecem se forem escolhidos.

Para comparar sem alterar o código, use o painel de estilos (`/?dev=true`) ou a URL: `/?backdrop=D` (ou `/?backdrop=sparks`) muda todas as seções, e `/?backdrop-about=`, `/?backdrop-projects=` e `/?backdrop-education=` mudam uma só; as demais continuam sorteadas. Os desenhos ficam em `src/app/shared/components/section-backdrop/`: B, C, D e G em `scenes.ts` (SVG); A e K em `orbit-scenes.ts`, M e N em `large-scenes.ts`, O em `jellyfish-scene.ts`, P em `christmas-scene.ts`, Q e R em `holiday-scenes.ts` e os demais em `canvas-scenes.ts` (canvas).

### Transição entre as seções

Ao rolar, a seção que sai afunda e escurece, e a seguinte passa por cima dela. Na divisa, uma crista de triângulos cresce junto com a rolagem, sempre para dentro da seção com malha: sobe sobre a seção anterior quando ela tem malha, e desce do topo da seguinte quando a malha é dela. A crista fica em `src/app/shared/components/section-crest/` (`<app-section-crest [seed]="n" />`, em que `n` muda o relevo); o resto, em `src/styles.scss` (`section-sink` e `section-dim`, com animações de rolagem do CSS: nos navegadores sem suporte, fica só a crista). Com "reduzir movimento" ativado, a transição não aparece.

### Malha e mouse

No topo, em Experiência, Tecnologias e Contato, a malha reage à passagem do mouse. Por padrão (`profile.meshHover = 'random'`), cada carregamento da página sorteia um efeito, igual em todas essas seções. Para fixar um, use: `'glow'` (luz nas linhas), `'lift'` (os triângulos se elevam), `'sink'` (os triângulos afundam), `'wave'` (ondas), `'fabric'` (tecido elástico), `'pulse'` (sinais que correm pelas linhas), `'flip'` (os triângulos viram), `'shatter'` (a malha se solta em fragmentos), `'detail'` (os triângulos se dividem em menores), `'snake'` (o jogo da cobrinha: persegue o mouse e come triângulos), `'life'` (o Jogo da Vida, semeado pelo mouse), `'city'` (prédios sobem em volta do mouse) ou `'none'`. Para comparar, use o painel de estilos (`/?dev=true`) ou a URL (ex.: `/?mesh=sink`). Os efeitos ficam em `src/app/shared/directives/mesh-hover/`.

No celular, os mesmos efeitos respondem ao dedo e fazem uma passada única no topo ao abrir o site. Com "reduzir movimento" ativado no aparelho, só o toque vale. Os ajustes estão em `touch-pointer.ts`.

### Projetos

Cada projeto em `projects` aceita:

- `status`: `'planning' | 'in-development' | 'completed' | 'completed-deployed'`
- `highlights`: listas do tipo `implemented` (funcionalidades verificadas), `scope` (escopo de um desafio) ou `planned` (ideias ainda não implementadas)
- `technologies`: stack real (lista vazia = oculta)
- `repositoryUrl` / `demoUrl`: botões aparecem somente quando preenchidos
- `images`: galeria do card (recomendado: capa do projeto, se houver, seguida de 3 telas; em `public/projects/`, proporção 16:10), cada uma com `caption` (legenda curta) e `alt` (texto alternativo) em PT/EN; o status do projeto aparece sobre a imagem

## Publicação

O build gera arquivos estáticos em `dist/portfolio/browser`. Como é uma página única sem rotas, não é necessário configurar fallback de SPA.

### Cloudflare Pages

- Framework preset: *None* (ou Angular)
- Build command: `npm run build`
- Build output directory: `dist/portfolio/browser`
- Variável de ambiente opcional: `NODE_VERSION` com a versão do Node usada localmente

### GitHub Pages

O site está publicado em **https://jgltrindade.github.io/portfolio/**.

O deploy é automático: a cada push no branch `main`, o workflow [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) instala as dependências, roda os testes, gera a build com `--base-href /portfolio/` e publica no GitHub Pages. Também é possível rodá-lo manualmente em **Actions → Deploy no GitHub Pages → Run workflow**.

Requisito no repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Se os testes ou a build falharem, nada é publicado e o site anterior continua no ar.

### SEO

`canonical` e `og:url` em `src/index.html` apontam para a URL do GitHub Pages; atualize-os se passar a usar um domínio próprio. A imagem de compartilhamento é `public/og-image.jpg` (1200×630, JPEG com menos de 300 KB para o WhatsApp exibir), referenciada por `og:image` e `twitter:image` com URL absoluta. Se mudar nome, cargo, foto ou disponibilidade, gere a imagem de novo.

## Estrutura

```text
src/
  app/
    core/
      i18n/ui-text.ts            # textos de interface PT/EN
      services/                  # ThemeService, LanguageService, storage
    data/portfolio-content.ts    # conteúdo do portfólio
    models/                      # tipos (Localized, Experience, Project, Profile)
    shared/
      components/                # header, footer, section-heading, project-card, skill-tag, icon
      utils/period.ts            # formatação de períodos (Julho/2025 · July 2025)
    features/                    # home (hero), about, experience, projects, skills, education, contact
    app.ts / app.html / app.scss
  styles/_mixins.scss            # breakpoints e mixins
  styles.scss                    # tokens e estilos globais
public/
  favicon.svg
  images/                        # fotografia (opcional)
  projects/                      # imagens de projetos (opcional)
```

## Pendências antes de publicar

1. Links de demonstração do PsicoSaaS e do Altum Morada, se forem publicados (hoje rodam localmente; só o repositório aparece).

## Créditos

Ícones de tecnologias:

- [Simple Icons](https://simpleicons.org) — CC0 1.0.
- [Devicon](https://devicon.dev) — MIT (C#, .NET e Xamarin).

As marcas pertencem aos respectivos donos e aparecem apenas para identificar as tecnologias.
