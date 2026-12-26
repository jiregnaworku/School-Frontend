import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dashboardAPI } from "../../../services/api";
import { useAuth } from "../../../services/auth.guard";

export default function AccountantDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    studentsCount: 0,
    paidCount: 0,
    partialCount: 0,
    unpaidCount: 0,
    totalTuition: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then((data) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  const name = user?.firstName || "Accountant";

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Teacher style) */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-8 text-white shadow-lg">
        <h2 className="text-3xl font-bold">Welcome back, {name}!</h2>
        <p className="mt-2 text-indigo-100">
          Manage tuition fees, invoices, expenses, payroll, and financial reports
        </p>
      </div>

      {/* Live Financial KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-500">Total Tuition</div>
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 1v8m0 0v1" />
              </svg>
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {loading ? "..." : `${stats.totalTuition.toLocaleString()} ETB`}
          </div>
          <div className="text-xs text-slate-400 mt-1">{stats.studentsCount} enrolled students</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-500">Paid</div>
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-emerald-600">
            {loading ? "..." : stats.paidCount}
          </div>
          <div className="text-xs text-slate-400 mt-1">Fully settled accounts</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-500">Partial</div>
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M12 8v4l3 3" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-amber-600">
            {loading ? "..." : stats.partialCount}
          </div>
          <div className="text-xs text-slate-400 mt-1">Installments remaining</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-500">Unpaid</div>
            <div className="w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M12 9v2m0 4h.01" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-rose-600">
            {loading ? "..." : stats.unpaidCount}
          </div>
          <div className="text-xs text-slate-400 mt-1">Needs follow-up</div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          onClick={() => navigate("/accountant/fees")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Fee Collection</h3>
          <p className="text-sm text-slate-500">Update student tuition amounts and payment statuses</p>
        </button>

        <button
          onClick={() => navigate("/accountant/invoices")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Invoices</h3>
          <p className="text-sm text-slate-500">View billing records and issue receipts</p>
        </button>

        <button
          onClick={() => navigate("/accountant/payroll")}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Staff Payroll</h3>
          <p className="text-sm text-slate-500">Manage monthly salaries for teaching staff</p>
        </button>
      </section>
    </div>
  );
}
