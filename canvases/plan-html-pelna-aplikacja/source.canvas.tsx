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

export default function HtmlFirstPlan() {
  const theme = useHostTheme();

  return (
    <Stack gap={28} style={{ padding: 24, maxWidth: 960 }}>
      <Stack gap={8}>
        <Pill tone="info" size="sm">
          Plan działania · medium / senior
        </Pill>
        <H1>Od strony HTML do pełnej aplikacji szlaków</H1>
        <Text tone="secondary" style={{ maxWidth: 680 }}>
          Startujesz od statycznej strony. Cel końcowy: użytkownik podaje
          miejsce, start i czas → dostaje realne opcje tras. Poniżej: kolejność
          pracy, co budujesz, oraz nowoczesny i bezpieczny stack front/back.
        </Text>
      </Stack>

      <Grid columns={3} gap={12}>
        <Stat value="Faza 0" label="Tylko HTML + CSS + JS" tone="info" />
        <Stat value="Faza 1–2" label="API + routing + mapa" />
        <Stat value="Faza 3+" label="Auth, zapis, GPX, hardening" />
      </Grid>

      <Divider />

      <Stack gap={12}>
        <H2>1. Jeśli na początek tylko HTML — co zrobić</H2>
        <Callout tone="info">
          Na tym etapie nie budujesz backendu. Walidujesz UX i wartość produktu:
          czy formularz + mapa + 3 przykładowe trasy mają sens przed inwestycją
          w routing.
        </Callout>
        <Table
          headers={["Krok", "Deliverable", "Definition of done"]}
          rows={[
            [
              "1. Zakres treści",
              "Jedna strona: hero, formularz (miejsce, czas, start), sekcja wyników",
              "First viewport = marka + CTA + atmosfera mapy/terenu",
            ],
            [
              "2. Formularz frontowy",
              "HTML form + walidacja JS (wymagane pola, czas 30–480 min)",
              "Submit nie przeładowuje w nieskończoność; pokazuje stany błędów",
            ],
            [
              "3. Mapa w przeglądarce",
              "MapLibre GL lub Leaflet + kafelki OSM/OpenTopoMap",
              "Pin startu kliknięciem; przeciąganie pinu działa",
            ],
            [
              "4. Mock wyników",
              "3 stałe GeoJSON trasy w pliku lokalnym",
              "Po „Generuj” rysują się linie + dystans/czas w liście",
            ],
            [
              "5. Deploy statyczny",
              "Netlify / Cloudflare Pages / GitHub Pages",
              "Publiczny URL, HTTPS, mobile OK",
            ],
            [
              "6. Telemetria lekka",
              "Plausible / Umami (bez cookies marketingowych)",
              "Wiesz, czy ktoś klika Generuj",
            ],
          ]}
        />
        <Card>
          <CardHeader>Artefakty fazy HTML (minimum)</CardHeader>
          <CardBody>
            <Grid columns={2} gap={12}>
              <Stack gap={4}>
                <Text weight="semibold">Pliki</Text>
                <Text size="small" tone="secondary">
                  index.html, styles.css, app.js, data/mock-routes.geojson,
                  assets/ (fonty, zdjęcie hero)
                </Text>
              </Stack>
              <Stack gap={4}>
                <Text weight="semibold">Zależności CDN / npm</Text>
                <Text size="small" tone="secondary">
                  maplibre-gl (lub leaflet), opcjonalnie vite tylko do bundla —
                  nadal zero serwera aplikacji
                </Text>
              </Stack>
            </Grid>
          </CardBody>
        </Card>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>2. Plan do w pełni działającej strony</H2>
        <Text tone="secondary">
          Senior nie skacze od razu do mikroserwisów. Buduje pionowo: jeden
          happy path end-to-end, potem twardnieje bezpieczeństwo i jakość tras.
        </Text>
        <Table
          headers={["Faza", "Cel biznesowy", "Co budujesz", "Kryterium „działa”"]}
          rows={[
            [
              "0 · Static HTML",
              "Sprawdzić UX",
              "Landing + mock mapy",
              "Demo na HTTPS bez backendu",
            ],
            [
              "1 · Thin API",
              "Prawdziwe miejsce → współrzędne",
              "Backend BFF + geocoding proxy",
              "Autocomplete miejsca działa z rate-limitem",
            ],
            [
              "2 · Routing engine",
              "Realne trasy w budżecie czasu",
              "Serwis generate + GraphHopper/Valhalla",
              "3–5 tras ±15% od podanego czasu",
            ],
            [
              "3 · Persistence",
              "Wrócić do planu",
              "Auth + DB + zapis/GPX",
              "Zalogowany zapisuje i eksportuje trasę",
            ],
            [
              "4 · Product hardening",
              "Jakość i scale",
              "Cache, kolejka, monitoring, CSP",
              "SLO: generate p95 &lt; 3s, brak wycieków kluczy",
            ],
          ]}
        />
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>3. Co dokładnie musisz zbudować (komponenty systemu)</H2>
        <Text tone="secondary">
          To nie jest lista „wszystkich możliwych serwisów”. To minimalny zestaw,
          bez którego pełna aplikacja nie istnieje.
        </Text>
        <Table
          headers={["Komponent", "Typ", "Po co", "Kiedy"]}
          rows={[
            [
              "Web app (frontend)",
              "Aplikacja",
              "UI: formularz, mapa, wyniki, dashboard",
              "Od fazy 0 (HTML), od 1 jako Next/Vite",
            ],
            [
              "BFF / API",
              "Aplikacja",
              "Jeden bezpieczny punkt wejścia; ukrywa klucze i providerów",
              "Faza 1",
            ],
            [
              "Geocoding adapter",
              "Moduł / klient",
              "Miejsce/adres → lat/lng",
              "Faza 1",
            ],
            [
              "Routing engine",
              "Binarka / managed API",
              "Liczenie geometrii i ETA (hike/bike/foot)",
              "Faza 2 — GraphHopper, Valhalla lub OSRM",
            ],
            [
              "Elevation service",
              "Moduł / API",
              "Profil wysokości, score trudności",
              "Faza 2",
            ],
            [
              "Route ranker",
              "Biblioteka w API",
              "Dopasowanie do availableMinutes + filtry",
              "Faza 2",
            ],
            [
              "Postgres + PostGIS",
              "Baza",
              "Użytkownicy, zapisane trasy, geometrie",
              "Faza 3",
            ],
            [
              "Auth provider",
              "Usługa",
              "Sesje, OAuth, ochrona /app",
              "Faza 3 — Auth.js / Clerk / Keycloak",
            ],
            [
              "Object/file export",
              "Endpoint",
              "GPX/GeoJSON download",
              "Faza 3",
            ],
            [
              "Cache + rate limit",
              "Infra",
              "Redis lub edge cache; ochrona kosztownych API",
              "Faza 1–4",
            ],
            [
              "Observability",
              "Infra",
              "Logi, metryki, błędy (OpenTelemetry / Sentry)",
              "Od fazy 1",
            ],
          ]}
        />
        <Callout tone="warning">
          Na start NIE budujesz osobno: micro-frontendów, Kafka, własnego tile
          servera, własnego silnika map, appki mobilnej. To dług techniczny bez
          wartości, dopóki generate nie działa wiarygodnie.
        </Callout>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>4. Na czym oprzeć frontend</H2>
        <Grid columns={2} gap={12}>
          <Card>
            <CardHeader>Rekomendacja (nowoczesna)</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text weight="semibold">Next.js (App Router) + TypeScript</Text>
                <Text size="small" tone="secondary">
                  Landing (/) + planner (/plan) + dashboard (/app) w jednym repo.
                  SSR/SSG dla SEO landingu, client components dla mapy.
                </Text>
                <Text size="small">Mapa: MapLibre GL JS</Text>
                <Text size="small">Styling: CSS modules lub Tailwind (jeden system)</Text>
                <Text size="small">Formy: native + Zod walidacja shared z API</Text>
                <Text size="small">Deploy: Vercel / Cloudflare / własny Node</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>Alternatywa HTML-first</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text weight="semibold">Vite + vanilla TS lub lekkie React</Text>
                <Text size="small" tone="secondary">
                  Zostajesz przy statyce dłużej. Gdy pojawi się auth i dashboard,
                  migrujesz do Next albo dokładasz BFF obok.
                </Text>
                <Text size="small">Plus: prostszy start, łatwy Pages deploy</Text>
                <Text size="small">Minus: później i tak dojdziesz do frameworka</Text>
              </Stack>
            </CardBody>
          </Card>
        </Grid>
        <Card variant="borderless">
          <CardBody>
            <Stack gap={6}>
              <H3>Bezpieczeństwo frontu (non-negotiable)</H3>
              <Text size="small">
                Żadnych sekretów w przeglądarce (klucze GraphHopper/MapTiler tylko
                na serwerze lub z restrykcją domeny + quota).
              </Text>
              <Text size="small">
                CSP, X-Content-Type-Options, Referrer-Policy, HTTPS only.
              </Text>
              <Text size="small">
                Sanitize / unikaj innerHTML przy nazwach miejsc z API.
              </Text>
              <Text size="small">
                Dependabot + lockfile; zero eval; Subresource Integrity dla CDN
                jeśli zostajesz przy HTML.
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>5. Na czym oprzeć backend</H2>
        <Grid columns={2} gap={12}>
          <Card>
            <CardHeader>Rekomendacja (praktyczna)</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text weight="semibold">BFF w TypeScript (Next Route Handlers lub Fastify/Hono)</Text>
                <Text size="small" tone="secondary">
                  Jeden język z frontem. BFF orchestrates: geocode → route →
                  elevate → rank → respond.
                </Text>
                <Text size="small">DB: Postgres + PostGIS</Text>
                <Text size="small">ORM/query: Drizzle lub Prisma (+ raw SQL geo)</Text>
                <Text size="small">Auth: Auth.js (self-host) lub Clerk</Text>
                <Text size="small">Secrets: env + vault / platform secrets</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>Routing / geo (binarki i API)</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">
                  GraphHopper (HTTP API lub self-host JAR) — najlepszy start hike/bike
                </Text>
                <Text size="small">Valhalla — mocny self-host, więcej ops</Text>
                <Text size="small">OSRM — szybki, słabszy outdoor out-of-box</Text>
                <Text size="small">Nominatim / Photon — geocoding</Text>
                <Text size="small">Open-Elevation lub tiles SRTM — wysokość</Text>
              </Stack>
            </CardBody>
          </Card>
        </Grid>
        <Card>
          <CardHeader>Bezpieczeństwo backendu (senior checklist)</CardHeader>
          <CardBody>
            <Table
              headers={["Kontrola", "Jak"]}
              rows={[
                ["AuthN/AuthZ", "Sesja httpOnly Secure SameSite; RBAC na /api/me/*"],
                ["Input validation", "Zod/OpenAPI na każdym endpoincie; limity bbox/czasu"],
                ["Rate limiting", "Per IP + per user na /generate i geocode"],
                ["SSRF protection", "Tylko allowlist hostów do providerów map"],
                ["Secrets", "Nigdy w repo; rotacja kluczy; osobne env per środowisko"],
                ["Data", "Parametryzowane SQL; PostGIS; backup; minimalne PII"],
                ["Supply chain", "Pinned deps, audit CI, signed images jeśli Docker"],
                ["Obs", "Structured logs bez PII; alerty 4xx/5xx i latency generate"],
              ]}
            />
          </CardBody>
        </Card>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>6. Twój plan działania na najbliższe iteracje</H2>
        <Text
          size="small"
          style={{ color: theme.accent.primary }}
          weight="semibold"
        >
          Jak medium/senior prowadzący sam produkt
        </Text>
        <Grid columns={2} gap={12}>
          <Card>
            <CardHeader>Teraz (HTML only)</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">1. Spisz kontrakt input/output (JSON) zanim kodujesz</Text>
                <Text size="small">2. Zrób index.html z formularzem + MapLibre + 3 mock GeoJSON</Text>
                <Text size="small">3. Wrzuć na Cloudflare Pages / Netlify</Text>
                <Text size="small">4. Pobierz feedback: czy 3 opcje i suwak czasu są zrozumiałe</Text>
              </Stack>
            </CardBody>
          </Card>
          <Card>
            <CardHeader>Potem (pełna aplikacja)</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text size="small">5. Przenieś UI do Next.js; ten sam kontrakt API</Text>
                <Text size="small">6. Dodaj BFF: geocode proxy + rate limit</Text>
                <Text size="small">7. Podłącz GraphHopper; ranker czasu; elevation</Text>
                <Text size="small">8. Auth + Postgres/PostGIS + save/GPX + CSP/monitoring</Text>
              </Stack>
            </CardBody>
          </Card>
        </Grid>
        <Callout tone="success">
          Minimalny „pełny” system to 4 rzeczy: frontend, BFF/API, routing engine
          (binarka lub managed), baza z auth. Reszta (kolejki, cache, mobile) dopiero
          gdy generate jest stabilny i ktoś realnie zapisuje trasy.
        </Callout>
      </Stack>

      <Divider />

      <Stack gap={12}>
        <H2>7. Stack w jednym zdaniu</H2>
        <Card>
          <CardBody>
            <Text>
              Front: Next.js + TypeScript + MapLibre. Back: BFF (Hono/Fastify lub
              Route Handlers) + Postgres/PostGIS + Auth.js. Geo: GraphHopper +
              Nominatim + elevation. Hosting: Pages/Vercel na front, kontener lub
              managed API na routing, sekrety tylko po stronie serwera.
            </Text>
          </CardBody>
        </Card>
        <Row gap={8} style={{ flexWrap: "wrap" }}>
          <Pill tone="neutral" size="sm">
            Nie buduj tile servera
          </Pill>
          <Pill tone="neutral" size="sm">
            Nie trzymaj API keys w JS
          </Pill>
          <Pill tone="neutral" size="sm">
            Najpierw mock, potem routing
          </Pill>
          <Pill tone="neutral" size="sm">
            Jeden happy path E2E
          </Pill>
        </Row>
      </Stack>
    </Stack>
  );
}
