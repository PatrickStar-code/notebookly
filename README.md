<div align="center">
  <img src="public/favicon.svg" alt="Notebookly Logo" width="84" height="84" />
  <h1>Notebookly</h1>
  <p>
    <strong>Seu caderno digital e diário pessoal com identidade desenhada à mão.</strong>
  </p>
  <p>
    Organize cadernos personalizados, escreva notas com editor rico ou escrita livre à caneta (stylus) e acompanhe seus sentimentos em um diário emocional com calendário mensal.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14-1c1917?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 14" />
    <img src="https://img.shields.io/badge/React-18-0284c7?style=for-the-badge&logo=react&logoColor=white" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5-2563eb?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Prisma-5-0f172a?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 5" />
    <img src="https://img.shields.io/badge/PostgreSQL-Database-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3" />
  </p>
</div>

---

## Sobre o Projeto

O **Notebookly** combina a sensação acolhedora de um caderno de papel (folhas pautadas, grade pontilhada, traços estilo *sketch* e marca-texto) com recursos modernos de organização digital. A aplicação é dividida em dois módulos independentes — **Cadernos** e **Diário** — pensados para separar estudos/projetos dos seus registros pessoais e emocionais.

## Funcionalidades

### Cadernos Personalizados
- **Identidade visual própria**: personalize cada caderno escolhendo entre **10 cores de capa**, **5 estilos visuais** (*Clássico*, *Pautado*, *Pontilhado*, *Marcante* e *Minimalista*), **12 ícones temáticos**, categoria/matéria, descrição e imagem de capa.
- **Organização rápida**: busque por título, categoria ou descrição, filtre por categoria e alterne entre visualização em **grade** ou **lista**.

### Notas e Editor Completo
- **Gestão de notas**: fixe notas importantes no topo (`pin`), busque por título, ordene por última atualização, data de criação ou ordem alfabética e visualize em grade ou lista.
- **Sub-notas em abas**: organize uma mesma nota ou página do diário em múltiplas sub-notas com títulos editáveis e modos independentes.
- **Editor de texto rico (React Quill)**: títulos, negrito, itálico, sublinhado, tachado, cores de texto e destaque, listas ordenadas, marcadores, checklists interativas, citações, blocos de código, alinhamento e links.
- **Modo escrita livre (Canvas / Stylus)**: suporte a escrita e desenho à mão livre com caneta sensível à pressão, marca-texto, borracha, paleta de cores e espessuras, desfazer/refazer, zoom de **25% a 250%** com expansão dinâmica do papel pautado, arrastar (*pan*) e **modo tela cheia**.
- **Anexos de mídia e links**: insira imagens (por upload ou URL, com legenda e visualização em *lightbox*) e cartões de links externos diretamente nas notas.

### Diário Emocional
- **Calendário mensal interativo**: navegue entre os meses, visualize os dias com registros marcados pelos emojis de humor e consulte ou crie entradas para o dia selecionado (com bloqueio automático de datas futuras).
- **Registro de sentimentos**: associe cada entrada do diário a uma das **21 emoções disponíveis** (como Feliz, Calmo, Grato, Inspirado, Ansioso, Nostálgico, Motivado, entre outras) e acompanhe o resumo emocional do mês.
- **Editor completo integrado**: escreva no diário usando texto rico, sub-notas, escrita livre à caneta e imagens.

### Upload de Imagens e Experiência
- **Upload seguro com Supabase Storage**: envio autenticado via `/api/upload` para capas de cadernos, notas e diário, com validação de tipo por assinatura binária (`JPG`, `PNG`, `WebP` e `GIF`), limite de **5 MB** e criação automática do bucket público quando necessário.
- **Autenticação completa**: cadastro com confirmação de senha, validação de formulários com Zod e login via NextAuth v5 (estratégia JWT) com senhas criptografadas usando `bcrypt-ts`.
- **Tema claro e escuro**: alternância instantânea entre modo claro (papel creme) e modo escuro, além de notificações estilizadas com a identidade *sketchbook* e layout responsivo (barra lateral no desktop e dock flutuante no mobile).

## Tecnologias Utilizadas

- **Framework & UI**: [Next.js 14 (App Router)](https://nextjs.org/), [React 18](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/), [Framer Motion](https://www.framer.com/motion/) e [Lucide React](https://lucide.dev/)
- **Editor & Notificações**: [React Quill](https://github.com/zenoamaro/react-quill), HTML5 Canvas (escrita livre) e [React Toastify](https://fkhadra.github.io/react-toastify/)
- **Formulários & Validação**: [React Hook Form](https://react-hook-form.com/) e [Zod](https://zod.dev/)
- **Banco de Dados & ORM**: [PostgreSQL](https://www.postgresql.org/) e [Prisma ORM](https://www.prisma.io/)
- **Autenticação & Segurança**: [NextAuth.js v5](https://authjs.dev/) e [bcrypt-ts](https://github.com/MRW-Code/bcrypt-ts)
- **Armazenamento de Mídia**: [Supabase Storage](https://supabase.com/storage)

## Estrutura do Projeto

```text
notebookly/
├── prisma/
│   ├── migrations/          # Histórico de migrações PostgreSQL
│   └── schema.prisma        # Modelos UserModel, NotebookModel, NoteModel e DiaryEntryModel
├── public/
│   ├── favicon.svg          # Favicon vetorial (identidade sketchbook)
│   ├── favicon.png          # Favicon PNG (512x512)
│   ├── favicon.ico          # Favicon multi-resolução (16/32/48px)
│   └── apple-touch-icon.png # Ícone para dispositivos Apple (180x180)
└── src/
    ├── auth.ts              # Configuração do NextAuth v5 (Credentials + JWT)
    ├── components/ui/       # Componentes base (Radix UI / Tailwind)
    ├── lib/
    │   ├── db.ts            # Instância do Prisma Client
    │   └── supabaseStorage.ts # Upload e validação de imagens no Supabase Storage
    └── app/
        ├── api/             # Rotas de API (/api/auth e /api/upload)
        ├── Main/            # Área autenticada (Cadernos, Notas e Diário)
        ├── register/        # Página de cadastro
        ├── _actions/        # Server Actions (auth, cadernos, notas e diário)
        ├── _components/     # Componentes da interface, editor e canvas livre
        ├── _constants/      # Temas de cadernos e mapa de emoções
        ├── _lib/            # Formatação de conteúdo/sub-notas e utilitários de data
        └── _schemas/        # Schemas Zod de validação
```

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- [PostgreSQL](https://www.postgresql.org/) (local ou gerenciado, como Supabase, Neon ou Railway)
- *(Opcional)* Projeto no [Supabase](https://supabase.com/) para habilitar o upload direto de imagens

## Como Executar Localmente

1. **Clone o repositório**

```bash
git clone https://github.com/PatrickStar-code/notebookly.git
cd notebookly
```

2. **Instale as dependências**

```bash
npm install
```

3. **Configure as variáveis de ambiente**

Copie o arquivo de exemplo e preencha suas credenciais:

```bash
cp .env.example .env
```

4. **Execute as migrações do banco de dados e gere o Prisma Client**

```bash
npx prisma migrate deploy
npx prisma generate
```

> Em ambiente de desenvolvimento local, você também pode usar `npx prisma migrate dev`.

5. **Inicie o servidor de desenvolvimento**

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no navegador.

## Variáveis de Ambiente

| Variável | Obrigatória | Descrição |
| --- | :---: | --- |
| `DATABASE_URL` | Sim | String de conexão do banco PostgreSQL usada pelo Prisma |
| `AUTH_SECRET` | Sim | Segredo usado pelo NextAuth v5 para assinar sessões JWT |
| `SUPABASE_URL` | Opcional* | URL do projeto Supabase (ex.: `https://seu-projeto.supabase.co`) |
| `SUPABASE_SECRET_KEY` | Opcional* | Chave secreta do Supabase usada apenas no servidor para upload de imagens |
| `SUPABASE_STORAGE_BUCKET` | Opcional | Nome do bucket no Supabase Storage (padrão: `notebookly-media`) |

\* *Necessárias apenas para o envio direto de imagens pelo endpoint `/api/upload` (capas de cadernos, notas e diário).*

## Scripts Disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Next.js |
| `npm run build` | Gera o Prisma Client e compila a aplicação para produção |
| `npm run start` | Executa a build de produção |
| `npm run lint` | Executa a verificação de lint com ESLint |
