import { NextResponse } from "next/server";

import { createTravelRequest } from "../../../lib/actions/travel-request";
import { getUserSession } from "../../../lib/session/user-session";
import { DEFAULT_DATA_ROOT } from "../../../lib/store/default-data-root";
import { appendTravelRequestResult } from "../../../lib/store/workspace-actions";
import { readWorkspaceState } from "../../../lib/store/workspace-store";

export async function POST(request: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as {
    threadId?: string;
    form?: {
      destination?: string;
      purpose?: string;
      startDate?: string;
      endDate?: string;
      estimatedCost?: string;
      tripType?: "domestic" | "international";
    };
  };

  if (
    !payload.threadId ||
    !payload.form?.destination ||
    !payload.form?.purpose ||
    !payload.form?.startDate ||
    !payload.form?.endDate ||
    !payload.form?.estimatedCost
  ) {
    return NextResponse.json({ error: "Missing travel request fields" }, { status: 400 });
  }

  const requestRecord = createTravelRequest({
    dataRoot: DEFAULT_DATA_ROOT,
    threadId: payload.threadId,
    actorRole: session.role,
    actorName: session.name,
    payload: {
      destination: payload.form.destination,
      purpose: payload.form.purpose,
      startDate: payload.form.startDate,
      endDate: payload.form.endDate,
      estimatedCost: payload.form.estimatedCost,
      tripType: payload.form.tripType ?? "domestic",
    },
  });

  appendTravelRequestResult({
    dataRoot: DEFAULT_DATA_ROOT,
    threadId: payload.threadId,
    requestId: requestRecord.id,
    destination: requestRecord.destination,
  });

  const thread = readWorkspaceState(DEFAULT_DATA_ROOT).conversations.find(
    (item) => item.id === payload.threadId,
  );

  return NextResponse.json({ request: requestRecord, thread });
}
