export default function Schedule() {
  const schedule = [
    { day: "Monday", slots: [
      { time: "9:00 AM - 10:00 AM", class: "Mathematics - Grade 10A", room: "Room 201" },
      { time: "2:00 PM - 3:00 PM", class: "Algebra - Grade 11", room: "Room 305" },
    ]},
    { day: "Tuesday", slots: [
      { time: "10:00 AM - 11:00 AM", class: "Mathematics - Grade 10B", room: "Room 202" },
    ]},
    { day: "Wednesday", slots: [
      { time: "9:00 AM - 10:00 AM", class: "Mathematics - Grade 10A", room: "Room 201" },
      { time: "2:00 PM - 3:00 PM", class: "Algebra - Grade 11", room: "Room 305" },
    ]},
    { day: "Thursday", slots: [
      { time: "10:00 AM - 11:00 AM", class: "Mathematics - Grade 10B", room: "Room 202" },
    ]},
    { day: "Friday", slots: [
      { time: "9:00 AM - 10:00 AM", class: "Mathematics - Grade 10A", room: "Room 201" },
    ]},
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">My Schedule</h1>
        <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          Print Schedule
        </button>
      </div>

      <div className="space-y-4">
        {schedule.map((day) => (
          <div key={day.day} className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">{day.day}</h2>
            <div className="space-y-3">
              {day.slots.map((slot, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">{slot.class}</p>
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
