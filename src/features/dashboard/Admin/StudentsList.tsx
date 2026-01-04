import { useState } from "react";
import StudentForm from "./StudentForm";
import type { StudentFormData } from "./StudentForm";

export default function StudentsList() {
  const [students, setStudents] = useState<StudentFormData[]>([]);
  const [open, setOpen] = useState(false);

  const handleCreate = async (data: StudentFormData) => {
    // Mock creation: add to local list
    setStudents((s) => [data, ...s]);
    setOpen(false);
  };

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Students</h2>
          <p className="text-sm text-slate-500 mt-1">
            List of enrolled students.
          </p>
        </div>

        <div>
          <button
            onClick={() => setOpen(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md"
          >
            Register New Student
          </button>
        </div>
      </div>

      <div className="mt-6">
        {students.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl shadow border border-slate-100">
            <div className="text-sm text-slate-500">
              No students yet. Click "Register New Student" to add one.
            </div>
          </div>
        ) : (
          <div className="bg-white p-4 rounded-2xl shadow border border-slate-100">
            <table className="w-full text-sm">
              <thead className="text-slate-500 text-left">
                <tr>
                  <th className="pb-2">Admission No</th>
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Grade</th>
                  <th className="pb-2">Parent Contact</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                {students.map((st, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="py-2">{st.admissionNo || "-"}</td>
                    <td className="py-2">{st.fullName}</td>
                    <td className="py-2">{st.grade}</td>
                    <td className="py-2">{st.parentContact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-1/2 top-1/2 w-11/12 max-w-3xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Register New Student</h3>
              <button
                onClick={() => setOpen(false)}
                className="p-2 text-slate-500"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="mt-4">
              <StudentForm
                onSubmit={handleCreate}
                submitLabel="Create Student"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
