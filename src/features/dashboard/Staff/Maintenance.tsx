export default function Maintenance() {
  const requests = [
    { id: "M001", issue: "Broken Window", location: "Room 201", priority: "High", status: "Pending" },
    { id: "M002", issue: "AC Not Working", location: "Room 305", priority: "Urgent", status: "In Progress" },
    { id: "M003", issue: "Leaking Faucet", location: "Restroom B", priority: "Normal", status: "Pending" },
    { id: "M004", issue: "Door Lock Issue", location: "Main Gate", priority: "High", status: "Completed" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Maintenance Requests</h1>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          New Request
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Request ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Issue</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Location</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Priority</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {requests.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm text-slate-700">{req.id}</td>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{req.issue}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{req.location}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    req.priority === "Urgent" ? "bg-red-100 text-red-700" :
                    req.priority === "High" ? "bg-orange-100 text-orange-700" :
                    "bg-blue-100 text-blue-700"
                  }`}>
                    {req.priority}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    req.status === "Completed" ? "bg-green-100 text-green-700" :
                    req.status === "In Progress" ? "bg-yellow-100 text-yellow-700" :
                    "bg-gray-100 text-gray-700"
                  }`}>
                    {req.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button className="text-emerald-600 hover:text-emerald-800">Update</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
