import { useEffect, useMemo, useState } from "react";
import { studentsAPI, type StudentFormData } from "../../../services/api";

type StudentRecord = StudentFormData & { _id?: string };

export default function ClassAssignment() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("");
  const [section, setSection] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [selectedId, setSelectedId] = useState("");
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
      setError(apiError.response?.data?.message || "Unable to load student records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadStudents(); }, []);

  const filtered = useMemo(() => students.filter((student) =>
    `${student.fullName} ${student.studentId} ${student.grade || ""} ${student.section || ""}`
      .toLowerCase().includes(search.toLowerCase())
  ), [students, search]);

  const chooseStudent = (student: StudentRecord) => {
    setSelectedId(student._id || "");
    setGrade(student.grade || "");
    setSection(student.section || "");
    setAcademicYear(student.academicYear || "");
    setNotice(null);
  };

  const saveAssignment = async () => {
    const student = students.find((item) => item._id === selectedId);
    if (!student?._id) {
      setError("Select a student before saving.");
      return;
    }
    if (!grade.trim() || !section.trim() || !academicYear.trim()) {
      setError("Grade, section, and academic year are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await studentsAPI.update(student._id, {
        grade: grade.trim(),
        section: section.trim(),
        academicYear: academicYear.trim(),
      });
      setNotice(`Class placement saved for ${student.fullName}.`);
      await loadStudents();
    } catch (requestError: unknown) {
      const apiError = requestError as { response?: { data?: { message?: string } } };
      setError(apiError.response?.data?.message || "Unable to save class placement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#172033]">Class Assignment</h1>
        <p className="mt-1 text-sm text-slate-500">Assign students using the existing grade, section, and academic year fields.</p>
      </header>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
      <section className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label htmlFor="assignment-search" className="text-sm font-medium">Find student</label>
          <input id="assignment-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or student ID" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
          <div className="mt-4 max-h-[28rem] divide-y divide-slate-100 overflow-auto">
            {loading ? <p className="py-5 text-sm text-slate-500">Loading students…</p> : filtered.length === 0 ? <p className="py-5 text-sm text-slate-500">No students match your search.</p> : filtered.map((student) => (
              <button key={student._id || student.studentId} type="button" onClick={() => chooseStudent(student)} className={`w-full px-2 py-3 text-left hover:bg-slate-50 ${student._id === selectedId ? "bg-blue-50" : ""}`}>
                <span className="block text-sm font-medium text-[#172033]">{student.fullName}</span>
                <span className="mt-1 block text-xs text-slate-500">{student.studentId} · {student.grade || "No grade"} / {student.section || "No section"}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Placement details</h2>
          {!selectedId ? <p className="mt-2 text-sm text-slate-500">Select a student to edit their placement.</p> : (
            <>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Grade<input value={grade} onChange={(event) => setGrade(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" /></label>
                <label className="text-sm font-medium">Section<input value={section} onChange={(event) => setSection(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" /></label>
                <label className="text-sm font-medium sm:col-span-2">Academic year<input value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" /></label>
              </div>
              <button type="button" onClick={() => void saveAssignment()} disabled={saving} className="mt-5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? "Saving…" : "Save placement"}</button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
