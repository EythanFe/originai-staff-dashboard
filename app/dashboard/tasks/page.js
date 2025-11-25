// app/dashboard/tasks/page.js
import { getAllTasks, getAllStaff, getAllEvents } from "../../../lib/airtable";
import TasksPageClient from "../../../components/TasksPageClient";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const [tasks, staff, events] = await Promise.all([
    getAllTasks(),
    getAllStaff(),
    getAllEvents(),
  ]);

  return <TasksPageClient tasks={tasks} staff={staff} events={events} />;
}
