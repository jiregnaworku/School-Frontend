import { useEffect, useMemo, useState } from "react";
import {
  payrollAPI,
  type PayrollEmployee,
  type PayrollRun,
  type PayrollSettings,
  type PayrollTaxBracket,
} from "../../../services/api";

type TaxBracketDraft = {
  lowerBound: string;
  upperBound: string;
  ratePercent: string;
};

type DeductionDraft = {
  name: string;
  amount: string;
};

type SalaryDraft = {
  monthlySalary: string;
  taxableAllowance: string;
  nonTaxableAllowance: string;
  recurringDeductionsRecorded: boolean;
  recurringDeductions: DeductionDraft[];
  isPensionEligible: boolean;
  isActive: boolean;
  bankName: string;
  bankAccountNumber: string;
  clearBankAccountNumber: boolean;
};

type EntryDraft = {
  overtimeAmount: string;
  bonusAmount: string;
  absenceDeduction: string;
  salaryAdvance: string;
  otherDeductions: string;
};

const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const today = () => `${currentMonth()}-01`;

const formatMoney = (amount: number | null | undefined) =>
  amount === null || amount === undefined
    ? "Not recorded"
    : `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)} ETB`;

const getErrorMessage = (error: unknown, fallback: string) => {
  const apiError = error as {
    response?: { data?: { message?: string } };
  };
  return apiError.response?.data?.message || fallback;
};

const makeEntryDrafts = (run: PayrollRun): Record<number, EntryDraft> =>
  Object.fromEntries(
    run.entries.map((entry) => [
      entry.id,
      {
        overtimeAmount: String(entry.overtimeAmount),
        bonusAmount: String(entry.bonusAmount ?? 0),
        absenceDeduction: String(entry.absenceDeduction ?? 0),
        salaryAdvance: String(entry.salaryAdvance ?? 0),
        otherDeductions: String(entry.otherDeductions ?? 0),
      },
    ])
  );

const toTaxDrafts = (brackets: PayrollTaxBracket[]): TaxBracketDraft[] =>
  brackets.map((bracket) => ({
    lowerBound: String(bracket.lowerBound),
    upperBound: bracket.upperBound === null ? "" : String(bracket.upperBound),
    ratePercent: String(bracket.ratePercent),
  }));

const makeSalaryDraft = (employee: PayrollEmployee): SalaryDraft => ({
  monthlySalary: employee.monthlySalary === null ? "" : String(employee.monthlySalary),
  taxableAllowance: employee.taxableAllowance === null ? "" : String(employee.taxableAllowance),
  nonTaxableAllowance: employee.nonTaxableAllowance === null ? "" : String(employee.nonTaxableAllowance),
  recurringDeductionsRecorded: employee.recurringDeductionsRecorded ?? false,
  recurringDeductions: employee.recurringDeductions?.map((deduction) => ({
    name: deduction.name,
    amount: String(deduction.amount),
  })) ?? [],
  isPensionEligible: employee.isPensionEligible ?? false,
  isActive: employee.isActive,
  bankName: employee.bankName ?? "",
  bankAccountNumber: "",
  clearBankAccountNumber: false,
});

export default function Payroll() {
  const [employees, setEmployees] = useState<PayrollEmployee[]>([]);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState<PayrollEmployee | null>(null);
  const [salaryDraft, setSalaryDraft] = useState<SalaryDraft | null>(null);
  const [savingSalary, setSavingSalary] = useState(false);
  const [period, setPeriod] = useState(currentMonth);
  const [run, setRun] = useState<PayrollRun | null>(null);
  const [runLoading, setRunLoading] = useState(true);
  const [entryDrafts, setEntryDrafts] = useState<Record<number, EntryDraft>>({});
  const [savingEntryId, setSavingEntryId] = useState<number | null>(null);
  const [generating, setGenerating] = useState(false);
  const [settings, setSettings] = useState<PayrollSettings | null>(null);
  const [taxDate, setTaxDate] = useState(today);
  const [taxDrafts, setTaxDrafts] = useState<TaxBracketDraft[]>([
    { lowerBound: "0", upperBound: "", ratePercent: "" },
  ]);
  const [pensionDate, setPensionDate] = useState(today);
  const [employeeRate, setEmployeeRate] = useState("");
  const [employerRate, setEmployerRate] = useState("");
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [savingTax, setSavingTax] = useState(false);
  const [savingPension, setSavingPension] = useState(false);
  const [paidAt, setPaidAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [bankReference, setBankReference] = useState("");
  const [markingPaid, setMarkingPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    payrollAPI
      .getEmployees()
      .then((data) => {
        if (active) setEmployees(data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, "Unable to load payroll staff."));
      })
      .finally(() => {
        if (active) setEmployeesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setSettingsLoading(true);
    payrollAPI
      .getSettings()
      .then((data) => {
        if (!active) return;
        setSettings(data);
        const latestTax = data.taxBracketSets[0];
        if (latestTax) {
          setTaxDate(latestTax.effectiveAtUtc.slice(0, 10));
          setTaxDrafts(toTaxDrafts(latestTax.brackets));
        }
        const latestPension = data.pensionRates[0];
        if (latestPension) {
          setPensionDate(latestPension.effectiveAtUtc.slice(0, 10));
          setEmployeeRate(String(latestPension.employeeRatePercent));
          setEmployerRate(String(latestPension.employerRatePercent));
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, "Unable to load payroll settings."));
      })
      .finally(() => {
        if (active) setSettingsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setRun(null);
    setEntryDrafts({});
    setRunLoading(true);
    setError(null);
    payrollAPI
      .getRun(period)
      .then((data) => {
        if (!active) return;
        setRun(data);
        setEntryDrafts(makeEntryDrafts(data));
      })
      .catch((requestError: unknown) => {
        const apiError = requestError as { response?: { status?: number; data?: { message?: string } } };
        if (!active) return;
        if (apiError.response?.status !== 404) {
          setError(getErrorMessage(requestError, "Unable to load the selected payroll run."));
        }
      })
      .finally(() => {
        if (active) setRunLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period]);

  const activeEmployees = useMemo(
    () => employees.filter((employee) => employee.isActive),
    [employees]
  );
  const missingProfiles = useMemo(
    () =>
      activeEmployees.filter(
        (employee) =>
          employee.monthlySalary === null ||
          employee.taxableAllowance === null ||
          employee.nonTaxableAllowance === null ||
          employee.recurringDeductionsRecorded === null ||
          employee.isPensionEligible === null
      ),
    [activeEmployees]
  );

  const openSalaryEditor = (employee: PayrollEmployee) => {
    setSelectedEmployee(employee);
    setSalaryDraft(makeSalaryDraft(employee));
  };

  const saveSalary = async () => {
    if (!selectedEmployee || !salaryDraft) return;
    const monthlySalary = Number(salaryDraft.monthlySalary);
    const taxableAllowance = Number(salaryDraft.taxableAllowance);
    const nonTaxableAllowance = Number(salaryDraft.nonTaxableAllowance);
    if (
      !Number.isFinite(monthlySalary) || monthlySalary <= 0 ||
      !Number.isFinite(taxableAllowance) || taxableAllowance < 0 ||
      !Number.isFinite(nonTaxableAllowance) || nonTaxableAllowance < 0
    ) {
      setError("Enter a positive basic salary and valid non-negative allowance amounts.");
      return;
    }

    const deductions = salaryDraft.recurringDeductions
      .filter((deduction) => deduction.name.trim() || deduction.amount.trim())
      .map((deduction) => ({ name: deduction.name.trim(), amount: Number(deduction.amount) }));
    if (deductions.some((deduction) => !deduction.name || !Number.isFinite(deduction.amount) || deduction.amount <= 0)) {
      setError("Each recurring deduction needs a name and a positive amount.");
      return;
    }

    try {
      setSavingSalary(true);
      setError(null);
      setNotice(null);
      const updatedEmployee = await payrollAPI.setSalary(selectedEmployee.staffId, {
        monthlySalary,
        taxableAllowance,
        nonTaxableAllowance,
        recurringDeductionsRecorded: salaryDraft.recurringDeductionsRecorded,
        recurringDeductions: deductions,
        isPensionEligible: salaryDraft.isPensionEligible,
        isActive: salaryDraft.isActive,
        bankName: salaryDraft.bankName.trim() || null,
        bankAccountNumber: salaryDraft.bankAccountNumber.trim() || undefined,
        clearBankAccountNumber: salaryDraft.clearBankAccountNumber,
      });
      setEmployees((current) =>
        current.map((employee) =>
          employee.staffId === updatedEmployee.staffId ? updatedEmployee : employee
        )
      );
      setSelectedEmployee(null);
      setSalaryDraft(null);
      setNotice(`Salary profile saved for ${updatedEmployee.fullName}.`);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to save this salary profile."));
    } finally {
      setSavingSalary(false);
    }
  };

  const saveTaxSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const brackets = taxDrafts.map((bracket) => ({
      lowerBound: Number(bracket.lowerBound),
      upperBound: bracket.upperBound.trim() ? Number(bracket.upperBound) : null,
      ratePercent: Number(bracket.ratePercent),
    }));
    if (
      !taxDate ||
      taxDrafts.some((bracket) => !bracket.lowerBound.trim() || !bracket.ratePercent.trim()) ||
      brackets.some((bracket) =>
        !Number.isFinite(bracket.lowerBound) ||
        !Number.isFinite(bracket.ratePercent) ||
        (bracket.upperBound !== null && !Number.isFinite(bracket.upperBound))
      )
    ) {
      setError("Enter an effective date and valid values for every tax bracket.");
      return;
    }
    try {
      setSavingTax(true);
      setError(null);
      setNotice(null);
      const updated = await payrollAPI.setTaxBrackets({
        effectiveAtUtc: `${taxDate}T00:00:00Z`,
        brackets,
      });
      setSettings(updated);
      setNotice("Effective-dated tax brackets saved.");
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to save tax brackets."));
    } finally {
      setSavingTax(false);
    }
  };

  const savePensionSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const employeeRatePercent = Number(employeeRate);
    const employerRatePercent = Number(employerRate);
    if (
      !pensionDate ||
      !Number.isFinite(employeeRatePercent) ||
      !Number.isFinite(employerRatePercent) ||
      employeeRatePercent < 0 || employeeRatePercent > 100 ||
      employerRatePercent < 0 || employerRatePercent > 100
    ) {
      setError("Enter an effective date and pension rates between 0 and 100.");
      return;
    }
    try {
      setSavingPension(true);
      setError(null);
      setNotice(null);
      const updated = await payrollAPI.setPensionRate({
        effectiveAtUtc: `${pensionDate}T00:00:00Z`,
        employeeRatePercent,
        employerRatePercent,
      });
      setSettings(updated);
      setNotice("Effective-dated pension rates saved.");
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to save pension rates."));
    } finally {
      setSavingPension(false);
    }
  };

  const generateRun = async () => {
    try {
      setGenerating(true);
      setError(null);
      setNotice(null);
      const createdRun = await payrollAPI.createRun(period);
      setRun(createdRun);
      setEntryDrafts(makeEntryDrafts(createdRun));
      setNotice(`Draft payroll created for ${period}.`);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to generate this payroll run."));
    } finally {
      setGenerating(false);
    }
  };

  const saveEntry = async (entryId: number) => {
    if (!run) return;
    const draft = entryDrafts[entryId];
    if (!draft) return;
    const values = {
      overtimeAmount: Number(draft.overtimeAmount),
      bonusAmount: Number(draft.bonusAmount),
      absenceDeduction: Number(draft.absenceDeduction),
      salaryAdvance: Number(draft.salaryAdvance),
      otherDeductions: Number(draft.otherDeductions),
    };
    if (Object.values(values).some((amount) => !Number.isFinite(amount) || amount < 0)) {
      setError("Payroll amounts must be valid non-negative numbers.");
      return;
    }

    try {
      setSavingEntryId(entryId);
      setError(null);
      setNotice(null);
      const updatedRun = await payrollAPI.updateEntry(run.id, entryId, values);
      setRun(updatedRun);
      setEntryDrafts(makeEntryDrafts(updatedRun));
      setNotice("Employee payroll calculation updated.");
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to update this payroll calculation."));
    } finally {
      setSavingEntryId(null);
    }
  };

  const markRunPaid = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!run || !paidAt || !bankReference.trim()) {
      setError("Enter the date paid and the bank reference to record external payment.");
      return;
    }
    try {
      setMarkingPaid(true);
      setError(null);
      setNotice(null);
      const paidRun = await payrollAPI.markRunPaid(run.id, {
        paidAtUtc: new Date(paidAt).toISOString(),
        bankReference: bankReference.trim(),
      });
      setRun(paidRun);
      setNotice(`External payment recorded for ${paidRun.period}. No transfer was initiated.`);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Unable to record the external payment."));
    } finally {
      setMarkingPaid(false);
    }
  };

  const addTaxBracket = () => {
    setTaxDrafts((current) => {
      const next = [...current];
      if (next.length > 0) {
        next[next.length - 1] = { ...next[next.length - 1], upperBound: "" };
      }
      return [...next, { lowerBound: "", upperBound: "", ratePercent: "" }];
    });
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-700 to-violet-800 p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">People & finance</p>
        <h1 className="mt-2 text-2xl font-bold">Staff Payroll</h1>
        <p className="mt-1 max-w-3xl text-sm text-indigo-100">
          Maintain salary profiles, calculate payroll, and record external bank payments. This system never sends money.
        </p>
      </header>

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

      <section className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={saveTaxSettings} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Income-tax brackets</h2>
            <p className="mt-1 text-sm text-slate-500">Tax brackets must be configured before a payroll run can be calculated or approved.</p>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Effective date
            <input type="date" required value={taxDate} onChange={(event) => setTaxDate(event.target.value)} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <div className="space-y-2">
            {taxDrafts.map((bracket, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-4">
                <input aria-label={`Tax bracket ${index + 1} lower bound`} type="number" min="0" step="0.01" placeholder="From" value={bracket.lowerBound} onChange={(event) => setTaxDrafts((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, lowerBound: event.target.value } : item))} className="min-w-0 rounded-lg border border-slate-300 px-3 py-2" />
                <input aria-label={`Tax bracket ${index + 1} upper bound`} type="number" min="0" step="0.01" placeholder="To (blank = no limit)" value={bracket.upperBound} onChange={(event) => setTaxDrafts((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, upperBound: event.target.value } : item))} className="min-w-0 rounded-lg border border-slate-300 px-3 py-2" />
                <input aria-label={`Tax bracket ${index + 1} rate`} type="number" min="0" max="100" step="0.001" placeholder="Rate %" value={bracket.ratePercent} onChange={(event) => setTaxDrafts((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ratePercent: event.target.value } : item))} className="min-w-0 rounded-lg border border-slate-300 px-3 py-2" />
                <button type="button" disabled={taxDrafts.length <= 1} onClick={() => setTaxDrafts((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 disabled:opacity-40">Remove</button>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={addTaxBracket} className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50">Add bracket</button>
            <button type="submit" disabled={savingTax || settingsLoading} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{savingTax ? "Saving..." : "Save tax settings"}</button>
          </div>
          {settings && <p className="text-xs text-slate-500">{settings.taxBracketSets.length} effective-dated tax schedule(s). Saved payroll runs retain their own rate snapshot.</p>}
        </form>

        <form onSubmit={savePensionSettings} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Pension contribution rates</h2>
            <p className="mt-1 text-sm text-slate-500">Employee and employer rates are configurable and snapshotted for each run.</p>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Effective date
            <input type="date" required value={pensionDate} onChange={(event) => setPensionDate(event.target.value)} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Employee rate (%)
              <input type="number" min="0" max="100" step="0.001" required value={employeeRate} onChange={(event) => setEmployeeRate(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
            <label className="text-sm font-medium text-slate-700">Employer rate (%)
              <input type="number" min="0" max="100" step="0.001" required value={employerRate} onChange={(event) => setEmployerRate(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
          </div>
          <button type="submit" disabled={savingPension || settingsLoading} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{savingPension ? "Saving..." : "Save pension settings"}</button>
          {settings && <p className="text-xs text-slate-500">{settings.pensionRates.length} effective-dated pension setting(s).</p>}
        </form>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Salary profiles</h2>
            <p className="mt-1 text-sm text-slate-500">Account numbers are encrypted and shown only as recorded/not recorded.</p>
          </div>
          <span className="text-sm text-slate-500">{employeesLoading ? "Loading staff..." : `${activeEmployees.length} active staff`}</span>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">Staff member</th><th className="px-4 py-3">Role</th><th className="px-4 py-3 text-right">Basic salary</th><th className="px-4 py-3">Pension</th><th className="px-4 py-3">Bank details</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((employee) => (
                <tr key={employee.staffId} className={employee.isActive ? "hover:bg-slate-50/70" : "bg-slate-50 text-slate-500"}>
                  <td className="px-4 py-3"><p className="font-medium text-slate-800">{employee.fullName}</p><p className="text-xs text-slate-500">{employee.staffId}{employee.department ? ` · ${employee.department}` : ""}</p></td>
                  <td className="px-4 py-3 capitalize">{employee.role}{!employee.isActive && " · inactive"}</td>
                  <td className="px-4 py-3 text-right">{formatMoney(employee.monthlySalary)}</td>
                  <td className="px-4 py-3">{employee.isPensionEligible === null ? "Not recorded" : employee.isPensionEligible ? "Eligible" : "Not eligible"}</td>
                  <td className="px-4 py-3">{employee.bankName || "Bank not recorded"} · {employee.hasBankAccountNumber ? "Account recorded" : "Account not recorded"}</td>
                  <td className="px-4 py-3"><button type="button" onClick={() => openSalaryEditor(employee)} className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50">Edit profile</button></td>
                </tr>
              ))}
              {!employeesLoading && employees.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No staff accounts were found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Monthly payroll run</h2>
            <p className="mt-1 text-sm text-slate-500">Calculate once per month; review and approval are handled by the Director.</p>
          </div>
          <div className="flex items-end gap-3">
            <label className="text-sm font-medium text-slate-700">Period
              <input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2" />
            </label>
            {!run && <button type="button" onClick={generateRun} disabled={generating || runLoading || employeesLoading || missingProfiles.length > 0} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">{generating ? "Calculating..." : "Calculate draft"}</button>}
          </div>
        </div>

        {missingProfiles.length > 0 && !run && <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{missingProfiles.length} active staff member(s) need complete salary profiles before calculation.</p>}
        {runLoading ? <div className="rounded-xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">Loading payroll for {period}...</div> : !run ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center"><p className="font-medium text-slate-700">No payroll run for {period}</p><p className="mt-1 text-sm text-slate-500">Configure effective tax and pension rates, complete active staff profiles, then calculate the run.</p></div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
              <div><p className="font-semibold text-slate-800">{run.period} payroll</p><p className="text-xs text-slate-500">Created {new Date(run.createdAtUtc).toLocaleString()} · tax settings effective {run.taxSettingsEffectiveAtUtc?.slice(0, 10) ?? "Not recorded"}</p>{run.returnComment && <p className="mt-1 text-sm text-amber-800">Director comment: {run.returnComment}</p>}</div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${run.status === "Paid" ? "bg-emerald-100 text-emerald-700" : run.status === "Approved" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-800"}`}>{run.status}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Gross pay", run.totalGrossPay],
                ["Income tax", run.totalIncomeTax],
                ["Employee pension", run.totalEmployeePension],
                ["Net payroll", run.totalNetPay],
              ].map(([label, amount]) => <article key={String(label)} className="rounded-xl border border-slate-200 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 text-lg font-bold text-slate-900">{formatMoney(amount as number | null)}</p></article>)}
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[1500px] text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-3 py-3">Employee</th><th className="px-3 py-3 text-right">Basic</th><th className="px-3 py-3">Overtime</th><th className="px-3 py-3">Bonus</th><th className="px-3 py-3">Absence</th><th className="px-3 py-3">Advance</th><th className="px-3 py-3">Other deductions</th><th className="px-3 py-3 text-right">Tax</th><th className="px-3 py-3 text-right">Employee pension</th><th className="px-3 py-3 text-right">Employer pension</th><th className="px-3 py-3 text-right">Net pay</th>{run.status === "Draft" && <th className="px-3 py-3">Action</th>}</tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {run.entries.map((entry) => {
                    const draft = entryDrafts[entry.id] ?? makeEntryDrafts(run)[entry.id];
                    const readOnly = run.status !== "Draft";
                    return <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3"><p className="font-medium text-slate-800">{entry.employeeName}</p><p className="text-xs text-slate-500">{entry.staffId} · <span className="capitalize">{entry.role}</span></p></td>
                      <td className="px-3 py-3 text-right">{formatMoney(entry.baseSalary)}</td>
                      {(["overtimeAmount", "bonusAmount", "absenceDeduction", "salaryAdvance", "otherDeductions"] as const).map((field) => <td key={field} className="px-3 py-3"><input type="number" min="0" step="0.01" aria-label={`${field} for ${entry.employeeName}`} disabled={readOnly} value={draft[field]} onChange={(event) => setEntryDrafts((current) => ({ ...current, [entry.id]: { ...draft, [field]: event.target.value } }))} className="w-28 rounded-lg border border-slate-300 px-2 py-2 disabled:bg-slate-100" /></td>)}
                      <td className="px-3 py-3 text-right">{formatMoney(entry.incomeTax)}</td><td className="px-3 py-3 text-right">{formatMoney(entry.employeePension)}</td><td className="px-3 py-3 text-right">{formatMoney(entry.employerPension)}</td><td className="px-3 py-3 text-right font-bold text-slate-900">{formatMoney(entry.netPay)}</td>
                      {run.status === "Draft" && <td className="px-3 py-3"><button type="button" disabled={savingEntryId === entry.id} onClick={() => saveEntry(entry.id)} className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50">{savingEntryId === entry.id ? "Saving..." : "Save"}</button></td>}
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
            {run.status === "Approved" && (
              <form onSubmit={markRunPaid} className="grid gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <label className="text-sm font-medium text-slate-700">Date paid externally<input type="datetime-local" required value={paidAt} onChange={(event) => setPaidAt(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2" /></label>
                <label className="text-sm font-medium text-slate-700">Bank reference<input required maxLength={100} value={bankReference} onChange={(event) => setBankReference(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2" /></label>
                <button type="submit" disabled={markingPaid} className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">{markingPaid ? "Recording..." : "Record payment"}</button>
                <p className="text-xs text-blue-800 sm:col-span-3">This records an external payment date and reference only. No bank transfer is sent by the system.</p>
              </form>
            )}
            {run.status === "Paid" && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Paid {run.paidAtUtc ? new Date(run.paidAtUtc).toLocaleString() : "date not recorded"} · Reference: {run.paidBankReference || "not recorded"}</p>}
          </>
        )}
      </section>

      {selectedEmployee && salaryDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form onSubmit={(event) => { event.preventDefault(); void saveSalary(); }} className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">Salary profile</h2><p className="text-sm text-slate-500">{selectedEmployee.fullName} · {selectedEmployee.staffId}</p></div><button type="button" onClick={() => { setSelectedEmployee(null); setSalaryDraft(null); }} className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100">Close</button></div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-sm font-medium text-slate-700">Basic salary<input required type="number" min="0.01" step="0.01" value={salaryDraft.monthlySalary} onChange={(event) => setSalaryDraft({ ...salaryDraft, monthlySalary: event.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
              <label className="text-sm font-medium text-slate-700">Taxable allowances<input required type="number" min="0" step="0.01" value={salaryDraft.taxableAllowance} onChange={(event) => setSalaryDraft({ ...salaryDraft, taxableAllowance: event.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
              <label className="text-sm font-medium text-slate-700">Non-taxable allowances<input required type="number" min="0" step="0.01" value={salaryDraft.nonTaxableAllowance} onChange={(event) => setSalaryDraft({ ...salaryDraft, nonTaxableAllowance: event.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
            </div>
            <div className="flex flex-wrap gap-5 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={salaryDraft.isPensionEligible} onChange={(event) => setSalaryDraft({ ...salaryDraft, isPensionEligible: event.target.checked })} /> Pension eligible</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={salaryDraft.isActive} onChange={(event) => setSalaryDraft({ ...salaryDraft, isActive: event.target.checked })} /> Active for payroll</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={salaryDraft.recurringDeductionsRecorded} onChange={(event) => setSalaryDraft({ ...salaryDraft, recurringDeductionsRecorded: event.target.checked })} /> Recurring deductions recorded</label>
            </div>
            <div className="space-y-2 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between"><h3 className="font-semibold text-slate-800">Recurring deductions</h3><button type="button" onClick={() => setSalaryDraft({ ...salaryDraft, recurringDeductions: [...salaryDraft.recurringDeductions, { name: "", amount: "" }] })} className="text-sm font-medium text-indigo-700">Add deduction</button></div>
              {salaryDraft.recurringDeductions.map((deduction, index) => <div key={index} className="grid gap-2 sm:grid-cols-[1fr_180px_auto]"><input aria-label="Deduction name" value={deduction.name} onChange={(event) => setSalaryDraft({ ...salaryDraft, recurringDeductions: salaryDraft.recurringDeductions.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item) })} placeholder="Deduction name" className="rounded-lg border border-slate-300 px-3 py-2" /><input aria-label="Deduction amount" type="number" min="0.01" step="0.01" value={deduction.amount} onChange={(event) => setSalaryDraft({ ...salaryDraft, recurringDeductions: salaryDraft.recurringDeductions.map((item, itemIndex) => itemIndex === index ? { ...item, amount: event.target.value } : item) })} placeholder="Amount" className="rounded-lg border border-slate-300 px-3 py-2" /><button type="button" onClick={() => setSalaryDraft({ ...salaryDraft, recurringDeductions: salaryDraft.recurringDeductions.filter((_, itemIndex) => itemIndex !== index) })} className="rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50">Remove</button></div>)}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">Bank name<input maxLength={100} value={salaryDraft.bankName} onChange={(event) => setSalaryDraft({ ...salaryDraft, bankName: event.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
              <label className="text-sm font-medium text-slate-700">Bank account number (reference only)<input maxLength={64} autoComplete="off" value={salaryDraft.bankAccountNumber} onChange={(event) => setSalaryDraft({ ...salaryDraft, bankAccountNumber: event.target.value, clearBankAccountNumber: false })} placeholder={selectedEmployee.hasBankAccountNumber ? "Stored account will be kept if blank" : "Not recorded"} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
            </div>
            {selectedEmployee.hasBankAccountNumber && <label className="flex items-center gap-2 text-sm text-rose-700"><input type="checkbox" checked={salaryDraft.clearBankAccountNumber} onChange={(event) => setSalaryDraft({ ...salaryDraft, clearBankAccountNumber: event.target.checked, bankAccountNumber: "" })} /> Clear stored bank account number</label>}
            <div className="flex justify-end gap-2"><button type="button" onClick={() => { setSelectedEmployee(null); setSalaryDraft(null); }} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">Cancel</button><button type="submit" disabled={savingSalary} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{savingSalary ? "Saving..." : "Save profile"}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
