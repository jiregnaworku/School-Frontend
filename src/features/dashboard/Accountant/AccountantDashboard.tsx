import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dashboardAPI, studentPaymentsAPI } from "../../../services/api";
import { useAuth } from "../../../services/auth.guard";

type AccountantStats = {
  studentsCount: number;
  paidCount: number;
  partialCount: number;
  unpaidCount: number;
  totalCollected: number;
};

const initialStats: AccountantStats = {
  studentsCount: 0,
  paidCount: 0,
  partialCount: 0,
  unpaidCount: 0,
  totalCollected: 0,
};

function getErrorMessage(error: unknown) {
  const apiError = error as { response?: { data?: { message?: string } } };
  return apiError.response?.data?.message || "Unable to load accountant dashboard.";
}

export default function AccountantDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<AccountantStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([dashboardAPI.getStats(), studentPaymentsAPI.getAll()])
      .then(([data, payments]) => {
        if (active) {
          setStats({
            ...data,
            totalCollected: payments.reduce((total, payment) => total + payment.amount, 0),
          });
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const name = user?.firstName || "Accountant";
  const todayLabel = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());
  const metrics = [
    {
      label: "Total Collected",
      value: `${stats.totalCollected.toLocaleString()} ETB`,
      detail: "Recorded payments received",
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 1v8m0 0v1",
      tone: "bg-blue-50 text-blue-700",
    },
    {
      label: "Paid",
      value: stats.paidCount.toLocaleString(),
      detail: "Fully settled accounts",
      icon: "M5 13l4 4L19 7",
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Partial",
      value: stats.partialCount.toLocaleString(),
      detail: "Installments remaining",
      icon: "M12 8v4l3 3",
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Unpaid",
      value: stats.unpaidCount.toLocaleString(),
      detail: "Needs follow-up",
      icon: "M12 9v2m0 4h.01",
      tone: "bg-rose-50 text-rose-700",
    },
  ];
  const actions = [
    {
      title: "Fee Collection",
      description: "Record payments and automatically issue receipts.",
      path: "/accountant/fees",
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 1v8m0 0v1",
    },
    {
      title: "Payment History",
      description: "View recorded payments and receipts for all students.",
      path: "/accountant/payments",
      icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    },
    {
      title: "Reports",
      description: "Review financial summaries and payment trends.",
      path: "/accountant/reports",
      icon: "M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6",
    },
  ];

  return (
    <div className="space-y-6 text-[#172033]">
      {error && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              setReloadToken((token) => token + 1);
            }}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-sm font-medium text-slate-500">{todayLabel}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
            Welcome back, {name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Accountant Dashboard · Tuition and payment overview
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/accountant/fees")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <span aria-hidden="true">+</span> Record Payment
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{metric.label}</span>
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${metric.tone}`}>
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d={metric.icon} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
            <div className="mt-4 text-3xl font-bold text-[#172033]">
              {loading ? (
                <span className="inline-block h-9 w-20 animate-pulse rounded bg-slate-100" />
              ) : (
                metric.value
              )}
            </div>
            <p className="mt-1 text-xs text-slate-400">{metric.detail}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => (
          <button
            key={action.path}
            type="button"
            onClick={() => navigate(action.path)}
            className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-200 hover:shadow-md"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d={action.icon} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h2 className="mt-4 font-semibold text-[#172033]">{action.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{action.description}</p>
          </button>
        ))}
      </section>
    </div>
  );
}
