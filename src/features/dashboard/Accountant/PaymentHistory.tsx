import { useEffect, useState } from "react";
import { studentPaymentsAPI, type StudentPayment } from "../../../services/api";

const formatAmount = (amount: number) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);

export default function PaymentHistory() {
  const [payments, setPayments] = useState<StudentPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPayments = async () => {
      try {
        setError(null);
        setPayments(await studentPaymentsAPI.getAll());
      } catch {
        setError("Failed to load payment receipts.");
      } finally {
        setLoading(false);
      }
    };

    loadPayments();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Payment History</h1>
        <p className="text-indigo-100 text-sm mt-1">All recorded student payments and receipts</p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-5 py-3 font-semibold">Receipt #</th>
              <th className="px-5 py-3 font-semibold">Student</th>
              <th className="px-5 py-3 font-semibold">Student ID</th>
              <th className="px-5 py-3 font-semibold">Coverage</th>
              <th className="px-5 py-3 font-semibold">Method</th>
              <th className="px-5 py-3 font-semibold text-right">Amount</th>
              <th className="px-5 py-3 font-semibold">Paid at</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                  {loading ? "Loading receipts..." : "No payments have been recorded."}
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-700">{payment.receiptNumber}</td>
                  <td className="px-5 py-4 text-slate-800">{payment.studentName}</td>
                  <td className="px-5 py-4 text-slate-600">{payment.studentId}</td>
                  <td className="px-5 py-4 text-slate-600">{payment.monthsCovered} month(s)</td>
                  <td className="px-5 py-4 text-slate-600">{payment.paymentMethod}</td>
                  <td className="px-5 py-4 text-right font-medium text-slate-800">{formatAmount(payment.amount)} ETB</td>
                  <td className="px-5 py-4 text-slate-600">{new Date(payment.paidAtUtc).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
