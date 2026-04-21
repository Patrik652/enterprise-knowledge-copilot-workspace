import { NextResponse } from "next/server";

import { getUserSession } from "../../../lib/session/user-session";
import { DEFAULT_DATA_ROOT } from "../../../lib/store/default-data-root";
import { bootstrapWorkspaceData } from "../../../lib/store/workspace-store";
import { submitWorkspaceQuery } from "../../../lib/store/workspace-actions";

export async function POST(request: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as { query?: string; threadId?: string };
  if (!payload.query?.trim()) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  bootstrapWorkspaceData({ dataRoot: DEFAULT_DATA_ROOT });
  const result = submitWorkspaceQuery({
    dataRoot: DEFAULT_DATA_ROOT,
    threadId: payload.threadId,
    query: payload.query.trim(),
    actorRole: session.role,
    actorName: session.name,
  });

  return NextResponse.json(result);
}
