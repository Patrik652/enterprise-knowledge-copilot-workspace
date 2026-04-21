import { NextResponse } from "next/server";

import { getUserSession } from "../../../../lib/session/user-session";
import { DEFAULT_DATA_ROOT } from "../../../../lib/store/default-data-root";
import { canAccessAdmin } from "../../../../lib/auth/navigation";
import { reingestSource } from "../../../../lib/sources/reingest";

function safeReturnTo(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return "/sources";
  }

  return value;
}

export async function POST(request: Request) {
  const session = await getUserSession();
  if (!session || !canAccessAdmin(session.role)) {
    return NextResponse.redirect(new URL("/workspace", request.url));
  }

  const formData = await request.formData();
  const sourceId = String(formData.get("sourceId") ?? "");
  const returnTo = safeReturnTo(formData.get("returnTo"));

  if (sourceId) {
    reingestSource({
      dataRoot: DEFAULT_DATA_ROOT,
      sourceId,
      actorRole: session.role,
      actorName: session.name,
    });
  }

  return NextResponse.redirect(new URL(returnTo, request.url));
}
