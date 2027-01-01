import { useState, useEffect } from "react";
import { dashboardAPI } from "../../../services/api";

export default function Admin() {
  const [stats, setStats] = useState({
    studentsCount: 0,
    teachersCount: 0,
    attendanceRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await dashboardAPI.getStats();
      setStats(data);
    } catch (error: unknown) {
      const apiError = error as { response?: { data?: { message?: string } } };
      setError(apiError.response?.data?.message || "Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded">
          <div className="text-red-700 font-medium">Error</div>
          <div className="text-sm text-red-600 mt-1">{error}</div>
        </div>
      )}
      
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Students</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {loading ? "..." : stats.studentsCount.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Total enrolled this year
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Teachers</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {loading ? "..." : stats.teachersCount}
          </div>
          <div className="text-xs text-slate-400 mt-2">Active staff</div>
        </div>

        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Attendance Today</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {loading ? "..." : `${stats.attendanceRate}%`}
          </div>
          <div className="text-xs text-slate-400 mt-2">Present vs enrolled</div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6">
          <h4 className="text-lg font-semibold text-slate-900">
            Recent Activity
          </h4>
          <div className="mt-4">
            <table className="w-full text-sm">
              <thead className="text-slate-500 text-left">
                <tr>
                  <th className="pb-2">Time</th>
                  <th className="pb-2">Event</th>
                  <th className="pb-2">By</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                <tr className="border-t">
                  <td className="py-2">09:12</td>
                  <td className="py-2">Attendance submitted for Grade 8A</td>
                  <td className="py-2">Ms. Johnson</td>
                </tr>
                <tr className="border-t">
                  <td className="py-2">08:45</td>
                  <td className="py-2">New student added: Michael T.</td>
                  <td className="py-2">Admin</td>
                </tr>
                <tr className="border-t">
                  <td className="py-2">Yesterday</td>
                  <td className="py-2">Exam schedule published</td>
                  <td className="py-2">Exams Team</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </section>
    </div>
  );
}
