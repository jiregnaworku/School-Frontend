import { useEffect, useState } from "react";
import { studentsAPI, type StudentFormData } from "../../../services/api";

export default function FeeCollection() {
  const [students, setStudents] = useState<StudentFormData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await studentsAPI.getAll();
      setStudents(data);
    } catch {
      setError("Failed to load student fee records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (st: StudentFormData, paymentStatus: string) => {
    if (!st._id) return;
    try {
      setSavingId(st._id);
      setError(null);
      await studentsAPI.updatePayment(st._id, { paymentStatus });
      setStudents((prev) =>
        prev.map((item) =>
          item._id === st._id ? { ...item, paymentStatus } : item
        )
      );
    } catch {
      setError("Failed to update payment status.");
    } finally {
      setSavingId(null);
    }
  };

  const filtered = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Fee Collection</h1>
        <p className="text-indigo-100 text-sm mt-1">Manage student tuition fees and live payment statuses</p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-700">
          {error}
        </div>
      )}

      <input
        type="text"
        placeholder="Search students by name or ID..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Student ID</th>
              <th className="px-6 py-3 font-semibold">Name</th>
              <th className="px-6 py-3 font-semibold">Grade</th>
              <th className="px-6 py-3 font-semibold">Category</th>
              <th className="px-6 py-3 font-semibold">Tuition Fee</th>
              <th className="px-6 py-3 font-semibold">Payment Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                  {loading ? "Loading students..." : "No student records found."}
                </td>
              </tr>
            ) : (
              filtered.map((st) => (
                <tr key={st.studentId} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-700">{st.studentId}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{st.fullName}</td>
                  <td className="px-6 py-4 text-slate-600">{st.grade || "-"}</td>
                  <td className="px-6 py-4 text-slate-600">{st.feeCategory || "-"}</td>
                  <td className="px-6 py-4 text-slate-700">{st.tuitionFee || "-"}</td>
                  <td className="px-6 py-4">
                    <select
                      value={st.paymentStatus || "Unpaid"}
                      disabled={!st._id || savingId === st._id}
                      onChange={(e) => handleStatusChange(st, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Partial">Partial</option>
                      <option value="Unpaid">Unpaid</option>
                    </select>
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
