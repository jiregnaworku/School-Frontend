import { useEffect, useState } from "react";
import { payrollAPI, type PayrollPayslip } from "../../services/api";

const money = (amount: number | null | undefined) =>
  amount === null || amount === undefined
    ? "Not recorded"
    : `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)} ETB`;

export default function StaffPayslips() {
  const [payslips, setPayslips] = useState<PayrollPayslip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [printPeriod, setPrintPeriod] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    payrollAPI
      .getMyPayslips()
      .then((data) => {
        if (active) setPayslips(data);
      })
      .catch(() => {
        if (active) setError("Unable to load your payslips. Please try again later.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!printPeriod) return;
    const resetPrintTarget = () => setPrintPeriod(null);
    window.addEventListener("afterprint", resetPrintTarget);
    window.print();
    return () => window.removeEventListener("afterprint", resetPrintTarget);
  }, [printPeriod]);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-800 p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">My payroll</p>
        <h1 className="mt-2 text-2xl font-bold">Payslips</h1>
        <p className="mt-1 text-sm text-indigo-100">Only your own approved and paid payslips are shown here.</p>
      </header>
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {loading ? <div className="rounded-xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">Loading your payslips...</div> : payslips.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No approved payslips are available yet.</div> : (
        <div className="space-y-4">
          {payslips.map((slip) => (
            <article key={slip.period} data-payslip-print-target={printPeriod === slip.period ? "true" : undefined} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                <div><h2 className="font-semibold text-slate-900">{slip.period} payslip</h2><p className="text-sm text-slate-500">{slip.entry.employeeName} · {slip.entry.staffId}</p></div>
                <div className="flex items-center gap-2" data-payslip-print-hidden="true"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${slip.status === "Paid" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>{slip.status}</span><button type="button" onClick={() => setPrintPeriod(slip.period)} className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50">Print payslip</button></div>
                <span className={`hidden rounded-full px-3 py-1 text-xs font-semibold ${slip.status === "Paid" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`} data-payslip-print-status="true">{slip.status}</span>
              </div>
              <dl className="grid gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Basic salary", slip.entry.baseSalary],
                  ["Taxable allowances", slip.entry.taxableAllowances],
                  ["Non-taxable allowances", slip.entry.nonTaxableAllowances],
                  ["Overtime", slip.entry.overtimeAmount],
                  ["Bonus", slip.entry.bonusAmount],
                  ["Gross pay", slip.entry.grossPay],
                  ["Income tax", slip.entry.incomeTax],
                  ["Employee pension", slip.entry.employeePension],
                  ["Recurring deductions", slip.entry.recurringDeductions],
                  ["Absence deduction", slip.entry.absenceDeduction],
                  ["Salary advance", slip.entry.salaryAdvance],
                  ["Other deductions", slip.entry.otherDeductions],
                  ["Net pay", slip.entry.netPay],
                ].map(([label, value]) => <div key={String(label)} className="bg-white px-5 py-4"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 font-semibold text-slate-900">{money(value as number | null)}</dd></div>)}
              </dl>
              <p className="px-5 py-3 text-xs text-slate-500">Approved {slip.approvedAtUtc ? new Date(slip.approvedAtUtc).toLocaleDateString() : "date not recorded"}{slip.paidAtUtc ? ` · Paid ${new Date(slip.paidAtUtc).toLocaleDateString()}` : ""}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
