import { useEffect, useMemo, useState, type FormEvent } from "react";
import { jsPDF } from "jspdf";
import {
  studentPaymentsAPI,
  studentsAPI,
  type StudentFormData,
  type StudentPayment,
  type StudentPaymentMethod,
} from "../../../services/api";

type PaymentStatus = "Paid" | "Partial" | "Unpaid";
type StatusFilter = PaymentStatus | "All";

interface ReceiptDialog {
  student: StudentFormData;
  payment: StudentPayment | null;
  history: StudentPayment[];
  loading: boolean;
  historyError: string | null;
}

const isPaymentStatus = (value: string): value is PaymentStatus =>
  value === "Paid" || value === "Partial" || value === "Unpaid";

const getPaymentStatus = (student: StudentFormData): PaymentStatus =>
  isPaymentStatus(student.paymentStatus || "") ? student.paymentStatus as PaymentStatus : "Unpaid";

const formatAmount = (amount: number) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);

const formatDate = (value: string) => new Date(value).toLocaleString();

export default function FeeCollection() {
  const [students, setStudents] = useState<StudentFormData[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Unpaid");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentFormData | null>(null);
  const [amount, setAmount] = useState("");
  const [monthsCovered, setMonthsCovered] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<StudentPaymentMethod>("Cash");
  const [reference, setReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receiptDialog, setReceiptDialog] = useState<ReceiptDialog | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await studentsAPI.getAll();
      setStudents(data);
    } catch {
      setError("Failed to load student fee records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openPaymentForm = (student: StudentFormData) => {
    setSelectedStudent(student);
    setAmount("");
    setMonthsCovered(1);
    setPaymentMethod("Cash");
    setReference("");
    setSubmitError(null);
  };

  const handleRecordPayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const studentDbId = selectedStudent?._id;
    if (!selectedStudent || !studentDbId) return;

    const student = selectedStudent;
    try {
      setSubmitting(true);
      setSubmitError(null);
      const payment = await studentPaymentsAPI.create(studentDbId, {
        amount: Number(amount),
        monthsCovered,
        paymentMethod,
        reference: reference.trim() || undefined,
      });

      setStudents((current) =>
        current.map((item) =>
          item._id === studentDbId ? { ...item, paymentStatus: "Paid" } : item
        )
      );
      setSelectedStudent(null);
      setReceiptDialog({
        student: {
          ...student,
          academicYear: payment.academicYear ?? student.academicYear,
          branch: payment.branch ?? student.branch,
          grade: payment.grade ?? student.grade,
          section: payment.section ?? student.section,
          paymentStatus: "Paid",
        },
        payment,
        history: [payment],
        loading: true,
        historyError: null,
      });

      try {
        const history = await studentPaymentsAPI.getHistory(studentDbId);
        setReceiptDialog((current) => {
          if (!current || current.student._id !== studentDbId) return current;
          return { ...current, payment: history[0] || payment, history, loading: false };
        });
      } catch {
        setReceiptDialog((current) => {
          if (!current || current.student._id !== studentDbId) return current;
          return {
            ...current,
            loading: false,
            historyError: "Payment was recorded, but the complete history could not be loaded.",
          };
        });
      }
    } catch {
      setSubmitError("Failed to record payment. Please verify the details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const openPaymentHistory = async (student: StudentFormData) => {
    const studentDbId = student._id;
    if (!studentDbId) return;
    setReceiptDialog({
      student,
      payment: null,
      history: [],
      loading: true,
      historyError: null,
    });
    try {
      const history = await studentPaymentsAPI.getHistory(studentDbId);
      setReceiptDialog((current) => {
        if (!current || current.student._id !== studentDbId) return current;
        return { ...current, payment: history[0] || null, history, loading: false };
      });
    } catch {
      setReceiptDialog((current) => {
        if (!current || current.student._id !== studentDbId) return current;
        return { ...current, loading: false, historyError: "Failed to load this student's payment history." };
      });
    }
  };

  const filteredStudents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return students
      .filter((student) => {
        const matchesSearch =
          student.fullName.toLowerCase().includes(normalizedSearch) ||
          student.studentId.toLowerCase().includes(normalizedSearch);
        const matchesStatus = statusFilter === "All" || getPaymentStatus(student) === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const statusOrder: Record<PaymentStatus, number> = { Unpaid: 0, Partial: 1, Paid: 2 };
        return statusOrder[getPaymentStatus(a)] - statusOrder[getPaymentStatus(b)] ||
          a.fullName.localeCompare(b.fullName);
      });
  }, [search, statusFilter, students]);

  const statusCounts = useMemo(
    () => ({
      Unpaid: students.filter((student) => getPaymentStatus(student) === "Unpaid").length,
      Partial: students.filter((student) => getPaymentStatus(student) === "Partial").length,
      Paid: students.filter((student) => getPaymentStatus(student) === "Paid").length,
    }),
    [students]
  );

  const downloadReceipt = (dialog: ReceiptDialog) => {
    const payment = dialog.payment;
    if (!payment) return;

    const pdf = new jsPDF();
    pdf.setFillColor(30, 41, 90);
    pdf.roundedRect(12, 12, 186, 36, 4, 4, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(17);
    pdf.text("YAM SCHOOL", 20, 25);
    pdf.setFontSize(10);
    pdf.text("OFFICIAL PAYMENT RECEIPT", 20, 34);
    pdf.text(payment.receiptNumber, 190, 25, { align: "right" });
    pdf.setTextColor(25, 33, 52);
    pdf.setFontSize(11);
    pdf.text(`Student: ${dialog.student.fullName}`, 16, 62);
    pdf.text(`Student ID: ${dialog.student.studentId}`, 16, 71);
    pdf.text(`Academic year: ${dialog.student.academicYear || "-"}`, 16, 80);
    pdf.text(`Grade / section: ${dialog.student.grade || "-"} / ${dialog.student.section || "-"}`, 16, 89);
    pdf.setFontSize(15);
    pdf.text(`Amount received: ${formatAmount(payment.amount)} ETB`, 16, 107);
    pdf.setFontSize(10);
    pdf.text(`Coverage: ${payment.monthsCovered} month(s)`, 16, 117);
    pdf.text(`Method: ${payment.paymentMethod}`, 16, 125);
    pdf.text(`Reference: ${payment.reference || "-"}`, 16, 133);
    pdf.text(`Paid at: ${formatDate(payment.paidAtUtc)}`, 16, 141);

    pdf.save(`${payment.receiptNumber}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Fee Collection</h1>
        <p className="text-indigo-100 text-sm mt-1">
          Record payments, issue polished receipts, and review student balances
        </p>
      </div>

      {error && (
        <div role="alert" className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {(["Unpaid", "Partial", "Paid"] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-xl border p-4 text-left transition ${
              statusFilter === status
                ? "border-indigo-300 bg-indigo-50 ring-2 ring-indigo-100"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <span className="text-sm text-slate-500">{status} students</span>
            <span className="mt-1 block text-2xl font-bold text-slate-800">{statusCounts[status]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder="Search students by name or ID..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full max-w-md px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Status
          <select
            value={statusFilter}
            onChange={(event) => {
              const value = event.target.value;
              if (value === "All" || isPaymentStatus(value)) setStatusFilter(value);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            <option value="Unpaid">Unpaid</option>
            <option value="Partial">Partial</option>
            <option value="Paid">Paid</option>
            <option value="All">All statuses</option>
          </select>
        </label>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-5 py-3 font-semibold">Student ID</th>
              <th className="px-5 py-3 font-semibold">Name</th>
              <th className="px-5 py-3 font-semibold">Grade</th>
              <th className="px-5 py-3 font-semibold">Tuition Fee</th>
              <th className="px-5 py-3 font-semibold">Payment Status</th>
              <th className="px-5 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                  {loading ? "Loading students..." : "No student records found."}
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.studentId} className="hover:bg-slate-50">
                  <td className="px-5 py-4 text-slate-700">{student.studentId}</td>
                  <td className="px-5 py-4 font-medium text-slate-800">{student.fullName}</td>
                  <td className="px-5 py-4 text-slate-600">{student.grade || "-"}</td>
                  <td className="px-5 py-4 text-slate-700">
                    {student.tuitionFee ? `${student.tuitionFee} ETB` : "-"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        getPaymentStatus(student) === "Paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : getPaymentStatus(student) === "Partial"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {getPaymentStatus(student)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={!student._id}
                        onClick={() => openPaymentForm(student)}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                      >
                        Record payment
                      </button>
                      <button
                        type="button"
                        disabled={!student._id}
                        onClick={() => openPaymentHistory(student)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        History
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleRecordPayment}
            className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Record payment</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedStudent.fullName} · {selectedStudent.studentId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close payment form"
              >
                ✕
              </button>
            </div>

            {submitError && (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {submitError}
              </div>
            )}

            <label className="block text-sm font-medium text-slate-700">
              Amount received (ETB)
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>

            <div>
              <label htmlFor="months-covered" className="block text-sm font-medium text-slate-700">
                Months covered
              </label>
              <input
                id="months-covered"
                required
                type="number"
                min="1"
                max="12"
                value={monthsCovered}
                onChange={(event) => setMonthsCovered(Number(event.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => setMonthsCovered(6)} className="rounded-md border px-3 py-1 text-xs hover:bg-slate-50">
                  Semester · 6 months
                </button>
                <button type="button" onClick={() => setMonthsCovered(12)} className="rounded-md border px-3 py-1 text-xs hover:bg-slate-50">
                  Full year · 12 months
                </button>
              </div>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              Payment method
              <select
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value as StudentPaymentMethod)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Mobile Money">Mobile Money</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Reference (optional)
              <input
                maxLength={100}
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting ? "Recording..." : "Record and create receipt"}
              </button>
            </div>
          </form>
        </div>
      )}

      {receiptDialog && (
        <>
          <style>{`
            @media print {
              body * { visibility: hidden !important; }
              #payment-receipt-print, #payment-receipt-print * { visibility: visible !important; }
              #payment-receipt-print {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                max-height: none !important;
                overflow: visible !important;
                box-shadow: none !important;
              }
              .payment-receipt-no-print { display: none !important; }
              .payment-receipt-branch,
              .payment-receipt-history,
              .payment-receipt-history-message { display: none !important; }
            }
          `}</style>
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div
              id="payment-receipt-print"
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="payment-receipt-no-print mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    {receiptDialog.payment ? "Payment receipt" : "Payment history"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {receiptDialog.student.fullName} · {receiptDialog.student.studentId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReceiptDialog(null)}
                  className="text-slate-400 hover:text-slate-700"
                  aria-label="Close payment history"
                >
                  ✕
                </button>
              </div>

              {receiptDialog.payment && (
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
                  <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-700 px-7 py-8 text-white">
                    <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full border-[28px] border-white/5" />
                    <div className="absolute -bottom-28 right-24 h-52 w-52 rounded-full bg-indigo-400/10 blur-2xl" />
                    <div className="relative flex flex-wrap items-start justify-between gap-5">
                      <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl font-black tracking-tight shadow-inner">
                          Y
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-indigo-200">YAM School</p>
                          <h3 className="mt-1 text-xl font-bold">Official payment receipt</h3>
                          <p className="mt-1 text-sm text-indigo-100/80">Tuition fee payment confirmation</p>
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-right backdrop-blur">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-200">Receipt number</p>
                        <p className="mt-1 font-mono text-sm font-bold">{receiptDialog.payment.receiptNumber}</p>
                      </div>
                    </div>
                    <div className="relative mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">Payment received</p>
                        <p className="mt-1 text-4xl font-black tracking-tight">
                          {formatAmount(receiptDialog.payment.amount)}
                          <span className="ml-2 text-base font-semibold text-indigo-100">ETB</span>
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-100 ring-1 ring-emerald-200/30">
                        <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.9)]" />
                        Paid
                      </span>
                    </div>
                  </div>

                  <div className="space-y-6 p-6 sm:p-8">
                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <span className="h-5 w-1 rounded-full bg-indigo-600" />
                        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Student information</h4>
                      </div>
                      <dl className="grid gap-3 sm:grid-cols-2">
                        {[
                          ["Student name", receiptDialog.student.fullName],
                          ["Student ID", receiptDialog.student.studentId],
                          ["Academic year", receiptDialog.student.academicYear || "-"],
                          ["Branch", receiptDialog.student.branch || "-"],
                          ["Grade", receiptDialog.student.grade || "-"],
                          ["Section", receiptDialog.student.section || "-"],
                        ].map(([label, value]) => (
                          <div
                            key={label}
                            className={`rounded-xl bg-slate-50 px-4 py-3 ${label === "Branch" ? "payment-receipt-branch" : ""}`}
                          >
                            <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</dt>
                            <dd className="mt-1 text-sm font-semibold text-slate-800">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <span className="h-5 w-1 rounded-full bg-emerald-500" />
                        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Payment details</h4>
                      </div>
                      <dl className="grid gap-x-8 gap-y-4 border-y border-dashed border-slate-200 py-5 sm:grid-cols-2">
                        <div><dt className="text-xs text-slate-500">Coverage period</dt><dd className="mt-1 font-semibold text-slate-800">{receiptDialog.payment.monthsCovered} month(s)</dd></div>
                        <div><dt className="text-xs text-slate-500">Payment method</dt><dd className="mt-1 font-semibold text-slate-800">{receiptDialog.payment.paymentMethod}</dd></div>
                        <div><dt className="text-xs text-slate-500">Reference</dt><dd className="mt-1 font-semibold text-slate-800">{receiptDialog.payment.reference || "—"}</dd></div>
                        <div><dt className="text-xs text-slate-500">Paid at</dt><dd className="mt-1 font-semibold text-slate-800">{formatDate(receiptDialog.payment.paidAtUtc)}</dd></div>
                      </dl>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-xs text-indigo-900">
                      <span className="font-semibold">Thank you. Keep this receipt for your records.</span>
                      <span className="text-indigo-700">Generated by SchoolOS</span>
                    </div>
                  </div>
                </div>
              )}

              {receiptDialog.loading && <p className="payment-receipt-history-message py-6 text-center text-sm text-slate-500">Loading payment history...</p>}
              {receiptDialog.historyError && (
                <p role="alert" className="payment-receipt-history-message mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  {receiptDialog.historyError}
                </p>
              )}

              {!receiptDialog.loading && (
                <div className="payment-receipt-history mt-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-800">Payment history</h3>
                    {receiptDialog.history.length > 0 && (
                      <p className="text-xs text-slate-500">Select a receipt to preview, print, or download.</p>
                    )}
                  </div>
                  {receiptDialog.history.length === 0 ? (
                    <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No payments have been recorded for this student.</p>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-600">
                          <tr>
                            <th className="px-3 py-2">Receipt</th>
                            <th className="px-3 py-2">Date</th>
                            <th className="px-3 py-2">Months</th>
                            <th className="px-3 py-2 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {receiptDialog.history.map((payment) => (
                            <tr
                              key={payment.id}
                              role="button"
                              tabIndex={0}
                              aria-pressed={receiptDialog.payment?.id === payment.id}
                              aria-label={`Select receipt ${payment.receiptNumber}`}
                              onClick={() =>
                                setReceiptDialog((current) =>
                                  current ? { ...current, payment } : current
                                )
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  setReceiptDialog((current) =>
                                    current ? { ...current, payment } : current
                                  );
                                }
                              }}
                              className={`cursor-pointer outline-none transition-colors hover:bg-indigo-50 focus-visible:bg-indigo-50 ${
                                receiptDialog.payment?.id === payment.id ? "bg-indigo-50" : ""
                              }`}
                            >
                              <td className="px-3 py-2 font-medium text-slate-700">{payment.receiptNumber}</td>
                              <td className="px-3 py-2 text-slate-600">{formatDate(payment.paidAtUtc)}</td>
                              <td className="px-3 py-2 text-slate-600">{payment.monthsCovered}</td>
                              <td className="px-3 py-2 text-right text-slate-700">{formatAmount(payment.amount)} ETB</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              <div className="payment-receipt-no-print mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Print
                </button>
                {receiptDialog.payment && (
                  <button
                    type="button"
                    onClick={() => downloadReceipt(receiptDialog)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Download PDF
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
