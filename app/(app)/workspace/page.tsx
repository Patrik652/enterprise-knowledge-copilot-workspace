import { WorkspaceClient } from "../../../components/workspace-client";
import { getUserSession } from "../../../lib/session/user-session";
import { DEFAULT_DATA_ROOT } from "../../../lib/store/default-data-root";
import { getWorkspaceView } from "../../../lib/store/selectors";

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string }>;
}) {
  const session = await getUserSession();
  const { thread } = await searchParams;
  const view = getWorkspaceView(DEFAULT_DATA_ROOT, thread);

  return (
    <WorkspaceClient
      initialThreads={view.threads}
      initialSelectedThreadId={view.selectedThread?.id ?? null}
      sampleQuestions={view.state.sampleQuestions}
      role={session?.role ?? "employee"}
      userName={session?.name ?? "Lucia Kováčová"}
    />
  );
}
