// components/DashboardSummaryClient.js
"use client";

import { useMemo, useState } from "react";
import LiveRefresher from "./LiveRefresher";

export default function DashboardSummaryClient({
  tasks,
  staff,
  events,
  interactions,
}) {
  const [activePanel, setActivePanel] = useState(null); // 'staff' | 'todo' | 'done' | null
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState("ALL");

  // --- Maps utiles ---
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

  // --- Options de filtre event ---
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

  // --- Filtrage des tâches par évènement sélectionné ---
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

  const stats = useMemo(() => {
    const total = filteredTasks.length;
    const done = filteredTasks.filter((t) => t.fields.Status === "FAIT").length;
    const todo = filteredTasks.filter((t) => t.fields.Status !== "FAIT").length;
    return { total, done, todo };
  }, [filteredTasks]);

  const todoTasks = useMemo(
    () => filteredTasks.filter((t) => t.fields.Status !== "FAIT"),
    [filteredTasks]
  );
  const doneTasks = useMemo(
    () => filteredTasks.filter((t) => t.fields.Status === "FAIT"),
    [filteredTasks]
  );

  const togglePanel = (panel) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
    setSelectedTask(null);
    setSelectedStaff(null);
  };

  const handleSelectEvent = (value) => {
    setSelectedEvent(value);
    setSelectedTask(null);
    setSelectedStaff(null);
  };

  const getTasksForStaff = (staffRecord) => {
    if (!staffRecord) return [];
    const recordId = staffRecord.id;

    return filteredTasks.filter((t) => {
      const assigned = t.fields["Assigned to"];
      if (Array.isArray(assigned)) return assigned.includes(recordId);

      const name = staffMap.get(recordId);
      return assigned === name;
    });
  };

  // ---- PRÉSENCE (via Interactions) ----
  const presence = useMemo(() => {
    if (!interactions?.length) {
      return { absents: [], late: [] };
    }

    let filteredInteractions = interactions.filter((r) => {
      const f = r.fields || {};
      const intent = f.Intent;
      if (!intent) return false;
      if (!["ABSENCE", "LATE"].includes(intent)) return false;

      if (selectedEvent === "ALL") return true;
      const ev = (f.Event || "").toString();
      return (
        ev.toLowerCase() === selectedEvent.toLowerCase() ||
        ev.toLowerCase().includes(selectedEvent.toLowerCase())
      );
    });

    // On garde le DERNIER statut pour chaque personne
    filteredInteractions = filteredInteractions.sort(
      (a, b) => new Date(a.createdTime) - new Date(b.createdTime)
    );

    const statusByName = new Map();
    for (const r of filteredInteractions) {
      const f = r.fields || {};
      const name = f.StaffName;
      const intent = f.Intent;
      if (!name || !intent) continue;
      statusByName.set(name, intent);
    }

    const absents = [];
    const late = [];

    for (const [name, intent] of statusByName.entries()) {
      if (intent === "ABSENCE") absents.push(name);
      else if (intent === "LATE") late.push(name);
    }

    return {
      absents: absents.sort(),
      late: late.sort(),
    };
  }, [interactions, selectedEvent]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 🔁 Auto-refresh toutes les 5 secondes */}
      <LiveRefresher intervalMs={5000} />

      {/* Header + filtre event */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Résumé</h1>
          <p className="text-sm text-slate-400">
            Vue d’ensemble de l’évènement et du staff.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400 text-xs sm:text-sm">
            Évènement :
          </span>
          <select
            value={selectedEvent}
            onChange={(e) => handleSelectEvent(e.target.value)}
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

      {/* Cartes cliquables */}
      <div className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => togglePanel("staff")}
          className={`card text-left cursor-pointer transition ${
            activePanel === "staff"
              ? "border-emerald-500/60 shadow-emerald-500/20"
              : ""
          }`}
        >
          <div className="text-xs text-slate-400 mb-1">Bénévoles</div>
          <div className="text-2xl font-semibold">{staff.length}</div>
          <div className="text-xs text-slate-500 mt-1">
            Cliquez pour voir la liste
          </div>
        </button>

        <button
          type="button"
          onClick={() => togglePanel("todo")}
          className={`card text-left cursor-pointer transition ${
            activePanel === "todo"
              ? "border-amber-400/70 shadow-amber-400/20"
              : ""
          }`}
        >
          <div className="text-xs text-slate-400 mb-1">Tâches restantes</div>
          <div className="text-2xl font-semibold text-amber-400">
            {stats.todo}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Cliquez pour voir les tâches à faire
          </div>
        </button>

        <button
          type="button"
          onClick={() => togglePanel("done")}
          className={`card text-left cursor-pointer transition ${
            activePanel === "done"
              ? "border-sky-400/70 shadow-sky-400/20"
              : ""
          }`}
        >
          <div className="text-xs text-slate-400 mb-1">Tâches terminées</div>
          <div className="text-2xl font-semibold text-emerald-400">
            {stats.done}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Cliquez pour voir les tâches FAIT
          </div>
        </button>
      </div>

      {/* PRÉSENCE */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Présence</h2>
          <span className="text-[11px] text-slate-500">
            {selectedEvent === "ALL"
              ? "Tous les évènements"
              : `Pour : ${selectedEvent}`}
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 text-sm">
          <div>
            <div className="text-xs text-rose-300 mb-1 font-semibold">
              Staff absents
            </div>
            {presence.absents.length === 0 ? (
              <div className="text-xs text-slate-500">
                Aucun bénévole marqué absent.
              </div>
            ) : (
              <ul className="text-xs text-slate-200 space-y-1">
                {presence.absents.map((name) => (
                  <li key={name}>• {name}</li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <div className="text-xs text-amber-300 mb-1 font-semibold">
              Staff en retard
            </div>
            {presence.late.length === 0 ? (
              <div className="text-xs text-slate-500">
                Aucun bénévole signalé en retard.
              </div>
            ) : (
              <ul className="text-xs text-slate-200 space-y-1">
                {presence.late.map((name) => (
                  <li key={name}>• {name}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* PANEL STAFF */}
      {activePanel === "staff" && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Liste des bénévoles</h2>
            <span className="text-[11px] text-slate-500">
              {staff.length} personne(s)
            </span>
          </div>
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
                {staff.map((s) => {
                  const isSelected = selectedStaff?.id === s.id;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedStaff(s)}
                      className={`border-b border-slate-900/60 hover:bg-slate-900/60 transition cursor-pointer ${
                        isSelected ? "bg-slate-900/80" : ""
                      }`}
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
                  );
                })}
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

          {selectedStaff && (
            <div className="mt-4 border-t border-slate-800 pt-3 text-sm">
              <h3 className="text-sm font-semibold mb-2">
                Détails : {selectedStaff.fields.Name}
              </h3>
              <p className="text-slate-300 text-xs mb-1">
                Téléphone :{" "}
                <span className="font-mono">
                  {selectedStaff.fields.Phone || "—"}
                </span>
              </p>
              <p className="text-slate-300 text-xs mb-3">
                Rôle :{" "}
                <span className="font-semibold">
                  {selectedStaff.fields.Role || "bénévole"}
                </span>
              </p>

              <div className="mt-2">
                <div className="text-xs text-slate-400 mb-1">
                  Tâches pour cet évènement (
                  {selectedEvent === "ALL"
                    ? "tous les évènements"
                    : selectedEvent}
                  ) :
                </div>
                <ul className="text-xs text-slate-200 space-y-1">
                  {getTasksForStaff(selectedStaff).length === 0 && (
                    <li className="text-slate-500">
                      Aucune tâche assignée pour ce contexte.
                    </li>
                  )}
                  {getTasksForStaff(selectedStaff).map((t) => (
                    <li key={t.id}>
                      • {t.fields.Title}{" "}
                      <span className="text-[11px] text-slate-400">
                        ({t.fields.Status || "A_FAIRE"})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PANEL TÂCHES RESTANTES */}
      {activePanel === "todo" && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Tâches restantes</h2>
            <span className="text-[11px] text-slate-500">
              {todoTasks.length} tâche(s) à faire
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2">Titre</th>
                  <th className="py-2">Assigné à</th>
                  <th className="py-2">Priorité</th>
                  <th className="py-2">Deadline</th>
                </tr>
              </thead>
              <tbody>
                {todoTasks.map((t) => {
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
                      <td className="py-2 pr-2 text-xs text-slate-300">
                        {t.fields.Priority || "Normale"}
                      </td>
                      <td className="py-2 text-xs text-slate-400">
                        {t.fields.Deadline || "—"}
                      </td>
                    </tr>
                  );
                })}
                {!todoTasks.length && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-sm text-slate-500"
                    >
                      Aucune tâche en attente, tout est terminé 🔥
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PANEL TÂCHES TERMINÉES */}
      {activePanel === "done" && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Tâches terminées</h2>
            <span className="text-[11px] text-slate-500">
              {doneTasks.length} tâche(s) FAIT
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2">Titre</th>
                  <th className="py-2">Assigné à</th>
                  <th className="py-2">Priorité</th>
                  <th className="py-2">Deadline</th>
                </tr>
              </thead>
              <tbody>
                {doneTasks.map((t) => {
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
                      <td className="py-2 pr-2 text-xs text-slate-300">
                        {t.fields.Priority || "Normale"}
                      </td>
                      <td className="py-2 text-xs text-slate-400">
                        {t.fields.Deadline || "—"}
                      </td>
                    </tr>
                  );
                })}
                {!doneTasks.length && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-sm text-slate-500"
                    >
                      Aucune tâche complétée pour l’instant.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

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

      {/* Tâches à venir */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Tâches à venir</h2>
          <span className="text-[11px] text-slate-500">
            Les 5 prochaines par deadline
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2">Titre</th>
                <th className="py-2">Assigné à</th>
                <th className="py-2">Statut</th>
                <th className="py-2">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks
                .filter((t) => t.fields.Status !== "FAIT")
                .sort((a, b) =>
                  (a.fields.Deadline || "").localeCompare(
                    b.fields.Deadline || ""
                  )
                )
                .slice(0, 5)
                .map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedTask(t)}
                    className={`border-b border-slate-900/60 hover:bg-slate-900/60 transition cursor-pointer ${
                      selectedTask?.id === t.id ? "bg-slate-900/80" : ""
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
                    <td className="py-2 text-xs text-slate-400">
                      {t.fields.Deadline || "—"}
                    </td>
                  </tr>
                ))}
              {!filteredTasks.length && (
                <tr>
                  <td
                    colSpan={4}
                    className="py-6 text-center text-sm text-slate-500"
                  >
                    Aucune tâche enregistrée pour l’instant.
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
