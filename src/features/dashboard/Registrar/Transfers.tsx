export default function Transfers() {
  const transfers = [
    { id: "TR-001", student: "Dawit Bekele", type: "Incoming", fromTo: "Addis Secondary", status: "Pending" },
    { id: "TR-002", student: "Hanna Girma", type: "Outgoing", fromTo: "Bole Academy", status: "Approved" },
    { id: "TR-003", student: "Yonas Tadesse", type: "Incoming", fromTo: "Oromia Prep", status: "Pending" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Student Transfers</h1>
        <p className="text-indigo-100 text-sm mt-1">Track incoming and outgoing transfer requests (sample data)</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Transfer ID</th>
              <th className="px-6 py-3 font-semibold">Student</th>
              <th className="px-6 py-3 font-semibold">Type</th>
              <th className="px-6 py-3 font-semibold">School</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transfers.map((tr) => (
              <tr key={tr.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-700">{tr.id}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{tr.student}</td>
                <td className="px-6 py-4 text-slate-600">{tr.type}</td>
                <td className="px-6 py-4 text-slate-600">{tr.fromTo}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      tr.status === "Approved"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {tr.status}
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
