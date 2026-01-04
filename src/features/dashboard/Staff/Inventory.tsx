import { useState } from "react";

export default function Inventory() {
  const [category, setCategory] = useState("all");

  const items = [
    { id: "I001", name: "Whiteboard Markers", category: "Supplies", quantity: 45, status: "In Stock" },
    { id: "I002", name: "Notebooks", category: "Supplies", quantity: 8, status: "Low Stock" },
    { id: "I003", name: "Projector", category: "Equipment", quantity: 12, status: "In Stock" },
    { id: "I004", name: "Chairs", category: "Furniture", quantity: 2, status: "Low Stock" },
  ];

  const filtered = category === "all" ? items : items.filter((i) => i.category === category);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Inventory Management</h1>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          Add Item
        </button>
      </div>

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
      >
        <option value="all">All Categories</option>
        <option value="Supplies">Supplies</option>
        <option value="Equipment">Equipment</option>
        <option value="Furniture">Furniture</option>
      </select>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Item ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Category</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Quantity</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm text-slate-700">{item.id}</td>
                <td className="px-6 py-4 text-sm text-slate-800 font-medium">{item.name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{item.category}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{item.quantity}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    item.status === "In Stock" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button className="text-emerald-600 hover:text-emerald-800">Update</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
