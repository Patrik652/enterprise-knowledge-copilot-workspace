import { randomUUID } from "node:crypto";

import { appendAuditEntry, appendTravelRequest } from "../store/workspace-store";
import type { Role, TravelRequestPayload, TravelRequestRecord } from "../types";

function compactId() {
  return randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
}

export function createTravelRequest(input: {
  dataRoot: string;
  threadId: string;
  actorRole: Role;
  actorName: string;
  payload: TravelRequestPayload;
}) {
  const request: TravelRequestRecord = {
    id: `TRV-${compactId()}`,
    threadId: input.threadId,
    actorRole: input.actorRole,
    actorName: input.actorName,
    createdAt: new Date().toISOString(),
    status: "submitted",
    ...input.payload,
  };

  appendTravelRequest(input.dataRoot, request);
  appendAuditEntry(input.dataRoot, {
    id: `audit-${compactId()}`,
    type: "travel_request",
    referenceId: request.id,
    role: input.actorRole,
    actorName: input.actorName,
    detail: `Travel request ${request.id} created for ${request.destination}.`,
    payload: { ...request },
    createdAt: request.createdAt,
  });

  return request;
}
