# ETAP 1 — Raport: inwentaryzacja i analiza pluginu Maister

**Źródło:** `maister-master/` (plugin `3.0.0`, `interface_version` 2.16)
**Zakres:** `plugins/maister/` — 231 plików / ok. 4,08 MB. Warstwa repozytorium (`docs/`, `tests/`, `tools/`, `platforms/`, `Makefile`) analizowana jako kontekst, nie jako komponent do przeniesienia.
**Cel:** wyodrębnienie komponentów do użycia w OpenCode **bez instalowania Maistera** i **bez budowania odpowiednika pluginu**.
**Wersja dokumentu:** 2 (uwzględnia decyzje użytkownika; zastępuje wersję 1).

---

## 0. Decyzje przyjęte w tej wersji

| # | Decyzja | Skutek w raporcie |
|---|---|---|
| D1 | **Instalacja per projekt** | Korzeń komponentów = `.opencode/` w projekcie docelowym. Wariant globalny (`~/.config/opencode/`) odpada; wszystkie ścieżki w raporcie są projektowe. |
| D2 | **Prefiks `lre-maister-`** | Skille: `lre-maister-<nazwa>`. Agenci i komendy: katalog `lre-maister/` (namespace) → ID `lre-maister/<nazwa>`, komenda `/lre-maister/<nazwa>`. Zmiana jest mechaniczna i **nie zmienia głębokości katalogów**, więc importy relatywne w `.mjs` działają bez zmian. |
| D3 | **Jeden model per agent** | Źródłem prawdy jest `model:` w definicji agenta. Znika `subagents:` z `config.yml`, tiery planu i eskalacja modelu po niepowodzeniu. `dispatch-model` zostaje jako **cienki shim zgodności** (patrz §6.3) — 72 miejsca wywołań nie muszą być przepisywane hurtowo. |
| D4 | **Tylko dashboard HTML** | `hooks/display.mjs` + `types/index.d.ts` + `hooks/hooks.json` (`modules`) usunięte. Nie budujemy pluginu TUI. `display/*.json` i `dashboard.html` zostają — silnik dalej je pisze. |
| D5 | **Playwright MCP jako podstawa + wbudowany browser jako wygoda + `browser-probe.mjs`** | Adaptacja w 3 miejscach: `browser-tools.md` (lista preferencji), mapy nazw narzędzi w `e2e-test-verifier.md`, `user-docs-generator.md`, `mockup-studio/SKILL.md`. Szczegóły: §10.4. |
| D6 | **Usunięcie koncepcji free/pro** | `lib/editions.mjs` i `hooks/edition-check.mjs` usunięte; z `workflow.mjs` znika odmowa `edition-collision`; `state.mjs` traci gałęzie edycyjne. |

**Zasada nadrzędna:** nie powstaje plugin Maister dla OpenCode. Powstaje **zestaw natywnych artefaktów OpenCode** (skille, agenci, komendy, uprawnienia, konfiguracja) + zachowany korzeń komponentów, aby 89 skryptów Node działało bez przepisywania logiki.

---

## 1. Pełna struktura pluginu

```
plugins/maister/                                 231 plików
├── .claude-plugin/plugin.json                   1   manifest Claude Code
├── interface.json                               1   GENEROWANY publiczny interfejs (62 KB)
├── README.md, LICENSE                           2
├── types/index.d.ts                             1   kontrakt modułu hooków (display.mjs)
├── lib/                                         9   kod współdzielony przez >1 skill
│   ├── canonical.mjs        (emiter flow + atomowy zapis)
│   ├── editions.mjs         (kolizja edycji free/pro)              [USUŃ — D6]
│   ├── host.mjs             (SHIPPED_HOST = 'claude')              [ZMIEŃ — D1/D2]
│   ├── input-file.mjs       (jeden plik wejściowy JSON)
│   ├── open-file.mjs        (otwieranie pliku w przeglądarce)
│   ├── outbox-files.mjs     (skrzynka dispatchy — Pro/umbrella)
│   ├── run-dirs.mjs         (gdzie leży folder runu)
│   ├── state-scan.mjs       (czytnik „zamrożonej" jednej linii stanu)
│   └── stdin.mjs            (bezpieczny odczyt stdin)
├── hooks/                                       8                                  [USUŃ — D4/D5]
│   ├── hooks.json           (SessionStart×3, PreToolUse Bash, modules)
│   ├── block-destructive-commands.mjs
│   ├── edition-check.mjs
│   ├── skill-invocation-reminder.mjs
│   ├── post-compact-reminder.mjs
│   ├── display.mjs          (moduł UI, import 'claude-code', 38 KB)
│   ├── hand-over-question.mjs      (tylko build Copilot)
│   └── record-question-outcome.mjs (tylko build Copilot)
├── agents/                                     29  (frontmatter: name/description/color/[model]/[tools]/[skills])
├── commands/                                    5  (work + 4 × reviews-*)
└── skills/                                    175  (22 skille)
    ├── workflow-engine/       84  (SKILL + 9 refs + workflow.mjs + 55 lib + 18 plików workflowów)
    ├── docs-manager/          24  (SKILL + 15 standardów + INDEX + 2 JSON + 3 refs + 2 skrypty)
    ├── mockup-studio/         17  (SKILL + 4 refs + asset + 2 skrypty + 8 lib + serwer HTTP)
    ├── orchestrator-framework/ 8  (SKILL + 5 refs + dashboard.html + 1 skrypt)
    ├── standards-discover/     8  (SKILL + 5 promptów + 2 skrypty)
    ├── codebase-analyzer/      7  (SKILL + 6 refs)
    ├── init/                   5  (SKILL + 4 szablony)
    ├── research/               4  (SKILL + 3 refs)
    ├── product-design/         3  (SKILL + 2 refs)
    ├── implementation-verifier/2
    ├── standards-update/       2
    └── 11 × SKILL.md only: development, implementation-plan-executor, migration,
        performance, quick-bugfix, quick-design, quick-dev, quick-plan, run,
        update-branch, workflow-author
```

**Poza pluginem (repo, nieprzenoszone):** `docs/` (13), `tests/` (444), `tools/` (5), `platforms/copilot-cli/` (3), `.claude/rules/` (1), `.github/` (3), `Makefile`, `package.json`, `CLAUDE.md`.

**Rozkład typów w pluginie:** 121 `.md`, 89 `.mjs` (73 w skillach, 9 w `lib`, 7 w `hooks`), 6 `.yml` + 6 `.mmd`, 5 `.json`, 2 `.html`, 1 `.d.ts`.

---

## 2. Wszystkie skille (22)

ID w OpenCode = nazwa katalogu pod `.opencode/skills/`. Wszystkie dostają prefiks `lre-maister-`.

| # | Nowe ID | Pliki | Rola | Wywoływany przez | Kategoria |
|---|---|---|---|---|---|
| 1 | `lre-maister-workflow-engine` | 84 | Maszyna runów: ~30 verbów, stan, grafy, dashboard, freeze. Nie jest workflowem dla użytkownika. | inne skille, `/lre-maister/run` | **B + C** (host, `--host`, kształt pytania) |
| 2 | `lre-maister-development` | 1 | Hand-off do silnika; workflow `development` (15 faz + 10 bramek). | użytkownik, `/work` | B |
| 3 | `lre-maister-performance` | 1 | Hand-off; workflow `performance` (17 węzłów). | użytkownik, `/work` | B |
| 4 | `lre-maister-migration` | 1 | Hand-off; workflow `migration` (15 węzłów). | użytkownik, `/work` | B |
| 5 | `lre-maister-research` | 4 | Hand-off; workflow `research` (13 węzłów), bywa sub-runem. | użytkownik, `/work` | B |
| 6 | `lre-maister-product-design` | 3 | Hand-off; workflow `product-design` (11 węzłów), mockupy, brief. | użytkownik, `/work` | B |
| 7 | `lre-maister-mockup-studio` | 17 | Jeden „turn" = jedna wersja mockupów; grounding pack, serwer-widok, `--turn`, `--ground`. | użytkownik, węzły, quick-design | **B + C** (browser, serwer) |
| 8 | `lre-maister-run` | 1 | Start/resume workflowu po nazwie; `--list`, `--check`. | użytkownik | B |
| 9 | `lre-maister-workflow-author` | 1 | Autorstwo workflowów/overlayów w `.maister/workflows/`. | użytkownik | B |
| 10 | `lre-maister-init` | 5 | 8-fazowa inicjalizacja projektu; `AGENTS.md` zamiast `CLAUDE.md`. | użytkownik | **B** (AGENTS.md) |
| 11 | `lre-maister-standards-discover` | 8 | 9 faz; równoległe skanery, agregacja, wybór, zapis. | użytkownik, `init` | B (`TaskCreate`, `gh`) |
| 12 | `lre-maister-standards-update` | 2 | Dodaje standardy; kandydaci z zakończonych runów. | użytkownik, finalizacja | B |
| 13 | `lre-maister-docs-manager` | 24 | Wewnętrzny silnik dokumentacji: `.maister/docs/`, INDEX, **`agents-md-template.md`**, 15 standardów, mapy JSON. | `init`, `standards-*`, finalizacja | **B** (rename + AGENTS.md) |
| 14 | `lre-maister-codebase-analyzer` | 7 | Adaptacyjna równoległa analiza kodu + raport. | development/performance/migration/research | B |
| 15 | `lre-maister-implementation-plan-executor` | 1 | Wykonuje plan falami; albo oddaje pętlę `implementation-runner`. | węzeł implementation | **B + C** |
| 16 | `lre-maister-implementation-verifier` | 2 | Pętla weryfikacji: testy, 3 recenzje, merge, fix-passy, raport. | węzeł verification | **B + C** |
| 17 | `lre-maister-orchestrator-framework` | 8 | **Nie-wykonywalny** zbiór wzorców: reguła bramek, checklisty, styl HTML, **browser-tools.md**, dashboard.html. | czytany przez inne | B (czysta proza) |
| 18 | `lre-maister-quick-plan` | 1 | Plan bez edycji + bramka akceptacji. | użytkownik | **B + D** (`agent: plan`) |
| 19 | `lre-maister-quick-dev` | 1 | Implementacja wprost ze standardami. | użytkownik | B |
| 20 | `lre-maister-quick-bugfix` | 1 | TDD red/green + eskalacja złożoności. | użytkownik | **B + D** (`agent: plan`) |
| 21 | `lre-maister-quick-design` | 1 | Jedno pytanie projektowe → 2–4 opcje → decyzja; opcjonalne szkice. | użytkownik | B |
| 22 | `lre-maister-update-branch` | 1 | Merge default branch, konflikty, checki, commit, `move-base`. | użytkownik | B |

**Kluczowe odkrycie utrzymane w mocy:** w Claude Code skill `user-invocable` **też** jest komendą `/maister:<nazwa>` — dlatego README wymienia ~20 komend, a `commands/` ma 5 plików. W OpenCode te mechanizmy są rozdzielone: skill nie jest komendą. **16 skilli wymaga dodatkowych plików komend** (§4b).

---

## 3. Wszyscy agenci (29)

Docelowo: `.opencode/agents/lre-maister/<nazwa>.md` → ID `lre-maister/<nazwa>`, `mode: subagent`.

W źródle żaden agent nie ma `tools:` (poza buildem Copilot), tylko `project-analyzer` przypina `model: haiku`. Każdy nosi trzy zdania obowiązkowe: *containment*, *scratch-file*, *search-scope* — **zostają bez zmian**, bo są przenośne i chronią run.

| # | Agent (`lre-maister/…`) | Rola | Wywoływany przez | Kategoria |
|---|---|---|---|---|
| 1 | `task-classifier` | Klasyfikacja zadania → 5 typów lub workflow projektu. | `/work` | B |
| 2 | `project-analyzer` | Detekcja stacku/architektury/konwencji. | `init`, `standards-discover` | B (model → D3) |
| 3 | `codebase-analysis-reporter` | Scala surowe wyniki Explore w raport. | `codebase-analyzer` | B |
| 4 | `information-gatherer` | Zbieranie danych z kodu/docs/web, cytowania. | research | B |
| 5 | `research-planner` | Plan badania, metodologia, źródła. | research | B |
| 6 | `research-synthesizer` | Synteza, wzorce, rekomendacje. | research | B |
| 7 | `solution-brainstormer` | Alternatywy wg obszarów decyzji. | research/product-design | B |
| 8 | `solution-designer` | Architektura C4 + MADR. | research | B |
| 9 | `gap-analyzer` | Luka stan obecny ↔ docelowy. | development/migration | B |
| 10 | `bottleneck-analyzer` | Statyczna analiza wydajności (N+1, indeksy, O(n²), I/O). | performance | B |
| 11 | `specification-creator` | `spec.md` + analiza reużycia + pokrycie wymagań. | dev/perf/migration | B |
| 12 | `spec-auditor` | Niezależny audyt specyfikacji. | workflow, `/reviews-spec-audit` | B |
| 13 | `spec-conformance-review` | Zgodność zmiany ze specyfikacją/Decyzjami. | verifier, `/reviews-spec` | B |
| 14 | `code-risk-review` | Ryzyko: poprawność, błędy, bezpieczeństwo, CI. | verifier, `/reviews-code-risk` | B |
| 15 | `simplicity-review` | Zbędna złożoność względem skali projektu. | verifier, `/reviews-simplicity` | B |
| 16 | `implementation-planner` | Plan w grupach specjalności, TDD, kryteria. | dev/perf/migration | B |
| 17 | `task-group-implementer` | Wykonuje jedną grupę planu; kod, testy, raport. | runner/executor | B |
| 18 | `test-suite-runner` | Pełny suite; **jedyny** na whiteliście destrukcyjnych komend. | verification-runner | **B** (whitelist → permissions) |
| 19 | `e2e-test-verifier` | Weryfikacja w przeglądarce. | verification | **B + D5** |
| 20 | `user-docs-generator` | Dokumentacja użytkownika + zrzuty ekranu. | węzeł user-docs | **B + D5** |
| 21 | `verification-runner` | Cała pętla weryfikacji + zapis cykli. | implementation-verifier | **B + C** |
| 22 | `implementation-runner` | Cała pętla wdrożenia (fale, testy, log). | implementation-plan-executor | **B + C** (eskalacja → D3) |
| 23 | `docs-operator` | Operacje docs-manager. Ma `skills: [docs-manager]` (preload). | init, standards-*, finalizacja | **B** (brak preloadu) |
| 24 | `standards-scanner` | Skanuje jedno źródło standardów → YAML. | standards-discover ×N | B |
| 25 | `question-reader` | Drugi czytelnik pytania bramki. | workflow-engine (gate) | B |
| 26 | `ascii-mockup-generator` | Mockupy ASCII do pliku. | mockup-studio | B |
| 27 | `grounding-pack-builder` | Buduje i pieczętuje grounding pack. | mockup-studio `--ground` | B |
| 28 | `html-companion-writer` | `x.md` → `x.html` wg stylu. | węzły workflow | B |
| 29 | `explainer-writer` | Jedna strona HTML wyjaśniająca pytanie; check + breadcrumbs. | workflow, framework | B |

**Zmiany frontmattera (wszystkie 29):**

```yaml
---
description: <bez zmian>
mode: subagent
model: <jeden model — D3; mapowanie na dostawcę w §10.3>
permissions:
  - action: read
    resource: "*"
    effect: allow
  - action: edit
    resource: "*"
    effect: allow        # tam, gdzie agent pisze
  - action: shell
    resource: "git reset --hard*"
    effect: deny         # + pozostałe wzorce z §5
---
```

`color:` (nazwa koloru Claude Code) — usunąć lub zamienić na hex; OpenCode nie wymaga.
`skills: [docs-manager]` (tylko `docs-operator`) — zamienić na zdanie w treści: *„Load the `lre-maister-docs-manager` skill before any documentation operation."*
`tools:` — nie występuje w źródle; nie przenosimy.

---

## 4. Wszystkie komendy

### 4a. `commands/*.md` (5) — cienkie wrappery

Docelowo: `.opencode/commands/lre-maister/<nazwa>.md` → `/lre-maister/<nazwa>`.

| Komenda | Co robi | Deleguje do | Kategoria |
|---|---|---|---|
| `/lre-maister/work` | Jedyny punkt wejścia: parse inputu, resume, klasyfikacja, routing. | `lre-maister/task-classifier`, skille | B |
| `/lre-maister/reviews-spec` | Recenzja zgodności ze spec. | `lre-maister/spec-conformance-review` | B |
| `/lre-maister/reviews-code-risk` | Ryzyko w kodzie. | `lre-maister/code-risk-review` | B |
| `/lre-maister/reviews-simplicity` | Prostota. | `lre-maister/simplicity-review` | B |
| `/lre-maister/reviews-spec-audit` | Audyt specyfikacji. | `lre-maister/spec-auditor` | B |

Każda wywołuje `workflow.mjs dispatch-model --agent=maister:<agent> --host=claude` → po D3 **linia zostaje usunięta** (model bierze się z definicji agenta), a `dispatch-model` działa jako shim (§6.3).

### 4b. Skille `user-invocable` = 16 dodatkowych komend

`development`, `performance`, `migration`, `research`, `product-design`, `mockup-studio`, `run`, `workflow-author`, `init`, `standards-update`, `standards-discover`, `update-branch`, `quick-plan`, `quick-dev`, `quick-bugfix`, `quick-design`.

Szablon każdej (przykład `commands/lre-maister/development.md`):

```md
---
description: Run the development workflow (15 phases, 10 gates)
agent: build
---
Load the `lre-maister-development` skill and follow it exactly.
Task: $ARGUMENTS
```

Razem **21 komend**.

---

## 5. Hooki — i co je zastępuje

| Zdarzenie | Skrypt | Rola | Werdykt |
|---|---|---|---|
| `SessionStart` (`compact`) | `post-compact-reminder.mjs` | Po kompakcji przypomina `resume-check`, każe czytać SKILL przez `reference --at`, usuwa marker `.conventions`. | **D** — brak zdarzenia „po kompakcji" w OpenCode. Zastąpienie: akapit w `AGENTS.md` („wznów przez `resume-check`") + `session.hook("compaction")` (przed) jako opcja. |
| `SessionStart` (`*`) | `skill-invocation-reminder.mjs` | Wstrzykuje 4 reguły: skill-first, bramki, delegacja, plugin root. | **D** — treść przenoszona 1:1 do `AGENTS.md`. |
| `SessionStart` (`*`) | `edition-check.mjs` | Ostrzega o >1 edycji pluginu. | **E** — usunięte (D6). |
| `PreToolUse` (`Bash`) | `block-destructive-commands.mjs` | Blokuje `git stash`, `reset --hard`, `checkout .`, `clean`, `push --force`, `rm -rf` **tylko subagentom**; whitelist: `test-suite-runner`. | **D** — `permissions` w 29 agentach. `test-suite-runner` dostaje `allow`, reszta `deny`. |
| `modules` | `display.mjs` | Karta startu, pasek faz, panel bramki, „ciche linie". | **E** — usunięte (D4). Dashboard HTML zostaje. |
| (tylko Copilot) | `hand-over-question.mjs`, `record-question-outcome.mjs` | Podmiana/rozliczenie `ask_user`. | **E** — brak autopilota i odpowiednika zdarzeń. |

**Reguły z session-start (do `AGENTS.md`, treść zachowana):**

1. Każde `/lre-maister/*` najpierw ładuje swój skill; nie improwizuj procedury.
2. Orkiestrator pyta człowieka na **każdej** bramce; nie przechodzi dalej bez odpowiedzi.
3. Agent nigdy nie startuje workflowu, komendy ani skilla orkiestrującego; ładuje tylko skill, który nazywa jego własna instrukcja.
4. Ścieżki komponentów są względem `.opencode/`; nigdy nie zgaduj ścieżki bezwzględnej.

**Destrukcyjne wzorce (do `permissions`, w każdym agencie poza `test-suite-runner`):**

```
git stash*            (poza: git stash list, git stash show)
git reset --hard*
git checkout .*
git clean*
git push --force*
git push -f*
rm -rf*
```

W OpenCode `permissions` dopasowuje `resource` globem, więc złożone komendy (`&&`, heredoc) nie będą rozpoznane tak precyzyjnie jak w hooku. To akceptowalna degradacja: guard i tak dotyczył wyłącznie subagentów i tylko utraty danych.

---

## 6. Skrypty

### 6.1 Inwentarz

| Grupa | Ścieżka | Liczba | Przeznaczenie |
|---|---|---|---|
| Silnik — entrypoint | `skills/workflow-engine/scripts/workflow.mjs` | 1 (128 KB) | Jeden entrypoint, ~30 verbów, exec `node … <verb>`. |
| Silnik — moduły | `.../scripts/lib/*.mjs` | 55 | `state` (363 KB), `graph` (186 KB), `gate-brief` (175 KB), `node-brief`, `checkpoint`, `runner`, `subagents`, `dashboard`, `question-triage`, `question-set`, `definition`, `diagram`, `gate-index`, `findings-merge`, `subrun-*`, `move-base`, `review-brief`, `run-context`, `prior-context`, `policy`, `items`, `evidence`, `git-tree`, `reference`, `resume-check`, `artifact-paths`, `companions`, `complete`, `closing-walk`, `context-import`, `decision-areas`, `delivery-scope`, `display`, `display-files`, `driver`, `group-id`, `interface-shapes`, `locate`, `open-dashboard`, `plan-progress`, `plan-sync`, `project-profile`, `revise`, `scratch-dir`, `state-read`, `umbrella-facade`, `update-branch-result`, `workflow-config`, `ask-record`, `brief`, `area-brief`, `finding-brief`, `subagents`. |
| Mockup studio | `skills/mockup-studio/{scripts,scripts/lib,server}` | 11 | `turn.mjs` (46 KB), `frames.mjs`, `browser-probe.mjs`, `grounding`, `index-rows`, `render`, `shapes`, `slugs`, `versions`, `written-scope`, `server/index.mjs` (127.0.0.1:3847–3850). |
| Docs manager | `skills/docs-manager/scripts/` | 2 | `standards.mjs`, `docs-check.mjs`. |
| Standards discover | `skills/standards-discover/scripts/` | 2 | `check-findings.mjs`, `external-sources.mjs`. |
| Standards update | `skills/standards-update/scripts/` | 1 | `candidates.mjs`. |
| Orchestrator framework | `skills/orchestrator-framework/scripts/` | 1 | `check-explainer.mjs`. |
| Współdzielone | `lib/` | 9 | §1. |
| Hooki | `hooks/` | 7 | §5 (usuwane). |
| **Razem `.mjs`** | | **89** | |

Wszystkie: zero zależności, tylko `node:` builtins, Node ≥ 20, exec form bez shebang. **Cała warstwa wykonawcza jest przenośna.**

### 6.2 Pliki wymagające realnej zmiany kodu

| Plik | Zmiana | Dlaczego |
|---|---|---|
| `lib/host.mjs` | `SHIPPED_HOST = 'opencode'` | `state.mjs`, `subagents.mjs`, `resume-check.mjs`, `run-context.mjs`, `ask-record.mjs` czytają tę stałą. |
| `lib/editions.mjs` | **usunąć** | D6. |
| `lib/run-dirs.mjs`, `lib/state-scan.mjs`, `lib/canonical.mjs`, `lib/input-file.mjs`, `lib/open-file.mjs`, `lib/outbox-files.mjs`, `lib/stdin.mjs` | bez zmian | Czysty Node. |
| `scripts/lib/subagents.mjs` | uproszczenie: brak bloku `subagents`, brak tierów; funkcja zwraca model z definicji agenta | D3. |
| `scripts/lib/dispatch-model.mjs` (verb w `workflow.mjs`) | **shim**: wypisuje `agent: lre-maister/<n>`, `model: <z frontmattera>`, `note: model is fixed by the agent definition; do not pass a model` | D3, minimalizuje 72 miejsca wywołań. |
| `scripts/lib/state.mjs` | usunąć gałęzie `edition`; `host` = `opencode`; zachować `pendingMarker` | D6 + D1. |
| `scripts/lib/gate-brief.mjs`, `checkpoint.mjs`, `gate-index.mjs` | projekcja `--ask/--json` na `question` (jeden kształt OpenCode) | §10.5. |
| `scripts/lib/interface-shapes.mjs` | usunąć klucze `requestedSchema`/`ask_user`; zostawić jeden kształt | j.w. |
| `scripts/lib/run-context.mjs` | `CLAUDE.md` → `AGENTS.md`, `CLAUDE_PROJECT_DIR` → cwd | D1. |
| `scripts/lib/ask-record.mjs` | uprościć do `person`/`session` (bez `host`) | brak autopilota. |
| `scripts/lib/driver.mjs` | `terminal` = `question`; usunąć `cockpit`/`dispatch` | brak Pro. |

**Reszta (≈80 modułów) — bez zmian treści.** To jest najważniejszy wniosek: logika runu, grafu, stanu, bramek, dashboardu i mockupów jest przenośna w ~95%.

### 6.3 Dlaczego shim, a nie usunięcie verbu

`dispatch-model` występuje 72×. Usunięcie verbu wymusza edycję wszystkich miejsc i zostawia martwe odwołania w prozie. Shim:

- nie zmienia kształtu wywołania (`--agent=… --host=…`),
- wypisuje model, który i tak jest w definicji agenta,
- jawnie mówi „nie przekazuj modelu w wywołaniu",
- pozwala w przyszłości wrócić do modeli per-call, jeśli OpenCode je doda.

---

## 7. Szablony i pozostałe zasoby

| Zasób | Ścieżka źródłowa | Rola | Migracja |
|---|---|---|---|
| Szablon instrukcji projektu | `skills/docs-manager/references/claude-md-template.md` | Sekcja doklejana do pliku instrukcji | **RENAME → `agents-md-template.md`** (wymóg) + treść `CLAUDE.md` → `AGENTS.md` |
| Szablon indeksu | `.../references/index-md-template.md` | Szkielet `.maister/docs/INDEX.md` | bez zmian |
| Wzorce kandydatów | `.../references/standard-candidates.md` | Czym jest kandydat, jak pisać | A + `CLAUDE.md`→`AGENTS.md` |
| 15 standardów bazowych | `.../docs/standards/{global×5, backend, data×2, frontend×2, cli, mobile, jobs, infra, testing}` | Kopiowane do projektu | A |
| Rejestry standardów | `.../docs/standards-map.json`, `standards-groups.json` | Grupy → pliki | A |
| Indeks docs | `.../docs/INDEX.md` | Wzór indeksu | A |
| Dashboard | `skills/orchestrator-framework/assets/dashboard.html` (42 KB) | Operator dashboard | **A — jedyny UI (D4)** |
| Szablon mockupów | `skills/mockup-studio/assets/template.html` | Powłoka strony mockupu | A |
| Definicje workflow | `workflows/{development,performance,migration,research,product-design,mockup-studio}.yml` | Graf: węzły, bramki, `when`, `needs`, artefakty, `display` | A składnia; B nazwy agentów |
| Proza węzłów | `workflows/*.md` (development 59 KB) | Instrukcje węzłów | B (`plugin root`, `Task`, `AskUserQuestion`) |
| Diagramy | `workflows/*.mmd` | Wygenerowane Mermaid | A (regenerowalne) |
| Szablony init | `skills/init/references/{architecture,tech-stack,vision,roadmap}-templates.md` | Szkielety dokumentów | A |
| Checklisty/wzorce | `skills/orchestrator-framework/references/*` (5) | Reguła bramek, wzorce, styl HTML, **browser-tools** | B |
| Referencje silnika | `skills/workflow-engine/references/*` (9) | `writing-state`, `verbs`, `grammar`, `gates`, `sub-runs`, `in-node-questions`, `node-conventions`, `node-summaries`, `decision-areas` | B |
| Referencje analizy | `skills/codebase-analyzer/references/*` (6) | Metody analizy, discovery, pattern mining | A |
| Prompty skanerów | `skills/standards-discover/references/*` (5) | Prompty agentów i źródeł zewnętrznych | B (`gh`, `webfetch`) |
| Referencje research/design/mockup/verifier | 3+2+4+1 | Metodyki, wzorce, kontrakt turnu, grounding | A/B |
| Kontrakt typów | `types/index.d.ts` | Typy stanu `display.mjs` | **E** |
| Interfejs publiczny | `interface.json` (62 KB) | Generowany artefakt dev | **E** |

---

## 8. Mapa zależności

```
/lre-maister/<cmd>  (commands/lre-maister/*.md)
      │ subagent(agent="lre-maister/X")
      ▼
   AGENT X ──(czyta)──► .maister/... artefakty runu
      │ (nie startuje workflow — zdanie containment)

/lre-maister/<skill>  (komenda ładująca skill)
      │ skill("lre-maister-<name>")
      ▼
   SKILL ──► scripts/*.mjs ──► lib/*.mjs ──► (state, templates)
      │ subagent(agent="lre-maister/Y")
      ▼
   AGENT Y ──► scripts/*.mjs (docs-operator → docs-manager → docs-check)

WORKFLOW (yml) ──freeze──► orchestrator-state.yml
      │ węzeł: agent (bare name) + proza w <workflow>.md
      │ node-brief ◄── SKILL.md + references/*.md (przez `reference --at=`)
      ▼
   ENGINE VERBS ──► STATE (state.mjs) ──► run-dirs / state-scan / canonical
                              ├─► display/{status,next,banner}.json ──► dashboard.html
                              ├─► dashboard.html
                              └─► .ask.json / .ask.result.json ──► pytania
```

**Zależności pośrednie (potwierdzone w kodzie):**

1. `development` → `workflow-engine` → `workflows/development.yml` + `development.md` → `node-brief` czyta **sekcję** przez `reference.mjs` → `state.mjs` → `run-dirs`/`state-scan` → `lib/canonical.mjs`.
2. `standards-discover` → `standards-scanner` ×N → `check-findings.mjs` → `docs-operator` → `docs-manager` → `docs/standards/*` + mapy + INDEX + szablon → `docs-check.mjs`.
3. `implementation-plan-executor` → `implementation-runner` → `task-group-implementer` → `wave-start`/`group-done` → `plan-sync` → `plan-progress` → companion HTML.
4. `mockup-studio` → `turn.mjs` → `versions`/`grounding` → `input-file` + `canonical`; `--ground` → `grounding-pack-builder` → `ground-seal` → `.maister/docs/design-context/grounding.json`.
5. Każdy dispatcher → `dispatch-model` → `subagents.mjs` → (po D3) definicja agenta. **Punkt styku z hostem.**
6. Bramki → `gate-brief --checkpoint/--json/--ask/--request` → `checkpoint` + `gate-index` + `display-files` → `question`.
7. Hooki → `lib/editions.mjs` (usuwane) i `lib/host.mjs` (`SHIPPED_HOST` czytany przez `state`, `subagents`, `resume-check`, `run-context`, `ask-record`).
8. Każdy skill/agent → `<plugin root>/skills/<x>/scripts/…` (129 wystąpień `<plugin root>`, 195 „plugin root") → po migracji `.opencode/skills/lre-maister-<x>/scripts/…`.

---

## 9. Mechanizmy specyficzne dla Claude Code i ich status

| # | Mechanizm | Skala | Werdykt |
|---|---|---|---|
| 1 | Manifest `.claude-plugin/plugin.json` + marketplace | repo + plugin | **E** — brak odpowiednika, zbędne. |
| 2 | Namespace `maister:` | 262 wystąpienia | **C** — mechaniczna zamiana: `maister:<agent>` → `lre-maister/<agent>`, `maister:<skill>` → `lre-maister-<skill>`. |
| 3 | Skill tool + `SKILL.md` + `user-invocable` | 22 | **B** — `skill` + `SKILL.md` istnieją; `user-invocable` znika (skill ≠ komenda). |
| 4 | Agent + `Task`/`subagent_type` | 29 agentów, 24 `subagent_type` | **B** — `subagent`; brak modelu/effortu per call. |
| 5 | Slash commands | 5 + 16 | **B** — `commands/*.md`, nazwa z pliku, namespace przez katalog. |
| 6 | Hooki (`SessionStart`, `PreToolUse`, `modules`) | 4 rejestracje | **D/E** — `AGENTS.md` + `permissions`; brak zdarzeń startu/kompakcji. |
| 7 | Hooks module UI (`claude-code`, atomy, `ui.render`) | `display.mjs` 38 KB | **E** — D4. |
| 8 | `${CLAUDE_PLUGIN_ROOT}` | 13 plików | **B** — `.opencode` (stały korzeń). |
| 9 | `${CLAUDE_PROJECT_DIR}` / `cwd` | 9 miejsc | **B** — cwd sesji. |
| 10 | `AskUserQuestion` | 42 | **C** — `question`; `multiSelect`→`multiple`. |
| 11 | Model/effort per dispatch | 72 `dispatch-model` | **C → shim** — D3. |
| 12 | `EnterPlanMode`/`ExitPlanMode` | quick-plan, quick-bugfix | **D** — `agent: plan` w komendzie. |
| 13 | `TaskCreate`/`TaskUpdate` | standards-discover (8×) | **D** — todo OpenCode albo usunięcie listy. |
| 14 | `WebFetch`/`WebSearch` | 13 | **A** — `webfetch`/`websearch`. |
| 15 | `Read/Write/Edit/Bash/Glob/Grep` | cała proza | **A** — `read/write/edit/bash/glob/grep`. |
| 16 | `Explore` agent type | codebase-analyzer | **A** — wbudowany `explore`. |
| 17 | MCP `mcp__github`, `mcp__jira`, `mcp__claude-in-chrome__*` | interface.json + proza | **B** — `mcp.servers`; chrome → Playwright (D5). |
| 18 | `.claude/rules/` (path-scoped) | repo | **E** — zbędne dla konsumenta. |
| 19 | Edycje free/pro, `MAISTER_SESSION_SETTINGS` | `editions.mjs` | **E** — D6. |
| 20 | Autopilot / `.ask.result.json` | hooki Copilot | **E** — brak autopilota. |
| 21 | `.maister/` (docs, tasks, workflows, scratch, display) | 300+ wzmianek | **A** — czysta konwencja danych. |

---

## 10. Odpowiedniki w OpenCode (po decyzjach)

### 10.1 Zasada korzenia

Korzeń komponentów = **`.opencode/` w projekcie docelowym** (D1). Wtedy:

```
${CLAUDE_PLUGIN_ROOT}/skills/workflow-engine/…  →  .opencode/skills/lre-maister-workflow-engine/…
${CLAUDE_PLUGIN_ROOT}/lib/…                     →  .opencode/lib/…
CLAUDE_PROJECT_DIR                              →  katalog projektu (cwd sesji)
```

Ponieważ prefiks `lre-maister-` jest doklejany do **nazwy katalogu**, a nie dodawany jako poziom, głębokość `skills/<x>/scripts/lib/` się nie zmienia. Importy typu `../../../../lib/host.mjs` działają **bez edycji**. To główny powód, dla którego prefiks jest bezpieczny.

### 10.2 Mapowanie tabelaryczne

| Claude Code | OpenCode (natywne) | Uwaga |
|---|---|---|
| `skills/<n>/SKILL.md` | `.opencode/skills/lre-maister-<n>/SKILL.md` | ID = nazwa katalogu |
| `agents/<n>.md` | `.opencode/agents/lre-maister/<n>.md` | ID `lre-maister/<n>` (zagnieżdżenie = namespace) |
| `commands/<n>.md` | `.opencode/commands/lre-maister/<n>.md` | `/lre-maister/<n>` |
| `tools:` w agencie | `permissions:` (action/resource/effect) | allow/ask/deny |
| `model: haiku` | `model: <provider>/<model>` | jeden model per agent (D3) |
| `skills: [docs-manager]` | zdanie w treści agenta | brak preloadu |
| `hooks.json` SessionStart | `AGENTS.md` (+ `instructions`) | statyczny blok reguł |
| `hooks.json` PreToolUse Bash | `permissions` per agent | 6 wzorców |
| `display.mjs` | `assets/dashboard.html` | D4 |
| `AskUserQuestion` | `question` (`multiple`) | zmiana projekcji |
| `Task(subagent_type)` | `subagent(agent, prompt)` | bez modelu |
| `Skill("maister:x")` | `skill("lre-maister-x")` | ID z prefiksem |
| `WebFetch`/`WebSearch` | `webfetch`/`websearch` | 1:1 |
| `CLAUDE.md` | `AGENTS.md` | + `agents-md-template.md` |
| `mcp__github`/`mcp__jira` | `mcp.servers` w `opencode.jsonc` | konfiguracja |
| `.maister/` | `.maister/` | bez zmian |

### 10.3 Modele — jeden model per agent (D3)

- Każdy agent ma **jedno** `model:` w frontmatterze. Wartość wybiera użytkownik; raport nie narzuca dostawcy.
- `haiku` (tylko `project-analyzer`) → model „lekki" wskazany przez użytkownika.
- `config.yml` **traci** blok `subagents:` (tiery, `by-plan-tier`, `one-step model escalation`). Silnik go ignoruje, jeśli pozostanie — ale lepiej usunąć, by nie sugerował działania.
- `implementation-runner` po niepowodzeniu grupy **nie eskaluje modelu**; eskalacja zastąpiona ponowną próbą z mocniejszym promptem/wskazówką i — przy drugim niepowodzeniu — pytaniem do człowieka. To zachowuje intencję („nie brnij w kółko"), nie wymaga modeli per-call.
- `dispatch-model` → shim (§6.3).

### 10.4 Przeglądarki (D5)

**Podstawa: Playwright MCP** (`@playwright/mcp`) w `opencode.jsonc`:

```jsonc
{
  "mcp": {
    "servers": {
      "playwright": {
        "type": "local",
        "command": ["npx", "@playwright/mcp@latest"],
        "environment": { "PLAYWRIGHT_MCP_OUTPUT_DIR": ".maister/scratch/browser" },
        "enabled": true
      }
    }
  }
}
```

Powody takiego wyboru (zgodnie z decyzją): przenośny, jednolite nazwy narzędzi dla wszystkich agentów, **działa w subagentach** — inaczej niż wbudowany browser.

**Warstwa wygody: wbudowany browser OpenCode** — tylko sesja główna, do podglądu galerii mockupów i szybkich checków. Nie jest podstawą agentów, bo jego dostępność w subagentach jest zależna od konfiguracji narzędzi i od tego, że działa w aplikacji desktopowej (pliki przechodzą między maszynami jako bajty).

**Zachowane: `browser-probe.mjs`** — bez zmian; sonduje dostępność narzędzia i zapisuje wynik.

**Trzy miejsca adaptacji (dokładnie tak, jak w decyzji):**

1. **`skills/orchestrator-framework/references/browser-tools.md`** — przepisanie sekcji „Which tool":
   - preferencja 1: Playwright MCP (`browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_press_key`, `browser_evaluate`, `browser_resize`, `browser_console_messages`, `browser_take_screenshot`, `browser_file_upload`);
   - preferencja 2: wbudowany browser OpenCode (`browser.*`, 44 narzędzia; sesja główna; dokładne nazwy potwierdzić przy implementacji);
   - preferencja 3: brak → ostrzeżenie w dotychczasowym kształcie („No browser tool in this session…"), ścieżka bez przeglądarki bez zmian;
   - usunąć wiersze `playwright-cli`, `Claude in Chrome`, `Claude_Browser__*` oraz akapit o `playwright-cli` i `.playwright-cli/`;
   - `PLAYWRIGHT_MCP_OUTPUT_DIR` zostaje (MCP go respektuje), katalog z `scratch-dir --for=browser` zostaje;
   - zdanie o `import_command`: w OpenCode nie ma importu — plik wskazany przez MCP kopiujemy `bash`/`read` do folderu docelowego (albo MCP pisze od razu pod `filename`).
2. **`agents/e2e-test-verifier.md`** — mapa nazw: `navigate`→`browser_navigate`, `snapshot`→`browser_snapshot`, `click`→`browser_click`, `fill/type`→`browser_type`, `press`→`browser_press_key`, `eval`→`browser_evaluate`, `screenshot`→`browser_take_screenshot` (z `filename`), `console`→`browser_console_messages`, `resize`→`browser_resize`. Reszta procedury (scenariusze, dowody, raport, porównanie z mockupem) bez zmian.
3. **`agents/user-docs-generator.md`** i **`skills/mockup-studio/SKILL.md`** — te same nazwy + zdanie, że galeria otwiera się w domyślnej przeglądarce, gdy użytkownik jest przy terminalu, a w przeciwnym razie podawana jest ścieżka.

### 10.5 Pytania i bramki

- `gate-brief --ask` / `--json` / `--request` zachowuje logikę; zmienia się **projekcja** na `question`:
  - `questions[]` → `questions[]`,
  - `options[]` → `options[{label, description}]`,
  - `multiSelect` → `multiple`,
  - `header` → `header` (≤30 znaków — już spełnione w źródle).
- `question-reader` (drugi czytelnik) zostaje bez zmian.
- `driver.kind`: tylko `terminal`; `cockpit`/`dispatch` usunięte (brak Pro).
- `.ask.json` / `.ask.result.json` — `ask-record.mjs` uproszczony do zapisu odpowiedzi; bez rozróżnienia `person`/`host`.

### 10.6 UI (D4)

- `display.mjs`, `types/index.d.ts`, `hooks.json` — **usunięte**.
- `display-files.mjs` **zostaje**: pisze `status.json`, `next.json`, `banner.json`.
- `dashboard.html` + `open-dashboard.mjs` **zostają**: to jedyny interfejs wizualny.
- `MAISTER_NO_OPEN=1` honorowane (nie otwieraj przeglądarki w CI/subagenci).

### 10.7 Edycje (D6)

- `lib/editions.mjs`, `hooks/edition-check.mjs` — usunięte.
- `workflow.mjs`: usunięta odmowa `edition-collision`.
- `state.mjs`: usunięte gałęzie `edition`/`MAISTER_SESSION_SETTINGS`.
- `docs-manager` / `standards-*`: usunięte wzmianki o edycjach w prozie.

---

## 11. Docelowa struktura katalogów

```
<projekt>/
├── AGENTS.md                                  ← odpowiednik CLAUDE.md (pointer do .maister/docs/INDEX.md)
├── opencode.jsonc                             ← permissions, mcp.playwright, instructions[]
├── .opencode/                                 ← KORZEŃ KOMPONENTÓW („plugin root")
│   ├── skills/
│   │   ├── lre-maister-workflow-engine/
│   │   │   ├── SKILL.md
│   │   │   ├── references/*.md                (9)
│   │   │   ├── scripts/workflow.mjs
│   │   │   ├── scripts/lib/*.mjs              (55)
│   │   │   └── workflows/*.{yml,md,mmd}       (18)
│   │   ├── lre-maister-docs-manager/
│   │   │   ├── SKILL.md
│   │   │   ├── references/agents-md-template.md      ← ZMIENIONA NAZWA
│   │   │   ├── references/{index-md-template,standard-candidates}.md
│   │   │   ├── docs/{INDEX.md,standards-map.json,standards-groups.json,standards/**}
│   │   │   └── scripts/{standards,docs-check}.mjs
│   │   ├── lre-maister-mockup-studio/{SKILL.md,assets,references,scripts,server}
│   │   ├── lre-maister-orchestrator-framework/{SKILL.md,assets/dashboard.html,references,scripts}
│   │   ├── lre-maister-codebase-analyzer/
│   │   ├── lre-maister-standards-discover/
│   │   ├── lre-maister-standards-update/
│   │   ├── lre-maister-init/
│   │   ├── lre-maister-research/
│   │   ├── lre-maister-product-design/
│   │   ├── lre-maister-implementation-verifier/
│   │   └── lre-maister-{development,performance,migration,run,workflow-author,
│   │                     update-branch,quick-plan,quick-dev,quick-bugfix,
│   │                     quick-design,implementation-plan-executor}/SKILL.md
│   ├── agents/lre-maister/                    ← 29 agentów, ID = lre-maister/<nazwa>
│   │   ├── task-classifier.md … verification-runner.md
│   ├── commands/lre-maister/                  ← 21 komend = /lre-maister/<nazwa>
│   │   ├── work.md
│   │   ├── reviews-{spec,code-risk,simplicity,spec-audit}.md
│   │   └── {development,performance,migration,research,product-design,
│   │       mockup-studio,run,workflow-author,init,standards-update,
│   │       standards-discover,update-branch,quick-plan,quick-dev,
│   │       quick-bugfix,quick-design}.md
│   └── lib/*.mjs                              ← 8 modułów (editions.mjs usunięty)
│       (canonical, host['opencode'], input-file, open-file, outbox-files,
│        run-dirs, state-scan, stdin)
└── .maister/                                  ← DANE (bez zmian)
    ├── config.yml                             (bez bloku subagents)
    ├── docs/{INDEX.md,project/,standards/,design-context/}
    ├── tasks/<typ>/<data-nazwa>/
    ├── workflows/
    ├── scratch/
    ├── standard-candidates/
    └── display/                               (status/next/banner.json → dashboard)
```

**Reguły rozmieszczenia**

- Zachowujemy oryginalne nazwy podkatalogów `references/`, `assets/`, `scripts/`, `server/`, `docs/` — kolizji nie ma.
- Prefiks `lre-maister-` dotyczy **tylko** nazw katalogów skilli oraz namespace'ów agentów/komend; pliki wewnątrz zachowują nazwy.
- **Nie przenosimy:** `hooks/`, `types/`, `.claude-plugin/`, `interface.json`, `lib/editions.mjs`.
- `AGENTS.md` jest generowany przez `docs-manager` z `agents-md-template.md`; w repo deweloperskim `CLAUDE.md` → `AGENTS.md`.

---

## 12. Czego nie da się przenieść bezpośrednio

| Komponent | Dlaczego | Co zostaje / co tracimy |
|---|---|---|
| `hooks/display.mjs` + `types/index.d.ts` | Zamknięte API modułów hooków Claude Code (`import { atom, read, update } from 'claude-code'`, `ui.render`, `AbovePrompt`, `ToolUse`, `ToolGroup`). Brak w OpenCode V2 server plugin. | **Utrata (D4, świadoma):** pasek faz nad promptem, karta startu runu, panel bramki nad pytaniem, „ciche linie". **Zostaje:** dashboard HTML + `display/*.json`. |
| `SessionStart` (skill-invocation-reminder) | Brak zdarzenia startu sesji. | **Zastąpienie:** `AGENTS.md` + `instructions`. **Utrata:** gwarancja wstrzyknięcia w każdej sesji (AGENTS.md jest jednak czytany zawsze, więc degradacja jest mała). |
| `SessionStart (compact)` | Brak zdarzenia „po kompakcji". | **Utrata:** przypomnienie o `resume-check`. **Łagodzenie:** reguła resume w `AGENTS.md` + `session.hook("compaction")` (przed kompakcją). |
| `PreToolUse` guard | Brak hooka per-tool z decyzją „deny" dla Bash. | **Zastąpienie:** `permissions` per agent. **Utrata:** brak parsowania złożonych komend; reguły są globami. Guard dotyczył tylko subagentów — zakres zachowany. |
| `dispatch-model` + `subagents.mjs` (pełna wersja) | Brak modelu/effortu per wywołanie subagenta. | **Utrata (D3, świadoma):** eskalacja modelu po niepowodzeniu, tiery planu. **Zastąpienie:** `model:` per agent + ponowna próba z lepszym promptem + pytanie do człowieka. |
| `gate-brief --ask/--json` | Inny kształt pytania. | **Przepisanie projekcji**; logika bramek zostaje. |
| `EnterPlanMode`/`ExitPlanMode` | Brak narzędzi. | **Zastąpienie:** `agent: plan` w komendzie lub treść „plan without editing, then ask". |
| `TaskCreate`/`TaskUpdate` | Narzędzia todo Claude Code. | **Zastąpienie:** todo OpenCode albo usunięcie listy. |
| `playwright-cli` / `claude-in-chrome` / `Claude_Browser__*` | Nie istnieją w OpenCode. | **Zastąpienie (D5):** Playwright MCP + wbudowany browser. |
| `editions.mjs` / `edition-check.mjs` | Pojęcie edycji nie istnieje. | **Usunięcie (D6).** |
| `hand-over-question.mjs`, `record-question-outcome.mjs` | Copilot + autopilot. | **Usunięcie.** |
| Marketplace/manifest, `platforms/`, `.github/`, `tools/`, `tests/` (444), `Makefile`, `package.json` | Dystrybucja i dev-tooling. | **Poza zakresem.** `tests/` warto zachować **jako harness walidacyjny silnika** (`node --test`), nie jako komponent. |
| `docs/` repo (13) | Dokumentacja repozytorium. | **Zostaje jako referencja**, nieinstalowana. |

---

## 13. Proponowana kolejność migracji

| Etap | Zakres | Brama akceptacyjna |
|---|---|---|
| **0. Szkielet** | Utworzenie `.opencode/{skills,agents,commands,lib}`, `opencode.jsonc`, `AGENTS.md`, `.maister/`. Kopia 1:1 `plugins/maister/**` bez zmian treści (punkt wyjścia do diffu). | `node .opencode/skills/lre-maister-workflow-engine/scripts/workflow.mjs --help` startuje. |
| **1. Fundament** | `CLAUDE_PLUGIN_ROOT`→`.opencode`; `<plugin root>/skills/<x>`→`<plugin root>/skills/lre-maister-<x>` (145+17+13 wystąpień); `CLAUDE_PROJECT_DIR`→cwd; `claude-md-template.md`→`agents-md-template.md`; `CLAUDE.md`→`AGENTS.md` (proza + `run-context.mjs`); `host.mjs`→`'opencode'`; usunięcie `editions.mjs`. | `validate` na wszystkich 6 definicjach przechodzi; `docs-check.mjs` czysty; brak martwych odwołań do `editions`. |
| **2. Agenci** | 29 plików: katalog `lre-maister/`, `mode: subagent`, `color` usunięty, `model:` jeden, `permissions` zamiast hooka, `skills:`→zdanie, `subagent_type`→`agent`. | `subagent(agent="lre-maister/task-classifier")` startuje i zwraca YAML. |
| **3. Skille + komendy** | Frontmatter 22 skilli; 21 komend; `Skill("maister:x")`→`skill("lre-maister-x")`; `Read/Write/Bash/WebFetch`→open-code. | `/lre-maister/work` klasyfikuje; `/lre-maister/development` startuje run. |
| **4. Bramki** | Projekcja `gate-brief` na `question`; `interface-shapes.mjs` jeden kształt; `driver` tylko `terminal`; `ask-record` uproszczony. | Bramka `gap-approval` zadaje pytanie i przyjmuje odpowiedź; stan zapisany. |
| **5. Hooki→natywne** | `permissions` destrukcyjne w 29 agentach (whitelist: `test-suite-runner`); reguły session-start → `AGENTS.md`; usunięcie `hooks/`, `types/`, `display.mjs`. | `git reset --hard` odmówione w subagencie, dozwolone w sesji głównej. |
| **6. Model/delegacja** | `dispatch-model` shim; `subagents.mjs` bez tierów; usunięcie `subagents:` z `config.yml`; eskalacja → ponowna próba + pytanie. | `implementation-runner` rusza z modelem z definicji agenta; brak odwołań do tierów. |
| **7. Dokumentacja/standardy** | `docs-manager`: AGENTS.md, nowa nazwa szablonu; `init` fazy 5/6/8; `standards-discover` bez `TaskCreate`; `standards-*` bez edycji. | `/lre-maister/init` w scratch-projekcie tworzy `.maister/docs` + `AGENTS.md`. |
| **8. Browser (D5)** | `browser-tools.md` preferencje; mapy nazw w `e2e-test-verifier.md`, `user-docs-generator.md`, `mockup-studio/SKILL.md`; rejestracja Playwright MCP. | `e2e-test-verifier` nawiguje, robi zrzut do `verification/screenshots/`; brak MCP → ostrzeżenie, nie błąd. |
| **9. E2E** | Scratch-projekt: `init` → `development` (feature) → bramki → implementation → verification → finalization; `mockup-studio --turn`; `research` jako sub-run. | `run-complete`; artefakty + dashboard; brak ścieżek `CLAUDE_*`. |
| **10. Porządki** | Usunięcie `interface.json`, `.claude-plugin/`, hooków Copilot; decyzja o `tests/`, `docs/`, `tools/`; diff 1:1 jako kontrola. | Drzewo = §11, zero martwych ścieżek. |

**Względna pracochłonność:** 0 ~2%, 1 ~10%, 2 ~15%, 3 ~15%, 4 ~15%, 5 ~5%, 6 ~10%, 7 ~10%, 8 ~8%, 9 ~8%, 10 ~2%.
**Największe ryzyko:** etap 4 (kontrakt pytań) i etap 1 (globalna podmiana ścieżek — wymaga skryptu i weryfikacji diffem).

---

## 14. Klasyfikacja zbiorcza

| Klasa | Co | Szacunek |
|---|---|---|
| **A — bezpośrednie przeniesienie** | 6 `.yml` + 6 `.mmd`, 8 modułów `lib` (poza `host`), 55 modułów silnika, 8 skryptów skillowych, 15 standardów, 2 mapy JSON, 4 szablony `init`, ~30 referencji pojęciowych, 2 assety HTML, `.maister/` jako konwencja | **~140 plików** |
| **B — adaptacja** | 22 `SKILL.md`, 29 agentów, 21 komend, 9 referencji silnika, 5 referencji frameworka, 5 promptów skanerów, 6 proz węzłów `.md`, `docs-manager`, `run-context.mjs` | **~110 plików** |
| **C — przepisanie** | `dispatch-model` (shim), projekcja `gate-brief`, `host.mjs`, `state.mjs` (gałęzie hosta/edycji), `interface-shapes.mjs`, `ask-record.mjs`, `subagents.mjs` | **~7 modułów** |
| **D — zastąpienie mechanizmem** | `hooks.json`, `block-destructive-commands.mjs`→permissions, session-start→AGENTS.md, `skills:` preload→instrukcja, `EnterPlanMode`→`agent: plan`, `TaskCreate`→todo | **~6 mechanizmów** |
| **E — zbędne** | `.claude-plugin/`, marketplace, `platforms/`, `.github/`, `tools/`, `interface.json`, `types/`, `editions.mjs`, `edition-check.mjs`, 2 hooki Copilot, `.claude/rules/`, `Makefile`, `package.json` | **~20 plików** |

**Decyzje użytkownika — rozstrzygnięte (F→0):** instalacja per projekt, prefiks `lre-maister-`, jeden model per agent, dashboard HTML, Playwright MCP + wbudowany browser + `browser-probe.mjs`, brak free/pro.

---

## 15. Rejestr mechanicznych podmian (do wykonania skryptem)

| Wzorzec | Zamiana | Uwaga |
|---|---|---|
| `${CLAUDE_PLUGIN_ROOT}` | `.opencode` | 13 plików |
| `<plugin root>` | `.opencode` | 129 wystąpień |
| `skills/<nazwa>/` dla 22 nazw | `skills/lre-maister-<nazwa>/` | 175+ wystąpień; **nie** dotyczy `skills/` w `.maister/` |
| `maister:<agent>` (24 `subagent_type`) | `lre-maister/<agent>` | tylko kontekst agenta |
| `maister:<skill>` | `lre-maister-<skill>` | tylko kontekst skilla |
| `maister:` w prozie (262) | `lre-maister/` lub `lre-maister-` | **ręcznie per kontekst** — lint `prose-colon` w Maisterze zabraniał `maister:` przed spacją, więc reszta to odwołania |
| `AskUserQuestion` (42) | `question` | + kształt (`multiSelect`→`multiple`) |
| `Task(` / `subagent_type` | `subagent(` / `agent` | 24 |
| `dispatch-model … --host=claude` | usuń linię lub zostaw shim | 72 |
| `CLAUDE.md` | `AGENTS.md` | + nazwa szablonu |
| `CLAUDE_PROJECT_DIR` | cwd projektu | 9 |
| `WebFetch` / `WebSearch` | `webfetch` / `websearch` | 13 |
| `TaskCreate` / `TaskUpdate` | usuń lub todo | 8 |
| `playwright-cli`, `claude-in-chrome`, `Claude_Browser__*` | Playwright MCP / `browser.*` | §10.4 |
| `EnterPlanMode` / `ExitPlanMode` | `agent: plan` / usuń | 2 skille |

**Kontrola:** po podmianach `Select-String -Pattern 'CLAUDE_|claude-code|maister:|playwright-cli|claude-in-chrome|AskUserQuestion|edition'` musi zwrócić **zero** trafień poza historią/komentarzami decyzyjnymi.

---

## 16. Ryzyka i pozostałe decyzje implementacyjne

| # | Ryzyko / pytanie | Wpływ | Propozycja |
|---|---|---|---|
| R1 | Podmiana `<plugin root>/skills/<x>` dotknie też ścieżek do `.maister/` lub przykładów w docs | średni | Warunek: podmieniaj tylko prefiks `<plugin root>/skills/`; resztę zostaw. Weryfikacja diffem AST-owym (lista 22 nazw). |
| R2 | `question` w OpenCode ma inne limity (długość `header`, liczba opcji) | średni | `gate-index.mjs` już waliduje długości; dodać walidację pod limit OpenCode. |
| R3 | Playwright MCP nieobsługiwany w niektórych środowiskach (brak Node/npx) | niski | `browser-probe.mjs` + dotychczasowa ścieżka „no browser" — run nie pada. |
| R4 | Wbudowany browser niedostępny w subagentach | niski (D5 to zakłada) | Agenci zawsze preferują MCP; wbudowany tylko w sesji głównej. |
| R5 | `dashboard.html` otwierany w przeglądarce w środowisku bez GUI | niski | `MAISTER_NO_OPEN=1`; ścieżka wypisywana. |
| R6 | `tests/` (444 pliki) może wymagać ścieżek `plugins/maister` | średni | Zostawić poza migracją; ewentualnie uruchamiać z kopii w `.opencode/` po etapie 1 jako dodatkowy harness. |
| R7 | Jeden model per agent obniża jakość tam, gdzie Maister zakładał eskalację | średni | Wybrać mocniejszy model dla `implementation-runner` i `verification-runner`; reszta lżejsza. |
| R8 | Brak preloadu skilla w agencie (`docs-operator`) | niski | Zdanie „load skill first" + `permission` na `skill`; sprawdzić w E2E. |
| R9 | Nazwy narzędzi wbudowanego browsera mogą się różnić między wersjami | niski | Potwierdzić przy implementacji (katalog `browser` ma 44 narzędzia); trzymać mapę w jednym pliku. |
| R10 | `opencode.jsonc` `mcp.servers` — składnia może się różnić między wersjami V1/V2 | średni | Zweryfikować z dokumentacją wersji używanej przez użytkownika przed etapem 8. |

---

## 17. Podsumowanie

Maister to **przenośny silnik Node (89 skryptów, zero zależności) + 22 skille + 29 agentów + 5 komend**, oplecony cienką warstwą Claude Code (namespace, hooki, `AskUserQuestion`, model-per-call, moduł UI).

Po decyzjach:

- **warstwa wykonawcza** przenosi się niemal bez zmian (~95% modułów),
- **warstwa hostowa** zostaje zastąpiona natywnymi mechanizmami OpenCode (`permissions`, `question`, `AGENTS.md`, `agent:`/`model:`),
- **jedyna świadoma utrata funkcji** to terminalowy pasek faz z `display.mjs` (D4) oraz eskalacja modelu per wywołanie (D3),
- **nazewnictwo** `lre-maister-` / `lre-maister/` jest mechaniczne i nie zmienia głębokości katalogów, więc importy pozostają nietknięte,
- **przeglądarki** mają jedną podstawę (Playwright MCP) i jedno miejsce prawdy (`browser-tools.md`).

**Status:** raport zaktualizowany zgodnie z odpowiedziami; zapisany w `maister-lkre/.results/maister-etap1-raport.md`. Czekam na akceptację przed etapem 2.
