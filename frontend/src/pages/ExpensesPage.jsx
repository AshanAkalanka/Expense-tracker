import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { FiPlus, FiTrash2, FiCalendar, FiTag, FiDollarSign, FiArrowLeft, FiFilter, FiSearch, FiSettings, FiFolder } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { getCurrencySymbol } from "../utils/currency";

const EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Health", "Entertainment", "Education", "Other"];
const INCOME_SOURCES = ["Salary", "Freelance", "Investment", "Gift", "Other"];

const ExpensesPage = () => {
    const [transactions, setTransactions] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [editingType, setEditingType] = useState(null);
    const [editForm, setEditForm] = useState({ description: "", amount: "", date: "", category: "" });

    // Filter & Sort state
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState("All"); // "All", "Income", "Expense"
    const [filterCategory, setFilterCategory] = useState("All");
    const [filterDateFrom, setFilterDateFrom] = useState("");
    const [filterDateTo, setFilterDateTo] = useState("");
    const [filterAmountMin, setFilterAmountMin] = useState("");
    const [filterAmountMax, setFilterAmountMax] = useState("");
    const [sortField, setSortField] = useState("date");
    const [sortDir, setSortDir] = useState("desc");
    const [showFilters, setShowFilters] = useState(false);

    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    const fetchTransactions = async () => {
        try {
            const [resExp, resInc] = await Promise.all([
                axios.get("/api/expenses", { headers: { Authorization: `Bearer ${token}` } }),
                axios.get("/api/incomes", { headers: { Authorization: `Bearer ${token}` } })
            ]);
            const exps = (Array.isArray(resExp.data) ? resExp.data : []).map(e => ({ ...e, _type: 'expense' }));
            const incs = (Array.isArray(resInc.data) ? resInc.data : []).map(i => ({ ...i, _type: 'income', category: i.source }));
            setTransactions([...exps, ...incs]);
        } catch (e) {
            console.error("Failed to fetch transactions");
        }
    };

    useEffect(() => {
        fetchTransactions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const startEdit = (tx) => {
        setEditingId(tx.id);
        setEditingType(tx._type);
        setEditForm({
            description: tx.description ?? "",
            amount: tx.amount ?? "",
            date: tx.date ? String(tx.date).slice(0, 10) : "",
            category: tx.category ?? "",
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditingType(null);
        setEditForm({ description: "", amount: "", date: "", category: "" });
    };

    const saveEdit = async (id) => {
        try {
            if (editingType === 'expense') {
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
            } else {
                await axios.put(
                    `/api/incomes/${id}`,
                    {
                        description: editForm.description,
                        amount: editForm.amount === "" ? null : parseFloat(editForm.amount),
                        date: editForm.date,
                        source: editForm.category,
                    },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            }
            cancelEdit();
            fetchTransactions();
        } catch (e) {
            console.error("Failed to update transaction");
        }
    };

    const deleteTransaction = async (id, type) => {
        if (!window.confirm(`Delete this ${type}?`)) return;
        try {
            if (type === 'expense') {
                await axios.delete(`/api/expenses/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                await axios.delete(`/api/incomes/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            }
            if (editingId === id) cancelEdit();
            fetchTransactions();
        } catch (e) {
            console.error(`Failed to delete ${type}`);
        }
    };

    const toggleSort = (field) => {
        if (sortField === field) {
            setSortDir(d => d === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDir("asc");
        }
    };

    const clearFilters = () => {
        setSearch("");
        setFilterType("All");
        setFilterCategory("All");
        setFilterDateFrom("");
        setFilterDateTo("");
        setFilterAmountMin("");
        setFilterAmountMax("");
        setSortField("date");
        setSortDir("desc");
    };

    const SortIcon = ({ field }) => {
        if (sortField !== field) return <span className="ml-1 opacity-30">&#8597;</span>;
        return <span className="ml-1 text-indigo-500">{sortDir === "asc" ? "↑" : "↓"}</span>;
    };

    const derivedCategories = useMemo(() => {
        const cats = new Set(["All"]);
        transactions.forEach(t => { if (t.category) cats.add(t.category); });
        return Array.from(cats);
    }, [transactions]);

    const filteredTransactions = useMemo(() => {
        let list = [...transactions];

        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(t =>
                (t.description || "").toLowerCase().includes(q) ||
                (t.category || "").toLowerCase().includes(q)
            );
        }
        if (filterType !== "All") {
            list = list.filter(t => t._type === filterType.toLowerCase());
        }
        if (filterCategory !== "All") {
            list = list.filter(t => (t.category || "Uncategorized") === filterCategory);
        }
        if (filterDateFrom) {
            list = list.filter(t => t.date && t.date >= filterDateFrom);
        }
        if (filterDateTo) {
            list = list.filter(t => t.date && t.date <= filterDateTo);
        }
        if (filterAmountMin !== "") {
            list = list.filter(t => parseFloat(t.amount || 0) >= parseFloat(filterAmountMin));
        }
        if (filterAmountMax !== "") {
            list = list.filter(t => parseFloat(t.amount || 0) <= parseFloat(filterAmountMax));
        }

        list.sort((a, b) => {
            let va, vb;
            if (sortField === "amount") { va = parseFloat(a.amount || 0); vb = parseFloat(b.amount || 0); }
            else if (sortField === "description") { va = (a.description || "").toLowerCase(); vb = (b.description || "").toLowerCase(); }
            else if (sortField === "category") { va = (a.category || "").toLowerCase(); vb = (b.category || "").toLowerCase(); }
            else if (sortField === "_type") { va = a._type; vb = b._type; }
            else { va = a.date || ""; vb = b.date || ""; }

            if (va < vb) return sortDir === "asc" ? -1 : 1;
            if (va > vb) return sortDir === "asc" ? 1 : -1;
            return 0;
        });

        return list;
    }, [transactions, search, filterType, filterCategory, filterDateFrom, filterDateTo, filterAmountMin, filterAmountMax, sortField, sortDir]);

    const hasActiveFilters = search || filterType !== "All" || filterCategory !== "All" || filterDateFrom || filterDateTo || filterAmountMin !== "" || filterAmountMax !== "";

    const inputCls = "w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm";
    const filterInputCls = "px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors w-full";

    const totalIncomes = filteredTransactions.filter(t => t._type === 'income').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const totalExpenses = filteredTransactions.filter(t => t._type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const netTotal = totalIncomes - totalExpenses;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 p-4 md:p-8 font-sans transition-colors duration-300">
            <div className="max-w-7xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-800 dark:text-white">All Transactions</h1>
                        <p className="text-gray-500 dark:text-slate-400 mt-1 text-sm">
                            Review, edit, or delete your entire income and expense history.
                            {filteredTransactions.length !== transactions.length && (
                                <span className="ml-2 text-indigo-500 font-semibold">
                                    Showing {filteredTransactions.length} of {transactions.length} results
                                </span>
                            )}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition flex items-center gap-2 text-sm"
                    >
                        Back to Dashboard
                    </button>
                </div>

                {/* Search + Filter Bar */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 p-4 space-y-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        {/* Search */}
                        <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-sm"></span>
                            <input
                                type="text"
                                placeholder="Search description or category..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className={`${filterInputCls} pl-9`}
                            />
                        </div>

                        {/* Type Dropdown */}
                        <select
                            value={filterType}
                            onChange={e => setFilterType(e.target.value)}
                            className={`${filterInputCls} md:w-40`}
                        >
                            <option value="All">All Types</option>
                            <option value="Income">Income</option>
                            <option value="Expense">Expense</option>
                        </select>

                        {/* Category Dropdown */}
                        <select
                            value={filterCategory}
                            onChange={e => setFilterCategory(e.target.value)}
                            className={`${filterInputCls} md:w-44`}
                        >
                            {derivedCategories.map(c => <option key={c} value={c}>{c === "All" ? "All Categories" : c}</option>)}
                        </select>

                        {/* Toggle advanced filters */}
                        <button
                            type="button"
                            onClick={() => setShowFilters(f => !f)}
                            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap ${showFilters ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" : "border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700"}`}
                        >
                            <FiSettings className="w-4 h-4"/> More Filters {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />}
                        </button>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="px-4 py-2 rounded-xl border border-red-200 dark:border-red-500/30 text-red-500 bg-red-50 dark:bg-red-500/10 text-sm font-semibold hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors whitespace-nowrap"
                            >
                                ✕ Clear All
                            </button>
                        )}
                    </div>

                    {/* Advanced Filters Panel */}
                    {showFilters && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Date From</label>
                                <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className={filterInputCls} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Date To</label>
                                <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className={filterInputCls} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Min Amount ($)</label>
                                <input type="number" min="0" step="0.01" placeholder="0.00" value={filterAmountMin} onChange={e => setFilterAmountMin(e.target.value)} className={filterInputCls} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Max Amount ($)</label>
                                <input type="number" min="0" step="0.01" placeholder="9999.99" value={filterAmountMax} onChange={e => setFilterAmountMax(e.target.value)} className={filterInputCls} />
                            </div>
                        </div>
                    )}
                </div>

                {/* Table Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[700px]">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-800">
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">#</th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("_type")}>
                                        Type <SortIcon field="_type" />
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("description")}>
                                        Description <SortIcon field="description" />
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("category")}>
                                        Category <SortIcon field="category" />
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("amount")}>
                                        Amount <SortIcon field="amount" />
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("date")}>
                                        Date <SortIcon field="date" />
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
                                {filteredTransactions.map((tx, index) => (
                                    <tr key={`${tx._type}-${tx.id}`} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                                        <td className="py-4 px-6 text-sm text-gray-500 dark:text-slate-400">{index + 1}</td>

                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${tx._type === 'income'
                                                    ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400'
                                                    : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
                                                }`}>
                                                {tx._type}
                                            </span>
                                        </td>

                                        <td className="py-4 px-6 text-sm">
                                            {editingId === tx.id && editingType === tx._type ? (
                                                <input
                                                    type="text"
                                                    value={editForm.description}
                                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                                    className={inputCls}
                                                />
                                            ) : (
                                                <span className="font-semibold text-gray-800 dark:text-white">{tx.description}</span>
                                            )}
                                        </td>

                                        <td className="py-4 px-6 text-sm">
                                            {editingId === tx.id && editingType === tx._type ? (
                                                <select
                                                    value={editForm.category}
                                                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                                                    className={inputCls}
                                                >
                                                    {tx._type === 'expense' ? EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>) : INCOME_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                                                </select>
                                            ) : (
                                                <span className="inline-flex items-center text-xs font-medium text-gray-500 dark:text-slate-400">
                                                    {tx.category || "Uncategorized"}
                                                </span>
                                            )}
                                        </td>

                                        <td className="py-4 px-6 text-sm">
                                            {editingId === tx.id && editingType === tx._type ? (
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={editForm.amount}
                                                    onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                                                    className={inputCls}
                                                />
                                            ) : (
                                                <span className={`font-bold ${tx._type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                                                    {tx._type === 'income' ? '+' : '-'}{getCurrencySymbol()}{parseFloat(tx.amount || 0).toFixed(2)}
                                                </span>
                                            )}
                                        </td>

                                        <td className="py-4 px-6 text-sm">
                                            {editingId === tx.id && editingType === tx._type ? (
                                                <input
                                                    type="date"
                                                    value={editForm.date}
                                                    onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                                                    className={inputCls}
                                                />
                                            ) : (
                                                <span className="text-gray-500 dark:text-slate-400">
                                                    {tx.date ? new Date(tx.date).toLocaleDateString() : ""}
                                                </span>
                                            )}
                                        </td>

                                        <td className="py-4 px-6 text-right space-x-2">
                                            {editingId === tx.id && editingType === tx._type ? (
                                                <>
                                                    <button onClick={() => saveEdit(tx.id)} className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-bold rounded-lg transition-colors">Save</button>
                                                    <button onClick={cancelEdit} className="px-3 py-1.5 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-200 text-xs font-bold rounded-lg transition-colors">Cancel</button>
                                                </>
                                            ) : (
                                                <>
                                                    <button onClick={() => startEdit(tx)} className="px-3 py-1.5 text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 text-sm font-semibold transition-colors">Edit</button>
                                                    <button onClick={() => deleteTransaction(tx.id, tx._type)} className="px-3 py-1.5 text-red-500 hover:text-red-700 dark:hover:text-red-400 text-sm font-semibold transition-colors">Delete</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}

                                {filteredTransactions.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-gray-400 dark:text-slate-500">
                                            <div className="flex flex-col items-center">
                                                <span className="mb-3 block opacity-50 flex justify-center">{hasActiveFilters ? <FiSearch size={48} /> : <FiFolder size={48} />}</span>
                                                <p className="font-medium text-sm">{hasActiveFilters ? "No transactions match your filters." : "No transactions found."}</p>
                                                {hasActiveFilters && (
                                                    <button onClick={clearFilters} className="mt-3 text-indigo-500 text-sm font-semibold hover:underline">Clear filters</button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer summary */}
                    {filteredTransactions.length > 0 && (
                        <div className="px-6 py-4 bg-gray-200 dark:bg-slate-700/60 border-t border-gray-300 dark:border-slate-600 flex justify-between items-center text-sm text-gray-700 dark:text-slate-300 flex-wrap gap-4">
                            <span>{filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? "s" : ""} shown</span>
                            <div className="flex gap-4">
                                <span className="font-bold text-green-500">Incomes: {getCurrencySymbol()}{totalIncomes.toFixed(2)}</span>
                                <span className="font-bold text-red-500">Expenses: {getCurrencySymbol()}{totalExpenses.toFixed(2)}</span>
                                <span className={`font-bold ${netTotal >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                    Net: {netTotal >= 0 ? '+' : ''}{getCurrencySymbol()}{netTotal.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ExpensesPage;