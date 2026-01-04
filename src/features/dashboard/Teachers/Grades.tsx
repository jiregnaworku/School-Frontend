import { useState } from "react";

export default function Grades() {
  const [selectedClass, setSelectedClass] = useState("10A");

  const students = [
    { id: "S001", name: "John Doe", midterm: "85", final: "88", total: "A" },
    { id: "S002", name: "Jane Smith", midterm: "92", final: "95", total: "A+" },
    { id: "S003", name: "Mike Johnson", midterm: "78", final: "82", total: "B+" },
    { id: "S004", name: "Sarah Williams", midterm: "95", final: "97", total: "A+" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Grades Management</h1>
        <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          Export Grades
        </button>
      </div>

      <select
        value={selectedClass}
        onChange={(e) => setSelectedClass(e.target.value)}
        className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
      >
        <option value="10A">Grade 10A</option>
        <option value="10B">Grade 10B</option>
        <option value="11">Grade 11</option>
      </select>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Student ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Midterm</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Final</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Grade</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {students.map((student) => (
              <tr key={student.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm text-slate-700">{student.id}</td>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{student.name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{student.midterm}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{student.final}</td>
                <td className="px-6 py-4 text-sm font-semibold text-indigo-700">{student.total}</td>
                <td className="px-6 py-4 text-sm">
                  <button className="text-indigo-600 hover:text-indigo-800">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
