import { useState } from "react";

export default function Records() {
  const [search, setSearch] = useState("");

  const records = [
    { id: "R001", type: "Student Record", name: "John Doe", date: "2024-01-15", status: "Active" },
    { id: "R002", type: "Teacher Record", name: "Jane Smith", date: "2024-01-14", status: "Active" },
    { id: "R003", type: "Staff Record", name: "Mike Johnson", date: "2024-01-13", status: "Archived" },
    { id: "R004", type: "Student Record", name: "Sarah Williams", date: "2024-01-12", status: "Active" },
  ];

  const filtered = records.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Records Management</h1>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          Add Record
        </button>
      </div>

      <input
        type="text"
        placeholder="Search records..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
      />

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Record ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Type</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Date</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((record) => (
              <tr key={record.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm text-slate-700">{record.id}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{record.type}</td>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{record.name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{record.date}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    record.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                  }`}>
                    {record.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button className="text-emerald-600 hover:text-emerald-800">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
