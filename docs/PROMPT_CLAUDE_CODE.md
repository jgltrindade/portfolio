# PROMPT PARA CLAUDE CODE — PORTFÓLIO PROFISSIONAL JOÃO GABRIEL

Atue como engenheiro frontend sênior, product designer e especialista em Angular. Sua tarefa é construir uma landing page profissional completa, responsiva e pronta para publicação para João Gabriel Lopes Trindade.

Não entregue apenas um plano ou exemplos isolados. Inspecione o repositório, implemente a aplicação, execute os comandos de validação disponíveis, corrija os erros e documente como executar e publicar.

## 1. Objetivo e posicionamento

Criar um portfólio de página única que apresente:
- Quem é João Gabriel Lopes Trindade.
- Sua experiência profissional em desenvolvimento Full Stack, sistemas industriais, plataformas web, ERP e automações.
- Seu foco profissional atual em C#/.NET e Angular.
- Seus projetos pessoais: PsicoSaaS e Mercado no Controle.
- O desafio técnico CRM e Roleta de Leads da San Remo Imóveis.

O site deve comunicar maturidade técnica, clareza, cuidado visual e capacidade de construir software. Não deve parecer um currículo genérico nem um template de portfólio copiado.

## 2. Stack e restrições técnicas

- Angular com componentes standalone.
- TypeScript.
- SCSS.
- HTML semântico.
- Não criar backend, banco de dados ou autenticação para o portfólio.
- Não introduzir bibliotecas pesadas sem justificativa.
- Pode usar Lucide para ícones, caso a dependência seja compatível com a versão Angular instalada; SVG inline simples também é aceitável.
- Organizar conteúdo em arquivos de dados tipados, separados dos componentes.
- Usar a versão do Angular já instalada no repositório. Se o repositório estiver vazio, criar uma aplicação Angular standalone estável e atual.
- Não substituir arquivos ou configurações existentes sem inspecionar seu conteúdo primeiro.
- Antes de instalar pacotes, conferir package.json e compatibilidade de versões.

## 3. Direção visual

Design: Developer Minimal.

A estética deve ser minimalista, editorial e contemporânea:
- Tipografia grande, com hierarquia forte.
- Bastante espaço negativo.
- Layout alinhado a uma grade consistente.
- Bordas finas e discretas.
- Poucas sombras.
- Cards limpos, sem excesso de gradientes ou efeitos.
- Microinterações rápidas e sutis.
- Evitar estética cyberpunk, terminal exagerado, neon, glassmorphism pesado ou animações que distraiam.

### Paleta inicial

Dark:
- background: #151817
- surface: #202723
- surface-alt: #252E29
- text: #F1F4F0
- muted: #A0AAA3
- accent: #8DD9A7

Light:
- background: #F3F5F2
- surface: #FFFFFF
- surface-alt: #E9EEE9
- text: #19211C
- muted: #657168
- accent: #247B48

Criar tokens CSS/SCSS para cores, espaçamento, tipografia, radius, largura máxima e transições. Não espalhar valores repetidos pelos componentes.

Tipografia sugerida:
- Manrope para títulos e interface.
- DM Mono para pequenos metadados técnicos.
- Usar fallbacks locais e não bloquear renderização caso Google Fonts falhe.

## 4. Tema, idioma e apresentação

### Tema
Implementar alternância Dark/Light:
- Controle acessível no header.
- Persistir preferência em localStorage.
- Respeitar `prefers-color-scheme` na primeira visita, caso não exista preferência salva.
- Atualizar `theme-color` quando possível.
- Garantir contraste adequado em ambos os temas.

### Idiomas
Implementar português e inglês com alternância PT / EN:
- Trocar textos sem recarregar a página.
- Traduzir navegação, títulos, botões, descrições, status, acessibilidade, mensagens auxiliares e conteúdo dos projetos.
- Definir `lang` do documento de acordo com o idioma selecionado.
- Não deixar palavras em português perdidas na versão inglesa, exceto nomes próprios e tecnologias.

### Duas opções de Hero
Permitir comparar duas apresentações:
1. Com fotografia profissional.
2. Tipográfica, sem fotografia.

Não criar rosto artificial, avatar genérico ou imagem falsa. Se não houver fotografia no repositório, deixar um espaço elegante e claramente configurável, ou iniciar na versão tipográfica. Facilitar a troca por uma propriedade/configuração, sem duplicar todo o componente.

## 5. Estrutura da página

Construir uma landing page única com as seções abaixo:

### Header
- Wordmark “JG.”
- Links por âncora: Sobre, Experiência, Projetos, Contato.
- Seletor PT/EN.
- Alternância de tema.
- Menu mobile acessível, com fechamento após selecionar uma âncora.
- Header sticky discreto, sem ocupar altura excessiva.

### Hero
Conteúdo em português:
Eyebrow: “DESENVOLVEDOR DE SOFTWARE”
Headline: “Construindo soluções com código e propósito.”
Resumo:
“Desenvolvedor Full Stack com experiência na construção e manutenção de aplicações web, sistemas de gestão e automações. Atuei em soluções para ambientes industriais, plataformas web e sistemas ERP. Atualmente direciono minha evolução técnica para o ecossistema C#/.NET e Angular, com interesse em construir aplicações bem estruturadas, úteis e sustentáveis.”

CTAs:
- “Ver projetos”
- “Entre em contato”

Metadados:
- “Santa Catarina, Brasil”
- Estado de disponibilidade configurável. Não afirmar “disponível” sem opção para o proprietário editar.

Versão inglesa:
Eyebrow: “SOFTWARE DEVELOPER”
Headline: “Building solutions with code and purpose.”
Resumo:
“Full Stack Developer experienced in building and maintaining web applications, business systems and automations. My background includes industrial software, web platforms and ERP systems. I am currently focusing my technical growth on the C#/.NET and Angular ecosystem, with an interest in building useful, well-structured and maintainable applications.”

### Sobre
Título PT: “Tecnologia aplicada a problemas reais.”
Texto PT:
“Minha trajetória passa pelo desenvolvimento de sistemas web, suporte a ERP, automações e soluções para operações industriais. Gosto de entender o problema antes de escolher a tecnologia e de construir software que seja útil, claro e sustentável.”

Criar tradução natural em inglês.

### Experiência profissional
Exibir linha do tempo cronológica inversa, com empresa, cargo, período, resumo e tecnologias associadas.

1. SENSUS Software
- Cargo: Programador Full Stack Jr.
- Período: Julho/2025 – Junho/2026
- Descrição: Desenvolvimento de novas funcionalidades para produtos voltados ao chão de fábrica, incluindo soluções relacionadas a estoque e manufatura.
- Tecnologias associadas: C#, .NET e Vue.js.

2. Procel Software
- Cargo: Auxiliar de Suporte de TI
- Período: Maio/2024 – Julho/2025
- Descrição: Atendimento de suporte técnico de primeiro nível, manutenção, atualização e instalação do sistema ERP.
- Tecnologias/competências: ERP, suporte N1 e atendimento.

3. Ceon Tecnologia / Martinelli Labs
- Cargo: Programador Full Stack Jr.
- Período: Novembro/2021 – Janeiro/2024
- Descrição: Implementação de layouts e funcionalidades, correção de bugs e desenvolvimento/manutenção de plataformas web utilizando Yii2. Criação de automações em C# com Selenium para coleta de notas fiscais online.
- Tecnologias: PHP, Yii2, C#, Selenium, JavaScript, CSS e SQL.

Não inventar métricas, quantidade de usuários, resultados percentuais, promoções ou responsabilidades não listadas.

### Projetos em destaque
Exibir três cards. Dar destaque visual semelhante aos três, com uma ordem que valorize os projetos atuais e o case técnico. Cada card deve conter categoria, nome, descrição, status, tecnologias e links opcionais.

#### Projeto 1 — PsicoSaaS
Categoria: Plataforma SaaS / gestão de consultórios.
Status inicial configurável: “Em desenvolvimento”.
Descrição PT:
“Plataforma para apoiar a organização da rotina de consultórios e profissionais de psicologia.”
Descrição EN:
“A platform designed to support the daily operations of psychology practices.”
Tecnologias: obter do repositório se houver código do projeto; caso contrário, deixar configurável e não inventar stack.
Não inventar funcionalidades específicas, clientes, dados ou URL de demonstração.

#### Projeto 2 — Mercado no Controle
Nome alternativo conhecido: Smart Grocery.
Categoria: Aplicação de gestão de compras.
Status inicial configurável: “Em desenvolvimento”.
Descrição PT:
“Projeto pessoal voltado à organização de compras e informações de produtos, com foco em transformar necessidades cotidianas em funcionalidades práticas.”
Descrição EN:
“A personal project focused on organizing grocery purchases and product information, turning everyday needs into practical software features.”
A ideia discutida inclui comparação de preços e leitura de notas fiscais com apoio de IA. Não declarar esses recursos como concluídos sem evidência no repositório. Verificar stack real antes de exibi-la.

#### Projeto 3 — CRM e Roleta de Leads | San Remo Imóveis
Categoria: Desafio técnico Full Stack.
Status visual: “Concluído e publicado” / “Completed and deployed”. O usuário confirmou que finalizou e publicou o CRM. Apresente-o como projeto entregue, contextualizando que nasceu de um desafio técnico da San Remo Imóveis.
Descrição PT:
“Desafio técnico para desenvolvimento de um CRM imobiliário com gestão de leads, controle de presença de corretores por QR Code e distribuição automática round-robin. O escopo contempla autenticação e persistência com Supabase, interface em React/TypeScript e publicação na Vercel.”
Descrição EN:
“Technical challenge to build a real-estate CRM featuring lead management, broker attendance through QR codes and automatic round-robin distribution. The specified solution uses React/TypeScript, Supabase authentication and persistence, and Vercel deployment.”

Detalhes do escopo original do desafio:
- Stack exigida: React com TypeScript, Supabase para banco e autenticação, GitHub para código e Vercel para publicação. Uso de pelo menos uma ferramenta de IA era obrigatório.
- Gestor: consulta todos os leads, cadastra e edita contatos, vê leads sem responsável e aciona distribuição.
- Corretor: login, confirmação de presença e acesso apenas aos próprios leads; pode alterar etapa e registrar observações.
- Funil: Novo, Em contato, Visita agendada, Proposta, Ganho e Perdido.
- Campos do lead: nome, telefone, origem, interesse, etapa e responsável quando atribuído; e-mail opcional.
- Detalhes: observações com data.
- Leads sem responsável permanecem em um reservatório do gestor.
- QR Code renova automaticamente a cada 5 minutos; somente o código vigente confirma presença.
- A presença do corretor vale 5 horas após leitura.
- Renovação durante validade não duplica o corretor nem muda sua posição na fila.
- Depois de expirar, o corretor precisa confirmar presença novamente e entra no final da fila.
- Distribuição round-robin contínua: cada acionamento entrega o lead mais antigo ao próximo corretor habilitado.
- Corretores com presença expirada são ignorados.
- Não permitir atribuir o mesmo lead duas vezes.
- Informar quando não houver lead ou corretor elegível.
- Registrar histórico com lead, corretor e data.
- Controle de acesso deve ser aplicado também aos dados persistidos: gestor vê todos; corretor vê somente os seus.
- Interface responsiva com estados de loading, sucesso, erro e lista vazia.
- Entrega pedida: URL Vercel, repositório GitHub, contas demo de gestor/corretor, README, configuração reproduzível do banco, `.env.example` sem segredos, descrição das ferramentas de IA utilizadas e limitações conhecidas.

IMPORTANTE:
- O CRM foi concluído e publicado usando a stack do desafio (React/TypeScript + Supabase, com publicação na Vercel). Não apresentar React como stack principal do portfólio, que é Angular. Não inventar URL do deploy ou do repositório; deixar os campos configuráveis até serem fornecidos.
- Não afirmar que todas as funcionalidades foram implementadas só porque estavam no enunciado.
- Links de demo e repositório devem ser omitidos até serem fornecidos.
- Não inserir leads reais, credenciais ou dados sensíveis.

Cards devem suportar link de repositório e demo somente quando a URL estiver preenchida. Não renderizar botão desabilitado ou link fictício.

### Tecnologias
Separar em dois grupos:
- Foco atual: C#, .NET, ASP.NET Core, Angular, TypeScript, SQL, REST APIs, Git/GitHub.
- Experiência complementar: Vue.js, PHP, Yii2, JavaScript, Bootstrap, React, Quasar, Selenium, Xamarin, Unity, MVC e MVVM.

Não usar barras de progresso ou porcentagens de domínio, pois não há dados objetivos para sustentá-las.

### Formação
- Tecnólogo em Análise e Desenvolvimento de Sistemas — em conclusão durante 2026. Exibir “Conclusão prevista: 2026” ou equivalente, sem afirmar que já foi concluído.
- Técnico em Programação de Jogos.
- Instituições e datas não fornecidas: não inventar.

### Contato
- E-mail: jgltrindade@gmail.com
- LinkedIn: https://www.linkedin.com/in/jgltrindade
- GitHub: https://github.com/jgltrindade
- Não exibir telefone por padrão.
- CTA de e-mail deve usar `mailto:`.

## 6. Arquitetura e qualidade do código

Estrutura sugerida:

src/app/
  core/services/
    theme.service.ts
    language.service.ts
  shared/components/
    header/
    footer/
    project-card/
    section-heading/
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

Ajuste a estrutura à escala real do projeto; não crie abstrações excessivas. Preferir:
- Componentes standalone.
- Modelos TypeScript explícitos.
- Conteúdo em objetos/arrays tipados.
- Serviços pequenos para tema e idioma, ou signals se fizerem a solução mais simples.
- Componentes reutilizáveis onde há repetição real.
- SCSS organizado por componente e tokens globais.
- `track` adequado em loops.
- `OnPush` ou signals quando fizer sentido para a versão Angular instalada.
- Nenhum `any` desnecessário.
- Sem dependências não utilizadas.

## 7. Responsividade e acessibilidade

- Desktop: layout editorial com largura máxima, colunas e hierarquia visual clara.
- Tablet: reduzir colunas e espaçamentos sem comprimir textos.
- Mobile: navegação compacta, cards em coluna, CTAs com área de toque adequada.
- Evitar overflow horizontal.
- Usar landmarks semânticos: header, nav, main, section, footer.
- Um único H1.
- Labels acessíveis nos botões de tema e idioma.
- Menu mobile operável por teclado e com `aria-expanded`.
- Foco visível.
- Contraste adequado nos dois temas.
- Respeitar `prefers-reduced-motion`.
- Alt text descritivo em imagens; imagem decorativa com alt vazio.

## 8. SEO e compartilhamento

- `title`: “João Gabriel Lopes Trindade | Desenvolvedor Full Stack”
- Meta description em português, com conteúdo coerente com o foco C#/.NET e Angular.
- Open Graph title/description/image configuráveis.
- Favicon/wordmark simples “JG”.
- `lang` do documento acompanha o idioma ativo.
- Não inventar URL canônica ou imagem social hospedada; deixar comentário/documentação até existir domínio.

## 9. Regras de integridade do conteúdo

- Não inventar datas, empresas, cargos, diplomas, certificações, métricas, clientes, resultados, links, tecnologias usadas em cada projeto ou estado de conclusão.
- Se um dado não estiver disponível, criar campo de configuração vazio e ocultar o elemento no site.
- O CRM San Remo foi confirmado como concluído e publicado; descrevê-lo como projeto entregue.
- Não inventar métricas, resultados de negócio, URLs ou funcionalidades que não possam ser verificadas na aplicação.
- Manter a diferença entre stack do portfólio (Angular) e stack do desafio San Remo (React + TypeScript + Supabase).
- Não expor telefone por padrão.
- Não afirmar “disponível para trabalho” sem opção editável.

## 10. Plano de execução obrigatório

1. Inspecione os arquivos existentes, versão Angular, package.json e estrutura do projeto.
2. Resuma rapidamente o estado atual e apresente um plano curto de alterações.
3. Implemente a estrutura e os componentes.
4. Implemente conteúdo PT/EN, tema light/dark e opção de Hero com/sem foto.
5. Implemente os três projetos e a linha do tempo profissional.
6. Revise responsividade e acessibilidade.
7. Execute `npm install` somente se necessário.
8. Execute build de produção (`ng build` ou script equivalente).
9. Corrija erros e warnings relevantes.
10. Atualize README com instalação, desenvolvimento, build e publicação.
11. Ao final, informe arquivos principais alterados, comandos executados, resultado do build e quais dados ainda precisam ser preenchidos.

Não pare após apresentar o plano. Continue até entregar a implementação funcional, salvo se encontrar uma decisão destrutiva ou uma credencial/serviço externo indispensável.
