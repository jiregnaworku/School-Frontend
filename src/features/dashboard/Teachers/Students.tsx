import { useState } from "react";

export default function TeacherStudents() {
  const [search, setSearch] = useState("");

  const students = [
    { id: "S001", name: "John Doe", class: "Grade 10A", attendance: "95%" },
    { id: "S002", name: "Jane Smith", class: "Grade 10A", attendance: "92%" },
    { id: "S003", name: "Mike Johnson", class: "Grade 10B", attendance: "88%" },
    { id: "S004", name: "Sarah Williams", class: "Grade 11", attendance: "97%" },
  ];

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">My Students</h1>

      <input
        type="text"
        placeholder="Search students..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
      />

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Student ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Class</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Attendance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((student) => (
              <tr key={student.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm text-slate-700">{student.id}</td>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{student.name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{student.class}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{student.attendance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
