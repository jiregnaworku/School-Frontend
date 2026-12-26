import { useEffect, useState } from "react";
import { dashboardAPI, studentsAPI, type StudentFormData } from "../../../services/api";

export default function DirectorFinance() {
  const [students, setStudents] = useState<StudentFormData[]>([]);
  const [totalTuition, setTotalTuition] = useState(0);
  const [paidCount, setPaidCount] = useState(0);
  const [partialCount, setPartialCount] = useState(0);
  const [unpaidCount, setUnpaidCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardAPI.getStats(), studentsAPI.getAll()])
      .then(([stats, list]) => {
        setTotalTuition(stats.totalTuition ?? 0);
        setPaidCount(stats.paidCount ?? 0);
        setPartialCount(stats.partialCount ?? 0);
        setUnpaidCount(stats.unpaidCount ?? 0);
        setStudents(list);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Finance Overview</h1>
        <p className="text-indigo-100 text-sm mt-1">Live tuition and fee payment status across the school</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="text-sm text-slate-500">Total Tuition Billed</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? "..." : `${totalTuition.toLocaleString()} ETB`}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="text-sm text-slate-500">Paid</div>
          <div className="mt-2 text-2xl font-bold text-emerald-600">{loading ? "..." : paidCount}</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="text-sm text-slate-500">Partial</div>
          <div className="mt-2 text-2xl font-bold text-amber-600">{loading ? "..." : partialCount}</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="text-sm text-slate-500">Unpaid</div>
          <div className="mt-2 text-2xl font-bold text-rose-600">{loading ? "..." : unpaidCount}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Student ID</th>
              <th className="px-6 py-3 font-semibold">Name</th>
              <th className="px-6 py-3 font-semibold">Grade</th>
              <th className="px-6 py-3 font-semibold">Tuition Fee</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  {loading ? "Loading fee records..." : "No student fee records yet."}
                </td>
              </tr>
            ) : (
              students.map((st) => (
                <tr key={st.studentId} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-700">{st.studentId}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{st.fullName}</td>
                  <td className="px-6 py-4 text-slate-600">{st.grade || "-"}</td>
                  <td className="px-6 py-4 text-slate-700">{st.tuitionFee || "-"}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        st.paymentStatus === "Paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : st.paymentStatus === "Partial"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {st.paymentStatus || "Unpaid"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
