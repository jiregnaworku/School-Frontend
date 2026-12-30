import { useState } from "react";
import { Outlet, Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useAuth } from "../../services/auth.guard";

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || "Admin"
    : "Admin";
  const initial = displayName.charAt(0).toUpperCase() || "A";

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50">
      <Sidebar mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />

      <div className="flex h-full min-h-0 flex-1 min-w-0 flex-col overflow-hidden">
        <header className="shrink-0 bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="md:hidden p-2 rounded bg-slate-100 hover:bg-slate-200"
                aria-label="Open navigation menu"
              >
                <svg
                  className="w-5 h-5 text-slate-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <div className="text-lg font-semibold">Admin Dashboard</div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                to="/admin/help"
                className="text-sm text-slate-600 hover:text-indigo-600"
              >
                Help
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-medium">
                  {initial}
                </div>
                <div className="text-sm">
                  <div className="font-medium text-slate-800">{displayName}</div>
                  {user?.staffId && (
                    <div className="text-xs text-slate-500">{user.staffId}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
