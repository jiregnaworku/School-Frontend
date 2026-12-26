export default function RegistrarReports() {
  const reports = [
    { id: "1", name: "New Admissions List", type: "Admissions" },
    { id: "2", name: "Pending Enrollment Audit", type: "Enrollment" },
    { id: "3", name: "Transfer Certificates Log", type: "Transfers" },
    { id: "4", name: "Grade Distribution Summary", type: "Academic" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Registrar Reports</h1>
        <p className="text-indigo-100 text-sm mt-1">Exportable admissions and registration summaries</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {reports.map((report) => (
          <div key={report.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="text-lg font-semibold text-slate-800">{report.name}</h3>
            <p className="text-sm text-slate-500 mt-1">Type: {report.type}</p>
            <div className="mt-4 flex gap-2">
              <button className="flex-1 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 text-sm font-medium">
                View
              </button>
              <button className="flex-1 px-4 py-2 bg-slate-50 text-slate-700 rounded-lg hover:bg-slate-100 text-sm font-medium">
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
