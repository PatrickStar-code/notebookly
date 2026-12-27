# Graph Report - notebookly  (2026-12-26)

## Corpus Check
- 80 files · ~13,565 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: .woff 2, (none) 1, .db 1)

## Summary
- 350 nodes · 948 edges · 30 communities (16 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9bbcef01`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dialogNewNote.tsx
- next
- cn
- DrawnButton
- dependencies
- react-toastify
- package.json
- compilerOptions
- components.json
- registerForm.tsx
- floating-dock.tsx
- @radix-ui/react-label
- tailwindcss
- scripts
- extends
- next.config.mjs
- postcss.config.mjs
- app/layout.tsx
- clsx
- class-variance-authority
- @radix-ui/react-progress
- notebookly@file:
- react-dom@^18.3.1
- @sendgrid/mail@^8.1.4
- @rocketseat/eslint-config@^2.2.2
- slate-hyperscript@^0.100.0
- slate-react@^0.112.0
- bcrypt-ts
- @tabler/icons-react
- tailwind-merge

## God Nodes (most connected - your core abstractions)
1. `cn()` - 47 edges
2. `react` - 34 edges
3. `DrawnButton()` - 25 edges
4. `next` - 24 edges
5. `auth` - 19 edges
6. `@prisma/client` - 18 edges
7. `DialogContent` - 17 edges
8. `DialogEditNote()` - 16 edges
9. `DialogNewNote()` - 16 edges
10. `DialogFooter()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Login()` --calls--> `auth`  [EXTRACTED]
  src/app/page.tsx → src/auth.ts
- `CreateNewNotebook()` --calls--> `auth`  [EXTRACTED]
  src/app/_actions/createNewNotebook.ts → src/auth.ts
- `EditNotebook()` --calls--> `auth`  [EXTRACTED]
  src/app/_actions/editNotebook.ts → src/auth.ts
- `PagesLayout()` --calls--> `auth`  [EXTRACTED]
  src/app/Main/layout.tsx → src/auth.ts
- `registerPage()` --calls--> `auth`  [EXTRACTED]
  src/app/register/page.tsx → src/auth.ts

## Import Cycles
- None detected.

## Communities (30 total, 14 thin omitted)

### Community 0 - "dialogNewNote.tsx"
Cohesion: 0.16
Nodes (33): @radix-ui/react-dialog@^1.1.2, @hookform/resolvers, @radix-ui/react-dialog, react-hook-form, react-toastify, CreateNewNotebook(), DeleteNote(), DeleteNotebook() (+25 more)

### Community 1 - "next"
Cohesion: 0.10
Nodes (22): @prisma/client, CreateNewNote(), EditNote(), getAllNotes(), logout(), onSubmit(), onSubmit(), AllNotesPage() (+14 more)

### Community 2 - "cn"
Cohesion: 0.11
Nodes (27): @radix-ui/react-icons@^1.3.1, @radix-ui/react-icons, BadgeProps, SentimentalBadge(), Badge(), BadgeProps, badgeVariants, Button (+19 more)

### Community 3 - "DrawnButton"
Cohesion: 0.24
Nodes (18): lucide-react, next, getNotesAndNameNoteboock(), NoteCard(), NotebookCard(), ButtonProps, DrawnButton(), HomeContent() (+10 more)

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, framer-motion@^11.11.13, @hookform/resolvers@^3.9.1, lucide-react@^0.456.0, next@^14.2.17, next-auth@^5.0.0-beta.25, @prisma/client@^5.22.0, @radix-ui/react-dropdown-menu@^2.1.4 (+14 more)

### Community 5 - "react-toastify"
Cohesion: 0.26
Nodes (7): react-quill@^2.0.0, react-quill, saveContentNote(), Editor(), handleSave(), ReactQuill, NotesPage()

### Community 6 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, eslint@^8.57.1, eslint-config-next@15.0.2, postcss@^8, prisma@^5.22.0, @types/node@^20, @types/react@^18, @types/react-dom@^18 (+12 more)

### Community 7 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "components.json"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 9 - "registerForm.tsx"
Cohesion: 0.14
Nodes (18): zod@^3.23.8, zod, login(), registerUser(), LoginForm(), Submit(), RegisterForm(), Submit() (+10 more)

### Community 10 - "floating-dock.tsx"
Cohesion: 0.17
Nodes (12): react, getDescInfo(), FloatingDockDemo(), InfoResponse, Sidebar(), SidebarProps, PagesLayout(), ILink (+4 more)

### Community 11 - "@radix-ui/react-label"
Cohesion: 0.20
Nodes (6): @radix-ui/react-label@^2.1.0, slate@^0.112.0, @splinetool/react-spline@^4.0.0, @radix-ui/react-label, slate, @splinetool/react-spline

### Community 12 - "tailwindcss"
Cohesion: 0.33
Nodes (5): tailwindcss-animate@^1.0.7, tailwindcss@^3.4.1, tailwindcss, tailwindcss-animate, config

### Community 13 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 14 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 17 - "app/layout.tsx"
Cohesion: 0.29
Nodes (3): ThemeToggleButton(), edu, metadata

## Knowledge Gaps
- **2 isolated node(s):** `next/core-web-vitals`, `next/typescript`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 70 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `floating-dock.tsx` to `dialogNewNote.tsx`, `next`, `cn`, `DrawnButton`, `dependencies`, `react-toastify`, `package.json`, `registerForm.tsx`, `app/layout.tsx`?**
  _High betweenness centrality (0.152) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.0990990990990991 - nodes in this community are weakly interconnected._
- **Why does `next` connect `DrawnButton` to `dialogNewNote.tsx`, `next`, `dependencies`, `react-toastify`, `package.json`, `registerForm.tsx`, `floating-dock.tsx`, `app/layout.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.10756302521008404 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `dialogNewNote.tsx`, `cn`, `react-toastify`, `package.json`, `registerForm.tsx`, `@radix-ui/react-label`, `tailwindcss`, `clsx`, `class-variance-authority`, `@radix-ui/react-progress`, `notebookly@file:`, `react-dom@^18.3.1`, `@sendgrid/mail@^8.1.4`, `@rocketseat/eslint-config@^2.2.2`, `slate-hyperscript@^0.100.0`, `slate-react@^0.112.0`, `bcrypt-ts`, `@tabler/icons-react`, `tailwind-merge`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._