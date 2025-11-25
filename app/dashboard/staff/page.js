// app/dashboard/staff/page.js
import { getAllStaff, createStaff } from "../../../lib/airtable";
import { revalidatePath } from "next/cache";
import LiveRefresher from "../../../components/LiveRefresher";

export const dynamic = "force-dynamic";

async function createStaffAction(formData) {
  "use server";
  const Name = formData.get("name");
  if (!Name) return;

  const Phone = formData.get("phone") || null;
  const Role = formData.get("role") || null;

  await createStaff({ Name, Phone, Role });
  revalidatePath("/dashboard/staff");
}

export default async function StaffPage() {
  const staff = await getAllStaff();

  return (
    <div className="space-y-6 animate-fade-in">
      <LiveRefresher intervalMs={5000} />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Staff</h1>
          <p className="text-sm text-slate-400">
            Bénévoles, responsables et admins.
          </p>
        </div>
      </div>

      {/* Formulaire création staff */}
      <div className="card">
        <h2 className="text-sm font-semibold mb-3">Ajouter un membre du staff</h2>
        <form className="grid gap-3 md:grid-cols-4" action={createStaffAction}>
          <input
            name="name"
            required
            placeholder="Nom complet"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          />
          <input
            name="phone"
            placeholder="Téléphone (+33...)"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          />
          <select
            name="role"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          >
            <option value="">Rôle (optionnel)</option>
            <option value="bénévole">bénévole</option>
            <option value="responsable">responsable</option>
            <option value="admin">admin</option>
          </select>
          <button
            type="submit"
            className="px-3 py-2 rounded-lg bg-emerald-500 text-xs font-semibold hover:bg-emerald-400 transition active:scale-[0.98]"
          >
            Ajouter
          </button>
        </form>
      </div>

      {/* Liste staff */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2">Nom</th>
                <th className="py-2">Téléphone</th>
                <th className="py-2">Rôle</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-slate-900/60 hover:bg-slate-900/40 transition"
                >
                  <td className="py-2 pr-2">{s.fields.Name}</td>
                  <td className="py-2 pr-2 text-slate-300">
                    {s.fields.Phone || "—"}
                  </td>
                  <td className="py-2 text-xs">
                    <span className="px-2 py-1 rounded-full bg-slate-700/40 text-slate-200">
                      {s.fields.Role || "bénévole"}
                    </span>
                  </td>
                </tr>
              ))}
              {!staff.length && (
                <tr>
                  <td
                    colSpan={3}
                    className="py-6 text-center text-sm text-slate-500"
                  >
                    Aucun membre de staff pour l’instant.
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
