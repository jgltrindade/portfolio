# Portfólio — João Gabriel Lopes Trindade

Landing page profissional de página única, construída com **Angular 22** (componentes standalone, signals, OnPush), **TypeScript** e **SCSS**. Sem backend, banco de dados ou autenticação: todo o conteúdo é estático e tipado.

- Idiomas: português e inglês (troca sem recarregar; `lang`, título e meta tags acompanham o idioma).
- Temas: escuro e claro (respeita `prefers-color-scheme` na primeira visita e salva a escolha em `localStorage`).
- Hero em duas variantes: com fotografia (padrão) e tipográfica.
- Responsivo (desktop, tablet, celular) e acessível (landmarks, um único H1, foco visível, `prefers-reduced-motion`, menu mobile com `aria-expanded`).

Documentação de produto e conteúdo: [docs/DOCUMENTACAO_PORTFOLIO.md](docs/DOCUMENTACAO_PORTFOLIO.md).

## Requisitos

- Node.js compatível com Angular 22 (testado com Node 26 e npm 11)

## Desenvolvimento

```bash
npm install
npm start          # http://localhost:4200
```

Em modo de desenvolvimento aparece, no canto inferior direito, um alternador **Hero: Tipográfica / Com foto** para comparar as duas apresentações. Ele não aparece no build de produção.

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
| `src/app/core/i18n/ui-text.ts` | Textos de interface PT/EN (navegação, hero, títulos de seção, rótulos, acessibilidade, SEO) |
| `src/styles.scss` | Tokens de design (cores dos temas, tipografia, espaçamento, raio, movimento) |
| `src/index.html` | Meta tags iniciais, Open Graph, fontes e script anti-flash do tema |

Regras de integridade: campos vazios (`''` ou `[]`) são **ocultados** no site. Não preencha links, stacks, instituições ou status sem confirmação — nunca use URLs fictícias.

### Disponibilidade

`profile.availability` aceita `'open'` (Aberto a novas oportunidades), `'employed'` (Atualmente empregado) ou `'hidden'` (não exibe nada).

### Hero com foto

1. Coloque a imagem otimizada (ex.: WebP, ~960×1200) em `public/images/`.
2. Em `portfolio-content.ts`, defina `profile.photo.src = 'images/sua-foto.webp'`.
3. Escolha a variante padrão com `profile.heroVariant = 'photo'` ou `'typographic'`.

Para comparar sem alterar o código, use a URL: `/?hero=photo` ou `/?hero=typographic`.

### Projetos

Cada projeto em `projects` aceita:

- `status`: `'planning' | 'in-development' | 'completed' | 'completed-deployed'`
- `highlights`: listas do tipo `implemented` (funcionalidades verificadas), `scope` (escopo de um desafio) ou `planned` (ideias ainda não implementadas)
- `technologies`: stack real (lista vazia = oculta)
- `repositoryUrl` / `demoUrl`: botões aparecem somente quando preenchidos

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

`canonical` e `og:url` em `src/index.html` apontam para a URL do GitHub Pages; atualize-os se passar a usar um domínio próprio. Há um bloco comentado para `og:image` e `twitter:card`, a preencher quando existir uma imagem de compartilhamento (1200×630).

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

1. Instituições da graduação em ADS e do curso técnico (campos `institution`, hoje ocultos).
2. Links de demonstração do PsicoSaaS e do Mercado no Controle, se forem publicados (hoje rodam localmente; só o repositório aparece).
3. Estado de disponibilidade (`profile.availability`).
4. Imagem de compartilhamento (`og:image`, 1200×630) para pré-visualizações no LinkedIn e WhatsApp.
