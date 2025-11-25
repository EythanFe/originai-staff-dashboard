// app/dashboard/events/page.js
import { getAllEvents, createEvent } from "../../../lib/airtable";

export const dynamic = "force-dynamic";

async function createEventAction(formData) {
  "use server";
  const Name = formData.get("name");
  if (!Name) return;

  const Date = formData.get("date") || null;
  const Location = formData.get("location") || null;

  await createEvent({ Name, Date, Location });
}

export default async function EventsPage() {
  const events = await getAllEvents();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Évènements</h1>
          <p className="text-sm text-slate-400">
            Gestion des évènements staffés.
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold mb-3">Créer un évènement</h2>
        <form className="grid gap-3 md:grid-cols-3" action={createEventAction}>
          <input
            name="name"
            required
            placeholder="Nom de l'évènement"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          />
          <input
            name="date"
            type="date"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          />
          <div className="flex gap-2">
            <input
              name="location"
              placeholder="Lieu"
              className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-lg bg-emerald-500 text-xs font-semibold hover:bg-emerald-400 transition active:scale-[0.98]"
            >
              Ajouter
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2">Nom</th>
                <th className="py-2">Date</th>
                <th className="py-2">Lieu</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr
                  key={e.id}
                  className="border-b border-slate-900/60 hover:bg-slate-900/40 transition"
                >
                  <td className="py-2 pr-2">{e.fields.Name}</td>
                  <td className="py-2 pr-2 text-slate-300">
                    {e.fields.Date || "—"}
                  </td>
                  <td className="py-2 text-slate-300">
                    {e.fields.Location || "—"}
                  </td>
                </tr>
              ))}
              {!events.length && (
                <tr>
                  <td
                    colSpan={3}
                    className="py-6 text-center text-sm text-slate-500"
                  >
                    Aucun évènement pour l’instant.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
