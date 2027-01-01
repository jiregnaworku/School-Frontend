import { useState } from "react";
import {
  payrollAPI,
  type PayrollMonthlyReport,
  type PayrollPensionReport,
  type PayrollRun,
  type PayrollTaxReport,
} from "../../../services/api";

const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const money = (amount: number | null | undefined) =>
  amount === null || amount === undefined
    ? "Not recorded"
    : `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)} ETB`;

const getErrorMessage = (error: unknown, fallback: string) => {
  const apiError = error as { response?: { data?: { message?: string } } };
  return apiError.response?.data?.message || fallback;
};

export default function AccountantReports() {
  const [period, setPeriod] = useState(currentMonth);
  const [run, setRun] = useState<PayrollRun | null>(null);
  const [monthly, setMonthly] = useState<PayrollMonthlyReport | null>(null);
  const [tax, setTax] = useState<PayrollTaxReport | null>(null);
  const [pension, setPension] = useState<PayrollPensionReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadReports = async () => {
    try {
      setLoading(true);
      setError(null);
      setNotice(null);
      setRun(null);
      setMonthly(null);
      setTax(null);
      setPension(null);
      const selectedRun = await payrollAPI.getRun(period);
      const [monthlyReport, taxReport, pensionReport] = await Promise.all([
        payrollAPI.getMonthlyReport(selectedRun.id),
        payrollAPI.getTaxReport(selectedRun.id),
        payrollAPI.getPensionReport(selectedRun.id),
      ]);
      setRun(selectedRun);
      setMonthly(monthlyReport);
      setTax(taxReport);
      setPension(pensionReport);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, `Unable to load payroll reports for ${period}.`));
    } finally {
      setLoading(false);
    }
  };

  const exportBankTransferList = async () => {
    if (!run) return;
    try {
      setExporting(true);
      setError(null);
      const workbook = await payrollAPI.downloadBankTransferList(run.id);
      const objectUrl = URL.createObjectURL(workbook);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `payroll-bank-transfers-${run.period}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setNotice("Excel bank transfer list downloaded. No payment was initiated.");
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to export the bank transfer list. Ensure the payroll is approved or paid and the encryption key is configured."));
    } finally {
      setExporting(false);
    }
  };

  const reportsReady = !!(monthly && tax && pension);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-indigo-700 to-indigo-900 p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">Payroll reporting</p>
        <h1 className="mt-2 text-2xl font-bold">Payroll Reports</h1>
        <p className="mt-1 text-sm text-indigo-100">Review monthly totals, income tax, pension contributions, and export an approved bank transfer list.</p>
      </header>

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

      <section className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div><h2 className="font-semibold text-slate-900">Select a payroll period</h2><p className="mt-1 text-sm text-slate-500">Reports use the saved run and its rate snapshots.</p></div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-medium text-slate-700">Period<input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2" /></label>
          <button type="button" onClick={() => void loadReports()} disabled={loading} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{loading ? "Loading..." : "Load reports"}</button>
          {run && <button type="button" onClick={() => void exportBankTransferList()} disabled={exporting || (run.status !== "Approved" && run.status !== "Paid")} className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50">{exporting ? "Preparing..." : "Download bank transfer Excel"}</button>}
        </div>
      </section>

      {run && reportsReady && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Staff", String(monthly.employeeCount)],
              ["Gross pay", money(monthly.totalGrossPay)],
              ["Income tax", money(monthly.totalIncomeTax)],
              ["Net payroll", money(monthly.totalNetPay)],
            ].map(([label, value]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 text-xl font-bold text-slate-900">{value}</p></article>)}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-semibold text-slate-900">Monthly summary · {monthly.period}</h2><p className="text-sm text-slate-500">Status: {monthly.status}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Tax effective {monthly.taxSettingsEffectiveAtUtc?.slice(0, 10) ?? "Not recorded"}</span></div>
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[["Base salary", monthly.totalBaseSalary], ["Gross pay", monthly.totalGrossPay], ["Income tax", monthly.totalIncomeTax], ["Employee pension", monthly.totalEmployeePension], ["Employer pension", monthly.totalEmployerPension], ["Other deductions", monthly.totalDeductions], ["Net pay", monthly.totalNetPay]].map(([label, amount]) => <div key={String(label)} className="rounded-xl bg-slate-50 p-4"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 font-bold text-slate-900">{money(amount as number | null)}</dd></div>)}
            </dl>
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">Income-tax report</h2><p className="text-sm text-slate-500">Effective {tax.taxSettingsEffectiveAtUtc?.slice(0, 10) ?? "Not recorded"} · total {money(tax.totalIncomeTax)}</p></div>
              <div className="max-h-96 overflow-auto"><table className="w-full min-w-[500px] text-sm"><thead className="bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Staff</th><th className="px-4 py-3 text-right">Taxable income</th><th className="px-4 py-3 text-right">Income tax</th></tr></thead><tbody className="divide-y divide-slate-100">{tax.entries.map((entry) => <tr key={entry.staffId}><td className="px-4 py-3"><p className="font-medium text-slate-800">{entry.employeeName}</p><p className="text-xs text-slate-500">{entry.staffId}</p></td><td className="px-4 py-3 text-right">{money(entry.taxableIncome)}</td><td className="px-4 py-3 text-right">{money(entry.incomeTax)}</td></tr>)}</tbody></table></div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">Pension report</h2><p className="text-sm text-slate-500">Effective {pension.pensionSettingsEffectiveAtUtc?.slice(0, 10) ?? "Not recorded"} · employee {pension.employeeRatePercent ?? "not recorded"}% · employer {pension.employerRatePercent ?? "not recorded"}%</p></div>
              <div className="max-h-96 overflow-auto"><table className="w-full min-w-[600px] text-sm"><thead className="bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Staff</th><th className="px-4 py-3">Eligible</th><th className="px-4 py-3 text-right">Employee</th><th className="px-4 py-3 text-right">Employer</th></tr></thead><tbody className="divide-y divide-slate-100">{pension.entries.map((entry) => <tr key={entry.staffId}><td className="px-4 py-3"><p className="font-medium text-slate-800">{entry.employeeName}</p><p className="text-xs text-slate-500">{entry.staffId}</p></td><td className="px-4 py-3">{entry.isPensionEligible === null ? "Not recorded" : entry.isPensionEligible ? "Yes" : "No"}</td><td className="px-4 py-3 text-right">{money(entry.employeePension)}</td><td className="px-4 py-3 text-right">{money(entry.employerPension)}</td></tr>)}</tbody></table></div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
