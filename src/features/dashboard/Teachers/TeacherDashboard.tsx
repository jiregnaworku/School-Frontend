import { useNavigate } from "react-router-dom";

export default function TeacherDashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-8 text-white shadow-lg">
        <h2 className="text-3xl font-bold">Welcome back, Teacher!</h2>
        <p className="mt-2 text-indigo-100">Manage your classes and academic activities</p>
      </div>

      {/* Quick Actions Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <button 
          onClick={() => navigate('/teacher/schedule')}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">View Timetable</h3>
          <p className="text-sm text-slate-500">Check your class schedule and upcoming sessions</p>
        </button>

        <button 
          onClick={() => navigate('/teacher/classes')}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">My Classes</h3>
          <p className="text-sm text-slate-500">View assigned classes and subjects</p>
        </button>

        <button 
          onClick={() => navigate('/teacher/students')}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Student Lists</h3>
          <p className="text-sm text-slate-500">View students per class and manage records</p>
        </button>

        <button 
          onClick={() => navigate('/teacher/grades')}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Submit Grades</h3>
          <p className="text-sm text-slate-500">Grade assignments and submit for approval</p>
        </button>

        <button 
          onClick={() => navigate('/teacher/attendance')}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Mark Attendance</h3>
          <p className="text-sm text-slate-500">Record student attendance for your classes</p>
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Academic Calendar</h3>
          <p className="text-sm text-slate-500 mb-4">View important dates and events</p>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Mid-term Exams</span>
              <span className="text-slate-800 font-medium">Mar 15-22</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Spring Break</span>
              <span className="text-slate-800 font-medium">Apr 1-8</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Final Exams</span>
              <span className="text-slate-800 font-medium">May 20-30</span>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Overview */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h4 className="text-lg font-semibold text-slate-900 mb-4">Today's Classes</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="text-sm text-indigo-600 font-medium">08:00 - 09:30</div>
            <div className="font-medium text-slate-800">Mathematics</div>
            <div className="text-sm text-slate-500">Grade 10A • Room 204</div>
          </div>
          <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
            <div className="text-sm text-emerald-600 font-medium">10:00 - 11:30</div>
            <div className="font-medium text-slate-800">Physics</div>
            <div className="text-sm text-slate-500">Grade 11B • Lab 3</div>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
            <div className="text-sm text-amber-600 font-medium">13:00 - 14:30</div>
            <div className="font-medium text-slate-800">Mathematics</div>
            <div className="text-sm text-slate-500">Grade 10B • Room 204</div>
          </div>
          <div className="p-4 bg-rose-50 rounded-lg border border-rose-100">
            <div className="text-sm text-rose-600 font-medium">15:00 - 16:30</div>
            <div className="font-medium text-slate-800">Physics</div>
            <div className="text-sm text-slate-500">Grade 11A • Lab 3</div>
          </div>
        </div>
      </section>
    </div>
  );
}
