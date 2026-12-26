export default function Staff() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-slate-900">Staff Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Open Tickets</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">2</div>
        </div>
        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Announcements</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">4</div>
        </div>
        <div className="p-6 bg-white rounded-2xl shadow border border-slate-100">
          <div className="text-sm text-slate-500">Tasks Due</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">1</div>
        </div>
      </div>
    </div>
  );
}
