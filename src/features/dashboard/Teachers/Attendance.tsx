import { useState } from "react";

export default function TeacherAttendance() {
  const [selectedClass, setSelectedClass] = useState("10A");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const students = [
    { id: "S001", name: "John Doe", status: "present" },
    { id: "S002", name: "Jane Smith", status: "present" },
    { id: "S003", name: "Mike Johnson", status: "absent" },
    { id: "S004", name: "Sarah Williams", status: "present" },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Mark Attendance</h1>

      <div className="flex gap-4">
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
        >
          <option value="10A">Grade 10A</option>
          <option value="10B">Grade 10B</option>
          <option value="11">Grade 11</option>
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
        />
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
        {students.map((student) => (
          <div key={student.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
            <div>
              <p className="font-medium text-slate-800">{student.name}</p>
              <p className="text-sm text-slate-500">{student.id}</p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100">
                Present
              </button>
              <button className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100">
                Absent
              </button>
            </div>
          </div>
        ))}

        <button className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
          Save Attendance
        </button>
      </div>
    </div>
  );
}
