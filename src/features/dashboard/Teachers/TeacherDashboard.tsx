export default function TeacherDashboard() {
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-8 text-white shadow-lg">
        <h2 className="text-3xl font-bold">Welcome back, Teacher!</h2>
        <p className="mt-2 text-indigo-100">Here's what's happening with your classes today</p>
      </div>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Total Students</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">156</div>
            </div>
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <div className="text-xs text-green-600 mt-2">Across 5 classes</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Classes Today</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">4</div>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
          <div className="text-xs text-slate-500 mt-2">2 completed</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Attendance Rate</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">94%</div>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>
          <div className="text-xs text-green-600 mt-2">+2% from last week</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Pending Grades</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">12</div>
            </div>
            <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
          <div className="text-xs text-slate-500 mt-2">Due this week</div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h4 className="text-lg font-semibold text-slate-900 mb-4">Today's Schedule</h4>
          <div className="space-y-3">
            <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
              <div className="text-center">
                <div className="text-xs text-indigo-600 font-medium">08:00</div>
                <div className="text-xs text-indigo-500">09:30</div>
              </div>
              <div className="flex-1">
                <div className="font-medium text-slate-800">Mathematics - Grade 10A</div>
                <div className="text-sm text-slate-500">Room 204 • 32 students</div>
              </div>
              <div className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                Completed
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-amber-50 rounded-lg border border-amber-100">
              <div className="text-center">
                <div className="text-xs text-amber-600 font-medium">10:00</div>
                <div className="text-xs text-amber-500">11:30</div>
              </div>
              <div className="flex-1">
                <div className="font-medium text-slate-800">Physics - Grade 11B</div>
                <div className="text-sm text-slate-500">Lab 3 • 28 students</div>
              </div>
              <div className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
                In Progress
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-center">
                <div className="text-xs text-slate-600 font-medium">13:00</div>
                <div className="text-xs text-slate-500">14:30</div>
              </div>
              <div className="flex-1">
                <div className="font-medium text-slate-800">Mathematics - Grade 10B</div>
                <div className="text-sm text-slate-500">Room 204 • 30 students</div>
              </div>
              <div className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-medium rounded-full">
                Upcoming
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-center">
                <div className="text-xs text-slate-600 font-medium">15:00</div>
                <div className="text-xs text-slate-500">16:30</div>
              </div>
              <div className="flex-1">
                <div className="font-medium text-slate-800">Physics - Grade 11A</div>
                <div className="text-sm text-slate-500">Lab 3 • 26 students</div>
              </div>
              <div className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-medium rounded-full">
                Upcoming
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-br from-white via-indigo-50/30 to-white rounded-2xl shadow-lg border border-indigo-100 p-6">
          <h4 className="text-lg font-semibold text-indigo-700 mb-4">Quick Actions</h4>
          <div className="space-y-2.5">
            <button className="w-full text-left px-4 py-3 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
              Mark Attendance
            </button>
            <button className="w-full text-left px-4 py-3 border border-indigo-200 text-indigo-700 text-sm rounded-lg hover:bg-indigo-50 transition-colors">
              Enter Grades
            </button>
            <button className="w-full text-left px-4 py-3 border border-indigo-200 text-indigo-700 text-sm rounded-lg hover:bg-indigo-50 transition-colors">
              View Students
            </button>
            <button className="w-full text-left px-4 py-3 border border-indigo-200 text-indigo-700 text-sm rounded-lg hover:bg-indigo-50 transition-colors">
              Class Schedule
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-indigo-100">
            <h5 className="text-sm font-medium text-slate-700 mb-3">Recent Notifications</h5>
            <div className="space-y-2">
              <div className="text-xs text-slate-600 p-2 bg-slate-50 rounded">
                <span className="font-medium">Grade 10A:</span> Assignment due tomorrow
              </div>
              <div className="text-xs text-slate-600 p-2 bg-slate-50 rounded">
                <span className="font-medium">Meeting:</span> Staff meeting at 4 PM
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
