import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ExpensesPage = () => {
    const [expenses, setExpenses] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ description: "", amount: "", date: "", category: "" });

    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    const fetchExpenses = async () => {
        try {
            const res = await axios.get("/api/expenses", {
                headers: { Authorization: `Bearer ${token}` },
            });

            const sorted = Array.isArray(res.data)
                ? [...res.data].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
                : [];

            setExpenses(sorted);
        } catch (e) {
            console.error("Failed to fetch expenses");
        }
    };

    useEffect(() => {
        fetchExpenses();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const startEdit = (exp) => {
        setEditingId(exp.id);
        setEditForm({
            description: exp.description ?? "",
            amount: exp.amount ?? "",
            date: exp.date ? String(exp.date).slice(0, 10) : "",
            category: exp.category ?? "",
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({ description: "", amount: "", date: "", category: "" });
    };

    const saveEdit = async (id) => {
        try {
            await axios.put(
                `/api/expenses/${id}`,
                {
                    description: editForm.description,
                    amount: editForm.amount === "" ? null : parseFloat(editForm.amount),
                    date: editForm.date,
                    category: editForm.category,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            cancelEdit();
            fetchExpenses();
        } catch (e) {
            console.error("Failed to update expense");
        }
    };

    const deleteExpense = async (id) => {
        if (!window.confirm("Delete this expense?")) return;
        try {
            await axios.delete(`/api/expenses/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (editingId === id) cancelEdit();
            fetchExpenses();
        } catch (e) {
            console.error("Failed to delete expense");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">All Expenses</h1>
                        <p className="text-gray-600 mt-1">Manage and update your full expense history</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 font-semibold hover:bg-gray-50 transition flex items-center gap-2"
                    >
                        📲 Back to Dashboard
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                            <tr className="bg-gray-50">
                                <th className="py-4 px-6 text-left text-sm font-medium text-gray-700">#</th>
                                <th className="py-4 px-6 text-left text-sm font-medium text-gray-700">Description</th>
                                <th className="py-4 px-6 text-left text-sm font-medium text-gray-700">Category</th>
                                <th className="py-4 px-6 text-left text-sm font-medium text-gray-700">Amount</th>
                                <th className="py-4 px-6 text-left text-sm font-medium text-gray-700">Date</th>
                                <th className="py-4 px-6 text-left text-sm font-medium text-gray-700">Actions</th>
                            </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-200">
                            {expenses.map((exp, index) => (
                                <tr key={exp.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="py-4 px-6 text-gray-600">{index + 1}</td>
                                    <td className="py-4 px-6">
                                        {editingId === exp.id ? (
                                            <input
                                                type="text"
                                                value={editForm.description}
                                                onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                            />
                                        ) : (
                                            <span className="font-medium text-gray-800">{exp.description}</span>
                                        )}
                                    </td>

                                    <td className="py-4 px-6 text-gray-600">
                                        {editingId === exp.id ? (
                                            <input
                                                type="text"
                                                value={editForm.category}
                                                onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                            />
                                        ) : (
                                            exp.category || "-"
                                        )}
                                    </td>

                                    <td className="py-4 px-6 font-medium text-gray-800">
                                        {editingId === exp.id ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={editForm.amount}
                                                onChange={(e) => setEditForm((p) => ({ ...p, amount: e.target.value }))}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                            />
                                        ) : (
                                            `$${parseFloat(exp.amount).toFixed(2)}`
                                        )}
                                    </td>

                                    <td className="py-4 px-6 text-gray-600">
                                        {editingId === exp.id ? (
                                            <input
                                                type="date"
                                                value={editForm.date}
                                                onChange={(e) => setEditForm((p) => ({ ...p, date: e.target.value }))}
                                                className="px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                            />
                                        ) : (
                                            exp.date ? new Date(exp.date).toLocaleDateString() : ""
                                        )}
                                    </td>

                                    <td className="py-4 px-6">
                                        {editingId === exp.id ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => saveEdit(exp.id)}
                                                    className="text-green-600 hover:text-green-800 font-medium text-sm mr-4"
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={cancelEdit}
                                                    className="text-gray-600 hover:text-gray-800 font-medium text-sm"
                                                >
                                                    Cancel
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(exp)}
                                                    className="text-indigo-600 hover:text-indigo-800 font-medium text-sm mr-4"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteExpense(exp.id)}
                                                    className="text-red-600 hover:text-red-800 font-medium text-sm"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {expenses.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-gray-500">
                                        No expenses found.
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExpensesPage;