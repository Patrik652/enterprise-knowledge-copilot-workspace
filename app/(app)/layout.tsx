import { redirect } from "next/navigation";

import { AppShell } from "../../components/app-shell";
import { getVisibleNavigation } from "../../lib/auth/navigation";
import { getUserSession } from "../../lib/session/user-session";
import { DEFAULT_DATA_ROOT } from "../../lib/store/default-data-root";
import { bootstrapWorkspaceData } from "../../lib/store/workspace-store";

export default async function AuthenticatedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getUserSession();
  if (!session) {
    redirect("/login");
  }

  bootstrapWorkspaceData({ dataRoot: DEFAULT_DATA_ROOT });

  return (
    <AppShell
      navigation={getVisibleNavigation(session.role)}
      role={session.role}
      userName={session.name}
      theme={session.theme}
    >
      {children}
    </AppShell>
  );
}
