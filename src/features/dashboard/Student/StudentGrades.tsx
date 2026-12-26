export default function StudentGrades() {
  const grades = [
    { subject: "Mathematics", midterm: "88", final: "92", total: "A" },
    { subject: "Physics", midterm: "82", final: "86", total: "A-" },
    { subject: "English", midterm: "90", final: "93", total: "A+" },
    { subject: "Chemistry", midterm: "79", final: "84", total: "B+" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">My Grades</h1>
        <p className="text-indigo-100 text-sm mt-1">Academic performance summary (sample data)</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Subject</th>
              <th className="px-6 py-3 font-semibold">Midterm</th>
              <th className="px-6 py-3 font-semibold">Final</th>
              <th className="px-6 py-3 font-semibold">Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {grades.map((g) => (
              <tr key={g.subject} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-800">{g.subject}</td>
                <td className="px-6 py-4 text-slate-600">{g.midterm}</td>
                <td className="px-6 py-4 text-slate-600">{g.final}</td>
                <td className="px-6 py-4 font-semibold text-indigo-700">{g.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
