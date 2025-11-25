// app/layout.js
import "./globals.css";

export const metadata = {
  title: "OriginAI Staff Dashboard",
  description: "Dashboard staff & events OriginAI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-950 text-slate-50">
        <div className="flex min-h-screen">
          <aside className="hidden md:flex w-64 flex-col border-r border-slate-800 bg-slate-950/80">
            <div className="px-6 py-4 border-b border-slate-800">
              <div className="text-lg font-semibold tracking-tight">OriginAI</div>
              <div className="text-xs text-slate-400">Staff Dashboard</div>
            </div>
            <nav className="flex-1 px-4 py-4 space-y-2 text-sm">
              <a href="/dashboard" className="block px-3 py-2 rounded-lg hover:bg-slate-900 transition">
                Résumé
              </a>
              <a href="/dashboard/staff" className="block px-3 py-2 rounded-lg hover:bg-slate-900 transition">
                Staff
              </a>
              <a href="/dashboard/tasks" className="block px-3 py-2 rounded-lg hover:bg-slate-900 transition">
                Tâches
              </a>
              <a href="/dashboard/events" className="block px-3 py-2 rounded-lg hover:bg-slate-900 transition">
                Événements
              </a>
            </nav>
            <div className="px-4 py-4 border-t border-slate-800 text-xs text-slate-500">
              V1 • Test interne
            </div>
          </aside>
          <main className="flex-1 flex flex-col">
            <header className="md:hidden px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">OriginAI</div>
                <div className="text-[11px] text-slate-400">Staff Dashboard</div>
              </div>
            </header>
            <div className="flex-1 p-4 md:p-8">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
