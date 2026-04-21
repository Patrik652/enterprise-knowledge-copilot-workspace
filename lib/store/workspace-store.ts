import { existsSync, readFileSync, writeFileSync } from "node:fs";

import { buildSearchIndex, resolveDataPaths } from "../sources/catalog";
import type { AuditEntry, FeedbackEntry, TravelRequestRecord, WorkspaceState } from "../types";

function toIsoNow() {
  return new Date().toISOString();
}

function createSeedState(dataRoot: string): WorkspaceState {
  const index = buildSearchIndex(dataRoot);
  const initializedAt = toIsoNow();
  const sourceSnapshots = Object.fromEntries(
    index.documents.map((document) => [
      document.id,
      {
        sourceId: document.id,
        status: document.id === "benefits-overview-2026" ? "stale" : document.status,
        chunkCount: index.chunks.filter((chunk) => chunk.documentId === document.id).length,
        lastIngestedAt: initializedAt,
        lastAuditMessage:
          document.id === "benefits-overview-2026"
            ? "Owner review pending after March update."
            : "Initial local ingest completed.",
      },
    ]),
  );

  return {
    initializedAt,
    updatedAt: initializedAt,
    profile: {
      name: "Lucia Kováčová",
      role: "employee",
      language: "sk",
      theme: "light",
    },
    sampleQuestions: [
      "Aký je proces služobnej cesty do zahraničia?",
      "Koľko dní vopred mám podať dovolenku?",
      "Ako resetujem heslo a MFA?",
    ],
    conversations: [],
    auditEntries: [
      {
        id: "audit-seed-travel",
        type: "query",
        referenceId: "seed-query-travel",
        role: "employee",
        actorName: "Lucia Kováčová",
        detail: "Seed query about travel approvals and reimbursement.",
        payload: {
          query: "Aký je proces služobnej cesty do zahraničia?",
          mode: "grounded",
          citations: ["travel-policy-2026", "hr-travel-approvals-matrix"],
        },
        createdAt: initializedAt,
      },
      {
        id: "audit-seed-it",
        type: "query",
        referenceId: "seed-query-it",
        role: "employee",
        actorName: "Lucia Kováčová",
        detail: "Seed query about password reset flow.",
        payload: {
          query: "Ako resetujem heslo a MFA?",
          mode: "grounded",
          citations: ["it-password-reset"],
        },
        createdAt: initializedAt,
      },
      {
        id: "audit-seed-unanswered",
        type: "query",
        referenceId: "seed-query-parental",
        role: "employee",
        actorName: "Lucia Kováčová",
        detail: "Seed unanswered query about stipend for kindergarten fees.",
        payload: {
          query: "Máme benefit na školné v škôlke?",
          mode: "out_of_scope",
          citations: [],
        },
        createdAt: initializedAt,
      },
    ],
    feedbackEntries: [
      {
        id: "feedback-seed-1",
        threadId: "seed-thread-1",
        messageId: "seed-assistant-1",
        value: "down",
        createdAt: initializedAt,
      },
    ],
    travelRequests: [],
    sourceSnapshots,
    demoEval: {
      label: "Demo eval",
      passed: 9,
      total: 10,
      regressions: 1,
      unresolved: 2,
    },
  };
}

export function bootstrapWorkspaceData(options: { dataRoot: string }): WorkspaceState {
  const { statePath } = resolveDataPaths(options.dataRoot);
  if (!existsSync(statePath)) {
    const seeded = createSeedState(options.dataRoot);
    writeFileSync(statePath, JSON.stringify(seeded, null, 2));
    return seeded;
  }

  const state = readWorkspaceState(options.dataRoot);
  buildSearchIndex(options.dataRoot);
  return state;
}

export function readWorkspaceState(dataRoot: string): WorkspaceState {
  const { statePath } = resolveDataPaths(dataRoot);
  if (!existsSync(statePath)) {
    return bootstrapWorkspaceData({ dataRoot });
  }

  return JSON.parse(readFileSync(statePath, "utf-8")) as WorkspaceState;
}

export function writeWorkspaceState(dataRoot: string, state: WorkspaceState): WorkspaceState {
  const { statePath } = resolveDataPaths(dataRoot);
  const nextState = {
    ...state,
    updatedAt: toIsoNow(),
  };
  writeFileSync(statePath, JSON.stringify(nextState, null, 2));
  return nextState;
}

export function appendAuditEntry(dataRoot: string, entry: AuditEntry) {
  const state = readWorkspaceState(dataRoot);
  state.auditEntries.unshift(entry);
  writeWorkspaceState(dataRoot, state);
}

export function appendTravelRequest(dataRoot: string, request: TravelRequestRecord) {
  const state = readWorkspaceState(dataRoot);
  state.travelRequests.unshift(request);
  writeWorkspaceState(dataRoot, state);
}

export function appendFeedbackEntry(dataRoot: string, feedback: FeedbackEntry) {
  const state = readWorkspaceState(dataRoot);
  state.feedbackEntries.unshift(feedback);
  writeWorkspaceState(dataRoot, state);
}
