# Etap 4 — Ekstrakcja agentów Maister do OpenCode

Data: 2026-12-03
Zakres: wszystkie 29 definicji z `maister-master/plugins/maister/agents/` przeniesione do natywnych
agentów OpenCode V2 w `maister-lkre/.opencode/agents/lre-maister/`. Źródło nie zostało zmienione.
Nie rozpoczęto migracji komend ani globalnej aktualizacji pozostałych komponentów.

## 1. Format i wspólne decyzje

Każdy agent ma teraz:

- `name: lre-maister/<nazwa>` zgodne z ID wynikającym z położenia pliku;
- oryginalny lub minimalnie dostosowany `description`;
- `mode: subagent`;
- jeden `model: provider/model[#variant]`;
- `color` jako sześciocyfrowy hex (tam, gdzie źródło miało nazwę koloru);
- natywne, uporządkowane `permissions` zamiast pól V1 i hooka `PreToolUse`;
- pełną treść instrukcji z zachowanymi regułami containment, scratch-file i search-scope.

Modele przypisane na stałe:

- `opencode-go/claude-haiku-5-5#high`: `project-analyzer`, `task-classifier`, `test-suite-runner`,
  `html-companion-writer`, `question-reader` — odpowiada pierwotnej lightweight polityce tych ról;
- `opencode-go/kimi-k3.1-pro`: pozostałe 24 agenty.

Nie ma tierów, `dispatch-model`, modelu/effortu w wywołaniu `subagent`, ani eskalacji modelu.
Ponowna próba po niepowodzeniu używa mocniejszego promptu na tym samym modelu.

### Uprawnienia — oznaczenia w tabeli

| Oznaczenie | Zakres |
|---|---|
| `R` | Bez edycji; wynik tylko w odpowiedzi |
| `A` | Edycja tylko `.maister/**`; kod projektu zabroniony |
| `A+AGENTS` | `.maister/**` i `AGENTS.md` |
| `CODE` | Edycja kodu projektu dozwolona |
| `shell` / `—` | Komendy shell dozwolone / zabronione |
| `web` / `—` | `webfetch` + `websearch` dozwolone / zabronione |
| `guard` | Blokada komend destrukcyjnych: `git stash*` (poza `list`/`show`), `git reset --hard*`, `git checkout .*`, `git clean*`, `git push --force*`, `git push -f*`, `rm -rf*` |
| `no-guard` | Wyjątek tylko dla `test-suite-runner`, zgodnie z pierwotną whitelistą |

Wszyscy agenci mają `question: deny` i `skill: deny`; jedyny wyjątek to
`docs-operator → skill: lre-maister-docs-manager: allow`. Wszyscy liście mają `subagent: deny`.
Runnerzy mają `subagent: deny *` z dokładnymi allowlistami podanymi w tabeli. To zapobiega cyklicznemu
delegowaniu i uruchamianiu kolejnych workflowów z liści.

## 2. Inwentaryzacja i zależności

Prefiks źródłowej ścieżki: `maister-master/plugins/maister/`.
Prefiks weryfikacji: `static` = frontmatter, uprawnienia, zasoby, skill refs, engine `locateTarget`;
`live` = rzeczywiste uruchomienie przez OpenCode `subagent`.

| Agent i rola | Ścieżka źródłowa | Ścieżka docelowa | Model | Uprawnienia | Zależności od skilli / zasobów | Deleguje do | Wynik |
|---|---|---|---|---|---|---|---|
| `ascii-mockup-generator` — mockupy ASCII i analiza layoutu | `agents/ascii-mockup-generator.md` | `.opencode/agents/lre-maister/ascii-mockup-generator.md` | Kimi | `A`, no-shell, no-web, guard n/a | `lre-maister-workflow-engine` (scratch) | — | PASS static |
| `bottleneck-analyzer` — statyczna analiza wydajności | `agents/bottleneck-analyzer.md` | `.opencode/agents/lre-maister/bottleneck-analyzer.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-workflow-engine` | — | PASS static |
| `code-risk-review` — ryzyka wdrożeniowe zmiany | `agents/code-risk-review.md` | `.opencode/agents/lre-maister/code-risk-review.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-implementation-verifier/references/review-findings.md`, engine | — | PASS static |
| `codebase-analysis-reporter` — scalanie wyników Explore | `agents/codebase-analysis-reporter.md` | `.opencode/agents/lre-maister/codebase-analysis-reporter.md` | Kimi | `A`, no-shell, no-web | `lre-maister-workflow-engine` (in-node questions) | — | PASS static |
| `docs-operator` — operacje dokumentacji | `agents/docs-operator.md` | `.opencode/agents/lre-maister/docs-operator.md` | Kimi | `A+AGENTS`, shell, no-web, guard | **`skill: lre-maister-docs-manager`**, engine | — | PASS static |
| `e2e-test-verifier` — rzeczywista weryfikacja w przeglądarce | `agents/e2e-test-verifier.md` | `.opencode/agents/lre-maister/e2e-test-verifier.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-orchestrator-framework/references/browser-tools.md`, engine | — | PASS static |
| `explainer-writer` — jedna strona HTML z dowodami | `agents/explainer-writer.md` | `.opencode/agents/lre-maister/explainer-writer.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-orchestrator-framework/scripts/check-explainer.mjs`, engine | — | PASS static |
| `gap-analyzer` — luka stan obecny ↔ docelowy | `agents/gap-analyzer.md` | `.opencode/agents/lre-maister/gap-analyzer.md` | Kimi | `A`, no-shell, no-web | `lre-maister-workflow-engine` | — | PASS static |
| `grounding-pack-builder` — świeży grounding pack i seal | `agents/grounding-pack-builder.md` | `.opencode/agents/lre-maister/grounding-pack-builder.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-mockup-studio` (`turn.mjs`, references), engine | — | PASS static |
| `html-companion-writer` — `x.md` → `x.html` | `agents/html-companion-writer.md` | `.opencode/agents/lre-maister/html-companion-writer.md` | Haiku high | `A`, no-shell, no-web | `lre-maister-orchestrator-framework/references/html-report-style.md`, engine | — | PASS static |
| `implementation-planner` — grupy, TDD, kryteria, plan | `agents/implementation-planner.md` | `.opencode/agents/lre-maister/implementation-planner.md` | Kimi | `A`, no-shell, no-web, `todowrite/todoread` | `lre-maister-workflow-engine` (scratch) | — | PASS static |
| `implementation-runner` — fale implementacji i log | `agents/implementation-runner.md` | `.opencode/agents/lre-maister/implementation-runner.md` | Kimi | `CODE` (także zatwierdzone revert'y), shell, no-web, guard, todo | `lre-maister-workflow-engine`, `lre-maister-docs-manager` | `task-group-implementer`, `test-suite-runner`, `docs-operator` | PASS static |
| `information-gatherer` — źródła, dowody, cytowania | `agents/information-gatherer.md` | `.opencode/agents/lre-maister/information-gatherer.md` | Kimi | `A`, shell, **web**, guard | `lre-maister-workflow-engine` | — | PASS static |
| `project-analyzer` — stack, architektura, konwencje | `agents/project-analyzer.md` | `.opencode/agents/lre-maister/project-analyzer.md` | Haiku high | `R`, no-shell, no-web | `lre-maister-workflow-engine` | — | PASS static |
| `question-reader` — drugi czytelnik pytania | `agents/question-reader.md` | `.opencode/agents/lre-maister/question-reader.md` | Haiku high | `R`, no-shell, no-web | `lre-maister-workflow-engine` | — | **PASS static + live** |
| `research-planner` — metodologia i plan badania | `agents/research-planner.md` | `.opencode/agents/lre-maister/research-planner.md` | Kimi | `A`, shell, **web**, guard | `lre-maister-research/references/research-methodologies.md`, engine | — | PASS static |
| `research-synthesizer` — synteza i rekomendacje | `agents/research-synthesizer.md` | `.opencode/agents/lre-maister/research-synthesizer.md` | Kimi | `A`, no-shell, no-web | `lre-maister-workflow-engine` | — | PASS static |
| `simplicity-review` — zbędna złożoność | `agents/simplicity-review.md` | `.opencode/agents/lre-maister/simplicity-review.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-implementation-verifier/references/review-findings.md`, engine | — | PASS static |
| `solution-brainstormer` — alternatywy per obszar decyzji | `agents/solution-brainstormer.md` | `.opencode/agents/lre-maister/solution-brainstormer.md` | Kimi | `A`, no-shell, no-web | `lre-maister-workflow-engine` (in-node questions, decision areas) | — | PASS static |
| `solution-designer` — C4 i MADR | `agents/solution-designer.md` | `.opencode/agents/lre-maister/solution-designer.md` | Kimi | `A`, no-shell, no-web | `lre-maister-workflow-engine` | — | PASS static |
| `spec-auditor` — niezależny audyt specyfikacji | `agents/spec-auditor.md` | `.opencode/agents/lre-maister/spec-auditor.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-workflow-engine` | — | PASS static |
| `spec-conformance-review` — zgodność zmiany ze specyfikacją | `agents/spec-conformance-review.md` | `.opencode/agents/lre-maister/spec-conformance-review.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-implementation-verifier/references/review-findings.md`, engine | — | PASS static |
| `specification-creator` — `spec.md`, reużycie, pokrycie | `agents/specification-creator.md` | `.opencode/agents/lre-maister/specification-creator.md` | Kimi | `A`, no-shell, no-web | `lre-maister-workflow-engine` | — | PASS static |
| `standards-scanner` — jedno źródło standardów → YAML | `agents/standards-scanner.md` | `.opencode/agents/lre-maister/standards-scanner.md` | Kimi | `A`, shell, **web**, guard | `lre-maister-standards-discover/references/*`, `scripts/check-findings.mjs`, engine | — | PASS static |
| `task-classifier` — klasyfikacja do 5 typów lub projektowego workflow | `agents/task-classifier.md` | `.opencode/agents/lre-maister/task-classifier.md` | Haiku high | `R`, shell, **web**, guard | `lre-maister-workflow-engine` | — | PASS static |
| `task-group-implementer` — jedna grupa planu: kod, testy, raport | `agents/task-group-implementer.md` | `.opencode/agents/lre-maister/task-group-implementer.md` | Kimi | `CODE`, shell, no-web, guard | `lre-maister-docs-manager/references/standard-candidates.md`, engine | — | PASS static |
| `test-suite-runner` — pełny suite i klasyfikacja regresji | `agents/test-suite-runner.md` | `.opencode/agents/lre-maister/test-suite-runner.md` | Haiku high | `A`, shell, no-web, **no-guard** | `lre-maister-implementation-verifier/references/review-findings.md`, engine | — | PASS static |
| `user-docs-generator` — przewodnik użytkownika + zrzuty | `agents/user-docs-generator.md` | `.opencode/agents/lre-maister/user-docs-generator.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-orchestrator-framework/references/browser-tools.md`, engine | — | PASS static |
| `verification-runner` — cykle weryfikacji i fix pass | `agents/verification-runner.md` | `.opencode/agents/lre-maister/verification-runner.md` | Kimi | `A`, shell, no-web, guard | `lre-maister-workflow-engine`, `lre-maister-implementation-verifier`, `lre-maister-docs-manager` | `test-suite-runner`, `spec-conformance-review`, `code-risk-review`, `simplicity-review`, `task-group-implementer` | PASS static |

Nazwy modeli w tabeli są skrótami pełnych wartości podanych w §1.

## 3. Najważniejsze zmiany w instrukcjach

- Wszystkie ścieżki `<plugin root>` / `<plugin_root>` i `skills/<nazwa>` zostały zamienione na
  `.opencode/` i `skills/lre-maister-<nazwa>`.
- Wszystkie identyfikatory `maister:<agent>` i backtickowane nazwy agentów zostały zamienione na
  `lre-maister/<agent>`; komendy na `/lre-maister/<nazwa>`.
- `Task` / `Task prompt` / `agent tool` → `subagent` / `subagent prompt` / `subagent tool`;
  `WebSearch` / `WebFetch` → `websearch` / `webfetch`; `Bash` → shell.
- Usunięto `subagent_type`, `run_in_background`, `dispatch-model`, model i effort per call.
  Runnerzy rejestrują zwracane `sessionID` przez `in-flight`, czekają na wyniki dzieci i nie robią
  sleep/poll; równoległe fale i panele pozostały równoległe.
- `implementation-planner`: usunięto `Tier` z planu; `TaskCreate`/`TaskUpdate addBlockedBy`
  zastąpiono jednym `todowrite` z pełną listą. Zależności pozostają w `content` i w autorytatywnym
  grafie w `implementation-plan.md`.
- `implementation-runner`: eskalację modelu i budżety rungów zastąpiono jedną ponowną próbą z
  mocniejszym promptem; log używa `tier fixed` tylko jako etykiety zgodności formatu i `**Retried**`.
- `verification-runner`: testy, panel trzech recenzentów i poprawki działają przez natywny
  `subagent` bez modelu per call; pozostałe budżety re-checków i polityka fixów są zachowane.
- `docs-operator`: frontmatter `skills: [docs-manager]` zastąpiono jawnym
  `skill(lre-maister-docs-manager)` przed pierwszą operacją oraz allow w permissions.
- `e2e-test-verifier` i `user-docs-generator`: nazwy `playwright_browser_*` dodane do procedur;
  wbudowany `browser.*` tylko jako fallback. Scenariusze, dowody i raporty pozostały bez zmian.
- `task-classifier`: nazwy `mcp__github`/`mcp__jira` zastąpiono narzędziami MCP skonfigurowanymi w
  OpenCode; CLI i `webfetch` pozostają jako kolejne źródła.
- Usunięto hostowe markery `claude-code`/`copilot` oraz opis ograniczenia nazw plików specyficzny dla
  Claude Code. Reguła nadawania artefaktom znaczących nazw pozostała.

## 4. Graf delegowania i cykle

Dozwolone krawędzie:

```text
implementation-plan-executor (skill, Etap 3)
  └─ lre-maister/implementation-runner
       ├─ lre-maister/task-group-implementer  [liść]
       ├─ lre-maister/test-suite-runner       [liść]
       └─ lre-maister/docs-operator           [liść; skill docs-manager]

implementation-verifier (skill, Etap 3)
  └─ lre-maister/verification-runner
       ├─ lre-maister/test-suite-runner        [liść]
       ├─ lre-maister/spec-conformance-review [liść]
       ├─ lre-maister/code-risk-review        [liść]
       ├─ lre-maister/simplicity-review       [liść]
       └─ lre-maister/task-group-implementer  [liść]
```

Żaden agent nie deleguje do runnera ani do samego siebie. Skrypt przeszedł wszystkie krawędzie DFS;
nie wykrył cyklu. `experimental.subagent_depth: 3` wystarcza dla najdłuższej ścieżki.

## 5. Wyniki weryfikacji

| Test | Wynik |
|---|---|
| Inwentarz źródło ↔ cel | 29/29, identyczne nazwy plików |
| YAML frontmatter | 29/29 poprawnie sparsowane przez `state-read.mjs` |
| Pola V2 (`name`, `description`, `mode`, `model`, `color`, `permissions`) | 29/29 |
| Brak pól V1 (`tools`, `skills`, `permission`, `prompt`) | 29/29 |
| Wymagane reguły containment / scratch / search-scope | 29/29 |
| Uprawnienia edit/shell/web/question/skill/subagent i destructive guard | 29/29 |
| Odwołania do skilli i plików zasobów istnieją | wszystkie |
| Engine `locateTarget('agent', <bare>)` | 29/29 trafia do właściwego pliku |
| Graf delegowania | brak cykli i nieznanych dzieci |
| `workflow.mjs validate` | 6/6: development, migration, performance, product-design, research, mockup-studio |
| Regresja Etapu 3 | 22 skille, 73 `.mjs`, wszystkie checki PASS |
| Stare mechanizmy Claude Code | brak: `maister:`, `TaskCreate`, `TaskUpdate`, `subagent_type`, `run_in_background`, `dispatch-model`, `WebSearch`, `WebFetch`, `PreToolUse`, `<plugin root>`, `CLAUDE.md`, `mcp__`, `subagents:` |
| Rzeczywiste uruchomienie | `lre-maister/question-reader`, `sessionID: ses_dc31fc3e0ffeQI4PaAaDZYUhx0` |

Wynik testu żywego agenta:

```yaml
verdict: raise
reason: The question is worded "Should", and the "Yes, delete them" option permanently deletes all user accounts and their data, a data-loss change.
```

Agent zachował wymagany format YAML i nie przeczytał ani nie zapisał pliku.

## 6. Nierozwiązane problemy i ograniczenia

1. **Testy end-to-end pozostałych 28 agentów** nie były uruchamiane osobno. Mają pełną weryfikację
   statyczną i rozwiązywanie przez silnik; jeden reprezentatywny agent przeszedł live dispatch.
   Pełne pętle runnerów należy przetestować po Etapach 6–7 na rzeczywistym runie.
2. **Modele są przypięte do `opencode-go`**, bo te identyfikatory są dostępne w bieżącym środowisku.
   Przy zmianie dostawcy trzeba edytować `model:` w definicjach; wywołania pozostają bez zmian.
3. **`todowrite` nie ma krawędzi `addBlockedBy`.** Zależności są zachowane w treści itemów i w planie;
   silnik nadal czyta autorytatywny graf z `implementation-plan.md`.
4. **Permissions globują komendy**, więc nie analizują złożonych komend tak precyzyjnie jak dawny hook.
   To znane ograniczenie z Etapu 1; zakres subagentów i wyjątek `test-suite-runner` są zachowane.
5. **Stary verb `dispatch-model` nadal istnieje wewnątrz silnika** jako przedmiot Etapu 6, ale żadna
   instrukcja agenta go już nie wywołuje. Wszystkie 6 definicji workflow przechodzi walidację.
6. **Początkowy live test z katalogu nadrzędnego nie widział agentów.** Po przeniesieniu sesji do
   właściwego roota `maister-lkre` OpenCode natychmiast rozpoznał agenta i wykonał go poprawnie.
