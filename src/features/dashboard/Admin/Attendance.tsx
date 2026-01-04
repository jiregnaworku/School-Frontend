import React from "react";

export default function Attendance() {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-slate-900">Attendance</h2>
      <p className="text-sm text-slate-500 mt-1">
        Attendance dashboard (placeholder).
      </p>

      <div className="mt-6 bg-white p-6 rounded-2xl shadow border border-slate-100">
        <div className="text-sm text-slate-500">No records yet</div>
      </div>
    </div>
  );
}
