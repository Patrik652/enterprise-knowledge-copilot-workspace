import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";

import { createTravelRequest } from "../lib/actions/travel-request";
import { getVisibleNavigation } from "../lib/auth/navigation";
import { answerKnowledgeQuery } from "../lib/retrieval/query-engine";
import { reingestSource } from "../lib/sources/reingest";
import { bootstrapWorkspaceData, readWorkspaceState } from "../lib/store/workspace-store";

const roots: string[] = [];

function createFixtureRoot() {
  const root = mkdtempSync(join(tmpdir(), "ekcw-"));
  roots.push(root);

  writeFileSync(
    join(root, "travel-policy-2026.md"),
    `---
id: travel-policy-2026
title: Smernica pre služobné cesty 2026
owner: HR Operations
department: HR
source_type: policy_pdf
status: indexed
valid_from: 2026-01-01
sensitivity: internal
updated_at: 2026-03-12
tags: travel, sluzobna cesta, zahranicie
---
## Schválenie pred cestou
Pred rezerváciou dopravy a ubytovania musí zamestnanec získať schválenie nadriadeného a uviesť účel cesty, termín a orientačný rozpočet.

## Zahraničné cesty
Pri zahraničnej služobnej ceste sa do žiadosti dopĺňa krajina, mena nákladov a potvrdenie, že cesta je krytá cestovným poistením.

## Vyúčtovanie po návrate
Vyúčtovanie spolu s dokladmi sa odovzdáva do 10 pracovných dní po návrate.
`,
  );

  writeFileSync(
    join(root, "vacation-policy-2026.md"),
    `---
id: vacation-policy-2026
title: Dovolenka a absencie 2026
owner: HR Shared Services
department: HR
source_type: wiki
status: indexed
valid_from: 2026-01-01
sensitivity: internal
updated_at: 2026-02-10
tags: dovolenka, absence, hr
---
## Žiadosť o dovolenku
Žiadosť o dovolenku sa podáva v HR portáli aspoň 3 pracovné dni vopred a schvaľuje ju priamy nadriadený.
`,
  );

  writeFileSync(
    join(root, "it-password-reset.md"),
    `---
id: it-password-reset
title: Reset hesla a MFA
owner: IT Service Desk
department: IT
source_type: knowledge_article
status: indexed
valid_from: 2025-11-01
sensitivity: internal
updated_at: 2026-01-21
tags: heslo, mfa, it help
---
## Reset hesla
Heslo sa resetuje cez self-service portál a po zmene je potrebné potvrdiť MFA do 15 minút.
`,
  );

  writeFileSync(
    join(root, "claims-confidential-playbook.md"),
    `---
id: claims-confidential-playbook
title: Fraud escalation playbook
owner: Claims Governance
department: Claims
source_type: docx
status: indexed
valid_from: 2026-01-15
sensitivity: confidential
updated_at: 2026-04-01
tags: claims, fraud, confidential
---
## Escalation
Tento dokument je určený len pre admin a claims governance roly.
`,
  );

  bootstrapWorkspaceData({ dataRoot: root });
  return root;
}

afterEach(() => {
  while (roots.length) {
    const root = roots.pop();
    if (root) {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

describe("enterprise knowledge copilot core", () => {
  it("returns relevant citations for a travel query", () => {
    const root = createFixtureRoot();

    const result = answerKnowledgeQuery({
      dataRoot: root,
      role: "employee",
      threadId: "thread-test",
      query: "Aký je proces nahlásenia služobnej cesty do zahraničia?",
    });

    expect(result.mode).toBe("grounded");
    expect(result.citations.length).toBeGreaterThan(0);
    expect(result.citations[0]?.documentId).toBe("travel-policy-2026");
    expect(result.responseSegments.some((segment) => segment.citationNumbers.length > 0)).toBe(true);
    expect(result.actionCards[0]?.kind).toBe("travel-request");
  });

  it("does not hallucinate when the query is outside the knowledge scope", () => {
    const root = createFixtureRoot();

    const result = answerKnowledgeQuery({
      dataRoot: root,
      role: "employee",
      threadId: "thread-test",
      query: "Napíš mi slogan na LinkedIn pre nový poistný produkt.",
    });

    expect(result.mode).toBe("out_of_scope");
    expect(result.citations).toHaveLength(0);
    expect(result.actionCards).toHaveLength(0);
    expect(result.responseSegments[0]?.text).toContain("V dostupných zdrojoch");
  });

  it("creates a deterministic travel request ID and logs the action", () => {
    const root = createFixtureRoot();

    const request = createTravelRequest({
      dataRoot: root,
      threadId: "thread-travel",
      actorRole: "employee",
      actorName: "Lucia Kováčová",
      payload: {
        destination: "Viedeň",
        purpose: "Workshop s partnerom",
        startDate: "2026-05-14",
        endDate: "2026-05-16",
        estimatedCost: "420 EUR",
        tripType: "international",
      },
    });

    const state = readWorkspaceState(root);

    expect(request.id).toMatch(/^TRV-[A-Z0-9]{6}$/);
    expect(state.travelRequests[0]?.id).toBe(request.id);
    expect(state.auditEntries.some((entry) => entry.type === "travel_request" && entry.referenceId === request.id)).toBe(true);
  });

  it("re-ingest rebuilds the source chunks and writes an audit entry", () => {
    const root = createFixtureRoot();
    const sourcePath = join(root, "travel-policy-2026.md");
    const beforeContent = readFileSync(sourcePath, "utf-8");
    writeFileSync(
      sourcePath,
      `${beforeContent}\n## Dodatočné schválenie\nPri cestách nad 1 500 EUR je potrebné doplniť finančné schválenie.\n`,
    );

    const before = readWorkspaceState(root).sourceSnapshots["travel-policy-2026"]?.chunkCount ?? 0;
    const result = reingestSource({
      dataRoot: root,
      sourceId: "travel-policy-2026",
      actorRole: "admin",
      actorName: "Tomáš Moravec",
    });
    const afterState = readWorkspaceState(root);

    expect(result.status).toBe("indexed");
    expect(result.chunkCount).toBeGreaterThan(before);
    expect(afterState.auditEntries.some((entry) => entry.type === "reingest" && entry.referenceId === "travel-policy-2026")).toBe(true);
  });

  it("applies role gating to admin sections", () => {
    expect(getVisibleNavigation("employee").map((item) => item.id)).toEqual(["workspace", "history", "settings"]);
    expect(getVisibleNavigation("admin").map((item) => item.id)).toContain("sources");
    expect(getVisibleNavigation("admin").map((item) => item.id)).toContain("insights");
  });
});
