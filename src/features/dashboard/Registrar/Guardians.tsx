import { useEffect, useMemo, useState } from "react";
import { studentsAPI, type Guardian, type StudentFormData } from "../../../services/api";

type StudentRecord = StudentFormData & { _id?: string };
type GuardianRecord = Guardian & { studentId: string; studentName: string; studentDbId: string };

export default function Guardians() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<GuardianRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadStudents = async () => {
    setLoading(true);
    try {
      setStudents(await studentsAPI.getAll());
      setError(null);
    } catch (requestError: unknown) {
      const apiError = requestError as { response?: { data?: { message?: string } } };
      setError(apiError.response?.data?.message || "Unable to load guardian records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadStudents(); }, []);

  const guardians = useMemo(() => students.flatMap((student) =>
    (student.guardians || []).map((guardian) => ({
      ...guardian,
      studentId: student.studentId,
      studentName: student.fullName,
      studentDbId: student._id || "",
    }))
  ), [students]);
  const filtered = guardians.filter((guardian) =>
    `${guardian.fullName} ${guardian.phone} ${guardian.studentName} ${guardian.studentId}`
      .toLowerCase().includes(search.toLowerCase())
  );

  const saveGuardian = async () => {
    if (!selected?.studentDbId) {
      setError("This guardian record is missing its student reference.");
      return;
    }
    const student = students.find((item) => item._id === selected.studentDbId);
    if (!student?._id) {
      setError("Student record is no longer available.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updatedGuardians = (student.guardians || []).map((guardian) =>
        guardian.id === selected.id
          ? {
              id: selected.id,
              fullName: selected.fullName.trim(),
              relationship: selected.relationship.trim(),
              phone: selected.phone.trim(),
              altPhone: selected.altPhone,
              email: selected.email,
              nationalId: selected.nationalId,
              occupation: selected.occupation,
              employer: selected.employer,
            }
          : guardian
      );
      await studentsAPI.update(student._id, { guardians: updatedGuardians });
      setNotice(`Guardian details saved for ${student.fullName}.`);
      setSelected(null);
      await loadStudents();
    } catch (requestError: unknown) {
      const apiError = requestError as { response?: { data?: { message?: string } } };
      setError(apiError.response?.data?.message || "Unable to update guardian details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#172033]">Guardian Management</h1>
        <p className="mt-1 text-sm text-slate-500">Guardian records are stored within each student record and are updated through the existing student API.</p>
      </header>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">{guardians.length} guardian record(s)</p>
          <label className="sr-only" htmlFor="guardian-search">Search guardians</label>
          <input id="guardian-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search guardian or student" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm sm:max-w-sm" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-5 py-3">Guardian</th><th className="px-5 py-3">Relationship</th><th className="px-5 py-3">Phone</th><th className="px-5 py-3">Student</th><th className="px-5 py-3 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">Loading guardian records…</td></tr>
                : filtered.length === 0 ? <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">No guardian records found.</td></tr>
                  : filtered.map((guardian) => (
                    <tr key={`${guardian.studentDbId}-${guardian.id}`} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-medium">{guardian.fullName}</td>
                      <td className="px-5 py-3 text-slate-600">{guardian.relationship}</td>
                      <td className="px-5 py-3 text-slate-600">{guardian.phone}</td>
                      <td className="px-5 py-3 text-slate-600">{guardian.studentName} <span className="text-xs">({guardian.studentId})</span></td>
                      <td className="px-5 py-3 text-right"><button type="button" onClick={() => setSelected(guardian)} className="font-medium text-blue-700 hover:text-blue-900">Edit</button></td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </section>
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="edit-guardian-title" className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 id="edit-guardian-title" className="text-lg font-semibold">Edit guardian</h2>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="rounded p-2 text-slate-500 hover:bg-slate-100">×</button>
            </div>
            <p className="mt-1 text-sm text-slate-500">Student: {selected.studentName} ({selected.studentId})</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {([
                ["fullName", "Full name"],
                ["relationship", "Relationship"],
                ["phone", "Phone"],
                ["altPhone", "Alternate phone"],
                ["email", "Email"],
                ["occupation", "Occupation"],
              ] as const).map(([field, label]) => (
                <label key={field} className="text-sm font-medium">{label}
                  <input value={selected[field] || ""} onChange={(event) => setSelected((current) => current ? { ...current, [field]: event.target.value } : current)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" />
                </label>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium">Cancel</button>
              <button type="button" onClick={() => void saveGuardian()} disabled={saving} className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : "Save guardian"}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
