import { useAuth } from "../../../services/auth.guard";
import { useRegistrar } from "../../../components/layout/RegistrarContext";

export default function RegistrarSettings() {
  const { user } = useAuth();
  const { academicYear, academicYears, setAcademicYear } = useRegistrar();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#172033]">Registrar Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Personal dashboard preferences and authenticated account details.</p>
      </header>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Academic year filter</h2>
        <p className="mt-1 text-sm text-slate-500">Choose which student academic year to use across registrar dashboard data.</p>
        <label htmlFor="settings-academic-year" className="mt-4 block text-sm font-medium">Dashboard academic year</label>
        <select id="settings-academic-year" value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm">
          <option value="">All academic years</option>
          {academicYears.map((year) => <option key={year} value={year}>{year}</option>)}
        </select>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Signed-in account</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Name</dt><dd className="text-right font-medium">{`${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Registrar"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Staff ID</dt><dd className="text-right font-medium">{user?.staffId || "—"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Email</dt><dd className="text-right font-medium">{user?.email || "—"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Role</dt><dd className="text-right font-medium capitalize">{user?.role || "registrar"}</dd></div>
        </dl>
      </section>
    </div>
  );
}
