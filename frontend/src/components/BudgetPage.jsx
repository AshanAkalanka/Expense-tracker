import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { getCurrencySymbol } from "../utils/currency";
import { motion } from "framer-motion";
import { FiArrowLeft, FiArrowRight, FiPlus, FiTarget, FiTrash2, FiEdit2, FiCheck } from "react-icons/fi";
import CategorySelect from "./CategorySelect";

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

    const expenseCategories = useMemo(
        () => Array.from(new Set(expenses.map((expense) => expense.category).filter(Boolean))),
        [expenses]
    );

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

    const CircularProgress = ({ pct, size = 90, color = "#6366f1" }) => {
        const r = (size - 10) / 2;
        const circ = 2 * Math.PI * r;
        const offset = circ - (Math.min(pct, 100) / 100) * circ;
        return (
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e7eb" strokeWidth="8" className="dark:stroke-slate-700" />
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="8"
                    strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
                    style={{ transition: "stroke-dashoffset 0.7s ease" }} />
            </svg>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 font-sans transition-colors duration-300">
            <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <button
                            type="button"
                            onClick={() => navigate("/dashboard")}
                            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-purple-700"
                        >
                            <FiArrowLeft className="h-4 w-4" />
                            Dashboard
                        </button>
                        <h1 className="font-light text-3xl text-slate-950 dark:text-white flex items-center gap-3">
                            <FiTarget className="text-indigo-500" /> Budget Goals
                        </h1>
                        <p className="mt-1 text-sm font-medium text-slate-500">Manage and track your monthly spending limits.</p>
                    </div>
                </div>

                <div className="space-y-8">
                {/* Month selector */}
                <div className="flex items-center justify-center my-8">
                    <div className="inline-flex items-center bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm p-1.5 transition-all hover:shadow-md">
                        <button onClick={prevMonth} className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-700 transition-colors">
                            <FiArrowLeft className="w-5 h-5" strokeWidth={2} />
                        </button>
                        <span className="text-lg font-extrabold text-gray-800 dark:text-white tracking-wide min-w-[160px] text-center">
                            {monthLabel(selectedMonth)}
                        </span>
                        <button onClick={nextMonth} className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-700 transition-colors">
                            <FiArrowRight className="w-5 h-5" strokeWidth={2} />
                        </button>
                    </div>
                </div>

                {/* Add budget form */}
                <div className={card}>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><FiPlus className="text-indigo-500" /> Set Budget Limit</h2>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 items-end sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
                        <CategorySelect type="expense" label="Category" value={category} onChange={setCategory} additionalCategories={expenseCategories} required />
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
                            const pct = (spent / (b.monthlyLimit || 1)) * 100;
                            const displayPct = Math.min(pct, 100);
                            const over = spent > b.monthlyLimit;
                            const warn = pct >= 80;
                            const color = over ? "#ef4444" : warn ? "#fb923c" : "#6366f1";

                            return (
                                <motion.div key={b.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}
                                    className={`${card} flex flex-col items-center text-center relative`}>
                                    {over && <span className="absolute top-3 right-3 px-2 py-0.5 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-full">OVER</span>}
                                    <button onClick={() => handleDelete(b.id)} className="absolute top-3 left-3 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 dark:text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                                        <FiTrash2 className="w-4 h-4" />
                                    </button>
                                    <div className="relative mb-3">
                                        <CircularProgress pct={displayPct} size={96} color={color} />
                                        <div className="absolute inset-0 flex items-center justify-center text-xl text-gray-500 dark:text-gray-400"><FiTarget /></div>
                                    </div>
                                    <p className="font-bold text-gray-900 dark:text-white text-base capitalize">{b.category}</p>
                                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                                        <span className="font-semibold text-gray-700 dark:text-slate-300">{getCurrencySymbol()}{spent.toFixed(2)}</span>
                                        {" "}/{" "}{getCurrencySymbol()}{b.monthlyLimit?.toFixed(2)}
                                    </p>
                                    <div className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{pct.toFixed(0)}% spent</div>
                                    
                                    <div className={`text-xs font-semibold mt-1 ${over ? "text-red-500" : "text-gray-400 dark:text-slate-500"}`}>
                                        {over ? `${getCurrencySymbol()}${(spent - b.monthlyLimit).toFixed(2)} over budget` : `${getCurrencySymbol()}${(b.monthlyLimit - spent).toFixed(2)} remaining`}
                                    </div>

                                    {editId === b.id ? (
                                        <div className="mt-4 flex gap-2 w-full">
                                            <input type="number" value={editLimit} onChange={e => setEditLimit(e.target.value)} placeholder="Limit" min="0" step="0.01"
                                                className="flex-1 min-w-0 text-sm px-3 py-2 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                            <button onClick={() => handleSaveEdit(b.id)} className="w-10 h-10 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-full text-sm transition-all flex items-center justify-center shrink-0"><FiCheck className="w-4 h-4" /></button>
                                            <button onClick={() => setEditId(null)} className="w-10 h-10 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 rounded-full text-sm transition-all flex items-center justify-center shrink-0">✕</button>
                                        </div>
                                    ) : (
                                        <button onClick={() => { setEditId(b.id); setEditLimit(String(b.monthlyLimit)); }}
                                            className="mt-4 px-5 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 text-sm font-bold rounded-full transition-all flex items-center gap-1.5">
                                            <FiEdit2 className="w-3.5 h-3.5" /> Edit Limit
                                        </button>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
        </div>
    );
};

export default BudgetPage;
