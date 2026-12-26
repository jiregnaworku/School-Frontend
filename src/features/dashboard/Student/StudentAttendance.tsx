export default function StudentAttendance() {
  const history = [
    { date: "2026-09-21", subject: "Mathematics", status: "Present" },
    { date: "2026-09-20", subject: "Physics", status: "Present" },
    { date: "2026-09-19", subject: "English", status: "Absent" },
    { date: "2026-09-18", subject: "Chemistry", status: "Present" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">My Attendance</h1>
        <p className="text-indigo-100 text-sm mt-1">Personal attendance history (sample data)</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Date</th>
              <th className="px-6 py-3 font-semibold">Subject</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((row) => (
              <tr key={`${row.date}-${row.subject}`} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-700">{row.date}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{row.subject}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      row.status === "Present"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
