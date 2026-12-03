# Roadmap

> **The only place that says what to do next.** Every other doc explains *how* or *why* and never tracks status.
>
> **How to use it**
> 1. Look at **NOW** — pick the item with your name (or claim a free one by writing your name).
> 2. Details of any item → follow its ID to [`backlog.md`](backlog.md) (problems, evidence, fixes) or the step to the reference docs.
> 3. The PR that finishes an item **moves it to DONE in the same PR** (the `/pr` skill does this).
> 4. NOW holds **max 2 items per person**. When yours is done, pull the top of NEXT up.
> 5. Lost? Run **`/next`** in Claude Code — it reads this file, checks git, and tells you what's next.

Doc map: [`README.md`](README.md) · backlog: [`backlog.md`](backlog.md) · reference: [`reference/`](reference/) · SQL: [`db/`](db/) · conventions: [`../CONTRIBUTING.md`](../CONTRIBUTING.md)

---

## 🔥 NOW

| Item | Owner | Details |
|---|---|---|
| Insert the 2026/27 **cup** fixtures — knockout this season (`cup_group_stage = false`), waiting on the draw | Claudio | League fixtures are in: 182 matches, season opened 10/10, matchweek 1 played. No cup match exists yet. |
| Quick fix: `start_year/end_year` in cup views (B14) | Claudio | [`backlog.md`](backlog.md) B14 · the two #127/#122 regressions in this row were taken by Ricardo |
| Correr `docs/db/08_discipline_exclusion_flag.sql` em produção — o castigo "Excluido Taça Disciplina" não activa a flag (B21) | Ricardo | [`backlog.md`](backlog.md) B21 · script e rollback escritos e verificados contra os dados reais; falta a execução (backup primeiro) |

---

## ⏭️ NEXT (in order)

1. **Backup routine setup** — someone runs `npx supabase link --project-ref dmsocybvdzdzafpemybt` once; then first `supabase/schema.sql` (git) + data dump (private folder). Replaces the staging project (see Decisions). — *owner: Claudio*
2. **Saturday match entry**: make the weekly ficha → result → events → suspensions loop shorter (details: [`reference/data-entry.md`](reference/data-entry.md) E13–E17, [`backlog.md`](backlog.md) B6). One PR each, in this order. Suspensions and castigos stay manual (Q10). — *owner: Claudio*
   1. E15: upload the ficha to Supabase Storage and show it in the editor (steps 2.3.1 + 3.5.1). DB change (bucket + policies): backup first.
   - *Parked:* E12, suspension suggestions after saving events. Revisit once E16/E17 are in use.
3. **Phase 0 leftovers — queries**: match page loads every player of every season (B4); one suspensions query per calendar page instead of per card (P7 + N7). Step 0.2.5. *(B5 closed in #154.)*
4. **Server layout + metadata** (N2 → step 1.3.2 brought forward): page titles and WhatsApp link previews. Needs Q5 (OG image).
5. **Phase 1 tooling**: Vitest (1.2.1) → React Query (1.2.2) → `useSelectedSeason` (1.2.3) → constants (1.2.4) → domain utils with tests (1.2.5).

---

## ❓ Blocked — waiting for an answer

| Question | Blocks | Who answers |
|---|---|---|
| Q5 — Is there a 1200×630 league image for link previews? | N2 | Claudio |

*Answered:* Q10 (2026-12-02) suspensions and "Jogo Castigo" stay manual for now; `06_discipline_rules.sql` Part 2 is not run (it also needs fixing first, see [`backlog.md`](backlog.md) Q10). Part 1 (falta de comparência 200 → 50) is still to be decided on its own. · Q6 dropped — consent for the photos is the clubs' responsibility, not the site's; photos are shown so people can see who they are playing (N3). · Q1 double yellow counts as a red, 20 pts, current season onwards (B16) · Q2 yes, the Supertaça counts — cards already did, `matches_played` did not (N5) · Q3 yes, cup yellows count (regulation, Discipline art. 1: "no jogo seguinte (taça ou liga)") (B7) · Q4 domain = `https://liga-veteranos-sado.vercel.app` · Q7 public sign-ups are off (done in 0.1.2).

---

## 🗺️ LATER — phases and steps

Step IDs are used in branch names (`<type>/<step>-<desc>`). Item IDs (B1, M3…) → [`backlog.md`](backlog.md). Screen § → [`reference/screen-specs.md`](reference/screen-specs.md). E-items → [`reference/data-entry.md`](reference/data-entry.md).

### Phase 1 — Foundations
- **1.2.1** Vitest + RTL (`npm test`) · **1.2.2** React Query + `api/` · **1.2.3** `useSelectedSeason` (C3) · **1.2.4** `constants/enum.js`, `const.js` (C6) · **1.2.5** domain logic → `utils/` with tests (C5)
- **1.3.1** `theme/theme.js` (M1) · **1.3.2** server layout + `AppProviders`, remove DOM margin hack (M2, N2, N9, P6) · **1.3.3** AppShell: bottom nav, sidebar, Mais sheet (M4) · **1.3.4** replace every `window.innerWidth` / 768 (M1)
- **1.4.1** base UI kit · **1.4.2** MatchCard, StandingsTable, FormGuide, WeekStrip, EventTimeline · **1.4.3** `/dev/ui` page

### Phase 2 — Database & data  *(each change: backup first → SQL + rollback + verify → schema.sql updated)*
- **2.0.1** Stop exposing player personal data (N3) · **2.0.2** result validation + CHECK constraints (N4, B6)
- **2.1.1** `seasons` settings columns (E2) · **2.1.2** remove remaining season hardcodes + `/supertaca` route (C7)
- **2.2.1** standings triggers: recalc on delete (B15), auto-create standings rows (B17), double yellow (B16), Supertaça cards (N5) · **2.2.2** `match_events.team_id` + backfill (E8) · **2.2.3** screens read it (B2, B3, B4)
- **2.3.1** Supabase Storage + upload helper (P2) · **2.3.2** convert photos to WebP and migrate (P1)
- **2.4.1** SQL aggregations (P5), indexes (N11), set-based triggers (B18) · **2.5.1** *(optional)* transfer history / stable club id (E7, E9)

### Phase 3 — Admin area → 🏁 Season-ready
- **3.1.1** `/admin` shell + guard · **3.2.1** Nova época wizard (E1) · **3.3.1** Jogadores · **3.3.2** bulk add players
- **3.4.1** Calendário import/generate · **3.5.1** Resultado rápido (E3, B6) — *picker por equipa e ícones feitos em #177; faltam steppers do resultado, pesquisa e aviso golos ≠ resultado* · **3.6.1** Transferências · **3.7.1** automatic suspensions (E10) · **3.8.1** `ADMIN_GUIDE.md`

### Phase 4 — Public redesign, one page per PR ([`reference/screen-specs.md`](reference/screen-specs.md) §4, done-criteria §6)
- **4.1** Classificação (§4.2) *(mobile columns done in #124)* · **4.2** Calendário (§4.3, §4.9) *(strip + swipe done in #127)* · **4.3** Jogo + Supertaça (§4.4) · **4.4** Início (§4.1)
- **4.5** Equipa + Equipas (§4.5, §4.12) · **4.6** Marcadores (§4.6) · **4.7** Disciplina (§4.7, C4) · **4.8** Taça (§4.8) · **4.9** Galeria, Histórico, Informação, Login

### Phase 5 — Polish
- **5.1** PWA icons 192/512 + theme-color (M10) · **5.2** OG images per page · **5.3** dark mode · **5.4** Server Components + revalidate (P4) · **5.5** remove Tailwind / old theme / old components (C11, D4) · **5.6** Fechar época, computed winners (E11) · **5.7** branch cleanup (D5)
- *Optional:* staging Supabase project (S4) — only if the project grows or DB changes get riskier.

---

## ✅ DONE (newest first)

| Date | What | PR / ref |
|---|---|---|
| 2026-12-02 | Editor de jogo: eventos por equipa em vez de uma lista única com scroll — Casa à esquerda, formulário ao centro, Fora à direita (telemóvel: formulário em cima, as duas colunas por baixo). Agrupados por jogador e tipo ("× 4"), golos primeiro; cada coluna mostra "x de y golos" a laranja quando não bate com o resultado; auto-golo marcado "p.b.". E13, step 3.5.1 | #192 |
| 2026-12-02 | Disciplina (admin): "Motivo" e descrição dos castigos escritos sozinhos — tipo de suspensão (amarelos, duplo amarelo, vermelho direto, agressão, transitado) + escolha do jogo, que também põe a data do jogo; texto continua editável e há "Repor texto automático". Opção de criar o "Jogo Castigo" junto com a suspensão. Sem mudanças na BD. E17, step 3.7.1 | #191 |
| 2026-12-02 | Editor de jogo: vários golos do mesmo jogador num só clique — contador −/+ (1 a 9) ao escolher "Golo", gravados num único insert (todos ou nenhum); botão bloqueado enquanto grava. Campo do minuto removido (nunca usado: 0 de 4295 eventos). E14, step 3.5.1 | #190 |
| 2026-12-02 | Disciplina (admin): cada suspensão ativa mostra "x/y jogos" (jogos da equipa com resultado, qualquer competição, depois da data da suspensão) e "Por cumprir" quando já estão todos jogados; aviso no topo da página com essas suspensões, que abre a equipa no separador Suspensões. Só avisa — "Cumprir" continua manual. E16, step 3.7.1 | #189 |
| 2026-12-02 | Editor de jogo: aviso quando os golos registados (golos + auto-golos, por equipa) não batem com o resultado escrito — B6, step 3.5.1. Só avisa, não impede guardar (faltas de comparência não têm eventos) | #188 |
| 2026-11-09 | Classificação (desktop): the summary under the table drops `Total de Equipas` and the round count for season records — games played, goals, goals per game, home-win share, best attack and defence, biggest win, and the current runs (wins, unbeaten, winless, losses). Computed from the matches the page already loads; compact cards instead of the three large ones | #183 |
| 2026-11-09 | Disciplina: the management modal can now edit and delete existing suspensions and punishments (before it could only create, mark a suspension served and delete a punishment); deletions ask in a proper dialog instead of `window.confirm`. Still admin-only in the UI and behind the `admin_write` RLS policy | #182 |
| 2026-11-08 | Menu lateral: the Liga and Taça sections no longer repeat their own header — the first item is named after the page it opens (Classificação, Sorteio); `labelClosed` keeps the collapsed rail reading Liga/Taça | #181 |
| 2026-11-03 | Classificação: the draw dot in the last-5 form guide is a true yellow (`sports.drawDot`) instead of the crest gold, which read brown between the win green and loss red | #180 |
| 2026-11-02 | Ficha de jogo: the "A"/"B" letters over the number columns dropped, and the goals grid labelled "Casa"/"Fora" instead | #178 |
| 2026-11-01 | Editor de eventos: tipo de evento por ícones (cartões reais em vez de emoji) e uma combobox por equipa em vez de ~40 nomes numa só — E3 parcial, step 3.5.1 | #177 |
| 2026-10-17 | Ficha de jogo: a played match with no uploaded sheet now explains itself instead of opening a blank tab — 50 past matches are in that state | #175 |
| 2026-10-15 | Ficha de jogo: crest down to 15mm and lifted 1mm — it used to end exactly where "Campeonato" is drawn and to touch the rule under the header | #174 |
| 2026-10-11 | League tiebreakers follow the 2026/2027 regulation (art. 22): head-to-head, goal difference, Taça Disciplina, goals for, goals against — H2H away goals dropped (B20) | #169 |
| 2026-10-11 | Hotfix: Disciplina page empty for every season — ambiguous `players→teams` embed (PGRST201, from #153) now names `players_team_id_fkey` | #168 |
| 2026-10-08 | 2026/27 squad photos for every team, renamed to the camelCase convention and resized; new folders for the teams that joined | #155, #158–#163, #165–#167 |
| 2026-10-06 | Documentação page for 2026/27: regulation served from `public/docs` instead of Google Drive, Jokers card replaced by Elegibilidade (35+, no jokers), official balls updated | #157 |
| 2026-10-03 | Suspended players shown in the event editor instead of hidden, so old matches can still be edited (B5) — step 0.2.4b | #154 |
| 2026-10-05 | Vercel deploys unblocked: Node pinned to 24.x (`engines`) after Vercel discontinued Node 20 — every deploy since #149 (01/10) had failed | #156 |
| 2026-10-03 | Disciplina: adding a punishment refetches instead of reloading the browser (which silently reset the season); the page reads only the selected season's players — step 4.7 partial | #153 |
| 2026-10-01 | **M1 closed** — every breakpoint now comes from the theme: Equipas, Galeria and Jogos converted, finishing step 1.3.4 (Liga #145, Taça #146) | #149 |
| 2026-09-30 | Hotfix: league calendar crashed ("useMediaQuery is not defined", regression from #145); ESLint `no-undef` now fails the build on any undefined name | #148 |
| 2026-09-30 | Security headers, `poweredByHeader` off, admin check no longer case-sensitive, env-var build failure documented (N6, S3, N12) — step 0.3.4 | #136 |
| 2026-09-30 | `Footer.jsx` and `useCupMatches` deleted, `/taca/sorteio` redirects, unused import dropped (D2, D3) — step 0.3.2 | #135 |
| 2026-09-30 | `jspdf` loads on click: `/jogos/[id]` 335 kB → 224 kB (P3) — step 0.3.3 | #134 |
| 2026-09-30 | Team page mobile pass: calendar as stacked rows (no horizontal scroll), header name full width, page chrome trimmed — step 4.5 partial | #133 |
| 2026-09-30 | Stale hardcoded "qualificou-se automaticamente" note removed from the cup bracket (C7 partial) | #132 |
| 2026-09-30 | Cup knockout rounds labelled "Oitavos de Final"…"Final" instead of "J8"…"J1" — regression from #127 | #130 |
| 2026-09-30 | Match page mobile pass: reactive breakpoints, readable type at 360px, error state resets (M5 minimal, B11 follow-up) | #131 |
| 2026-09-29 | Docs restructure: `ROADMAP.md` as single status, `README.md`, `reference/`, `archive/`; `/next` skill; backup routine replaces staging | #128 |
| 2026-09-29 | Calendar matchweek strip, swipe, no giant "Jornada X"; cup week keys independent of screen width (M7, M9, B10) — step 4.2 partial | #127 |
| 2026-09-29 | robots.txt, sitemap.xml, web manifest (N10) — step 0.3.4 | #126 |
| 2026-09-29 | `dayjs` declared, 6 unused deps removed, `.npmrc` legacy-peer-deps (D1, N13) — step 0.3.1 | #125 |
| 2026-09-29 | Standings readable on phones, touch-safe hover, points badge contrast (M3, B12, N8) — step 0.2.6 | #124 |
| 2026-09-29 | Audit backlog (now `backlog.md`) | #119, #123 |
| 2026-09-29 | Match page "Jogo não encontrado" + error state (B11) — step 0.2.4 partial | #122 |
| 2026-09-29 | Calendars use `router.replace` for `?week=` (B9) — step 0.2.3 | #121 |
| 2026-09-29 | `/taca` season switch reloads data (B1) — step 0.2.1 | #120 |
| 2026-09-29 | Supertaça shows the match's own stadium; menu link → 2026/27 match (C7 partial) | #118 |
| 2026-09-28 | Team page no longer crashes without a roster photo | #117 |
| 2026-09-28 | Nav + PDF show the current season instead of 2025/2026 (C7 partial) | #116 |
| 2026-09-28 | Logos of the 3 new 2026/27 teams | #115 |
| 2026-09-28 | Season 2026/27 set up in DB: season, 14 teams, standings rows, Supertaça match 437 (manual) | — |
| 2026-09-27 | Supabase URL/key from env vars; public sign-ups off (S2) — step 0.1.2 | #114 |
| 2026-09-27 | RLS security fix applied and verified (S1) — step 0.1.1 | `docs/db/01_security_fix.sql` |
| 2026-09-27 | Project audit docs, DB types, Claude skills, conventions — step 0.1.0 | #113 |

---

## Decisions

| Date | Topic | Decision |
|---|---|---|
| 2026-09-27 | Approach | **Incremental** inside the current Next.js app; the site ships after every step. |
| 2026-09-27 | Stack | ✅ React Query · ✅ Vitest + RTL · ✅ Supabase Storage · ❌ TypeScript (new code stays JS) · ✅ full `/admin` area |
| 2026-09-29 | Staging DB | ❌ **No staging project for now.** Before any critical DB change: dump **schema** → commit `supabase/schema.sql`; dump **data** → private folder (never git — the repo is public). Every SQL change keeps: one transaction, rollback file, check query, self-rolling-back verify script; avoid match days. |
| 2026-09-29 | Status tracking | This file is the **only** status tracker. `backlog.md` = item details, `reference/` = how/why. The Trello board is a **read-only mirror** generated by `/sync-trello` (needs the Trello connector in the session) — nobody moves cards there. |

Target code structure (created progressively): see [`reference/app-overview.md`](reference/app-overview.md) §9.
