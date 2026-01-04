import React from "react";

export default function Settings() {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-slate-900">Settings</h2>
      <p className="text-sm text-slate-500 mt-1">
        Admin settings (placeholder).
      </p>

      <div className="mt-6 bg-white p-6 rounded-2xl shadow border border-slate-100">
        <div className="text-sm text-slate-500">No settings configured yet</div>
      </div>
    </div>
  );
}
