# Etap 5 — Ekstrakcja pozostałych komponentów i globalna aktualizacja zależności

Data zakończenia: 2026-12-07.
Źródło `maister-master/` nie zostało zmodyfikowane. Nie skasowano żadnego oryginalnego pliku.

## 1. Wyodrębnione komponenty

### Komendy — 21/21

Docelowo wszystkie są natywnymi komendami OpenCode w `.opencode/commands/lre-maister/` i są
wywoływane jako `/lre-maister/<name>`.

| Grupa | Komendy | Adaptacja |
|---|---|---|
| Oryginalne wrappery (5) | `work`, `reviews-spec`, `reviews-code-risk`, `reviews-simplicity`, `reviews-spec-audit` | Przeniesione z `maister-master/plugins/maister/commands/`; usunięto `name:` i `dispatch-model`, zastąpiono `Task`/`Skill` przez `subagent`/`skill`, dodano `agent: build` |
| Nowe komendy dla skilli wywoływanych przez użytkownika (16) | `development`, `performance`, `migration`, `research`, `product-design`, `mockup-studio`, `run`, `workflow-author`, `init`, `standards-update`, `standards-discover`, `update-branch`, `quick-plan`, `quick-dev`, `quick-bugfix`, `quick-design` | Ładują właściwy skill jako pierwszą akcję i przekazują `$ARGUMENTS`; `quick-plan` używa `agent: plan`, pozostałe `build` |

`work` zachowuje klasyfikację, resume i routing. OpenCode `skill` przyjmuje tylko `id`, więc
wszystkie dawne `args` zostały zamienione na tekst przekazywany po załadowaniu skilla.

### Skrypty i moduły

W drzewie jest **80 poprawnych `.mjs`**: 72 pod `.opencode/skills/` i 8 pod `.opencode/lib/`.
Wszystkie przechodzą `node --check`. Skrypty pozostają niezależne od pluginu i uruchamiają się przez
`node .opencode/skills/<skill>/scripts/<script>.mjs …` z katalogu projektu.

Najważniejsze dostosowania wykonawcze:

- `workflow.mjs`: `--host=opencode`, brak walidacji `subagents:`, `dispatch-model` jako shim.
- `driver.mjs`: jedyny driver `terminal`; brak dispatch i zawieszania pytań.
- `dispatch-model.mjs`: odczyt `model:` z definicji agenta; brak tierów i `subagents:`.
- `node-brief.mjs`: natywne ID `lre-maister/<name>`, brak modelu w wywołaniu,
  `FOLDED_QUESTION = {opencode: true}`.
- `graph.mjs`: wyszukiwanie wyłącznie w `.opencode/`, `~/.config/opencode` i component root;
  brak manifestów, marketplace i plugin cache.
- `state.mjs`: brak zamrażania `subagents:`, głębokość 3, `DRIVEN_VIA` i `SUSPENDING_KINDS`
  puste, odmowa chain bez instrukcji cockpit.
- `dashboard.mjs` i `gate-brief.mjs`: akceptowane stare i nowe identyfikatory executor/verifier.
- `question-set.mjs`, `checkpoint.mjs`, `area-brief.mjs`: natywna projekcja
  `{questions:[{question,header,options,multiple}]}`.
- `runner.mjs`: `OPENCODE_PID` opcjonalny, `OPENCODE_SESSION_ID` jako identyfikator sesji.
- `resume-check.mjs`: brak komend instalacji pluginu, aktualne kotwice terminalowe.
- `reference.mjs`: `.opencode` jako component root; stare prefiksy tylko jako legacy parser.
- `run-context.mjs`, `brief.mjs`, `workflow-config.mjs`, `locate.mjs`: aktualne ścieżki i host.
- `scripts/lib/subagents.mjs`: usunięty z drzewa docelowego jako zbędny, nieimportowany resolver
  modeli. Zastąpiony przez frontmatter agentów i nowy shim. Oryginał pozostaje w źródle.

### Hooki — zastąpione, nie kopiowane

| Mechanizm źródłowy | Odpowiednik w drzewie docelowym |
|---|---|
| `skill-invocation-reminder.mjs` | Reguły skill-first, gate i delegation w `AGENTS.md` oraz `.opencode/docs/opencode-runtime.md` |
| `post-compact-reminder.mjs` | Resume przez `resume-check` i reguły w `AGENTS.md`; brak natywnego zdarzenia post-compact |
| `block-destructive-commands.mjs` | Ordered `permissions` we wszystkich 29 agentach; wyjątek tylko `test-suite-runner` |
| `edition-check.mjs`, `lib/editions.mjs` | Niepotrzebne: jedna edycja |
| `display.mjs` (hook) i `types/index.d.ts` | `dashboard.html` + `display/*.json` zapisywane przez silnik |
| `hand-over-question.mjs`, `record-question-outcome.mjs` | Natywne `question`; żadnego Copilot-only hooka |

### Konfiguracja, MCP, szablony i instrukcje

- `opencode.jsonc`: natywne `permissions`, `instructions`, Playwright MCP (`codemode: false`),
  `experimental.subagent_depth: 3`, `experimental.todo: true`.
- `.maister/config.yml` i `.opencode/templates/maister-config.yml`: bez `subagents:`; modele tylko
  w definicjach agentów.
- `.opencode/templates/{agent,skill,command,maister-config.yml}.md`: aktualne formaty V2.
- `AGENTS.md`, `.opencode/docs/opencode-runtime.md`, `.opencode/docs/component-map.md`,
  `.opencode/README.md`, `README.md`: aktualne komponenty, narzędzia, uprawnienia i wykluczenia.
- `agents-md-template.md` pozostaje jedynym szablonem instrukcji projektu; dawny
  `claude-md-template.md` nie jest obecny.

## 2. Zmodyfikowane pliki

### Komendy i dokumentacja użytkowa

- `.opencode/commands/lre-maister/work.md`
- `.opencode/commands/lre-maister/reviews-{spec,code-risk,simplicity,spec-audit}.md`
- `README.md`, `.opencode/README.md`, `opencode.jsonc`
- `.opencode/docs/opencode-runtime.md`, `.opencode/docs/component-map.md`
- `.opencode/lib/host.mjs`, `.opencode/lib/run-dirs.mjs`

### Silnik — kod

- `.opencode/skills/lre-maister-workflow-engine/scripts/workflow.mjs`
- `scripts/lib/{driver,dispatch-model,node-brief,graph,dashboard,gate-brief,checkpoint,question-set,area-brief,state,brief,workflow-config,runner,resume-check,reference,run-context,locate}.mjs`
- `.opencode/skills/lre-maister-mockup-studio/scripts/turn.mjs`

### Silnik — referencje i proza węzłów

- `.opencode/skills/lre-maister-workflow-engine/SKILL.md`
- `references/{grammar,verbs,writing-state,gates,in-node-questions,sub-runs,decision-areas}.md`
- `workflows/{development,migration,performance,research,product-design}.md` oraz wcześniejsza
  zmiana `product-design.yml` (`delegates: [explore]`)
- `.opencode/skills/lre-maister-orchestrator-framework/references/orchestrator-creation-checklist.md`
- `.opencode/skills/lre-maister-product-design/references/interaction-patterns.md`
- `.opencode/skills/lre-maister-mockup-studio/{SKILL.md,references/turn-contract.md}`
- `.opencode/skills/lre-maister-run/SKILL.md`
- `.opencode/skills/lre-maister-init/SKILL.md`
- `.opencode/skills/lre-maister-research/references/research-methodologies.md`

## 3. Nowe pliki

Wszystkie 21 plików komend w `.opencode/commands/lre-maister/` jest nowymi komponentami docelowymi:
5 przeniesionych i zadaptowanych oraz 16 utworzonych dla skilli. Dodatkowo utworzono niniejszy
raport. Nie dodano żadnego manifestu pluginu ani pakietu instalacyjnego.

## 4. Zmienione nazwy i ścieżki

| Zmiana | Docelowo |
|---|---|
| `maister:<skill>` | `lre-maister-<skill>` |
| `maister:<agent>` | `lre-maister/<agent>` |
| `/maister:<command>` | `/lre-maister/<command>` |
| `<plugin root>`, `${CLAUDE_PLUGIN_ROOT}` | `.opencode` |
| `skills/<name>/…` | `.opencode/skills/lre-maister-<name>/…` |
| `agents/<name>.md` | `.opencode/agents/lre-maister/<name>.md` |
| `commands/<name>.md` | `.opencode/commands/lre-maister/<name>.md` |
| `CLAUDE.md` | `AGENTS.md` |
| `claude-md-template.md` | `agents-md-template.md` |
| `Task` / `subagent_type` | `subagent` / `agent` |
| `Skill` | `skill` (tylko `id`; zadanie przekazywane jako tekst) |
| `AskUserQuestion` | `question` |
| `TaskCreate`, `TaskUpdate` | `todowrite` |
| `EnterPlanMode`, `ExitPlanMode` | `agent: plan` lub zatwierdzenie planu przez `question` |
| `WebSearch`, `WebFetch` | `websearch`, `webfetch` |
| `Read`, `Write`, `Edit`, `Bash` | `read`, `write`, `edit`, shell |
| `playwright-cli`, Claude in Chrome, desktop pane | Playwright MCP + wbudowany `browser.*` |
| `When a question suspends` | `When a question is asked` |
| `Ending a dispatched run` | `Ending a run` |
| `Driver-suspended mode` | `Legacy request files — compatibility only` |
| `scripts/lib/subagents.mjs` | frontmatter `model:` + `dispatch-model.mjs` shim |

## 5. Liczba zaktualizowanych odwołań

Porównanie tego samego skanera wzorców na źródle i na finalnym `.opencode/` daje **1350
zaktualizowanych wystąpień** (różnica liczba trafień źródło → cel, bez liczenia identyfikatorów
modeli i nazwy modułu `display.mjs`).

Największe grupy: `maister:` 263→5, stare ścieżki `skills/workflow-engine` 146→0,
`<plugin root>` 140→0, `cockpit` 137→0, `Claude Code` 100→0, `CLAUDE_*` 99→1,
`Task tool` 46→0, `AskUserQuestion` 42→0, `CLAUDE.md` 39→0, `Skill tool` 35→0,
`subagent_type` 24→0.

## 6. Pozostałe odwołania i ich uzasadnienie

| Pozostałość | Uzasadnienie |
|---|---|
| `dispatch-model` (23 trafienia) | Zachowany read-only shim i jego trzy kody odmowy. Nie wybiera modelu ani nie jest wywoływany przez migrowane skille/agentów |
| `display.mjs` (22) | Wewnętrzny moduł prezentacji silnika, **nie** hook `hooks/display.mjs` |
| `subagents:` (9) | Wyłącznie opisy, że blok jest ignorowany, oraz usuwanie legacy pola ze starego stanu |
| `claude` (6) | Pięć identyfikatorów modelu `opencode-go/claude-haiku-5-5#high` i jeden wpis w tabeli wykluczeń |
| `edition-collision` (5) | Niedostępny kod zgodności (`editionCollision()` zwraca `null`) i dokumentacja jego wycofania |
| `maister:` (5) | Parser starego identyfikatora w shimie i `run-context.mjs`; nowe komponenty go nie używają |
| `editions.mjs`, `edition-check` (3) | Tabela elementów celowo niewdrożonych |
| `.claude-plugin`, `hooks.json`, `interface.json` (3) | Tabela elementów celowo niewdrożonych |
| `installed plugins` (1) | Komentarz, że resolver nie przeszukuje pluginów |
| `CLAUDE_ENV` (1) | `reference.mjs` akceptuje stary prefiksy tylko jako legacy parser |
| `Bash` (1) | Nazwa powłoki `bash`, nie narzędzie Claude Code |

Nie ma pozostałych `cockpit`, `Claude Code`, `TaskCreate`, `TaskUpdate`, `AskUserQuestion`,
`EnterPlanMode`, `ExitPlanMode`, `WebSearch`, `WebFetch`, `playwright-cli`, `mcp__`,
`subagent_type`, `run_in_background`, `PreToolUse`, `SessionStart` ani `user-invocable` w
`.opencode/`.

## 7. Nierozwiązane zależności

**Brak zależności blokujących.** Wszystkie komponenty mają komplet wymaganych zasobów i działają
bez manifestu lub instalacji pluginu.

Ograniczenia nieblokujące:

- `question` nie ma `preview`, `annotations` ani dodatkowej opcjonalnej właściwości formularza;
  „Investigate first” używa wbudowanego „Type your own answer”.
- `todowrite` nie ma `addBlockedBy`; autorytatywny graf zależności pozostaje w planie.
- Modele są przypięte do `opencode-go`, ale można je zmienić lokalnie w frontmatter bez zmiany
  wywołań.
- Pełny run produkcyjny nie był wykonywany w tym etapie. Wykonano natomiast live dispatch agenta
  (Etap 4), walidacje wszystkich definicji i testy wykonawcze modułów.

## 8. Elementy celowo niewdrożone

| Element źródłowy | Uzasadnienie |
|---|---|
| `.claude-plugin/plugin.json`, marketplace | Natywne discovery; brak instalacji |
| `hooks/hooks.json` i wszystkie hooki | Zastąpione przez `AGENTS.md`, `permissions`, `question`, dashboard i native state |
| `types/index.d.ts` | Kontrakt typów usuniętego hooka display |
| `interface.json` | Frontmatter komponentów jest interfejsem |
| `lib/editions.mjs`, `hooks/edition-check.mjs` | Jedna edycja |
| `scripts/lib/subagents.mjs` | Resolver tierów zbędny i nieimportowany; zastąpiony frontmatter + shim |
| `platforms/`, `tools/`, `tests/`, `Makefile` | Infrastruktura budowania i testów źródła, nie runtime |
| `README.md`, `LICENSE` | Metadane źródła, nie komponenty wykonawcze |
| Dokumentacja repozytorium źródłowego poza `plugins/maister/` | Nie jest wymagana przez działające komponenty |

## 9. Wyniki weryfikacji

| Test | Wynik |
|---|---|
| Komendy: inwentarz, YAML, agent, prompt, zależności | **21/21 PASS** |
| Skille i zasoby (regresja Etapu 3) | **22/22, 174 pliki, PASS** |
| Agenci (regresja Etapu 4) | **29/29, PASS** |
| Skrypty `node --check` | **80/80 PASS** |
| `workflow.mjs validate` | **6/6 wbudowanych definicji PASS** |
| `dispatch-model` shim | model z frontmatter + note „do not pass a model”, PASS |
| Projekcja `question` | dokładny kształt, bez `message`/`requestedSchema`/`multiSelect`, PASS |
| Kotwice `Terminal mode`, `When a question is asked`, `Ending a run`, legacy compatibility | wszystkie `reference` PASS |
| Globalny skan narzędzi Claude Code | brak aktywnych trafień; tylko zgodne kody i wpisy wykluczeń |
| Manifesty/hooki/typy/editions | brak plików w drzewie docelowym |
