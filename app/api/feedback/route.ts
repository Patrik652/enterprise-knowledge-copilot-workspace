import { NextResponse } from "next/server";

import { getUserSession } from "../../../lib/session/user-session";
import { DEFAULT_DATA_ROOT } from "../../../lib/store/default-data-root";
import { recordFeedback } from "../../../lib/store/workspace-actions";

export async function POST(request: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as {
    threadId?: string;
    messageId?: string;
    value?: "up" | "down";
  };

  if (!payload.threadId || !payload.messageId || !payload.value) {
    return NextResponse.json({ error: "Missing feedback payload" }, { status: 400 });
  }

  const message = recordFeedback({
    dataRoot: DEFAULT_DATA_ROOT,
    threadId: payload.threadId,
    messageId: payload.messageId,
    value: payload.value,
    actorRole: session.role,
    actorName: session.name,
  });

  return NextResponse.json({ ok: true, message });
}
