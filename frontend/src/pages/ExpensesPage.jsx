import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
    FiArrowDown,
    FiArrowUp,
    FiCalendar,
    FiDollarSign,
    FiFileText,
    FiFolder,
    FiHash,
    FiMoreHorizontal,
    FiRepeat,
    FiSearch,
    FiSettings,
    FiTag,
    FiTrash,
    FiArrowLeft
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { getCurrencySymbol } from "../utils/currency";
import CategorySelect from "../components/CategorySelect";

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
        if (sortField !== field) return <FiArrowUp className="h-3.5 w-3.5 text-slate-300" />;
        return sortDir === "asc"
            ? <FiArrowUp className="h-3.5 w-3.5 text-purple-600" />
            : <FiArrowDown className="h-3.5 w-3.5 text-purple-600" />;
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

    const inputCls = "w-full px-4 py-2.5 rounded-full border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm";
    const filterInputCls = "px-4 py-2.5 rounded-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors w-full";

    const totalIncomes = filteredTransactions.filter(t => t._type === 'income').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const totalExpenses = filteredTransactions.filter(t => t._type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const netTotal = totalIncomes - totalExpenses;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 p-4 md:p-8 font-sans transition-colors duration-300">
            <div className="mx-auto w-full max-w-7xl pb-10">
                {/* Header */}
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <button
                            type="button"
                            onClick={() => navigate("/dashboard")}
                            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-purple-700"
                        >
                            <FiArrowLeft className="h-4 w-4" />
                            Dashboard
                        </button>
                        <h1 className="font-light text-3xl text-slate-950 dark:text-white">All Transactions</h1>
                        <p className="mt-1 text-sm font-medium text-slate-500">
                            Review, edit, or delete your entire income and expense history.
                            {filteredTransactions.length !== transactions.length && (
                                <span className="ml-2 text-indigo-500 font-semibold">
                                    Showing {filteredTransactions.length} of {transactions.length} results
                                </span>
                            )}
                        </p>
                    </div>
                </div>

                {/* Search + Filter Bar */}
                <div className="mb-6 flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                        {/* Search */}
                        <div className="relative flex-1 w-full">
                            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search transactions..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full bg-gray-100 dark:bg-slate-800 border border-transparent hover:border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-base text-gray-800 dark:text-white placeholder-gray-500 rounded-full pl-12 pr-4 py-3.5 transition-all"
                            />
                        </div>

                        {/* Dropdowns */}
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            <select
                                value={filterType}
                                onChange={e => setFilterType(e.target.value)}
                                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-full px-4 py-2.5 text-sm font-semibold text-gray-600 dark:text-slate-300 focus:ring-2 focus:ring-indigo-400 outline-none cursor-pointer"
                            >
                                <option value="All">All Types</option>
                                <option value="Income">Income</option>
                                <option value="Expense">Expense</option>
                            </select>

                            <select
                                value={filterCategory}
                                onChange={e => setFilterCategory(e.target.value)}
                                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-full px-4 py-2.5 text-sm font-semibold text-gray-600 dark:text-slate-300 focus:ring-2 focus:ring-indigo-400 outline-none cursor-pointer max-w-[150px]"
                            >
                                {derivedCategories.map(c => <option key={c} value={c}>{c === "All" ? "All Categories" : c}</option>)}
                            </select>

                            <button
                                type="button"
                                onClick={() => setShowFilters(f => !f)}
                                className={`p-3 rounded-full transition-colors border ${showFilters ? "bg-indigo-100 border-indigo-200 dark:bg-indigo-500/20 text-indigo-600" : "bg-white border-gray-200 text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400"}`}
                            >
                                <FiSettings className="w-4 h-4"/>
                            </button>
                        </div>
                    </div>

                    {/* Advanced Filters Panel */}
                    {showFilters && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Date From</label>
                                <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className={filterInputCls} />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Date To</label>
                                <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className={filterInputCls} />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Min Amount ($)</label>
                                <input type="number" min="0" step="0.01" placeholder="0.00" value={filterAmountMin} onChange={e => setFilterAmountMin(e.target.value)} className={filterInputCls} />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Max Amount ($)</label>
                                <input type="number" min="0" step="0.01" placeholder="9999.99" value={filterAmountMax} onChange={e => setFilterAmountMax(e.target.value)} className={filterInputCls} />
                            </div>
                            {hasActiveFilters && (
                                <div className="lg:col-span-4 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="px-4 py-2 rounded-full text-red-500 bg-red-50 dark:bg-red-500/10 text-xs font-bold hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
                                    >
                                        Clear All Filters
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Table Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[700px]">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-800">
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                                        <span className="inline-flex items-center gap-2"><FiHash className="h-4 w-4 text-purple-500" /><span>#</span></span>
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("_type")}>
                                        <span className="inline-flex items-center gap-2"><FiRepeat className="h-4 w-4 text-purple-500" />Type <SortIcon field="_type" /></span>
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("description")}>
                                        <span className="inline-flex items-center gap-2"><FiFileText className="h-4 w-4 text-purple-500" />Description <SortIcon field="description" /></span>
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("category")}>
                                        <span className="inline-flex items-center gap-2"><FiTag className="h-4 w-4 text-purple-500" />Category <SortIcon field="category" /></span>
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("amount")}>
                                        <span className="inline-flex items-center gap-2"><FiDollarSign className="h-4 w-4 text-purple-500" />Amount <SortIcon field="amount" /></span>
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-indigo-500 transition-colors" onClick={() => toggleSort("date")}>
                                        <span className="inline-flex items-center gap-2"><FiCalendar className="h-4 w-4 text-purple-500" />Date <SortIcon field="date" /></span>
                                    </th>
                                    <th className="py-4 px-6 text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider text-right">
                                        <span className="inline-flex w-full items-center justify-end gap-2"><FiMoreHorizontal className="h-4 w-4 text-purple-500" />Actions</span>
                                    </th>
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
                                                <CategorySelect
                                                    type={tx._type === "expense" ? "expense" : "income"}
                                                    value={editForm.category}
                                                    onChange={(value) => setEditForm({ ...editForm, category: value })}
                                                    additionalCategories={derivedCategories.filter((item) => item !== "All")}
                                                    className="min-w-56"
                                                />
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

                                        <td className="py-4 px-6 text-right space-x-3 whitespace-nowrap">
                                            {editingId === tx.id && editingType === tx._type ? (
                                                <div className="flex items-center justify-end gap-2">
                                                    <button onClick={() => saveEdit(tx.id)} className="p-1.5 bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-500/20 dark:text-green-400 rounded-full transition-colors"><FiArrowUp className="w-4 h-4 rotate-90" /></button>
                                                    <button onClick={cancelEdit} className="p-1.5 bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-400 rounded-full transition-colors"><FiRepeat className="w-4 h-4 rotate-45" /></button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-end gap-3 transition-opacity">
                                                    <button onClick={() => startEdit(tx)} className="p-1.5 rounded-full text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400 transition-colors">
                                                        <FiSettings className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => deleteTransaction(tx.id, tx._type)} className="p-1.5 rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors">
                                                        <FiTrash className="w-4 h-4" />
                                                    </button>
                                                </div>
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
