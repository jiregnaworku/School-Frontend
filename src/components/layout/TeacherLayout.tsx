import { Outlet } from "react-router-dom";
import TeacherSidebar from "./TeacherSidebar";

export default function TeacherLayout() {
  return (
    <div className="min-h-screen flex bg-slate-50">
      <TeacherSidebar />

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-lg font-semibold text-slate-800">Teacher Dashboard</div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  T
                </div>
                <div className="text-sm">
                  <div className="font-medium text-slate-800">Teacher</div>
                  <div className="text-xs text-slate-500">T100</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
