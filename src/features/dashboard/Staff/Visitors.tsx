export default function Visitors() {
  const visitors = [
    { id: "V001", name: "Robert Brown", purpose: "Parent Meeting", time: "9:30 AM", status: "In" },
    { id: "V002", name: "Emily Davis", purpose: "Delivery", time: "10:15 AM", status: "Out" },
    { id: "V003", name: "Michael Wilson", purpose: "Interview", time: "11:00 AM", status: "In" },
    { id: "V004", name: "Lisa Anderson", purpose: "Maintenance", time: "2:00 PM", status: "In" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Visitor Management</h1>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          Register Visitor
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Visitor ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Purpose</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Time</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {visitors.map((visitor) => (
              <tr key={visitor.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm text-slate-700">{visitor.id}</td>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{visitor.name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{visitor.purpose}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{visitor.time}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    visitor.status === "In" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                  }`}>
                    {visitor.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button className="text-emerald-600 hover:text-emerald-800">Check Out</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
