import { AdminPage } from "@/components/admin/Page";
import { AdminAiCopilot } from "@/components/AdminAiCopilot";

export const metadata = { title: "Gideon Co-Pilot" };

export default function AdminCopilotPage() {
  return (
    <AdminPage title="Gideon Co-Pilot" about="Gideon as your own assistant. This is a first look: the answers are samples, not live data.">
      <div className="mt-6 max-w-3xl">
        <AdminAiCopilot />
      </div>
    </AdminPage>
  );
}
