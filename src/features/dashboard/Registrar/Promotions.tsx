import { useEffect, useState } from "react";
import { studentsAPI, type StudentFormData } from "../../../services/api";

type StudentRecord = StudentFormData & { _id?: string };
type ChangeType = "promotion" | "transfer";

export default function Promotions() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [changeType, setChangeType] = useState<ChangeType>("promotion");
  const [grade, setGrade] = useState("");
  const [section, setSection] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [previousSchool, setPreviousSchool] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    studentsAPI.getAll()
      .then((result) => { if (active) setStudents(result); })
      .catch((requestError: unknown) => {
        const apiError = requestError as { response?: { data?: { message?: string } } };
        if (active) setError(apiError.response?.data?.message || "Unable to load students.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedStudent = students.find((student) => student._id === selectedId);

  const selectStudent = (id: string) => {
    const student = students.find((item) => item._id === id);
    setSelectedId(id);
    setGrade(student?.grade || "");
    setSection(student?.section || "");
    setAcademicYear(student?.academicYear || "");
    setPreviousSchool(student?.previousSchool || "");
    setNotice(null);
  };

  const save = async () => {
    if (!selectedStudent?._id) {
      setError("Select a student first.");
      return;
    }
    if (!grade.trim() || !academicYear.trim()) {
      setError("Target grade and academic year are required.");
      return;
    }
    if (changeType === "transfer" && !previousSchool.trim()) {
      setError("Enter the previous school for a transfer.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await studentsAPI.update(selectedStudent._id, {
        grade: grade.trim(),
        section: section.trim(),
        academicYear: academicYear.trim(),
        previousGrade: selectedStudent.grade,
        previousYear: selectedStudent.academicYear,
        ...(changeType === "transfer" ? { admissionType: "Transfer", previousSchool: previousSchool.trim() } : {}),
      });
      setNotice(`${changeType === "promotion" ? "Promotion" : "Transfer details"} saved for ${selectedStudent.fullName}.`);
      setStudents(await studentsAPI.getAll());
    } catch (requestError: unknown) {
      const apiError = requestError as { response?: { data?: { message?: string } } };
      setError(apiError.response?.data?.message || "Unable to save student placement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#172033]">Promotions & Transfers</h1>
        <p className="mt-1 text-sm text-slate-500">Update a student’s existing academic placement. A separate transfer workflow/history is not currently stored by this system.</p>
      </header>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <label className="block text-sm font-medium">Student
          <select value={selectedId} onChange={(event) => selectStudent(event.target.value)} disabled={loading} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal">
            <option value="">{loading ? "Loading students…" : "Select a student"}</option>
            {students.map((student) => <option key={student._id || student.studentId} value={student._id}>{student.studentId} — {student.fullName}</option>)}
          </select>
        </label>
        {selectedStudent && (
          <>
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">Current placement: <strong className="text-[#172033]">{selectedStudent.grade || "Unassigned"} / {selectedStudent.section || "Unassigned"} · {selectedStudent.academicYear || "No academic year"}</strong></div>
            <fieldset className="mt-5">
              <legend className="text-sm font-medium">Change type</legend>
              <div className="mt-2 flex gap-5">
                {(["promotion", "transfer"] as const).map((type) => (
                  <label key={type} className="flex items-center gap-2 text-sm capitalize">
                    <input type="radio" name="changeType" value={type} checked={changeType === type} onChange={() => setChangeType(type)} />
                    {type}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">Target grade<input value={grade} onChange={(event) => setGrade(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" /></label>
              <label className="text-sm font-medium">Section<input value={section} onChange={(event) => setSection(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" /></label>
              <label className="text-sm font-medium sm:col-span-2">Academic year<input value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" /></label>
              {changeType === "transfer" && <label className="text-sm font-medium sm:col-span-2">Previous school<input value={previousSchool} onChange={(event) => setPreviousSchool(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" /></label>}
            </div>
            <button type="button" onClick={() => void save()} disabled={saving} className="mt-5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? "Saving…" : "Save academic change"}</button>
          </>
        )}
      </section>
    </div>
  );
}
