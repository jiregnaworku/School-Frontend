import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { studentsAPI, type StudentFormData } from "../../../services/api";

export default function RegistrarStudentProfile() {
  const { id = "" } = useParams();
  const [student, setStudent] = useState<StudentFormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    studentsAPI.getById(id)
      .then((result) => { if (active) setStudent(result); })
      .catch((requestError: unknown) => {
        const apiError = requestError as { response?: { data?: { message?: string } } };
        if (active) setError(apiError.response?.data?.message || "Unable to load this student record.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="rounded-2xl border bg-white p-8 text-slate-500">Loading student record…</div>;
  if (error || !student) return (
    <div className="space-y-4 rounded-2xl border border-red-200 bg-white p-6">
      <p className="text-sm text-red-700">{error || "Student not found."}</p>
      <Link to="/registrar/students" className="text-sm font-medium text-blue-700">Back to students</Link>
    </div>
  );

  return (
    <div className="space-y-5">
      <Link to="/registrar/students" className="text-sm font-medium text-blue-700 hover:text-blue-900">← Student Management</Link>
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {student.photoUrl ? <img src={student.photoUrl} alt={`${student.fullName}`} className="h-20 w-20 rounded-2xl object-cover" /> : <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-bold text-blue-700">{student.firstName?.charAt(0)}</div>}
          <div>
            <p className="text-sm text-slate-500">Student ID: {student.studentId}</p>
            <h1 className="mt-1 text-2xl font-bold text-[#172033]">{student.fullName}</h1>
            <p className="mt-1 text-sm text-slate-500">{student.grade || "Grade unassigned"}{student.section ? ` · Section ${student.section}` : ""} · {student.academicYear || "Academic year unavailable"}</p>
          </div>
        </div>
        <dl className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Registration status", student.enrollmentStatus || "Pending"],
            ["Registration date", student.admissionDate || "Not recorded"],
            ["Date of birth", student.dob || "Not recorded"],
            ["Gender", student.gender || "Not recorded"],
            ["Nationality", student.nationality || "Not recorded"],
            ["Previous school", student.previousSchool || "Not recorded"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
              <dd className="mt-1 text-sm font-medium text-[#172033]">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 border-t border-slate-100 pt-6">
          <h2 className="font-semibold">Guardians</h2>
          {student.guardians?.length ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {student.guardians.map((guardian) => (
                <div key={guardian.id} className="rounded-xl bg-slate-50 p-4">
                  <p className="font-medium">{guardian.fullName}</p>
                  <p className="mt-1 text-sm text-slate-500">{guardian.relationship} · {guardian.phone}</p>
                </div>
              ))}
            </div>
          ) : <p className="mt-2 text-sm text-slate-500">No guardians recorded.</p>}
        </div>
      </article>
    </div>
  );
}
