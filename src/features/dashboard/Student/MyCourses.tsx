export default function MyCourses() {
  const courses = [
    { id: "1", name: "Mathematics", teacher: "Mr. Kebede", room: "Room 204", schedule: "Mon, Wed, Fri" },
    { id: "2", name: "Physics", teacher: "Ms. Sara", room: "Lab 3", schedule: "Tue, Thu" },
    { id: "3", name: "English", teacher: "Ms. Hanna", room: "Room 108", schedule: "Mon, Wed" },
    { id: "4", name: "Chemistry", teacher: "Mr. Dawit", room: "Lab 1", schedule: "Tue, Thu" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">My Courses</h1>
        <p className="text-indigo-100 text-sm mt-1">Subjects enrolled this semester (sample data)</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <div key={course.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">{course.name}</h3>
            <p className="text-slate-600 text-sm mb-1">Teacher: {course.teacher}</p>
            <p className="text-slate-500 text-sm mb-1">{course.room}</p>
            <p className="text-slate-400 text-xs mb-4">{course.schedule}</p>
            <button className="w-full px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 text-sm font-medium">
              View Course
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
