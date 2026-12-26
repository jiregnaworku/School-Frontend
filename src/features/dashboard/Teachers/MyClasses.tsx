export default function MyClasses() {
  const classes = [
    { id: "1", name: "Mathematics - Grade 10A", students: 32, schedule: "Mon, Wed, Fri - 9:00 AM" },
    { id: "2", name: "Mathematics - Grade 10B", students: 28, schedule: "Tue, Thu - 10:00 AM" },
    { id: "3", name: "Algebra - Grade 11", students: 25, schedule: "Mon, Wed - 2:00 PM" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">My Classes</h1>
        <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          View Schedule
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {classes.map((cls) => (
          <div key={cls.id} className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">{cls.name}</h3>
            <p className="text-slate-600 text-sm mb-1">{cls.students} Students</p>
            <p className="text-slate-500 text-sm mb-4">{cls.schedule}</p>
            <button className="w-full px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100">
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
