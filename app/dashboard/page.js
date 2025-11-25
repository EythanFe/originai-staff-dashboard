// app/dashboard/page.js
import {
  getAllTasks,
  getAllStaff,
  getAllEvents,
  getAllInteractions,
} from "../../lib/airtable";
import DashboardSummaryClient from "../../components/DashboardSummaryClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [tasks, staff, events, interactions] = await Promise.all([
    getAllTasks(),
    getAllStaff(),
    getAllEvents(),
    getAllInteractions(),
  ]);

  return (
    <DashboardSummaryClient
      tasks={tasks}
      staff={staff}
      events={events}
      interactions={interactions}
    />
  );
}
