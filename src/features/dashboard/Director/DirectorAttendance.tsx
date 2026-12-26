export default function DirectorAttendance() {
  const summaries = [
    { grade: "Grade 9A", present: 31, absent: 2, rate: "94%" },
    { grade: "Grade 10A", present: 29, absent: 3, rate: "91%" },
    { grade: "Grade 10B", present: 27, absent: 1, rate: "96%" },
    { grade: "Grade 11A", present: 24, absent: 2, rate: "92%" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Attendance Overview</h1>
        <p className="text-indigo-100 text-sm mt-1">Daily class attendance summary (sample data)</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {summaries.map((item) => (
          <div key={item.grade} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="text-lg font-semibold text-slate-900">{item.grade}</h3>
            <div className="mt-3 text-3xl font-bold text-indigo-700">{item.rate}</div>
            <div className="mt-2 text-xs text-slate-500">
              {item.present} present · {item.absent} absent
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
