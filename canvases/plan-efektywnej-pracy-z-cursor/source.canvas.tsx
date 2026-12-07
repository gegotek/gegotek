import {
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  Code,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Pill,
  Row,
  Stack,
  Table,
  Text,
  TodoList,
  useCanvasAction,
  useCanvasState,
  useHostTheme,
} from "cursor/canvas";

type Tab = "start" | "rules" | "skills" | "workflow" | "practice";

type ChecklistItem = {
  id: string;
  content: string;
};

const checklist: ChecklistItem[] = [
  { id: "commands", content: "Spisz komendy: install, dev, test, lint, typecheck i build" },
  { id: "agents", content: "Dodaj krótki AGENTS.md z architekturą i zasadami weryfikacji" },
  { id: "user-rule", content: "Dodaj globalną regułę zwięzłych odpowiedzi" },
  { id: "project-rules", content: "Dodaj najwyżej 2–4 reguły specyficzne dla projektu" },
  { id: "verify-skill", content: "Utwórz skill verify-change dopasowany do stosu projektu" },
  { id: "prompt", content: "Stosuj szablon promptu: cel, zakres, kryteria, ograniczenia, weryfikacja" },
  { id: "review", content: "Raz w tygodniu usuń instrukcje, które są oczywiste lub nieaktualne" },
];

const conciseRule = `Odpowiadaj zwięźle i precyzyjnie. Zaczynaj od wyniku lub rozwiązania. Pomijaj pochwały, wstępy, powtórzenia i ozdobniki. Używaj nagłówków i list tylko wtedy, gdy poprawiają czytelność. Wyjaśniaj szczegóły wyłącznie wtedy, gdy są potrzebne do podjęcia decyzji lub uniknięcia błędu.`;

const agentsTemplate = `# Project guide

## Commands
- Install: <command>
- Dev: <command>
- Test: <command>
- Lint: <command>
- Typecheck: <command>
- Build: <command>

## Architecture
- <3–7 najważniejszych punktów>

## Working agreement
- Przed zmianą znajdź istniejący wzorzec w kodzie.
- Nie zmieniaj publicznego API bez uzasadnienia.
- Po zmianie uruchom testy proporcjonalne do ryzyka.
- Raport końcowy: co zmieniono, jak sprawdzono, jakie zostało ryzyko.`;

const promptTemplate = `Cel: <jaki ma być rezultat>
Kontekst: <gdzie i dlaczego>
Zakres: <co wolno zmienić>
Poza zakresem: <czego nie ruszać>
Kryteria akceptacji:
- <obserwowalny rezultat 1>
- <obserwowalny rezultat 2>
Weryfikacja: <testy / lint / scenariusz ręczny>
Najpierw zbadaj istniejący kod i użyj obecnych wzorców.`;

const verifySkill = `---
name: verify-change
description: Weryfikuje zmianę przed zakończeniem zadania.
---

1. Określ zmienione zachowanie i obszar ryzyka.
2. Uruchom najwęższe testy pokrywające zmianę.
3. Uruchom typecheck i lint dla zmienionego obszaru.
4. Jeśli zmiana dotyczy UI, sprawdź główny scenariusz ręcznie.
5. Nie naprawiaj niepowiązanych problemów bez zgody.
6. Podaj wykonane komendy, wyniki i pozostałe ryzyko.`;

function CodeBlock({ children }: { children: string }) {
  const theme = useHostTheme();
  return (
    <div
      style={{
        background: theme.bg.editor,
        border: `1px solid ${theme.stroke.tertiary}`,
        borderRadius: 6,
        color: theme.text.primary,
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 12,
        lineHeight: 1.55,
        padding: 14,
        whiteSpace: "pre-wrap",
        overflowX: "auto",
      }}
    >
      {children}
    </div>
  );
}

function StartTab() {
  const [done, setDone] = useCanvasState<Record<string, boolean>>("cursor-learning-checklist", {});
  const todos = checklist.map((item) => ({
    id: item.id,
    content: item.content,
    status: done[item.id] ? ("completed" as const) : ("pending" as const),
  }));
  const doneCount = Object.values(done).filter(Boolean).length;

  return (
    <Stack gap={18}>
      <Callout tone="info" title="Najważniejsza zasada">
        Nie zaczynaj od instalowania kilkudziesięciu skilli. Największy zwrot daje uruchamialne repozytorium, jasne kryteria zadania i szybka weryfikacja wyniku.
      </Callout>

      <Grid columns="minmax(0, 1.45fr) minmax(240px, 0.8fr)" gap={16}>
        <Stack gap={10}>
          <H2>Minimalny setup</H2>
          <TodoList
            todos={todos}
            onTodoClick={(todo) =>
              setDone((current) => ({ ...current, [todo.id]: !current[todo.id] }))
            }
          />
          <Text size="small" tone="secondary">Kliknij punkt, aby oznaczyć wykonanie. Postęp zapisuje się w Canvasie.</Text>
        </Stack>

        <Card size="lg">
          <CardHeader trailing={`${doneCount}/${checklist.length}`}>Kolejność wdrożenia</CardHeader>
          <CardBody>
            <Stack gap={10}>
              <Text><Text weight="semibold">1. Repozytorium</Text><br />Powtarzalne komendy i działające testy.</Text>
              <Divider />
              <Text><Text weight="semibold">2. Kontekst</Text><br /><Code>AGENTS.md</Code> i kilka reguł.</Text>
              <Divider />
              <Text><Text weight="semibold">3. Procedury</Text><br />Skills tylko dla powtarzalnych zadań.</Text>
              <Divider />
              <Text><Text weight="semibold">4. Pomiar</Text><br />Obserwuj błędy agenta i dopiero wtedy poprawiaj instrukcje.</Text>
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <H2>Co gdzie umieścić</H2>
      <Table
        headers={["Potrzeba", "Mechanizm", "Przykład"]}
        rows={[
          ["Styl odpowiedzi", "User Rule", "Zwięźle, bez wstępów i ozdobników"],
          ["Standard projektu", ".cursor/rules/*.mdc", "Konwencje API, testów i typowania"],
          ["Mapa repozytorium", "AGENTS.md", "Komendy, architektura, definicja ukończenia"],
          ["Powtarzalna procedura", ".cursor/skills/*/SKILL.md", "Debugowanie, weryfikacja, deployment"],
          ["Jednorazowe zadanie", "Prompt", "Cel, zakres i kryteria akceptacji"],
        ]}
        striped
      />
    </Stack>
  );
}

function RulesTab() {
  return (
    <Stack gap={18}>
      <H2>Reguły: zacznij od minimum</H2>
      <Text>Reguła powinna zapobiegać powtarzalnemu błędowi lub utrwalać ważny standard. Nie kopiuj do niej całej dokumentacji projektu.</Text>

      <Card>
        <CardHeader>User Rule — zwięzłe odpowiedzi</CardHeader>
        <CardBody><CodeBlock>{conciseRule}</CodeBlock></CardBody>
      </Card>

      <Card collapsible defaultOpen>
        <CardHeader>AGENTS.md — szablon startowy</CardHeader>
        <CardBody><CodeBlock>{agentsTemplate}</CodeBlock></CardBody>
      </Card>

      <H3>Dodaj 2–4 reguły projektowe, jeśli są potrzebne</H3>
      <Table
        headers={["Reguła", "Kiedy warto", "Nie dodawaj, gdy"]}
        rows={[
          ["testing.mdc", "Projekt ma nietypową strategię testów", "Wystarcza standardowa komenda test"],
          ["api.mdc", "API ma obowiązkowy wzorzec błędów i wersjonowania", "Zasady są czytelne z istniejącego kodu"],
          ["frontend.mdc", "UI ma własne komponenty i zasady dostępności", "To ogólne porady frameworka"],
          ["database.mdc", "Migracje wymagają konkretnej kolejności i zabezpieczeń", "Projekt nie używa bazy"],
        ]}
      />

      <Callout tone="warning" title="Sygnał złej reguły">
        Jeśli instrukcja jest długa, dotyczy tylko jednego rodzaju zadania albo zawiera wieloetapową procedurę, prawdopodobnie powinna być skillem.
      </Callout>
    </Stack>
  );
}

function SkillsTab() {
  return (
    <Stack gap={18}>
      <H2>Skille, które mają realną wartość</H2>
      <Text>Twórz skill dopiero wtedy, gdy tę samą procedurę wykonujesz wielokrotnie. Dla większości projektów wystarczą poniższe 3–5.</Text>

      <Grid columns={2} gap={14}>
        <Card>
          <CardHeader trailing={<Pill size="sm" active>pierwszy</Pill>}>verify-change</CardHeader>
          <CardBody><Text>Dobiera testy do ryzyka, uruchamia lint/typecheck i raportuje pozostałe ryzyko.</Text></CardBody>
        </Card>
        <Card>
          <CardHeader>debug-systematically</CardHeader>
          <CardBody><Text>Reprodukcja, hipotezy, dowody, minimalna poprawka i test regresyjny.</Text></CardBody>
        </Card>
        <Card>
          <CardHeader>prepare-pr</CardHeader>
          <CardBody><Text>Sprawdza diff, usuwa przypadkowe zmiany, uruchamia weryfikację i tworzy opis PR.</Text></CardBody>
        </Card>
        <Card>
          <CardHeader>project-specific deploy</CardHeader>
          <CardBody><Text>Tylko gdy wdrożenie ma własne kroki, health check i rollback. Nie twórz ogólnego skilla „deploy”.</Text></CardBody>
        </Card>
      </Grid>

      <Card collapsible defaultOpen>
        <CardHeader>Gotowy SKILL.md — verify-change</CardHeader>
        <CardBody><CodeBlock>{verifySkill}</CodeBlock></CardBody>
      </Card>

      <H3>Czego nie instalować bez potrzeby</H3>
      <Text>Duplikatów skilli, wielkich „mega-workflow”, skryptów niewiadomego pochodzenia oraz instrukcji zależnych od narzędzi, których projekt nie używa. Przed użyciem skilla z GitHuba przeczytaj <Code>SKILL.md</Code>, skrypty, hooki i konfigurację MCP.</Text>
    </Stack>
  );
}

function WorkflowTab() {
  const dispatch = useCanvasAction();
  return (
    <Stack gap={18}>
      <H2>Efektywny cykl pracy</H2>
      <Table
        headers={["Etap", "Twoja instrukcja", "Oczekiwany rezultat"]}
        rows={[
          ["1. Rozpoznanie", "Najpierw znajdź istniejące wzorce i wskaż pliki", "Krótka diagnoza oparta na kodzie"],
          ["2. Plan", "Podaj 2–5 kroków i największe ryzyko", "Plan proporcjonalny do zadania"],
          ["3. Implementacja", "Wykonaj zmianę w uzgodnionym zakresie", "Minimalny, spójny diff"],
          ["4. Weryfikacja", "Uruchom testy odpowiednie do ryzyka", "Dowód działania, nie deklaracja"],
          ["5. Podsumowanie", "Podaj zmianę, testy i pozostałe ryzyko", "Zwięzły handoff"],
        ]}
        rowTone={["info", "neutral", "neutral", "success", "neutral"]}
      />

      <Card>
        <CardHeader>Szablon dobrego promptu</CardHeader>
        <CardBody><CodeBlock>{promptTemplate}</CodeBlock></CardBody>
      </Card>

      <Callout tone="neutral" title="Dla małego zadania">
        Nie wymagaj rozbudowanego planu. Napisz: „Zbadaj przyczynę, wykonaj minimalną poprawkę i uruchom najwęższy właściwy test”.
      </Callout>

      <Row gap={8}>
        <Button
          variant="primary"
          onClick={() => dispatch({
            type: "newComposerChat",
            userPrompt: "Pomóż mi zastosować ten plan do aktualnego repozytorium. Najpierw oceń istniejące AGENTS.md, .cursor/rules i .cursor/skills, a potem zaproponuj minimalny zestaw zmian bez modyfikowania plików.",
          })}
        >
          Oceń moje repozytorium
        </Button>
      </Row>
    </Stack>
  );
}

function PracticeTab() {
  return (
    <Stack gap={18}>
      <H2>Plan nauki przez praktykę</H2>
      <Grid columns="140px 1fr" gap={14}>
        <Stack gap={8}>
          <Pill active>Tydzień 1</Pill>
          <Pill>Tydzień 2</Pill>
          <Pill>Tydzień 3</Pill>
          <Pill>Tydzień 4</Pill>
        </Stack>
        <Stack gap={14}>
          <Card>
            <CardHeader>Tydzień 1 — prompty i zakres</CardHeader>
            <CardBody><Text>Wykonaj trzy małe zadania. Za każdym razem podaj cel, zakres, kryteria akceptacji i weryfikację. Porównaj liczbę poprawek względem luźnego promptu.</Text></CardBody>
          </Card>
          <Card>
            <CardHeader>Tydzień 2 — kontekst projektu</CardHeader>
            <CardBody><Text>Dodaj <Code>AGENTS.md</Code>. Poproś agenta o dwa zadania i zanotuj, czego nadal nie wiedział. Dodaj tylko brakującą informację.</Text></CardBody>
          </Card>
          <Card>
            <CardHeader>Tydzień 3 — rules kontra skills</CardHeader>
            <CardBody><Text>Przenieś stałe standardy do rules, a jedną powtarzalną procedurę do skilla. Usuń duplikaty między nimi.</Text></CardBody>
          </Card>
          <Card>
            <CardHeader>Tydzień 4 — autonomia i dowody</CardHeader>
            <CardBody><Text>Zleć jedno większe zadanie od diagnozy do testów. Oceniaj nie długość odpowiedzi, lecz poprawność diffu, wyniki testów i liczbę ręcznych korekt.</Text></CardBody>
          </Card>
        </Stack>
      </Grid>

      <H3>Mierz trzy rzeczy</H3>
      <Table
        headers={["Metryka", "Dobre pytanie kontrolne"]}
        rows={[
          ["Poprawność", "Czy wynik spełnia obserwowalne kryteria akceptacji?"],
          ["Koszt korekt", "Ile razy musiałem doprecyzować lub cofnąć zmianę?"],
          ["Dowód", "Czy agent uruchomił właściwe testy i podał ich wynik?"],
        ]}
      />
    </Stack>
  );
}

export default function CursorLearningPlan() {
  const [tab, setTab] = useCanvasState<Tab>("cursor-learning-tab", "start");
  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "start", label: "Start" },
    { id: "rules", label: "Rules" },
    { id: "skills", label: "Skills" },
    { id: "workflow", label: "Workflow" },
    { id: "practice", label: "Plan nauki" },
  ];

  return (
    <Stack gap={20} style={{ maxWidth: 1080, margin: "0 auto", padding: 20 }}>
      <Stack gap={6}>
        <H1>Efektywna praca z Cursor</H1>
        <Text tone="secondary">Minimalny setup, konkretne reguły, przydatne skille i czterotygodniowy plan ćwiczeń.</Text>
      </Stack>

      <Row gap={8} wrap>
        {tabs.map((item) => (
          <Pill key={item.id} active={tab === item.id} onClick={() => setTab(item.id)}>
            {item.label}
          </Pill>
        ))}
      </Row>

      <Divider />

      {tab === "start" && <StartTab />}
      {tab === "rules" && <RulesTab />}
      {tab === "skills" && <SkillsTab />}
      {tab === "workflow" && <WorkflowTab />}
      {tab === "practice" && <PracticeTab />}
    </Stack>
  );
}
