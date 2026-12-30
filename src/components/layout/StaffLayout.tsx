import { Outlet } from "react-router-dom";
import StaffSidebar from "./StaffSidebar";
import { useAuth } from "../../services/auth.guard";

export default function StaffLayout() {
  const { user } = useAuth();
  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || "Staff Member"
    : "Staff Member";
  const initial = displayName.charAt(0).toUpperCase() || "S";

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50">
      <StaffSidebar />

      <div className="flex h-full min-h-0 flex-1 min-w-0 flex-col overflow-hidden">
        <header className="shrink-0 bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-lg font-semibold text-slate-800">
                Staff Dashboard
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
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
