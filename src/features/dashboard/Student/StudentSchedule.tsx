export default function StudentSchedule() {
  const schedule = [
    { day: "Monday", slots: [{ time: "8:00 - 9:30", course: "Mathematics", room: "Room 204" }, { time: "13:00 - 14:30", course: "English", room: "Room 108" }] },
    { day: "Tuesday", slots: [{ time: "10:00 - 11:30", course: "Physics", room: "Lab 3" }, { time: "15:00 - 16:30", course: "Chemistry", room: "Lab 1" }] },
    { day: "Wednesday", slots: [{ time: "8:00 - 9:30", course: "Mathematics", room: "Room 204" }, { time: "13:00 - 14:30", course: "English", room: "Room 108" }] },
    { day: "Thursday", slots: [{ time: "10:00 - 11:30", course: "Physics", room: "Lab 3" }, { time: "15:00 - 16:30", course: "Chemistry", room: "Lab 1" }] },
    { day: "Friday", slots: [{ time: "8:00 - 9:30", course: "Mathematics", room: "Room 204" }] },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">My Schedule</h1>
        <p className="text-indigo-100 text-sm mt-1">Weekly timetable (sample data)</p>
      </div>

      <div className="space-y-4">
        {schedule.map((day) => (
          <div key={day.day} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">{day.day}</h2>
            <div className="space-y-3">
              {day.slots.map((slot, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">{slot.course}</p>
                    <p className="text-sm text-slate-600">{slot.time}</p>
                  </div>
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                    {slot.room}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
