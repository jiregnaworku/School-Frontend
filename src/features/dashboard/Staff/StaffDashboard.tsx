export default function StaffDashboard() {
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-800 rounded-2xl p-8 text-white shadow-lg">
        <h2 className="text-3xl font-bold">Welcome, Staff Member!</h2>
        <p className="mt-2 text-emerald-100">Manage school operations and administrative tasks</p>
      </div>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Pending Tasks</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">8</div>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>
          <div className="text-xs text-slate-500 mt-2">Due this week</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Visitors Today</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">12</div>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>
          <div className="text-xs text-green-600 mt-2">3 currently on campus</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Maintenance</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">5</div>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              </svg>
            </div>
          </div>
          <div className="text-xs text-amber-600 mt-2">2 urgent requests</div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Inventory Items</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">342</div>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
          <div className="text-xs text-red-600 mt-2">8 low stock items</div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h4 className="text-lg font-semibold text-slate-900 mb-4">Today's Tasks</h4>
          <div className="space-y-3">
            <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-lg border border-emerald-100">
              <input type="checkbox" className="w-5 h-5 text-emerald-600 rounded" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">Process visitor registrations</div>
                <div className="text-sm text-slate-500">12 pending approvals</div>
              </div>
              <div className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                High Priority
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <input type="checkbox" className="w-5 h-5 text-emerald-600 rounded" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">Update inventory records</div>
                <div className="text-sm text-slate-500">Monthly stock check</div>
              </div>
              <div className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-medium rounded-full">
                Normal
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-amber-50 rounded-lg border border-amber-100">
              <input type="checkbox" className="w-5 h-5 text-emerald-600 rounded" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">Review maintenance requests</div>
                <div className="text-sm text-slate-500">2 urgent, 3 normal</div>
              </div>
              <div className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
                Urgent
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <input type="checkbox" className="w-5 h-5 text-emerald-600 rounded" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">Generate weekly reports</div>
                <div className="text-sm text-slate-500">Due by Friday</div>
              </div>
              <div className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-medium rounded-full">
                Normal
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <input type="checkbox" className="w-5 h-5 text-emerald-600 rounded" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">Coordinate with facilities team</div>
                <div className="text-sm text-slate-500">Classroom setup for next week</div>
              </div>
              <div className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-medium rounded-full">
                Normal
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-br from-white via-emerald-50/30 to-white rounded-2xl shadow-lg border border-emerald-100 p-6">
          <h4 className="text-lg font-semibold text-emerald-700 mb-4">Quick Actions</h4>
          <div className="space-y-2.5">
            <button className="w-full text-left px-4 py-3 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors shadow-sm">
              Register Visitor
            </button>
            <button className="w-full text-left px-4 py-3 border border-emerald-200 text-emerald-700 text-sm rounded-lg hover:bg-emerald-50 transition-colors">
              Log Maintenance
            </button>
            <button className="w-full text-left px-4 py-3 border border-emerald-200 text-emerald-700 text-sm rounded-lg hover:bg-emerald-50 transition-colors">
              Check Inventory
            </button>
            <button className="w-full text-left px-4 py-3 border border-emerald-200 text-emerald-700 text-sm rounded-lg hover:bg-emerald-50 transition-colors">
              View Records
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-emerald-100">
            <h5 className="text-sm font-medium text-slate-700 mb-3">Recent Activity</h5>
            <div className="space-y-2">
              <div className="text-xs text-slate-600 p-2 bg-slate-50 rounded">
                <span className="font-medium">Visitor:</span> John Doe checked in
              </div>
              <div className="text-xs text-slate-600 p-2 bg-slate-50 rounded">
                <span className="font-medium">Maintenance:</span> AC repair completed
              </div>
              <div className="text-xs text-slate-600 p-2 bg-slate-50 rounded">
                <span className="font-medium">Inventory:</span> 5 items restocked
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
