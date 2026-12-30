import { useEffect, useState } from "react";
import { studentsAPI, type StudentFormData } from "../../../services/api";

export default function RegistrarRecords() {
  const [students, setStudents] = useState<StudentFormData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    studentsAPI
      .getAll()
      .then((data) => setStudents(data))
      .catch((err: unknown) => {
        const apiError = err as {
          response?: { data?: { message?: string } };
        };
        setError(
          apiError.response?.data?.message || "Failed to load student records."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Academic Records</h1>
        <p className="text-indigo-100 text-sm mt-1">Verify student documents, enrollment status, and previous schools</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-sm text-red-700">
          {error}
        </div>
      )}

      <input
        type="text"
        placeholder="Search by student name or ID..."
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
              <th className="px-6 py-3 font-semibold">Academic Year</th>
              <th className="px-6 py-3 font-semibold">Documents</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  {loading ? "Loading records..." : "No matching student records."}
                </td>
              </tr>
            ) : (
              filtered.map((st) => (
                <tr key={st.studentId} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-700">{st.studentId}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{st.fullName}</td>
                  <td className="px-6 py-4 text-slate-600">{st.academicYear || "-"}</td>
                  <td className="px-6 py-4 text-slate-600">{st.documents?.length ?? 0} file(s)</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                      {st.enrollmentStatus || "Pending"}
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
