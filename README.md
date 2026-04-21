# Enterprise Knowledge Copilot Workspace

Malé, ale presvedčivé MVP interného knowledge copilota pre enterprise prostredie. Projekt je relevantný pre rolu `AI Engineer with focus on Copilot Studio`, pretože ukazuje tri praktické vrstvy naraz: grounded odpovede nad firemnými dokumentmi, workflow akciu spustenú z kontextu odpovede a jednoduchú governance vrstvu pre správu zdrojov a knowledge gaps.

## Čo je to za projekt

Toto demo simuluje interný AI workspace pre zamestnancov a adminov:

- `Workspace` vracia `citations-first` odpovede z lokálneho knowledge corpusu
- z travel otázky vie otvoriť reálnu workflow akciu `Vytvoriť žiadosť o služobnú cestu`
- `History` uchová vlákna, feedback a výsledok akcie
- `Sources` ukazuje knowledge corpus, ingest stav a reálny `Re-ingest`
- `Insights` ukazuje KPI, unanswered otázky a demo eval
- `Settings` mení session a rolu `Employee / Admin`

## Prečo je to relevantné pre Copilot Studio rolu

Aj keď nejde o doslovný Microsoft Copilot Studio projekt, rieši veľmi podobný problémový priestor:

- grounded knowledge assistant nad internými zdrojmi
- prechod z odpovede do workflow akcie
- role-based access a admin governance
- auditovateľné správanie namiesto generického chatu
- práca s knowledge gaps a obsahovým lifecycle

Pre recruitera je dôležité, že projekt neukazuje len UI, ale aj uvažovanie nad retrieval vrstvou, odpoveďou s citáciami, akčným flowom a prevádzkovou správou zdrojov.

## Čo presne demo ukazuje

- grounded odpoveď skladanú z top 3 chunkov lokálneho corpusu
- klikateľné citácie s ownerom, departmentom, validitou a source type
- out-of-scope fallback bez halucinácie
- workflow formulár na služobnú cestu s mock request ID
- role switch, ktorý reálne mení navigáciu a admin prístupy
- `Re-ingest source`, ktorý nanovo spraví index a zapíše audit stopu
- čistý lokálny beh bez externých API kľúčov

## Stack

- `Next.js 16` + App Router + TypeScript
- `Tailwind CSS v4`
- lokálne markdown dokumenty v `data/documents/`
- lokálny JSON runtime store v `data/runtime/`
- deterministický retrieval/indexer v `lib/sources/` a `lib/retrieval/`
- `Vitest` pre behavior testy

## Quick Start

Požiadavky:

- `Node.js 20+`
- `npm`

Lokálny štart:

```bash
npm install
npm test
npm run dev
```

Produkčný build:

```bash
npm run build
npm start
```

Appka pobeží na `http://localhost:3000`.

## Clean Demo Reset

Projekt je navrhnutý tak, aby po odoslaní vedel štartovať z čistého bootstrap stavu. Generované runtime súbory a search index sa necommitujú a sú ignorované v `.gitignore`.

Ak chcete demo vrátiť do čistého štartu:

```bash
rm -f data/index/search-index.json data/runtime/workspace-state.json
```

Pri ďalšom štarte sa index a runtime store znovu bootstrapnú z `data/documents/`.

## Odporúčaný demo flow na 2-3 minúty

1. Otvorte `http://localhost:3000/login`.
2. Prihláste sa ako `Employee`.
3. Vo `Workspace` kliknite na sample question `Aký je proces služobnej cesty do zahraničia?`.
4. Ukážte, že odpoveď má citácie a klik na citáciu otvorí detail konkrétneho zdroja.
5. Kliknite na `Vytvoriť žiadosť o služobnú cestu`, doplňte formulár a odošlite ho.
6. Prejdite do `History` a ukážte nové vlákno, audit stopu a travel request.
7. V `Settings` prepnite rolu na `Admin`.
8. Otvorte `Sources`, ukážte `benefits-overview-2026` ako `stale` a spustite `Re-ingest source`.
9. Otvorte `Insights` a ukážte KPI, unanswered gaps a demo eval.

## Ako to funguje

1. Pri prvom štarte sa z markdown dokumentov vytvorí jednoduchý search index.
2. Workspace query sa spracuje deterministicky nad lokálnym korpusom.
3. Systém vráti len grounded odpoveď s citáciami alebo bezpečný out-of-scope fallback.
4. Ak ide o tému služobnej cesty, odpoveď ponúkne workflow akciu.
5. Workflow uloží mock travel request a audit stopu do lokálneho store.
6. Admin vie v `Sources` re-ingestovať dokument a v `Insights` sledovať usage a gaps.

## Demo dataset

Dataset je lokálny a zámerne malý. Obsahuje 15 dokumentov z tém:

- HR a benefits
- travel policy a approvals
- IT self-service
- claims playbooky

Každý dokument má frontmatter metadata:

- `id`
- `title`
- `owner`
- `department`
- `source_type`
- `status`
- `valid_from`
- `sensitivity`
- `updated_at`
- `tags`

## Testy a verifikácia

Spustené testy pokrývajú:

- relevantný retrieval pre travel query
- out-of-scope fallback bez halucinácie
- vytvorenie travel requestu s request ID
- re-ingest zdroja a audit zapis
- role gating pre admin sekcie

Verifikácia:

```bash
npm test
npm run build
```

## Zjednodušenia oproti plnej enterprise architektúre

- bez reálneho LLM providera; answer composer je deterministický
- bez vector DB; index je lokálny JSON
- bez SSO/IdP; auth je demo cookie session
- bez BPM/workflow enginu; travel request je lokálny mock ticket
- bez skutočných integračných konektorov; `Re-ingest` pracuje nad lokálnym markdown datasetom
- bez observability stacku; audit je lokálny runtime log

Tieto zjednodušenia sú zámerné. Cieľom dema je ukázať produktové správanie, governance a UX rozhodnutia, nie simulovať plnú produkčnú infraštruktúru.

## Dôležité endpointy

- `POST /api/query`
- `POST /api/feedback`
- `POST /api/travel-request`
- `POST /api/sources/reingest`
- `POST /api/settings/session`

## Poznámka k buildu

`next build` aktuálne prejde úspešne. Turbopack pri trace hlási neblokujúci warning kvôli vedomému používaniu lokálneho filesystemu v route handleroch a ingestion vrstve. Pre účely tohto MVP je to akceptované.
