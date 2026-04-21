import { redirect } from "next/navigation";

import { getUserSession } from "../lib/session/user-session";

export default async function HomePage() {
  const session = await getUserSession();
  redirect(session ? "/workspace" : "/login");
}
