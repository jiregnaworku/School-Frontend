export default function Expenses() {
  const expenses = [
    { id: "EXP-201", item: "Classroom Supplies", category: "Supplies", amount: "12,500 ETB", date: "2026-09-04" },
    { id: "EXP-202", item: "Lab Equipment Maintenance", category: "Maintenance", amount: "8,200 ETB", date: "2026-09-08" },
    { id: "EXP-203", item: "Electricity & Water", category: "Utilities", amount: "6,400 ETB", date: "2026-09-15" },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">School Expenses</h1>
        <p className="text-indigo-100 text-sm mt-1">Track operational expenses and vendor payments (sample data)</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50/60 text-slate-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Expense ID</th>
              <th className="px-6 py-3 font-semibold">Description</th>
              <th className="px-6 py-3 font-semibold">Category</th>
              <th className="px-6 py-3 font-semibold">Amount</th>
              <th className="px-6 py-3 font-semibold">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((ex) => (
              <tr key={ex.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-700">{ex.id}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{ex.item}</td>
                <td className="px-6 py-4 text-slate-600">{ex.category}</td>
                <td className="px-6 py-4 text-slate-700">{ex.amount}</td>
                <td className="px-6 py-4 text-slate-500">{ex.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
