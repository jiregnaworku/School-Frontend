import { useState } from "react";
import TeacherRegistration, {
  type TeacherData,
} from "../../dashboard/Admin/TeacherRegistration";

export default function Teacher() {
  const [open, setOpen] = useState(false);
  const [teachers, setTeachers] = useState<TeacherData[]>([]);

  const handleCreate = (data: TeacherData) => {
    setTeachers((t) => [data, ...t]);
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Teachers</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage teachers and their profiles.
          </p>
        </div>

        <div>
          <button
            onClick={() => setOpen(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md"
          >
            Add New Teacher
          </button>
        </div>
      </div>

      <div className="mt-6">
        {teachers.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl shadow border border-slate-100">
            <div className="text-sm text-slate-500">
              No teachers yet. Click "Add New Teacher" to add one.
            </div>
          </div>
        ) : (
          <div className="bg-white p-4 rounded-2xl shadow border border-slate-100">
            <div className="max-h-[60vh] overflow-auto">
              <table className="w-full text-sm">
                <thead className="text-slate-500 text-left">
                  <tr>
                    <th className="pb-2">Staff ID</th>
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Subjects</th>
                    <th className="pb-2">Phone</th>
                  </tr>
                </thead>
                <tbody className="text-slate-700">
                  {teachers.map((t, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="py-2">{t.staffId}</td>
                      <td className="py-2">{`${t.firstName} ${
                        t.middleName || ""
                      } ${t.lastName}`}</td>
                      <td className="py-2">{t.subjects || "-"}</td>
                      <td className="py-2">{t.phone || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )
          </div>
        )}
        {open && (
          <div className="fixed inset-0 z-50">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setOpen(false)}
            />
            <div className="absolute left-1/2 top-1/2 w-11/12 max-w-3xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-2xl shadow-lg max-h-[80vh] overflow-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Register New Teacher</h3>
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
                <TeacherRegistration onCreate={handleCreate} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
