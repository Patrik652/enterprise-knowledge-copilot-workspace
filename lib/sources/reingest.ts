import { randomUUID } from "node:crypto";

import { buildSearchIndex } from "./catalog";
import { readWorkspaceState, writeWorkspaceState } from "../store/workspace-store";
import type { Role } from "../types";

function compactId() {
  return randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
}

export function reingestSource(input: {
  dataRoot: string;
  sourceId: string;
  actorRole: Role;
  actorName: string;
}) {
  const index = buildSearchIndex(input.dataRoot);
  const state = readWorkspaceState(input.dataRoot);
  const chunkCount = index.chunks.filter((chunk) => chunk.documentId === input.sourceId).length;
  const now = new Date().toISOString();

  state.sourceSnapshots[input.sourceId] = {
    sourceId: input.sourceId,
    status: "indexed",
    chunkCount,
    lastIngestedAt: now,
    lastAuditMessage: "Manual re-ingest completed from local markdown source.",
  };

  state.auditEntries.unshift({
    id: `audit-${compactId()}`,
    type: "reingest",
    referenceId: input.sourceId,
    role: input.actorRole,
    actorName: input.actorName,
    detail: `Source ${input.sourceId} re-ingested and re-indexed.`,
    payload: { sourceId: input.sourceId, chunkCount },
    createdAt: now,
  });

  writeWorkspaceState(input.dataRoot, state);
  return state.sourceSnapshots[input.sourceId];
}
