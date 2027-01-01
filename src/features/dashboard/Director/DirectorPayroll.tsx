import { useCallback, useEffect, useState } from "react";
import {
  payrollAPI,
  type PayrollRun,
  type PayrollRunSummary,
} from "../../../services/api";

const formatMoney = (amount: number | null | undefined) =>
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

export default function DirectorPayroll() {
  const [runs, setRuns] = useState<PayrollRunSummary[]>([]);
  const [selectedRun, setSelectedRun] = useState<PayrollRun | null>(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadRuns = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setRuns(await payrollAPI.getDirectorRuns());
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to load payroll runs."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRuns();
  }, [loadRuns]);

  const selectRun = async (runId: number) => {
    try {
      setError(null);
      const run = await payrollAPI.getDirectorRun(runId);
      setSelectedRun(run);
      setComment(run.returnComment ?? "");
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to load the selected payroll run."));
    }
  };

  const handleApprove = async () => {
    if (!selectedRun) return;
    try {
      setSaving(true);
      setError(null);
      setNotice(null);
      const updated = await payrollAPI.approveRun(selectedRun.id);
      setSelectedRun(updated);
      setNotice(`${updated.period} payroll approved and locked.`);
      await loadRuns();
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to approve this payroll run."));
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRun || !comment.trim()) {
      setError("Enter a comment before returning the draft.");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      setNotice(null);
      const updated = await payrollAPI.returnRun(selectedRun.id, comment.trim());
      setSelectedRun(updated);
      setNotice(`${updated.period} draft returned to the Accountant.`);
      await loadRuns();
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to return this payroll run."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-800 p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">Payroll governance</p>
        <h1 className="mt-2 text-2xl font-bold">Payroll Review</h1>
        <p className="mt-1 text-sm text-indigo-100">Review the saved calculations, return drafts with comments, or approve and lock a run.</p>
      </header>

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div><h2 className="font-semibold text-slate-900">Monthly runs</h2><p className="text-sm text-slate-500">Select a run to review the full employee-level calculations.</p></div>
          <button type="button" onClick={() => void loadRuns()} disabled={loading} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">{loading ? "Refreshing..." : "Refresh"}</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Period</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Created</th><th className="px-5 py-3 text-right">Net payroll</th><th className="px-5 py-3">Review</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {runs.map((run) => <tr key={run.id} className={selectedRun?.id === run.id ? "bg-indigo-50" : "hover:bg-slate-50"}><td className="px-5 py-3 font-semibold text-slate-800">{run.period}</td><td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${run.status === "Paid" ? "bg-emerald-100 text-emerald-700" : run.status === "Approved" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-800"}`}>{run.status}</span></td><td className="px-5 py-3 text-slate-600">{new Date(run.createdAtUtc).toLocaleDateString()}</td><td className="px-5 py-3 text-right font-medium">{formatMoney(run.totalNetPay)}</td><td className="px-5 py-3"><button type="button" onClick={() => void selectRun(run.id)} className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50">Review details</button></td></tr>)}
              {!loading && runs.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">No payroll runs have been created.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {selectedRun && (
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="text-xl font-bold text-slate-900">{selectedRun.period} payroll</h2><p className="mt-1 text-sm text-slate-500">Tax settings effective {selectedRun.taxSettingsEffectiveAtUtc?.slice(0, 10) ?? "Not recorded"} · pension settings effective {selectedRun.pensionSettingsEffectiveAtUtc?.slice(0, 10) ?? "Not recorded"}</p>{selectedRun.returnComment && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">Previous review comment: {selectedRun.returnComment}</p>}</div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">{selectedRun.status}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[["Gross pay", selectedRun.totalGrossPay], ["Income tax", selectedRun.totalIncomeTax], ["Employer pension", selectedRun.totalEmployerPension], ["Net pay", selectedRun.totalNetPay]].map(([label, amount]) => <article key={String(label)} className="rounded-xl border border-slate-200 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 text-lg font-bold text-slate-900">{formatMoney(amount as number | null)}</p></article>)}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[1050px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-3 py-3">Staff member</th><th className="px-3 py-3 text-right">Basic</th><th className="px-3 py-3 text-right">Gross</th><th className="px-3 py-3 text-right">Tax</th><th className="px-3 py-3 text-right">Employee pension</th><th className="px-3 py-3 text-right">Employer pension</th><th className="px-3 py-3 text-right">Deductions</th><th className="px-3 py-3 text-right">Net pay</th></tr></thead>
              <tbody className="divide-y divide-slate-100">{selectedRun.entries.map((entry) => <tr key={entry.id}><td className="px-3 py-3"><p className="font-medium text-slate-800">{entry.employeeName}</p><p className="text-xs text-slate-500">{entry.staffId} · <span className="capitalize">{entry.role}</span></p></td><td className="px-3 py-3 text-right">{formatMoney(entry.baseSalary)}</td><td className="px-3 py-3 text-right">{formatMoney(entry.grossPay)}</td><td className="px-3 py-3 text-right">{formatMoney(entry.incomeTax)}</td><td className="px-3 py-3 text-right">{formatMoney(entry.employeePension)}</td><td className="px-3 py-3 text-right">{formatMoney(entry.employerPension)}</td><td className="px-3 py-3 text-right">{formatMoney(entry.deductionsAmount)}</td><td className="px-3 py-3 text-right font-bold">{formatMoney(entry.netPay)}</td></tr>)}</tbody>
            </table>
          </div>

          {selectedRun.status === "Draft" && (
            <div className="grid gap-4 border-t border-slate-100 pt-4 lg:grid-cols-2">
              <form onSubmit={handleReturn} className="space-y-2">
                <label htmlFor="payroll-return-comment" className="text-sm font-semibold text-slate-700">Return to Accountant with comment</label>
                <textarea id="payroll-return-comment" required maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} rows={3} className="block w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Explain what needs review..." />
                <button type="submit" disabled={saving} className="rounded-lg border border-amber-300 px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50">{saving ? "Saving..." : "Return draft"}</button>
              </form>
              <div className="flex flex-col justify-end gap-2 rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-600">Approval locks this run. The Accountant can record external payment after approval.</p>
                <button type="button" onClick={() => void handleApprove()} disabled={saving || selectedRun.entries.length === 0} className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">{saving ? "Processing..." : "Approve and lock payroll"}</button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
