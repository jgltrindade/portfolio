# Documentação do Portfólio — João Gabriel Lopes Trindade

**Objetivo:** apresentar a trajetória profissional, competências e projetos pessoais de João Gabriel Lopes Trindade, com posicionamento direcionado a oportunidades Full Stack com foco em C#/.NET e Angular.

## 1. Direção do produto

- Tipo: landing page profissional de página única (SPA).
- Framework do portfólio: Angular, TypeScript e SCSS.
- Idiomas: português e inglês, com alternância manual.
- Temas: claro e escuro, com alternância manual e persistência da preferência.
- Estilo: Developer Minimal — tipografia expressiva, bastante respiro, linhas discretas e poucos elementos decorativos.
- Apresentação: permitir avaliar uma versão com fotografia e outra tipográfica, sem avatar genérico.
- Responsividade: desktop, tablet e celular.
- Backend: não necessário para o portfólio. Conteúdo pode ser estático e organizado em arquivos de dados.
- Hospedagem pretendida: Cloudflare Pages ou GitHub Pages, conforme configuração final.

## 2. Identidade visual

### Paleta de referência

| Token | Dark | Light |
|---|---|---|
| Background | `#151817` | `#F3F5F2` |
| Surface | `#202723` | `#FFFFFF` |
| Text | `#F1F4F0` | `#19211C` |
| Muted | `#A0AAA3` | `#657168` |
| Accent | `#8DD9A7` | `#247B48` |
| Border | `rgba(226,237,228,.13)` | `rgba(25,33,28,.14)` |

Tipografia sugerida: Manrope para interface e títulos; DM Mono para pequenos metadados técnicos. Respeitar contraste WCAG, foco visível e preferência `prefers-reduced-motion`.

## 3. Estrutura de navegação e conteúdo

A página deve conter:

1. Header fixo ou sticky com wordmark “JG.”, âncoras, idioma PT/EN e alternância de tema.
2. Hero com nome, cargo, resumo profissional, localização “Santa Catarina, Brasil”, CTAs para projetos e contato, links sociais e estado de disponibilidade editável.
3. Sobre: resumo da trajetória e abordagem de desenvolvimento.
4. Experiência: linha do tempo cronológica inversa.
5. Projetos em destaque: PsicoSaaS, Mercado no Controle e CRM San Remo.
6. Tecnologias: separar foco atual de experiência complementar.
7. Formação: ADS e Técnico em Programação de Jogos.
8. Contato: e-mail, LinkedIn e GitHub (URLs confirmadas).
9. Footer discreto.

## 4. Conteúdo profissional validado

### Identificação

- Nome: João Gabriel Lopes Trindade
- Localização pública sugerida: Santa Catarina, Brasil
- E-mail informado no currículo: `jgltrindade@gmail.com`
- LinkedIn informado no currículo: `https://www.linkedin.com/in/jgltrindade`
- GitHub: `https://github.com/jgltrindade`.
- Telefone: consta no currículo, mas não é necessário exibir publicamente por padrão.

### Resumo profissional sugerido

**Português**

“Desenvolvedor Full Stack com experiência na construção e manutenção de aplicações web, sistemas de gestão e automações. Atuei em soluções para ambientes industriais, plataformas web e sistemas ERP. Atualmente direciono minha evolução técnica para o ecossistema C#/.NET e Angular, com interesse em construir aplicações bem estruturadas, úteis e sustentáveis.”

**English**

“Full Stack Developer experienced in building and maintaining web applications, business systems and automations. My background includes industrial software, web platforms and ERP systems. I am currently focusing my technical growth on the C#/.NET and Angular ecosystem, with an interest in building useful, well-structured and maintainable applications.”

### Experiência profissional

#### SENSUS Software
- Cargo: Programador Full Stack Jr.
- Período: Julho/2025 – Junho/2026
- Descrição: Desenvolvimento de novas funcionalidades para produtos voltados ao chão de fábrica, incluindo soluções relacionadas a estoque e manufatura.
- Tecnologias associadas: C#, .NET e Vue.js. Xamarin pode ser listado como experiência complementar somente se corresponder ao trabalho efetivamente realizado nessa empresa.

#### Procel Software
- Cargo: Auxiliar de Suporte de TI
- Período: Maio/2024 – Julho/2025
- Descrição: Atendimento de suporte técnico de primeiro nível, manutenção, atualização e instalação do sistema ERP.
- Competências: suporte N1, atendimento, manutenção de ERP e resolução de problemas.

#### Ceon Tecnologia / Martinelli Labs
- Cargo: Programador Full Stack Jr.
- Período: Novembro/2021 – Janeiro/2024
- Descrição: Implementação de layouts e funcionalidades, correção de bugs e desenvolvimento/manutenção de plataformas web utilizando Yii2. Criação de automações em C# com Selenium para coleta de notas fiscais online.
- Tecnologias: PHP, Yii2, C#, Selenium, JavaScript, CSS e SQL.

### Formação

- Tecnólogo em Análise e Desenvolvimento de Sistemas — em conclusão durante 2026; apresentar a previsão de conclusão sem afirmar que já está concluído.
- Técnico em Programação de Jogos.
- Instituições e datas de formação não foram confirmadas; deixar campos configuráveis ou omitir.

### Competências

**Foco profissional atual**
- C#
- .NET / ASP.NET Core
- Angular
- TypeScript
- SQL
- APIs REST
- Git / GitHub

**Experiência complementar**
- Vue.js, PHP, Yii2, JavaScript, CSS, Bootstrap, React, Quasar, Selenium, Xamarin, Unity, MVC e MVVM.

**Idioma**
- Inglês avançado, conforme currículo.

Não representar todas as tecnologias como domínio avançado. Não inventar certificações, métricas, resultados quantitativos ou senioridade.

## 5. Projetos em destaque

Os três projetos devem ter cards visualmente consistentes. O status precisa ser configurável e verdadeiro. O CRM San Remo está confirmado como concluído e publicado; para os demais projetos, não declarar conclusão, publicação, usuários, métricas ou funcionalidades como entregues sem confirmação.

### 5.1 PsicoSaaS

- Categoria: Plataforma SaaS / gestão de consultórios.
- Status inicial: Em desenvolvimento (revisar antes da publicação).
- Descrição: Plataforma para apoiar a organização da rotina de consultórios e profissionais de psicologia.
- Stack: preencher com as tecnologias realmente usadas no repositório atual. Há contexto prévio de MySQL e arquitetura de aplicação; não presumir Angular/.NET como stack final sem conferir o código.
- Destaques: descrever apenas módulos e fluxos efetivamente implementados.
- Links: repositório e demonstração configuráveis; não inventar.

### 5.2 Mercado no Controle (Smart Grocery)

- Categoria: Aplicação de gestão de compras.
- Status inicial: Em desenvolvimento (revisar antes da publicação).
- Descrição: projeto pessoal voltado à organização de compras e informações de produtos. A ideia discutida inclui comparação de preços e leitura de notas fiscais com apoio de IA.
- Stack: confirmar no código. Não afirmar SQLite, Angular ou .NET sem validar a versão atual do projeto.
- Destaques: separar funcionalidades implementadas de funcionalidades planejadas.
- Links: configuráveis; não inventar.

### 5.3 CRM e Roleta de Leads — Desafio Técnico San Remo Imóveis

- Categoria: Desafio técnico Full Stack / CRM imobiliário.
- Status confirmado: concluído e publicado. Apresentar como projeto entregue, mantendo o contexto de que foi desenvolvido para um desafio técnico da San Remo Imóveis.
- Contexto: desafio de processo seletivo da San Remo Imóveis para construir um MVP individual de CRM imobiliário e distribuição de leads entre corretores.
- Tecnologias exigidas no enunciado: React com TypeScript, Supabase (banco de dados e autenticação), GitHub, Vercel e uso de pelo menos uma ferramenta de IA. A vaga também mencionava o uso de ferramentas como Lovable e Claude Code, mas o requisito do desafio anexado é uso obrigatório de IA, sem impor uma ferramenta específica.
- Funcionalidades especificadas:
  - Perfil gestor: consultar todos os leads, cadastrar/editar contatos, visualizar leads sem responsável e acionar a distribuição.
  - Perfil corretor: autenticar, confirmar presença e visualizar somente seus próprios leads; alterar etapa e registrar observações.
  - Funil com etapas: Novo, Em contato, Visita agendada, Proposta, Ganho e Perdido.
  - Lead com nome, telefone, origem, interesse, etapa e responsável opcional; e-mail opcional.
  - Detalhe do lead com observações datadas.
  - Reservatório de leads sem responsável.
  - QR Code de presença renovado a cada 5 minutos; apenas o código vigente confirma presença.
  - Presença válida por 5 horas após leitura. Renovar uma presença válida não duplica o corretor; após expirar, o corretor precisa confirmar novamente.
  - Fila contínua de corretores e distribuição round-robin: o lead mais antigo vai para o próximo corretor habilitado; corretores expirados são ignorados; novos/retornantes entram no final da fila; renovação válida preserva a posição.
  - Impedir atribuição duplicada, informar ausência de leads/corretores elegíveis e registrar histórico da distribuição.
  - Persistência no Supabase e controle de acesso também na camada de dados; gestor vê todos os leads e corretor somente os seus.
  - Interface responsiva e feedbacks de carregamento, sucesso, erro e listas vazias.
- Entrega solicitada pelo desafio: aplicação na Vercel, repositório GitHub, contas de demonstração para gestor e corretor, README, configuração de banco, `.env.example` sem segredos e explicação do uso de IA e limitações.
- Importante: o portfólio é Angular, mas este case deve manter sua stack original de React/TypeScript + Supabase. Não misturar as tecnologias.
- Link de demonstração e repositório: deixar vazios até receber os links reais.
- Não incluir dados reais de leads, clientes ou credenciais.

### Modelo de texto curto para o card San Remo

**PT:** “Desafio técnico para desenvolvimento de um CRM imobiliário com gestão de leads, controle de presença de corretores por QR Code e distribuição automática round-robin. O escopo contempla autenticação e persistência com Supabase, interface em React/TypeScript e publicação na Vercel.”

**EN:** “Technical challenge to build a real-estate CRM featuring lead management, broker attendance through QR codes and automatic round-robin distribution. The specified solution uses React/TypeScript, Supabase authentication and persistence, and Vercel deployment.”

A implementação e a publicação foram confirmadas pelo usuário. Usar linguagem de projeto concluído, sem inventar métricas, resultados de negócio ou funcionalidades além do que estiver demonstrável na aplicação.

## 6. Requisitos funcionais do portfólio

- Troca de idioma sem recarregar a página.
- Tradução de todo o conteúdo visível, inclusive labels, status, navegação, acessibilidade e metadados relevantes.
- Alternância dark/light com preferência salva localmente.
- Menu mobile acessível.
- Hero com opção de fotografia e opção tipográfica; não criar avatar genérico.
- Links externos com `target="_blank"` e `rel="noopener noreferrer"`.
- E-mail com `mailto:`.
- Âncoras com scroll suave, respeitando `prefers-reduced-motion`.
- Cards com links somente se os endereços forem informados.
- Conteúdo em arquivos tipados e separados dos componentes.
- SEO básico: title, description, Open Graph e idioma correto.
- Acessibilidade: landmarks semânticos, hierarquia correta de headings, contraste, teclado, foco visível e textos alternativos.
- Performance: imagens otimizadas, lazy loading abaixo da dobra e evitar dependências desnecessárias.

## 7. Estrutura sugerida do Angular

```text
src/
  app/
    core/
      services/
        theme.service.ts
        language.service.ts
    shared/
      components/
        header/
        footer/
        section-heading/
        project-card/
        skill-tag/
    features/
      home/
      about/
      experience/
      projects/
      skills/
      contact/
    data/
      portfolio-content.ts
    models/
      experience.model.ts
      project.model.ts
    app.component.ts
    app.component.html
    app.component.scss
  assets/
    images/
    projects/
  styles.scss
```

Usar componentes standalone e a sintaxe moderna de templates do Angular compatível com a versão instalada. Não adicionar backend, autenticação ou banco ao portfólio.

## 8. Critérios de aceite

- [ ] Conteúdo factual revisado.
- [ ] Datas e cargos exibidos corretamente.
- [ ] Status dos projetos conferidos.
- [ ] San Remo aparece como terceiro projeto em destaque.
- [ ] Stack do San Remo não é confundida com a stack do portfólio.
- [ ] Idiomas PT/EN funcionam em toda a página.
- [ ] Tema claro/escuro funciona e persiste.
- [ ] Versão com foto e tipográfica podem ser comparadas.
- [ ] Layout responsivo e acessível.
- [ ] Links reais conferidos; links desconhecidos permanecem ausentes.
- [ ] Build de produção sem erros.
- [ ] README de execução e publicação atualizado.

## 9. Pontos que precisam de confirmação antes de publicar

1. Situação final e instituição da graduação em ADS.
2. Se a foto profissional será usada na versão final.
3. URL do GitHub.
4. Links reais dos repositórios e demonstrações dos três projetos.
5. Estado atual e tecnologias exatas do PsicoSaaS e Mercado no Controle.
6. Confirmar URLs públicas do CRM San Remo e revisar quais funcionalidades devem ser destacadas com base na versão publicada.
7. Se deseja expor o e-mail publicamente (padrão deste documento: sim) e se deseja incluir telefone (padrão: não).
