import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { dashboardAPI, type RegistrarDashboardData } from "../../../services/api";
import { useAuth } from "../../../services/auth.guard";
import { useRegistrar } from "../../../components/layout/RegistrarContext";

type Period = "month" | "term" | "year";

const chartColors = ["#2563EB", "#16A34A", "#F59E0B", "#7C3AED", "#DC2626", "#0891B2"];

function errorMessage(error: unknown) {
  const apiError = error as { response?: { data?: { message?: string } } };
  return apiError.response?.data?.message || "Unable to load registrar dashboard.";
}

function RegistrationTrendChart({ data }: { data: RegistrarDashboardData["registrationTrend"] }) {
  const width = 720;
  const height = 220;
  const padding = { top: 16, right: 12, bottom: 30, left: 28 };
  const maxValue = Math.max(1, ...data.map((point) => point.count));
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const points = data.map((point, index) => {
    const x = padding.left + (data.length < 2 ? innerWidth / 2 : (index / (data.length - 1)) * innerWidth);
    const y = padding.top + innerHeight - (point.count / maxValue) * innerHeight;
    return { ...point, x, y };
  });
  const labelStep = Math.max(1, Math.ceil(data.length / 8));

  return (
    <div>
      <div className="h-56 w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full" role="img" aria-label="Student registrations over time">
          {[0, 1, 2, 3].map((line) => {
            const y = padding.top + (innerHeight / 3) * line;
            return <line key={line} x1={padding.left} x2={width - padding.right} y1={y} y2={y} stroke="#E2E8F0" strokeDasharray="4 5" />;
          })}
          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#2563EB"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points.map((point) => `${point.x},${point.y}`).join(" ")}
            />
          )}
          {points.map((point) => (
            <circle key={point.label} cx={point.x} cy={point.y} r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2">
              <title>{point.label}: {point.count} registration(s)</title>
            </circle>
          ))}
          {points.filter((_, index) => index % labelStep === 0 || index === points.length - 1).map((point) => (
            <text key={`label-${point.label}`} x={point.x} y={height - 7} textAnchor="middle" fill="#64748B" fontSize="11">
              {point.label}
            </text>
          ))}
        </svg>
      </div>
      {data.every((point) => point.count === 0) && (
        <p className="mt-2 text-center text-sm text-slate-500">No registrations in this period.</p>
      )}
    </div>
  );
}

function GradeDistribution({ data }: { data: RegistrarDashboardData["gradeDistribution"] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let dashOffset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label="Student distribution by grade">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="16" />
          {total > 0 && data.map((item, index) => {
            const segment = (item.count / total) * circumference;
            const offset = dashOffset;
            dashOffset += segment;
            return (
              <circle
                key={item.grade}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={chartColors[index % chartColors.length]}
                strokeWidth="16"
                strokeDasharray={`${segment} ${circumference - segment}`}
                strokeDashoffset={-offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-[#172033]">{total}</span>
          <span className="text-xs text-slate-500">Students</span>
        </div>
      </div>
      <div className="grid w-full grid-cols-2 gap-x-4 gap-y-3">
        {data.length === 0 ? (
          <p className="col-span-2 text-sm text-slate-500">No grade data available.</p>
        ) : data.map((item, index) => (
          <div key={item.grade} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} />
              <span className="truncate">{item.grade}</span>
            </span>
            <span className="font-semibold text-[#172033]">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RegistrarDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { academicYear, setAcademicYears } = useRegistrar();
  const [period, setPeriod] = useState<Period>("month");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<RegistrarDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError(null);
      return dashboardAPI.getRegistrarDashboard({
        academicYear: academicYear || undefined,
        period,
        search: debouncedSearch || undefined,
        page,
        pageSize: 8,
      }).then((result) => {
        if (!active) return;
        setData(result);
        setPage(result.page);
        setAcademicYears(result.academicYears);
      }).catch((requestError: unknown) => {
        if (active) setError(errorMessage(requestError));
      }).finally(() => {
        if (active) setLoading(false);
      });
    });
    return () => { active = false; };
  }, [academicYear, period, debouncedSearch, page, reloadToken, setAcademicYears]);

  const stats = useMemo(() => [
    { label: "Total Students", value: data?.totalStudents, icon: "M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m16 0v-2a4 4 0 00-3-3.87M10 3.13a4 4 0 010 7.75M10 7a4 4 0 11-8 0 4 4 0 018 0z", tone: "bg-blue-50 text-blue-700" },
    { label: "New Admissions", value: data?.newAdmissions, icon: "M12 5v14m-7-7h14", tone: "bg-emerald-50 text-emerald-700" },
    { label: "Pending Registrations", value: data?.pendingRegistrations, icon: "M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z", tone: "bg-amber-50 text-amber-700" },
    { label: "Classes & Sections", value: data?.classSectionCount, icon: "M4 4h16v16H4zM9 4v16m6-16v16M4 9h16m-16 6h16", tone: "bg-violet-50 text-violet-700" },
  ], [data]);

  const periodLabel = period === "term" ? "This Term · rolling 12 weeks" : period === "year" ? "This Year" : "This Month";
  const todayLabel = new Intl.DateTimeFormat(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(new Date());
  const name = user?.firstName || "Registrar";

  return (
    <div className="space-y-6 text-[#172033]">
      {error && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setReloadToken((token) => token + 1)} className="font-semibold underline">Retry</button>
        </div>
      )}

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-sm font-medium text-slate-500">{todayLabel}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">Welcome back, {name}</h1>
          <p className="mt-1 text-sm text-slate-500">Registrar Dashboard · Current academic year: {data?.currentAcademicYear || "Not recorded"} · Filter: {academicYear || "All years"}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/registrar/students?register=1")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <span aria-hidden="true">+</span> Register Student
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{stat.label}</span>
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}>
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d={stat.icon} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
            <div className="mt-4 text-3xl font-bold text-[#172033]">
              {loading && !data ? <span className="inline-block h-9 w-20 animate-pulse rounded bg-slate-100" /> : (stat.value ?? 0).toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-slate-400">{stat.label === "Classes & Sections" ? "Distinct populated grade-section groups; no separate class catalog exists" : "Filtered by selected academic year"}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-3">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-base font-semibold">Student Registration Trend</h2>
              <p className="mt-1 text-sm text-slate-500">Registrations recorded by date · {periodLabel}</p>
            </div>
            <select
              value={period}
              onChange={(event) => {
                setPeriod(event.target.value as Period);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Registration trend period"
            >
              <option value="month">This Month</option>
              <option value="term">This Term (rolling 12 weeks)</option>
              <option value="year">This Year</option>
            </select>
          </div>
          {loading && !data ? (
            <div className="mt-5 h-56 animate-pulse rounded-xl bg-slate-50" />
          ) : data ? (
            <div className="mt-3"><RegistrationTrendChart data={data.registrationTrend} /></div>
          ) : null}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div>
            <h2 className="text-base font-semibold">Student Distribution by Grade</h2>
            <p className="mt-1 text-sm text-slate-500">Based on recorded student grade values</p>
          </div>
          {loading && !data ? (
            <div className="mt-5 h-36 animate-pulse rounded-xl bg-slate-50" />
          ) : data ? (
            <div className="mt-5"><GradeDistribution data={data.gradeDistribution} /></div>
          ) : null}
        </article>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Quick Actions</h2>
            <p className="mt-1 text-sm text-slate-500">Common registrar workflows</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["Register Student", "/registrar/students?register=1", "Add a new student", "M12 5v14m-7-7h14"],
            ["Assign to Class", "/registrar/class-assignment", "Set grade and section", "M4 4h16v16H4zM9 4v16m6-16v16M4 9h16"],
            ["Bulk Import", "/registrar/students?bulkImport=1", "Import a CSV roster", "M12 16V4m0 0L8 8m4-4l4 4M4 16v4h16v-4"],
            ["Generate ID Cards", "/registrar/id-cards", "Print student cards", "M3 5h18v14H3zM7 9h4m-4 4h4m4-4h3m-3 4h3"],
            ["Promote / Transfer", "/registrar/promotions", "Update academic placement", "M7 7h12m0 0l-4-4m4 4l-4 4M17 17H5m0 0l4 4m-4-4l4-4"],
            ["View Reports", "/registrar/reports", "Review and export summaries", "M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6"],
          ].map(([label, to, description, icon]) => (
            <Link key={to} to={to} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]" aria-hidden="true">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d={icon} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="mt-3 block text-sm font-semibold text-[#172033]">{label}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">{description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold">Recent Registrations</h2>
            <p className="mt-1 text-sm text-slate-500">{data?.recentRegistrationCount ?? 0} matching records</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="recent-student-search">Search registrations</label>
            <input id="recent-student-search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search name, ID, grade..." className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64" />
            <Link to="/registrar/students" className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">View all</Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Student</th>
                <th className="px-5 py-3 font-semibold">Grade / Section</th>
                <th className="px-5 py-3 font-semibold">Registration date</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">Loading registrations…</td></tr>
              ) : !data?.recentRegistrations.length ? (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">No registrations found for this filter.</td></tr>
              ) : data.recentRegistrations.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {student.photoUrl ? (
                        <img src={student.photoUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">{student.fullName.charAt(0).toUpperCase()}</span>
                      )}
                      <div>
                        <div className="font-medium text-[#172033]">{student.fullName}</div>
                        <div className="text-xs text-slate-500">{student.studentId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{student.grade || "Unassigned"}{student.section ? ` · ${student.section}` : ""}</td>
                  <td className="px-5 py-3 text-slate-600">{new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" }).format(new Date(student.registeredAt))}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${student.status.toLowerCase() === "enrolled" || student.status.toLowerCase() === "active" ? "bg-green-50 text-green-700" : student.status.toLowerCase() === "pending" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link to={`/registrar/students/${student.id}`} className="font-medium text-blue-700 hover:text-blue-900">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Page {data?.page ?? 1} of {Math.max(1, data?.totalPages ?? 1)}</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1 || loading} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
            <button type="button" onClick={() => setPage((current) => current + 1)} disabled={loading || page >= (data?.totalPages ?? 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>

      {data && data.unassignedStudents > 0 && (
        <button type="button" onClick={() => navigate("/registrar/class-assignment")} className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm text-amber-900 hover:bg-amber-100">
          <strong>{data.unassignedStudents}</strong> student(s) have no grade or section assigned. Review class assignments.
        </button>
      )}
    </div>
  );
}
