import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  studentIdCardsAPI,
  type PublicStudentVerification as PublicStudentVerificationData,
} from "../../services/api";

export default function StudentVerification() {
  const { token } = useParams<{ token: string }>();
  const [student, setStudent] = useState<PublicStudentVerificationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) return;

    studentIdCardsAPI.verifyPublicStudent(token)
      .then((result) => {
        if (active) setStudent(result);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (axios.isAxiosError(requestError) && requestError.response?.status === 404) setNotFound(true);
        else setError("Student verification is temporarily unavailable. Please try again later.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [token]);

  const schoolName = student?.school.name || student?.school.brandName || "SchoolOS";
  const isActive = student?.status === "Active Student";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-4 py-10">
      <section className="w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
        <header className="flex items-center gap-4 bg-[#0b2f61] px-6 py-5 text-white">
          {student?.school.logoUrl ? (
            <img src={student.school.logoUrl} alt={`${student.school.brandName} logo`} className="h-12 w-12 rounded-lg bg-white object-contain p-1" />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
              <svg viewBox="0 0 64 48" className="h-9 w-10" fill="currentColor" aria-hidden="true">
                <path d="M4 13 32 2l28 11-28 12L4 13Z" />
                <path d="M12 18v12c11 9 29 9 40 0V18L32 27 12 18Z" />
                <path d="M59 15v20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{student?.school.brandName || "SchoolOS"}</p>
            <p className="truncate text-sm text-blue-100">{schoolName}</p>
          </div>
        </header>

        <div className="p-6 sm:p-8">
          {!token || notFound ? (
            <div role="status" className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" /><path d="M12 7v5m0 4h.01" />
                </svg>
              </div>
              <h1 className="mt-4 text-xl font-bold text-slate-900">Card not verified</h1>
              <p className="mt-2 text-sm text-slate-600">This verification link is invalid or has been revoked. Contact the school for help.</p>
            </div>
          ) : loading ? (
            <div className="space-y-4" aria-label="Loading student verification">
              <div className="h-5 w-40 animate-pulse rounded bg-slate-100" />
              <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
          ) : student ? (
            <>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500">Student ID verification</p>
                  <h1 className="mt-1 text-xl font-bold text-slate-900">School record found</h1>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${isActive ? "bg-green-50 text-green-700" : student.status === "No Longer Enrolled" ? "bg-slate-100 text-slate-700" : "bg-amber-50 text-amber-800"}`}>
                  <span className={`h-2 w-2 rounded-full ${isActive ? "bg-green-500" : student.status === "No Longer Enrolled" ? "bg-slate-500" : "bg-amber-500"}`} />
                  {student.status}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                {student.photoUrl ? (
                  <img src={student.photoUrl} alt={`${student.fullName} student photo`} className="h-24 w-24 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-blue-100 text-2xl font-bold text-[#173b65]">
                    {student.fullName.charAt(0).toUpperCase()}
                  </div>
                )}
                <dl className="min-w-0 space-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Student name</dt>
                    <dd className="truncate font-semibold text-slate-900">{student.fullName}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    <div><dt className="text-xs text-slate-500">Student ID</dt><dd className="font-medium text-slate-800">{student.studentId}</dd></div>
                    <div><dt className="text-xs text-slate-500">Grade / section</dt><dd className="font-medium text-slate-800">{student.grade || "Not recorded"}{student.section ? ` / ${student.section}` : ""}</dd></div>
                  </div>
                </dl>
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
                <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="m5 12 4 4L19 6" />
                </svg>
                <p>This page confirms only the student information approved for public verification. It does not show residential addresses, guardian contacts, or academic records.</p>
              </div>
            </>
          ) : null}
        </div>

        <footer className="border-t border-slate-100 px-6 py-4 text-center text-xs text-slate-500">
          {student?.school.address && <span>{student.school.address}</span>}
          {student?.school.address && student.school.phone && <span> · </span>}
          {student?.school.phone && <span>{student.school.phone}</span>}
          {!student?.school.address && !student?.school.phone && <span>Official student verification</span>}
        </footer>
      </section>
    </main>
  );
}
