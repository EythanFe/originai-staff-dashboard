// components/TasksPageClient.js
"use client";

import { useMemo, useState } from "react";
import LiveRefresher from "./LiveRefresher";

export default function TasksPageClient({ tasks, staff, events }) {
  const [selectedEvent, setSelectedEvent] = useState("ALL");
  const [selectedTask, setSelectedTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const staffMap = useMemo(
    () => new Map(staff.map((s) => [s.id, s.fields.Name || "Sans nom"])),
    [staff]
  );

  const eventsMap = useMemo(
    () =>
      new Map(
        (events || []).map((e) => [e.id, e.fields.Name || "Sans nom"])
      ),
    [events]
  );

  const eventOptions = useMemo(() => {
    const base = [{ label: "Tous les évènements", value: "ALL" }];
    const fromEvents =
      events
        ?.map((e) => e.fields?.Name)
        .filter(Boolean)
        .map((name) => ({ label: name, value: name })) || [];

    const seen = new Set();
    const unique = [];
    for (const opt of fromEvents) {
      if (seen.has(opt.value)) continue;
      seen.add(opt.value);
      unique.push(opt);
    }

    return [...base, ...unique];
  }, [events]);

  const filteredTasks = useMemo(() => {
    if (selectedEvent === "ALL") return tasks;

    const targetLower = selectedEvent.toLowerCase();

    return tasks.filter((t) => {
      const ev = t.fields.Event;
      if (!ev) return false;

      if (typeof ev === "string") {
        return (
          ev.toLowerCase() === targetLower || ev.toLowerCase().includes(targetLower)
        );
      }

      if (Array.isArray(ev)) {
        return ev.some((val) => {
          const nameFromId = eventsMap.get(val);
          if (nameFromId) {
            return nameFromId.toLowerCase() === targetLower;
          }
          return String(val).toLowerCase().includes(targetLower);
        });
      }

      return false;
    });
  }, [tasks, selectedEvent, eventsMap]);

  const getAssignedName = (task) => {
    const raw = task.fields["Assigned to"];
    if (Array.isArray(raw)) {
      return raw.map((id) => staffMap.get(id) || id).join(", ");
    }
    return raw || "—";
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const Title = formData.get("title");
    const Description = formData.get("description") || "";
    const StaffId = formData.get("staffId") || null;
    const EventId = formData.get("eventId") || null; // 🔑 recordId
    const Deadline = formData.get("deadline") || null;
    const Priority = formData.get("priority") || "Normale";

    if (!Title) {
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Title,
          Description,
          StaffId,
          EventId,
          Deadline,
          Priority,
        }),
      });

      if (!res.ok) {
        console.error("Erreur création tâche:", await res.text());
      } else {
        form.reset();
        setSelectedTask(null);
      }
    } catch (err) {
      console.error("Erreur réseau création tâche:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LiveRefresher intervalMs={5000} />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tâches</h1>
          <p className="text-sm text-slate-400">
            Suivi des tâches de l’évènement.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400 text-xs sm:text-sm">
            Évènement :
          </span>
          <select
            value={selectedEvent}
            onChange={(e) => {
              setSelectedEvent(e.target.value);
              setSelectedTask(null);
            }}
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs sm:text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          >
            {eventOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Formulaire de création de tâche */}
      <div className="card">
        <h2 className="text-sm font-semibold mb-3">Créer une nouvelle tâche</h2>
        <form
          className="grid gap-3 md:grid-cols-4"
          onSubmit={handleCreateTask}
        >
          <input
            name="title"
            required
            placeholder="Titre de la tâche"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70 md:col-span-2"
          />

          <select
            name="staffId"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          >
            <option value="">Non assignée</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fields.Name}
              </option>
            ))}
          </select>

          <select
            name="eventId"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          >
            <option value="">Sans évènement</option>
            {events?.map((e) => (
              <option key={e.id} value={e.id}>
                {e.fields?.Name || e.id}
              </option>
            ))}
          </select>

          <textarea
            name="description"
            placeholder="Description / détails"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70 md:col-span-4"
            rows={2}
          />

          <input
            name="deadline"
            type="date"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          />

          <select
            name="priority"
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:ring focus:ring-slate-700/70"
          >
            <option value="Normale">Priorité : Normale</option>
            <option value="Haute">Priorité : Haute</option>
          </select>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-3 py-2 rounded-lg bg-emerald-500 text-xs font-semibold hover:bg-emerald-400 transition active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Création..." : "Ajouter la tâche"}
          </button>
        </form>
        <p className="text-[11px] text-slate-500 mt-2">
          La tâche est créée dans Airtable. Le dashboard se met à jour
          automatiquement via le rafraîchissement périodique.
        </p>
      </div>

      {/* Liste des tâches filtrées */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Liste des tâches</h2>
          <span className="text-[11px] text-slate-500">
            {filteredTasks.length} tâche(s)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2">Titre</th>
                <th className="py-2">Assigné à</th>
                <th className="py-2">Statut</th>
                <th className="py-2">Priorité</th>
                <th className="py-2">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((t) => {
                const isSelected = selectedTask?.id === t.id;
                return (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedTask(t)}
                    className={`border-b border-slate-900/60 hover:bg-slate-900/60 transition cursor-pointer ${
                      isSelected ? "bg-slate-900/80" : ""
                    }`}
                  >
                    <td className="py-2 pr-2">{t.fields.Title}</td>
                    <td className="py-2 pr-2 text-slate-300">
                      {getAssignedName(t)}
                    </td>
                    <td className="py-2 pr-2 text-xs">
                      <span
                        className={`px-2 py-1 rounded-full ${
                          t.fields.Status === "FAIT"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {t.fields.Status || "A_FAIRE"}
                      </span>
                    </td>
                    <td className="py-2 pr-2 text-xs text-slate-300">
                      {t.fields.Priority || "Normale"}
                    </td>
                    <td className="py-2 text-xs text-slate-400">
                      {t.fields.Deadline || "—"}
                    </td>
                  </tr>
                );
              })}
              {!filteredTasks.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-sm text-slate-500"
                  >
                    Aucune tâche pour ce filtre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Détails tâche sélectionnée */}
      {selectedTask && (
        <div className="card">
          <h2 className="text-sm font-semibold mb-2">
            Détails de la tâche : {selectedTask.fields.Title}
          </h2>
          <div className="grid gap-2 text-xs text-slate-200 md:grid-cols-2">
            <div>
              <div className="text-slate-400">Assigné à</div>
              <div>{getAssignedName(selectedTask)}</div>
            </div>
            <div>
              <div className="text-slate-400">Statut</div>
              <div>{selectedTask.fields.Status || "A_FAIRE"}</div>
            </div>
            <div>
              <div className="text-slate-400">Priorité</div>
              <div>{selectedTask.fields.Priority || "Normale"}</div>
            </div>
            <div>
              <div className="text-slate-400">Deadline</div>
              <div>{selectedTask.fields.Deadline || "—"}</div>
            </div>
            <div>
              <div className="text-slate-400">Évènement</div>
              <div>
                {typeof selectedTask.fields.Event === "string"
                  ? selectedTask.fields.Event
                  : Array.isArray(selectedTask.fields.Event)
                  ? selectedTask.fields.Event
                      .map((id) => eventsMap.get(id) || id)
                      .join(", ")
                  : "—"}
              </div>
            </div>
            <div>
              <div className="text-slate-400">Description</div>
              <div>
                {selectedTask.fields.Description ||
                  "Pas encore de description enregistrée."}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
