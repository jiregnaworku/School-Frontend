export default function Reports() {
  const reports = [
    { id: "1", name: "Visitor Log Report", date: "2024-01-15", type: "Visitors" },
    { id: "2", name: "Inventory Status Report", date: "2024-01-14", type: "Inventory" },
    { id: "3", name: "Maintenance Summary", date: "2024-01-13", type: "Maintenance" },
    { id: "4", name: "Monthly Activity Report", date: "2024-01-12", type: "General" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Reports</h1>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          Generate Report
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {reports.map((report) => (
          <div key={report.id} className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">{report.name}</h3>
            <p className="text-slate-600 text-sm mb-1">Type: {report.type}</p>
            <p className="text-slate-500 text-sm mb-4">Generated: {report.date}</p>
            <div className="flex gap-2">
              <button className="flex-1 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100">
                View
              </button>
              <button className="flex-1 px-4 py-2 bg-slate-50 text-slate-700 rounded-lg hover:bg-slate-100">
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
