export default function Invoices() {
  const invoices = [
    { id: "INV-1001", student: "Abebe Kebede", amount: "4,500 ETB", date: "2026-09-10", status: "Paid" },
    { id: "INV-1002", student: "Sara Girma", amount: "4,500 ETB", date: "2026-09-11", status: "Partial" },
    { id: "INV-1003", student: "Yonas Tadesse", amount: "4,500 ETB", date: "2026-09-12", status: "Unpaid" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Invoices & Receipts</h1>
        <p className="text-indigo-100 text-sm mt-1">Tuition billing statements (sample data)</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Invoice #</th>
              <th className="px-6 py-3 font-semibold">Student</th>
              <th className="px-6 py-3 font-semibold">Amount</th>
              <th className="px-6 py-3 font-semibold">Date</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-700">{inv.id}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{inv.student}</td>
                <td className="px-6 py-4 text-slate-700">{inv.amount}</td>
                <td className="px-6 py-4 text-slate-500">{inv.date}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      inv.status === "Paid"
                        ? "bg-emerald-100 text-emerald-700"
                        : inv.status === "Partial"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {inv.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
