import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { getCurrencySymbol } from "../utils/currency";
import { motion } from "framer-motion";
import { FiArrowLeft, FiArrowRight, FiPlus, FiTarget, FiTrash2, FiEdit2, FiCheck } from "react-icons/fi";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const BudgetPage = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const [selectedMonth, setSelectedMonth] = useState(currentMonth);

    const [budgets, setBudgets] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [category, setCategory] = useState("");
    const [limit, setLimit] = useState("");
    const [editId, setEditId] = useState(null);
    const [editLimit, setEditLimit] = useState("");

    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => { fetchBudgets(); fetchExpenses(); }, []);

    const fetchBudgets = async () => {
        try { const r = await axios.get("/api/budgets", { headers }); setBudgets(r.data); }
        catch (e) { console.error(e); }
    };

    const fetchExpenses = async () => {
        try { const r = await axios.get("/api/expenses", { headers }); setExpenses(Array.isArray(r.data) ? r.data : []); }
        catch (e) { console.error(e); }
    };

    const getSpentForCategory = (cat) => {
        const [year, month] = selectedMonth.split("-");
        return expenses.filter(e => {
            if (!e.date) return false;
            const d = new Date(e.date);
            return d.getFullYear() === parseInt(year) && d.getMonth() + 1 === parseInt(month)
                && (e.category || "").toLowerCase() === cat.toLowerCase();
        }).reduce((s, e) => s + parseFloat(e.amount || 0), 0);
    };

    const monthBudgets = budgets.filter(b => b.month === selectedMonth);

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!category || !limit) return;
        await axios.post("/api/budgets", { category, monthlyLimit: parseFloat(limit), month: selectedMonth }, { headers });
        setCategory(""); setLimit("");
        fetchBudgets();
    };

    const handleSaveEdit = async (id) => {
        await axios.post("/api/budgets", { category: budgets.find(b => b.id === id)?.category, monthlyLimit: parseFloat(editLimit), month: selectedMonth }, { headers });
        setEditId(null); setEditLimit("");
        fetchBudgets();
    };

    const handleDelete = async (id) => {
        await axios.delete(`/api/budgets/${id}`, { headers });
        fetchBudgets();
    };

    const card = "bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 p-6 shadow-sm";
    const inputCls = "w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-colors";

    const monthLabel = (m) => {
        const [y, mo] = m.split("-");
        return `${MONTHS[parseInt(mo) - 1]} ${y}`;
    };
    const prevMonth = () => {
        const d = new Date(selectedMonth + "-01");
        d.setMonth(d.getMonth() - 1);
        setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    };
    const nextMonth = () => {
        const d = new Date(selectedMonth + "-01");
        d.setMonth(d.getMonth() + 1);
        setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 font-sans transition-colors duration-300">
            <nav className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 shadow-sm sticky top-0 z-40">
                <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-4">
                    <button onClick={() => navigate("/dashboard")} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
                        <FiArrowLeft className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                    </button>
                    <span className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                        <FiTarget className="text-indigo-500" /> Budget Goals
                    </span>
                </div>
            </nav>

            <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-8">
                {/* Month selector */}
                <div className="flex items-center justify-center gap-6 my-6">
                    <button onClick={prevMonth} className="px-8 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors shadow-sm flex items-center justify-center">
                        <FiArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" strokeWidth={1.5} />
                    </button>
                    <span className="text-2xl font-bold text-[#0f172a] dark:text-white min-w-36 text-center">{monthLabel(selectedMonth)}</span>
                    <button onClick={nextMonth} className="px-8 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors shadow-sm flex items-center justify-center">
                        <FiArrowRight className="w-5 h-5 text-slate-600 dark:text-slate-300" strokeWidth={1.5} />
                    </button>
                </div>

                {/* Add budget form */}
                <div className={card}>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><FiPlus className="text-indigo-500" /> Set Budget Limit</h2>
                    <form onSubmit={handleAdd} className="flex flex-wrap gap-3 items-end">
                        <div className="flex-1 min-w-36">
                            <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1 uppercase tracking-wide">Category</label>
                            <input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Food, Travel" className={inputCls} required />
                        </div>
                        <div className="flex-1 min-w-36">
                            <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1 uppercase tracking-wide">Monthly Limit ($)</label>
                            <input type="number" value={limit} onChange={e => setLimit(e.target.value)} placeholder="0.00" className={inputCls} min="0" step="0.01" required />
                        </div>
                        <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full shadow transition-all text-sm flex items-center gap-2">
                            <FiPlus /> Add Budget
                        </button>
                    </form>
                </div>

                {/* Budget cards */}
                {monthBudgets.length === 0 ? (
                    <div className="text-center py-20 text-gray-400 dark:text-slate-500">
                        <FiTarget className="w-16 h-16 mx-auto mb-4 opacity-30" />
                        <p className="text-lg font-semibold">No budgets set for {monthLabel(selectedMonth)}</p>
                        <p className="text-sm mt-1">Add a category limit above to get started</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {monthBudgets.map((b, i) => {
                            const spent = getSpentForCategory(b.category);
                            const pct = Math.min((spent / (b.monthlyLimit || 1)) * 100, 100);
                            const over = spent > b.monthlyLimit;
                            const warn = pct >= 80;
                            const barColor = over ? "bg-red-500" : warn ? "bg-orange-400" : "bg-indigo-500";
                            return (
                                <motion.div key={b.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className={card}>
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white text-base capitalize">{b.category}</p>
                                            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Limit: <span className="font-semibold text-gray-700 dark:text-slate-200">{getCurrencySymbol()}{b.monthlyLimit?.toFixed(2)}</span></p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {over && <span className="px-2 py-0.5 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-full">OVER</span>}
                                            {editId === b.id ? (
                                                <>
                                                    <input type="number" value={editLimit} onChange={e => setEditLimit(e.target.value)}
                                                        className="w-24 text-sm px-2 py-1 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100" />
                                                    <button onClick={() => handleSaveEdit(b.id)} className="p-1.5 text-green-500 hover:text-green-700"><FiCheck /></button>
                                                </>
                                            ) : (
                                                <button onClick={() => { setEditId(b.id); setEditLimit(String(b.monthlyLimit)); }} className="p-1.5 text-gray-400 hover:text-indigo-500 transition-colors"><FiEdit2 className="w-4 h-4" /></button>
                                            )}
                                            <button onClick={() => handleDelete(b.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"><FiTrash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className={`font-bold ${over ? "text-red-500" : "text-gray-700 dark:text-slate-200"}`}>{getCurrencySymbol()}{spent.toFixed(2)} spent</span>
                                        <span className="text-gray-400 dark:text-slate-500">{pct.toFixed(0)}%</span>
                                    </div>
                                    <div className="w-full h-3 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: "easeOut" }}
                                            className={`h-full rounded-full ${barColor}`} />
                                    </div>
                                    <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
                                        {over ? `${getCurrencySymbol()}${(spent - b.monthlyLimit).toFixed(2)} over budget` : `${getCurrencySymbol()}${(b.monthlyLimit - spent).toFixed(2)} remaining`}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BudgetPage;
