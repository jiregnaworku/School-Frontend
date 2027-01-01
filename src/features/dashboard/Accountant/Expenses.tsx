import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  accountantLedgerAPI,
  type ExpenseCategory,
  type ExpensePayment,
  type ExpensePaymentMethod,
  type PettyCashFundingMethod,
  type PettyCashSummary,
} from "../../../services/api";

type ExpenseDraft = {
  category: ExpenseCategory;
  description: string;
  amount: string;
  paymentMethod: ExpensePaymentMethod;
  reference: string;
};

type FundingDraft = {
  description: string;
  amount: string;
  paymentMethod: PettyCashFundingMethod;
  reference: string;
};

const categories: ExpenseCategory[] = [
  "Rent",
  "Utilities",
  "Books",
  "Supplies",
  "Maintenance",
  "Other",
];

const paymentMethods: ExpensePaymentMethod[] = [
  "Cash",
  "Petty Cash",
  "Bank Transfer",
  "Mobile Money",
  "Cheque",
  "Other",
];

const formatAmount = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (value: string) => new Date(value).toLocaleString();

const getApiError = (error: unknown, fallback: string) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as {
      response?: { status?: number; data?: { message?: string } };
    }).response;
    if (response?.data?.message) return response.data.message;
    if (response?.status) return `The request failed with HTTP ${response.status}.`;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const initialExpenseDraft = (): ExpenseDraft => ({
  category: "Supplies",
  description: "",
  amount: "",
  paymentMethod: "Cash",
  reference: "",
});

const initialFundingDraft = (): FundingDraft => ({
  description: "",
  amount: "",
  paymentMethod: "Cash",
  reference: "",
});

export default function Expenses() {
  const [expenses, setExpenses] = useState<ExpensePayment[]>([]);
  const [pettyCash, setPettyCash] = useState<PettyCashSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [fundingModalOpen, setFundingModalOpen] = useState(false);
  const [expenseDraft, setExpenseDraft] = useState<ExpenseDraft>(initialExpenseDraft);
  const [fundingDraft, setFundingDraft] = useState<FundingDraft>(initialFundingDraft);

  const loadLedger = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [expenseRecords, pettyCashSummary] = await Promise.all([
        accountantLedgerAPI.getExpenses(),
        accountantLedgerAPI.getPettyCash(),
      ]);
      setExpenses(expenseRecords);
      setPettyCash(pettyCashSummary);
    } catch (requestError: unknown) {
      setError(getApiError(requestError, "The expense ledger request failed unexpectedly."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLedger();
  }, [loadLedger]);

  const totalExpenses = useMemo(
    () => expenses.reduce((total, expense) => total + expense.amount, 0),
    [expenses]
  );

  const handleCreateExpense = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(expenseDraft.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter an expense amount greater than zero.");
      return;
    }
    if (
      expenseDraft.paymentMethod === "Petty Cash" &&
      amount > (pettyCash?.balance ?? 0)
    ) {
      setError("The expense is higher than the available petty cash balance.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await accountantLedgerAPI.createExpense({
        category: expenseDraft.category,
        description: expenseDraft.description.trim(),
        amount,
        paymentMethod: expenseDraft.paymentMethod,
        reference: expenseDraft.reference.trim() || undefined,
      });
      setExpenseDraft(initialExpenseDraft());
      setExpenseModalOpen(false);
      await loadLedger();
    } catch (requestError: unknown) {
      setError(getApiError(requestError, "Unable to record this expense payment."));
    } finally {
      setSaving(false);
    }
  };

  const handleAddFunding = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(fundingDraft.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await accountantLedgerAPI.addPettyCashFunding({
        amount,
        description: fundingDraft.description.trim(),
        paymentMethod: fundingDraft.paymentMethod,
        reference: fundingDraft.reference.trim() || undefined,
      });
      setFundingDraft(initialFundingDraft());
      setFundingModalOpen(false);
      await loadLedger();
    } catch (requestError: unknown) {
      setError(getApiError(requestError, "Unable to add funds to petty cash."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Expenses & petty cash</h1>
        <p className="mt-1 text-sm text-indigo-100">
          Record rent, utilities, books, supplies and maintenance payments, and track petty cash.
        </p>
      </header>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
          <button
            type="button"
            onClick={() => void loadLedger()}
            disabled={loading}
            className="font-semibold underline underline-offset-2 disabled:opacity-50"
          >
            {loading ? "Retrying..." : "Retry"}
          </button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Petty cash available</p>
          <p className="mt-2 text-2xl font-bold text-indigo-700">
            {pettyCash ? `${formatAmount(pettyCash.balance)} ETB` : loading ? "Loading..." : "0.00 ETB"}
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Recorded expenses</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{expenses.length}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total expenses</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{formatAmount(totalExpenses)} ETB</p>
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Expense payments</h2>
            <p className="mt-1 text-sm text-slate-500">Payment records for school operating costs.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setExpenseModalOpen(true);
            }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Record expense
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
            <thead className="bg-indigo-50/60 text-left text-slate-700">
              <tr>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="px-5 py-3 font-semibold">Payment method</th>
                <th className="px-5 py-3 font-semibold text-right">Amount</th>
                <th className="px-5 py-3 font-semibold">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    {loading ? "Loading expense payments..." : "No expense payments recorded."}
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDate(expense.paidAtUtc)}</td>
                    <td className="px-5 py-4 text-slate-700">{expense.category}</td>
                    <td className="px-5 py-4 font-medium text-slate-800">{expense.description}</td>
                    <td className="px-5 py-4 text-slate-600">{expense.paymentMethod}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-slate-800">
                      {formatAmount(expense.amount)} ETB
                    </td>
                    <td className="px-5 py-4 text-slate-500">{expense.reference || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Petty cash activity</h2>
            <p className="mt-1 text-sm text-slate-500">
              Petty-cash expenses automatically reduce the available balance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setFundingModalOpen(true);
            }}
            className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            Add petty cash
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-indigo-50/60 text-left text-slate-700">
              <tr>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Activity</th>
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="px-5 py-3 font-semibold">Source / method</th>
                <th className="px-5 py-3 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!pettyCash || pettyCash.transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    {loading ? "Loading petty cash..." : "No petty cash activity recorded."}
                  </td>
                </tr>
              ) : (
                pettyCash.transactions.map((transaction) => {
                  const isFunding = transaction.type === "PettyCashFunding";
                  return (
                    <tr key={transaction.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(transaction.occurredAtUtc)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isFunding ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
                        }`}>
                          {isFunding ? "Added" : "Expense"}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-800">{transaction.description}</td>
                      <td className="px-5 py-4 text-slate-600">{transaction.paymentMethod}</td>
                      <td className={`whitespace-nowrap px-5 py-4 text-right font-semibold ${
                        isFunding ? "text-emerald-700" : "text-slate-800"
                      }`}>
                        {isFunding ? "+" : "-"}{formatAmount(transaction.amount)} ETB
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {expenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleCreateExpense}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Record expense payment</h2>
                <p className="mt-1 text-sm text-slate-500">The payment is recorded with today&apos;s date.</p>
              </div>
              <button
                type="button"
                onClick={() => setExpenseModalOpen(false)}
                disabled={saving}
                aria-label="Close expense form"
                className="text-slate-400 hover:text-slate-700 disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              Category
              <select
                required
                value={expenseDraft.category}
                onChange={(event) =>
                  setExpenseDraft((current) => ({
                    ...current,
                    category: event.target.value as ExpenseCategory,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Description
              <input
                required
                maxLength={200}
                value={expenseDraft.description}
                onChange={(event) =>
                  setExpenseDraft((current) => ({ ...current, description: event.target.value }))
                }
                placeholder="e.g. September classroom rent"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Amount (ETB)
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={expenseDraft.amount}
                  onChange={(event) =>
                    setExpenseDraft((current) => ({ ...current, amount: event.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Payment method
                <select
                  required
                  value={expenseDraft.paymentMethod}
                  onChange={(event) =>
                    setExpenseDraft((current) => ({
                      ...current,
                      paymentMethod: event.target.value as ExpensePaymentMethod,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  {paymentMethods.map((method) => <option key={method}>{method}</option>)}
                </select>
              </label>
            </div>

            {expenseDraft.paymentMethod === "Petty Cash" && (
              <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-800">
                Available petty cash: {formatAmount(pettyCash?.balance ?? 0)} ETB
              </p>
            )}

            <label className="block text-sm font-medium text-slate-700">
              Reference (optional)
              <input
                maxLength={100}
                value={expenseDraft.reference}
                onChange={(event) =>
                  setExpenseDraft((current) => ({ ...current, reference: event.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setExpenseModalOpen(false)}
                disabled={saving}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Record payment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {fundingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleAddFunding}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Add petty cash</h2>
                <p className="mt-1 text-sm text-slate-500">Record a cash fund or replenishment.</p>
              </div>
              <button
                type="button"
                onClick={() => setFundingModalOpen(false)}
                disabled={saving}
                aria-label="Close petty cash form"
                className="text-slate-400 hover:text-slate-700 disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              Description
              <input
                required
                maxLength={200}
                value={fundingDraft.description}
                onChange={(event) =>
                  setFundingDraft((current) => ({ ...current, description: event.target.value }))
                }
                placeholder="e.g. Monthly petty cash replenishment"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Amount (ETB)
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={fundingDraft.amount}
                  onChange={(event) =>
                    setFundingDraft((current) => ({ ...current, amount: event.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Funding source
                <select
                  required
                  value={fundingDraft.paymentMethod}
                  onChange={(event) =>
                    setFundingDraft((current) => ({
                      ...current,
                      paymentMethod: event.target.value as PettyCashFundingMethod,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option>Cash</option>
                  <option>Bank Transfer</option>
                  <option>Other</option>
                </select>
              </label>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              Reference (optional)
              <input
                maxLength={100}
                value={fundingDraft.reference}
                onChange={(event) =>
                  setFundingDraft((current) => ({ ...current, reference: event.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFundingModalOpen(false)}
                disabled={saving}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Add funds"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
