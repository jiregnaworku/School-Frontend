import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dashboardAPI } from "../../../services/api";
import { useAuth } from "../../../services/auth.guard";

export default function RegistrarDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    studentsCount: 0,
    pendingEnrollmentCount: 0,
    teachersCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then((data) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  const name = user?.firstName || "Registrar";

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Teacher style) */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-8 text-white shadow-lg">
        <h2 className="text-3xl font-bold">Welcome back, {name}!</h2>
        <p className="mt-2 text-indigo-100">
          Manage student admissions, registrations, transfers, and academic records
        </p>
      </div>

      {/* Live Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="text-sm text-slate-500">Enrolled Students</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {loading ? "..." : stats.studentsCount.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 mt-1">Total active records</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="text-sm text-slate-500">Pending Enrollment</div>
          <div className="mt-2 text-3xl font-bold text-amber-600">
            {loading ? "..." : stats.pendingEnrollmentCount}
          </div>
          <div className="text-xs text-slate-400 mt-1">Awaiting verification</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="text-sm text-slate-500">Teaching Staff</div>
          <div className="mt-2 text-3xl font-bold text-indigo-700">
            {loading ? "..." : stats.teachersCount}
          </div>
          <div className="text-xs text-slate-400 mt-1">Active instructors</div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          onClick={() => navigate("/registrar/students/register")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Register Student</h3>
          <p className="text-sm text-slate-500">Start a new 7-step student admission form</p>
        </button>

        <button
          onClick={() => navigate("/registrar/students")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Student Records</h3>
          <p className="text-sm text-slate-500">Search, review, and update enrolled students</p>
        </button>

        <button
          onClick={() => navigate("/registrar/transfers")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Transfers</h3>
          <p className="text-sm text-slate-500">Process incoming and outgoing transfer certificates</p>
        </button>
      </section>
    </div>
  );
}
