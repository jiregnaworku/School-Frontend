import { useEffect, useState } from "react";
import { teachersAPI, type TeacherData } from "../../../services/api";

export default function Payroll() {
  const [teachers, setTeachers] = useState<TeacherData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teachersAPI
      .getAll()
      .then((data) => setTeachers(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Staff Payroll</h1>
        <p className="text-indigo-100 text-sm mt-1">Active teachers loaded from the database for monthly payroll</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Staff ID</th>
              <th className="px-6 py-3 font-semibold">Name</th>
              <th className="px-6 py-3 font-semibold">Department</th>
              <th className="px-6 py-3 font-semibold">Employment Type</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {teachers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  {loading ? "Loading teachers..." : "No teachers registered yet."}
                </td>
              </tr>
            ) : (
              teachers.map((t) => (
                <tr key={t.staffId} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-700">{t.staffId}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">
                    {t.fullName || `${t.firstName} ${t.lastName}`.trim()}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{t.department || "-"}</td>
                  <td className="px-6 py-4 text-slate-600">{t.employmentType || "-"}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                      Pending Cycle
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
