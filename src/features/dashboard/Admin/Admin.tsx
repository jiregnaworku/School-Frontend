import React from "react";

export default function Admin() {
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Students</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">1,254</div>
          <div className="text-xs text-slate-400 mt-2">
            Total enrolled this year
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Teachers</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">87</div>
          <div className="text-xs text-slate-400 mt-2">Active staff</div>
        </div>

        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Attendance Today</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">93%</div>
          <div className="text-xs text-slate-400 mt-2">Present vs enrolled</div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow border border-slate-100 p-6 lg:col-span-2">
          <h4 className="text-lg font-semibold text-slate-900">
            Recent Activity
          </h4>
          <div className="mt-4">
            <table className="w-full text-sm">
              <thead className="text-slate-500 text-left">
                <tr>
                  <th className="pb-2">Time</th>
                  <th className="pb-2">Event</th>
                  <th className="pb-2">By</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                <tr className="border-t">
                  <td className="py-2">09:12</td>
                  <td className="py-2">Attendance submitted for Grade 8A</td>
                  <td className="py-2">Ms. Johnson</td>
                </tr>
                <tr className="border-t">
                  <td className="py-2">08:45</td>
                  <td className="py-2">New student added: Michael T.</td>
                  <td className="py-2">Admin</td>
                </tr>
                <tr className="border-t">
                  <td className="py-2">Yesterday</td>
                  <td className="py-2">Exam schedule published</td>
                  <td className="py-2">Exams Team</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gradient-to-br from-white via-indigo-50/30 to-white rounded-2xl shadow-lg border border-indigo-100 p-6">
          <h4 className="text-lg font-semibold text-indigo-700">
            Quick Actions
          </h4>
          <div className="mt-4 grid grid-cols-1 gap-2.5">
            <button className="w-full text-left px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
              Create Student
            </button>
            <button className="w-full text-left px-3 py-2 border border-indigo-200 text-indigo-700 text-sm rounded-lg hover:bg-indigo-50 transition-colors">
              Mark Attendance
            </button>
            <button className="w-full text-left px-3 py-2 border border-indigo-200 text-indigo-700 text-sm rounded-lg hover:bg-indigo-50 transition-colors">
              Publish Notice
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
