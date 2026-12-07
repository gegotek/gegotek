import {
  Callout,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Pill,
  Row,
  Stack,
  Stat,
  Table,
  Text,
  useHostTheme,
} from "cursor/canvas";

export default function TrailPlannerDesign() {
  const theme = useHostTheme();

  return (
    <Stack gap={28} style={{ padding: 24, maxWidth: 960 }}>
      <Stack gap={8}>
        <Pill tone="info" size="sm">
          Koncepcja produktu
        </Pill>
        <H1>Generator opcji szlaków</H1>
        <Text tone="secondary" style={{ maxWidth: 640 }}>
          Użytkownik podaje miejsce, punkt startowy i dostępny czas — system
          proponuje 3–5 tras (spacer / rower / trekking) z mapą, dystansem,
          wysokością i czasem przejścia. Wzorzec: mapy.cz / planery outdoor.
        </Text>
      </Stack>

      <Grid columns={3} gap={12}>
        <Stat value="3 wejścia" label="Miejsce · czas · start" />
        <Stat value="3–5 opcji" label="Propozycji tras na wynik" />
        <Stat value="3 powierzchnie" label="Landing · App · Dashboard" />
      </Grid>

      <Divider />

      <Stack gap={12}>
        <H2>1. Rdzeń produktu — jeden flow</H2>
        <Text tone="secondary">
          Wszystkie trzy powierzchnie obracają się wokół tego samego kontraktu
          wejścia/wyjścia. Landing zbiera lead, appka generuje trasy, dashboard
          zarządza zapisami i parametrami.
        </Text>
        <Card>
          <CardHeader>Kontrakt danych</CardHeader>
          <CardBody>
            <Table
              headers={["Warstwa", "Pola", "Uwagi"]}
              rows={[
                [
                  "Input",
                  "region / POI, start (lat/lng lub adres), availableMinutes, mode, difficulty",
                  "Mode: hike | bike | walk",
                ],
                [
                  "Output (RouteOption)",
                  "id, name, distanceKm, elevationGainM, durationMin, geometry (GeoJSON/GPX), score",
                  "Score = dopasowanie do czasu ±15%",
                ],
                [
                  "Filtry",
                  "loop (pętla) vs out-and-back, surface, maxElevation",
                  "Opcjonalne w MVP v2",
                ],
              ]}
            />
          </CardBody>
        </Card>
        <Grid columns={4} gap={10}>
          {[
            { step: "01", title: "Formularz", desc: "Miejsce, start na mapie, suwak czasu" },
            { step: "02", title: "Silnik", desc: "Routing + ranking tras w budżecie czasu" },
            { step: "03", title: "Wyniki", desc: "Lista + mapa + porównanie opcji" },
            { step: "04", title: "Zapis", desc: "Ulubione, GPX, link do udostępnienia" },
          ].map((s) => (
            <Card key={s.step}>
              <CardBody>
                <Stack gap={6}>
                  <Text
                    size="small"
                    weight="semibold"
                    style={{ color: theme.accent.primary }}
                  >
                    {s.step}
                  </Text>
                  <Text weight="semibold">{s.title}</Text>
                  <Text size="small" tone="secondary">
                    {s.desc}
                  </Text>
                </Stack>
              </CardBody>
            </Card>
          ))}
        </Grid>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>2. Trzy powierzchnie</H2>

        <Card>
          <CardHeader
            trailing={
              <Pill tone="neutral" size="sm">
                Publiczna
              </Pill>
            }
          >
            A. Strona HTML (landing)
          </CardHeader>
          <CardBody>
            <Stack gap={10}>
              <Text>
                Jedna kompozycja first-viewport: marka, jedno hasło, jedno zdanie,
                CTA „Zaplanuj szlak”, pełnoekranowa mapa / zdjęcie terenu w tle.
                Pod spodem: mini-demo formularza (miejsce + czas) bez logowania.
              </Text>
              <Grid columns={2} gap={12}>
                <Stack gap={4}>
                  <H3>Zawartość</H3>
                  <Text size="small" tone="secondary">
                    Hero → jak działa (3 kroki) → przykładowe trasy → CTA
                    rejestracji. Bez kart w hero, bez statystyk w first fold.
                  </Text>
                </Stack>
                <Stack gap={4}>
                  <H3>Tech</H3>
                  <Text size="small" tone="secondary">
                    Statyczny HTML/CSS lub Astro/Next static. Mapa: MapLibre +
                    raster OSM/Thunderforest Outdoor. Formularz POST → appka.
                  </Text>
                </Stack>
              </Grid>
            </Stack>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            trailing={
              <Pill tone="info" size="sm">
                Główny produkt
              </Pill>
            }
          >
            B. Aplikacja (planner)
          </CardHeader>
          <CardBody>
            <Stack gap={10}>
              <Text>
                Split view: lewy panel (formularz + lista opcji), prawa mapa.
                Po generowaniu: 3–5 kart tras; klik podświetla geometrię na mapie.
                Profil wysokości pod mapą.
              </Text>
              <Table
                headers={["Element UI", "Zachowanie"]}
                rows={[
                  ["Autocomplete miejsca", "Geocoding (Nominatim / MapTiler / Photon)"],
                  ["Pin startu", "Klik na mapie lub „użyj mojej lokalizacji”"],
                  ["Suwak czasu", "30–480 min; live preview szacowanego dystansu"],
                  ["Tryb", "Pieszo / rower / trekking — zmienia profil routingu"],
                  ["Lista wyników", "Sort: najlepsze dopasowanie czasu, potem dystans"],
                  ["Akcje trasy", "Zapisz, eksport GPX, udostępnij link"],
                ]}
              />
            </Stack>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            trailing={
              <Pill tone="success" size="sm">
                Zalogowany
              </Pill>
            }
          >
            C. Dashboard
          </CardHeader>
          <CardBody>
            <Stack gap={10}>
              <Text>
                Nie „kolejna mapa” — centrum kontroli zapisów i preferencji.
                Jedna kolumna główna z listą planów; boczny kontekst: filtry i
                skróty.
              </Text>
              <Grid columns={3} gap={10}>
                <Stack gap={4}>
                  <Text weight="semibold">Zapisane trasy</Text>
                  <Text size="small" tone="secondary">
                    Nazwa, region, czas, data. Otwórz / eksport / usuń.
                  </Text>
                </Stack>
                <Stack gap={4}>
                  <Text weight="semibold">Preferencje</Text>
                  <Text size="small" tone="secondary">
                    Domyślny tryb, tempo (km/h), unikanie asfaltu, max deniwelacja.
                  </Text>
                </Stack>
                <Stack gap={4}>
                  <Text weight="semibold">Historia generowań</Text>
                  <Text size="small" tone="secondary">
                    Ostatnie zapytania (miejsce + czas) → szybkie ponowienie.
                  </Text>
                </Stack>
              </Grid>
            </Stack>
          </CardBody>
        </Card>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>3. Silnik tras — jak to działa</H2>
        <Callout tone="info">
          mapy.cz i podobne łączą warstwę mapy z routingiem outdoor. W MVP nie
          budujesz własnej bazy szlaków od zera — składasz OSM + routing engine
          + ranker czasu.
        </Callout>
        <Table
          headers={["Warstwa", "Opcja open-source", "Rola"]}
          rows={[
            [
              "Mapa",
              "MapLibre GL + styl outdoor (Thunderforest / OpenTopoMap)",
              "Wyświetlanie i interakcja",
            ],
            [
              "Geocoding",
              "Nominatim / Photon",
              "Miejsce → współrzędne",
            ],
            [
              "Routing",
              "GraphHopper (hike/bike) lub Valhalla / OSRM z profilem foot",
              "Geometrie tras i czasy",
            ],
            [
              "Szlaki / POI",
              "Overpass API (highway=path|track, route=hiking)",
              "Kandydaci i atrakcje na trasie",
            ],
            [
              "Elevation",
              "Open-Elevation / SRTM tiles",
              "Profil wysokości i score trudności",
            ],
            [
              "Eksport",
              "GPX / GeoJSON",
              "Kompatybilność z Garmin, Komoot, etc.",
            ],
          ]}
        />
        <Card variant="borderless">
          <CardBody>
            <Stack gap={8}>
              <H3>Algorytm MVP (uproszczony)</H3>
              <Text size="small" tone="secondary">
                1) Geocode miejsca + fix startu. 2) Szacuj budżet dystansu z tempa
                (np. 4 km/h pieszo, 15 km/h rower) × czas. 3) Generuj N kandydatów:
                pętle o promieniu R i warianty out-and-back wzdłuż ścieżek OSM. 4)
                Ranking: |duration − availableMinutes| + kara za zbyt stromo / asfalt.
                5) Zwróć top 3–5 z geometrią i meta.
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>4. Architektura techniczna</H2>
        <Grid columns={2} gap={12}>
          <Card>
            <CardHeader>Frontend</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">Next.js (App Router) lub Vite + React</Text>
                <Text size="small">MapLibre GL JS</Text>
                <Text size="small">Landing jako route / lub osobny Astro</Text>
                <Text size="small">Dashboard: /app/* za auth</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>Backend</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">API: Nest/Fastify lub Next Route Handlers</Text>
                <Text size="small">Postgres + PostGIS (geometrie, zapisane trasy)</Text>
                <Text size="small">Queue (opcjonalnie) na ciężki routing</Text>
                <Text size="small">Auth: Clerk / Auth.js</Text>
              </Stack>
            </CardBody>
          </Card>
        </Grid>
        <Card>
          <CardHeader>Kluczowe endpointy</CardHeader>
          <CardBody>
            <Table
              headers={["Method", "Path", "Cel"]}
              rows={[
                ["POST", "/api/routes/generate", "Input → lista RouteOption"],
                ["GET", "/api/routes/:id", "Szczegóły + geometria"],
                ["POST", "/api/routes/:id/save", "Zapis do dashboardu"],
                ["GET", "/api/routes/:id/gpx", "Eksport GPX"],
                ["GET", "/api/me/routes", "Lista dashboard"],
              ]}
            />
          </CardBody>
        </Card>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>5. Kolejność budowy</H2>
        <Table
          headers={["Faza", "Cel", "Definition of done"]}
          rows={[
            [
              "F0 — Skeleton",
              "Landing HTML + pusta appka z mapą",
              "Mapa ładuje się, pin startu działa",
            ],
            [
              "F1 — Generate",
              "Formularz → mock 3 opcji → rysowanie linii",
              "Pełny UX bez prawdziwego routingu",
            ],
            [
              "F2 — Routing",
              "GraphHopper/OSRM + elevation + ranking czasu",
              "Realne trasy w budżecie ±15%",
            ],
            [
              "F3 — Dashboard",
              "Auth, zapis, GPX, historia",
              "Użytkownik wraca do zapisanych planów",
            ],
            [
              "F4 — Jakość",
              "Filtry pętli, POI, tempo użytkownika",
              "Wyniki bliższe mapy.cz / outdoor plannerom",
            ],
          ]}
          rowTone={[undefined, "info", undefined, undefined, undefined]}
        />
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>6. Decyzje UX (twarde)</H2>
        <Grid columns={2} gap={12}>
          <Stack gap={8}>
            <Row gap={8}>
              <Pill tone="success" size="sm">
                Robić
              </Pill>
            </Row>
            <Text size="small">Jedna kompozycja na landing — marka + mapa jako tło</Text>
            <Text size="small">W appce: mapa zawsze widoczna obok wyników</Text>
            <Text size="small">Czas jako główny constraint (nie dystans)</Text>
            <Text size="small">Porównanie 3 opcji obok siebie, nie infinite scroll</Text>
            <Text size="small">Eksport GPX od dnia 1 jakości</Text>
          </Stack>
          <Stack gap={8}>
            <Row gap={8}>
              <Pill tone="warning" size="sm">
                Unikać
              </Pill>
            </Row>
            <Text size="small">Dashboard pełen kart-statystyk zamiast listy tras</Text>
            <Text size="small">Wymuszania konta przed pierwszym wygenerowaniem</Text>
            <Text size="small">Własnego silnika map od zera</Text>
            <Text size="small">Zbyt wielu filtrów w MVP (max 3: tryb, czas, pętla)</Text>
            <Text size="small">Kopiowania UI Komoot 1:1 — fokus na „czas + start”</Text>
          </Stack>
        </Grid>
      </Stack>

      <Callout tone="success">
        Najszybszy sensowny start: F0+F1 w jednym repo (Next.js) — landing pod /,
        planner pod /plan, dashboard pod /app. Routing najpierw zamockowany, potem
        GraphHopper. Jeśli chcesz, mogę od razu zescafoldować to w tym repo.
      </Callout>
    </Stack>
  );
}
