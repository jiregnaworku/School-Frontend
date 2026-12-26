import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dashboardAPI } from "../../../services/api";
import { useAuth } from "../../../services/auth.guard";

type Stats = {
  studentsCount: number;
  teachersCount: number;
  attendanceRate: number;
  paidCount: number;
  partialCount: number;
  unpaidCount: number;
  pendingEnrollmentCount: number;
  totalTuition: number;
};

export default function DirectorDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then((data) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const name = user?.firstName || "Director";

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Teacher style) */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-8 text-white shadow-lg">
        <h2 className="text-3xl font-bold">Welcome back, {name}!</h2>
        <p className="mt-2 text-indigo-100">
          Oversee school operations, academics, staff, and financial health
        </p>
      </div>

      {/* Live KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-500">Total Students</div>
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900">
            {loading ? "..." : (stats?.studentsCount ?? 0).toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {stats?.pendingEnrollmentCount ?? 0} pending enrollment
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-500">Active Teachers</div>
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900">
            {loading ? "..." : stats?.teachersCount ?? 0}
          </div>
          <div className="text-xs text-slate-500 mt-1">Teaching faculty</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-500">Attendance Rate</div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900">
            {loading ? "..." : `${stats?.attendanceRate ?? 0}%`}
          </div>
          <div className="text-xs text-slate-500 mt-1">School-wide average</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-500">Paid Students</div>
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900">
            {loading ? "..." : stats?.paidCount ?? 0}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {stats?.unpaidCount ?? 0} unpaid, {stats?.partialCount ?? 0} partial
          </div>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          onClick={() => navigate("/director/students")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Student Directory</h3>
          <p className="text-sm text-slate-500">Review enrollments, profiles, and academic status</p>
        </button>

        <button
          onClick={() => navigate("/director/teachers")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Manage Faculty</h3>
          <p className="text-sm text-slate-500">View teachers, departments, and assignments</p>
        </button>

        <button
          onClick={() => navigate("/director/finance")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Finance Summary</h3>
          <p className="text-sm text-slate-500">Monitor tuition collection and outstanding balances</p>
        </button>
      </section>

      {/* School Overview Cards */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h4 className="text-lg font-semibold text-slate-900 mb-4">Academic Highlights</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="text-sm text-indigo-600 font-medium">Current Term</div>
            <div className="font-medium text-slate-800">Semester 1</div>
            <div className="text-sm text-slate-500">Academic Year 2026/27</div>
          </div>
          <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
            <div className="text-sm text-emerald-600 font-medium">Mid-term Exams</div>
            <div className="font-medium text-slate-800">Mar 15 - 22</div>
            <div className="text-sm text-slate-500">Grades 1 - 12</div>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
            <div className="text-sm text-amber-600 font-medium">Parent Meeting</div>
            <div className="font-medium text-slate-800">Apr 12</div>
            <div className="text-sm text-slate-500">Main Assembly Hall</div>
          </div>
          <div className="p-4 bg-rose-50 rounded-lg border border-rose-100">
            <div className="text-sm text-rose-600 font-medium">Final Exams</div>
            <div className="font-medium text-slate-800">May 20 - 30</div>
            <div className="text-sm text-slate-500">All departments</div>
          </div>
        </div>
      </section>
    </div>
  );
}
