import { useEffect, useState } from "react";
import { dashboardAPI, type RegistrarDashboardData } from "../../../services/api";
import { useRegistrar } from "../../../components/layout/RegistrarContext";

function downloadCsv(data: RegistrarDashboardData) {
  const rows = [
    ["Grade", "Student count"],
    ...data.gradeDistribution.map((item) => [item.grade, String(item.count)]),
  ];
  const content = rows.map((row) => row.map((field) => `"${field.replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "schoolos-grade-distribution.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function RegistrarReports() {
  const { academicYear } = useRegistrar();
  const [data, setData] = useState<RegistrarDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError(null);
      dashboardAPI.getRegistrarDashboard({
        academicYear: academicYear || undefined,
        period: "year",
        page: 1,
        pageSize: 1,
      }).then((result) => { if (active) setData(result); })
        .catch((requestError: unknown) => {
          const apiError = requestError as { response?: { data?: { message?: string } } };
          if (active) setError(apiError.response?.data?.message || "Unable to load registrar report data.");
        })
        .finally(() => { if (active) setLoading(false); });
    });
    return () => { active = false; };
  }, [academicYear]);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#172033]">Registrar Reports</h1>
        <p className="mt-1 text-sm text-slate-500">Live summaries calculated from student records. No sample report data is used.</p>
      </header>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? <div className="h-40 animate-pulse rounded-2xl bg-white" /> : data && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Total students", data.totalStudents],
              ["New registrations this year", data.registrationTrend.reduce((sum, point) => sum + point.count, 0)],
              ["Pending registrations", data.pendingRegistrations],
              ["Unassigned students", data.unassignedStudents],
            ].map(([label, count]) => (
              <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-3 text-3xl font-bold">{count.toLocaleString()}</p>
              </article>
            ))}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold">Student distribution by grade</h2>
                <p className="mt-1 text-sm text-slate-500">Academic year: {academicYear || data.currentAcademicYear || "All years"}</p>
              </div>
              <button type="button" onClick={() => downloadCsv(data)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50">Export CSV</button>
            </div>
            {data.gradeDistribution.length ? (
              <div className="mt-4 divide-y divide-slate-100">
                {data.gradeDistribution.map((item) => (
                  <div key={item.grade} className="flex items-center justify-between py-3 text-sm">
                    <span>{item.grade}</span><span className="font-semibold">{item.count}</span>
                  </div>
                ))}
              </div>
            ) : <p className="mt-4 text-sm text-slate-500">No grade data recorded for this filter.</p>}
          </section>
        </>
      )}
    </div>
  );
}
