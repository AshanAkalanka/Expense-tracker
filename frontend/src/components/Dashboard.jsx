import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Pie, Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    ArcElement, Tooltip, Legend,
    LineElement, PointElement, CategoryScale, LinearScale, Filler,
} from "chart.js";
import { getCurrencySymbol } from "../utils/currency";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import {
    ArrowUpRight,
    BellRing,
    CircleMinus,
    CirclePlus,
    FileChartColumn,
    Landmark,
    PiggyBank,
    Repeat2,
    Settings,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import CategorySelect from "./CategorySelect";

ChartJS.register(ArcElement, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, Filler);

const PALETTE = ["#6366f1","#22c55e","#f59e0b","#ef4444","#3b82f6","#ec4899","#14b8a6","#f97316","#8b5cf6","#06b6d4","#84cc16","#e11d48"];
const CURRENCIES = ["USD","EUR","GBP","LKR","INR","JPY","AUD","CAD","SGD","AED"];
const MONTH_LABELS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const expenseActionImage = "https://images.unsplash.com/photo-1725258080098-727051947997?auto=format&fit=crop&w=1000&q=82";
const incomeActionImage = "https://images.unsplash.com/photo-1633158829875-e5316a358c6f?auto=format&fit=crop&w=1000&q=82";
const reportsActionImage = "https://images.unsplash.com/photo-1707902665498-a202981fb5ac?auto=format&fit=crop&w=1000&q=82";

const sym = getCurrencySymbol;

const MiniCalendar = () => {
    const [date, setDate] = useState(new Date());

    const prevMonth = () => {
        setDate(new Date(date.getFullYear(), date.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setDate(new Date(date.getFullYear(), date.getMonth() + 1, 1));
    };

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const days = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

    // Get days in month
    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    const daysInMonth = getDaysInMonth(date.getFullYear(), date.getMonth());

    const today = new Date();
    const isCurrentMonth = today.getMonth() === date.getMonth() && today.getFullYear() === date.getFullYear();

    const blanks = Array(firstDay).fill(null);
    const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="material-symbols-rounded text-indigo-500 text-[18px]">calendar_month</span>
                Calendar
            </h3>

            <div className="flex items-center justify-between mb-6">
                <button onClick={prevMonth} className="px-5 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors flex items-center justify-center">
                    <FiArrowLeft className="w-5 h-5 text-gray-600" strokeWidth={1.5} />
                </button>
                <span className="text-base font-extrabold text-slate-800">{monthNames[date.getMonth()]} {date.getFullYear()}</span>
                <button onClick={nextMonth} className="px-5 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors flex items-center justify-center">
                    <FiArrowRight className="w-5 h-5 text-gray-600" strokeWidth={1.5} />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {days.map(d => (
                    <div key={d} className="text-[10px] font-bold text-gray-400">{d}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2 gap-x-1 text-center text-sm">
                {blanks.map((_, i) => <div key={`blank-${i}`} />)}
                {monthDays.map(d => {
                    const isToday = isCurrentMonth && today.getDate() === d;
                    return (
                        <div key={d} className="flex justify-center">
                            <span className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-semibold ${isToday ? 'bg-indigo-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50 cursor-pointer'}`}>
                                {d}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const Dashboard = () => {
    // ── Expenses state ──
    const [expenses, setExpenses] = useState([]);
    const [description, setDescription] = useState("");
    const [amount, setAmount] = useState("");
    const [date, setDate] = useState("");
    const [category, setCategory] = useState("");
    const [tags, setTags] = useState("");
    const [notes, setNotes] = useState("");
    const [currency, setCurrency] = useState("USD");
    const [totalExpenses, setTotalExpenses] = useState(0);

    // ── Income state ──
    const [incomes, setIncomes] = useState([]);
    const [incomeDescription, setIncomeDescription] = useState("");
    const [incomeAmount, setIncomeAmount] = useState("");
    const [incomeDate, setIncomeDate] = useState("");
    const [incomeSource, setIncomeSource] = useState("");

    // ── Recurring & Bills ──
    const [recurring, setRecurring] = useState([]);
    const [bills, setBills] = useState([]);
    const [rForm, setRForm] = useState({ type: "expense", description: "", amount: "", category: "", frequency: "MONTHLY", nextDueDate: "" });
    const [bForm, setBForm] = useState({ name: "", amount: "", dueDay: "", category: "" });

    // ── Editing ──
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ description: "", amount: "", date: "", category: "" });

    // ── UI state ──
    const [user, setUser] = useState(null);
    const [modal, setModal] = useState(null); // "expense"|"income"|"recurring"|"bill"|null
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const closeModal = () => setModal(null);
    const profileRef = useRef(null);
    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    // ── Fetch all data ──
    useEffect(() => {
        fetchExpenses(); fetchIncomes(); fetchMe(); fetchRecurring(); fetchBills();
    }, []);

    useEffect(() => {
        setTotalExpenses(expenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0));
    }, [expenses]);

    useEffect(() => {
        const handler = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) setIsProfileOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const fetchExpenses = async () => {
        try {
            const res = await axios.get("/api/expenses", { headers: { Authorization: `Bearer ${token}` } });
            const sorted = Array.isArray(res.data) ? [...res.data].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)) : [];
            setExpenses(sorted);
        } catch (e) { console.error(e); }
    };
    const fetchIncomes = async () => {
        try {
            const res = await axios.get("/api/incomes", { headers: { Authorization: `Bearer ${token}` } });
            setIncomes(Array.isArray(res.data) ? res.data : []);
        } catch (e) { console.error(e); }
    };
    const fetchMe = async () => {
        try {
            const res = await axios.get("/api/users/me", { headers: { Authorization: `Bearer ${token}` } });
            setUser(res.data);
        } catch { }
    };
    const fetchRecurring = async () => {
        try {
            const r = await axios.get("/api/recurring", { headers: { Authorization: `Bearer ${token}` } });
            setRecurring(Array.isArray(r.data) ? r.data : []);
        } catch (e) { console.error(e); }
    };
    const fetchBills = async () => {
        try {
            const r = await axios.get("/api/bills", { headers: { Authorization: `Bearer ${token}` } });
            setBills(Array.isArray(r.data) ? r.data : []);
        } catch (e) { console.error(e); }
    };

    // ── Mutations ──
    const addExpense = async (e) => {
        e.preventDefault();
        try {
            await axios.post("/api/expenses", { description, amount, date, category, tags, notes, currency }, { headers: { Authorization: `Bearer ${token}` } });
            setDescription(""); setAmount(""); setDate(""); setCategory(""); setTags(""); setNotes("");
            fetchExpenses(); closeModal();
        } catch (err) { console.error(err); }
    };
    const addIncome = async (e) => {
        e.preventDefault();
        try {
            await axios.post("/api/incomes", { description: incomeDescription, amount: parseFloat(incomeAmount), date: incomeDate, source: incomeSource }, { headers: { Authorization: `Bearer ${token}` } });
            setIncomeDescription(""); setIncomeAmount(""); setIncomeDate(""); setIncomeSource("");
            fetchIncomes(); closeModal();
        } catch (err) { console.error(err); }
    };
    const deleteExpense = async (id) => {
        if (!window.confirm("Delete this expense?")) return;
        try { await axios.delete(`/api/expenses/${id}`, { headers: { Authorization: `Bearer ${token}` } }); if (editingId === id) cancelEdit(); fetchExpenses(); }
        catch (err) { console.error(err); }
    };
    const deleteIncome = async (id) => {
        if (!window.confirm("Delete this income entry?")) return;
        try { await axios.delete(`/api/incomes/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchIncomes(); }
        catch (err) { console.error(err); }
    };
    const startEdit = (exp) => { setEditingId(exp.id); setEditForm({ description: exp.description ?? "", amount: exp.amount ?? "", date: exp.date ? String(exp.date).slice(0,10) : "", category: exp.category ?? "" }); };
    const cancelEdit = () => { setEditingId(null); setEditForm({ description: "", amount: "", date: "", category: "" }); };
    const saveEdit = async (id) => {
        try {
            await axios.put(`/api/expenses/${id}`, { description: editForm.description, amount: editForm.amount === "" ? null : parseFloat(editForm.amount), date: editForm.date, category: editForm.category }, { headers: { Authorization: `Bearer ${token}` } });
            cancelEdit(); fetchExpenses();
        } catch (err) { console.error(err); }
    };
    const addRecurring = async (e) => {
        e.preventDefault();
        try {
            await axios.post("/api/recurring", rForm, { headers: { Authorization: `Bearer ${token}` } });
            setRForm({ type: "expense", description: "", amount: "", category: "", frequency: "MONTHLY", nextDueDate: "" });
            fetchRecurring(); closeModal();
        } catch (err) { console.error(err); }
    };
    const deleteRecurring = async (id) => { await axios.delete(`/api/recurring/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchRecurring(); };
    const executeRecurring = async (id) => { await axios.post(`/api/recurring/${id}/execute`, {}, { headers: { Authorization: `Bearer ${token}` } }); fetchRecurring(); fetchExpenses(); fetchIncomes(); };
    const addBill = async (e) => {
        e.preventDefault();
        try {
            await axios.post("/api/bills", bForm, { headers: { Authorization: `Bearer ${token}` } });
            setBForm({ name: "", amount: "", dueDay: "", category: "" });
            fetchBills(); closeModal();
        } catch (err) { console.error(err); }
    };
    const payBill = async (id) => { await axios.put(`/api/bills/${id}/pay`, {}, { headers: { Authorization: `Bearer ${token}` } }); fetchBills(); };
    const deleteBill = async (id) => { await axios.delete(`/api/bills/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchBills(); };
    const downloadPdf = async (period) => {
        try {
            const res = await axios.get(`/api/expenses/pdf/${period}`, { headers: { Authorization: `Bearer ${token}` }, responseType: "blob" });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement("a"); link.href = url;
            link.setAttribute("download", `expenses_${period}.pdf`);
            document.body.appendChild(link); link.click(); link.remove();
        } catch (err) { console.error(err); }
    };
    const handleLogout = () => { localStorage.removeItem("token"); sessionStorage.removeItem("token"); navigate("/login"); };

    // ── Derived ──
    const totalIncome = useMemo(() => incomes.reduce((s, i) => s + parseFloat(i.amount || 0), 0), [incomes]);
    const netBalance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

    const currentMonthTotal = useMemo(() => {
        const now = new Date();
        return expenses.reduce((sum, exp) => {
            const d = exp.date ? new Date(exp.date) : null;
            if (!d || d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return sum;
            return sum + parseFloat(exp.amount || 0);
        }, 0);
    }, [expenses]);

    const categoryData = useMemo(() => {
        const map = {};
        expenses.forEach(exp => { const cat = exp.category || "Other"; map[cat] = (map[cat] || 0) + parseFloat(exp.amount || 0); });
        return map;
    }, [expenses]);

    const pieLabels = Object.keys(categoryData);
    const pieValues = pieLabels.map(k => categoryData[k]);
    const pieColors = pieLabels.map((_, i) => PALETTE[i % PALETTE.length]);
    const pieData = { labels: pieLabels, datasets: [{ data: pieValues, backgroundColor: pieColors, borderWidth: 0, hoverOffset: 6 }] };
    const pieOptions = { responsive: true, maintainAspectRatio: true, cutout: "70%", plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${sym()}${ctx.raw.toFixed(2)}` } } } };

    const trendsData = useMemo(() => {
        const now = new Date();
        const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1); return { label: MONTH_LABELS[d.getMonth()], year: d.getFullYear(), month: d.getMonth() }; });
        const expByMonth = months.map(m => expenses.filter(e => { if (!e.date) return false; const d = new Date(e.date); return d.getFullYear() === m.year && d.getMonth() === m.month; }).reduce((s, e) => s + parseFloat(e.amount || 0), 0));
        const incByMonth = months.map(m => incomes.filter(i => { if (!i.date) return false; const d = new Date(i.date); return d.getFullYear() === m.year && d.getMonth() === m.month; }).reduce((s, i) => s + parseFloat(i.amount || 0), 0));
        return {
            labels: months.map(m => m.label),
            datasets: [
                { label: "Expenses", data: expByMonth, borderColor: "#ef4444", backgroundColor: "rgba(239,68,68,0.08)", fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: "#ef4444" },
                { label: "Income", data: incByMonth, borderColor: "#22c55e", backgroundColor: "rgba(34,197,94,0.08)", fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: "#22c55e" },
            ],
        };
    }, [expenses, incomes]);

    const trendsOptions = {
        responsive: true, maintainAspectRatio: true,
        plugins: { legend: { labels: { color: "#6b7280", font: { size: 12 }, boxWidth: 10 } } },
        scales: {
            x: { ticks: { color: "#9ca3af", font: { size: 12 } }, grid: { display: false }, border: { display: false } },
            y: { ticks: { color: "#9ca3af", font: { size: 12 }, callback: v => `${sym()}${v}` }, grid: { color: "#f3f4f6" }, border: { display: false } },
        },
    };

    const insights = useMemo(() => {
        const msgs = [];
        if (netBalance > 0) msgs.push({ icon: "check_circle", text: `Great! Net balance is +${sym()}${netBalance.toFixed(2)}.`, color: "text-green-600", bg: "bg-green-50" });
        if (netBalance < 0) msgs.push({ icon: "warning", text: `Spending exceeds income by ${sym()}${Math.abs(netBalance).toFixed(2)}.`, color: "text-red-600", bg: "bg-red-50" });
        if (expenses.length >= 2) { const [top] = Object.entries(categoryData).sort((a, b) => b[1] - a[1]); if (top) msgs.push({ icon: "bar_chart", text: `"${top[0]}" is your top category at ${sym()}${top[1].toFixed(2)}.`, color: "text-indigo-600", bg: "bg-indigo-50" }); }
        if (currentMonthTotal > 0) msgs.push({ icon: "calendar_today", text: `This month: ${sym()}${currentMonthTotal.toFixed(2)} spent.`, color: "text-purple-600", bg: "bg-purple-50" });
        if (bills.filter(b => !b.paid).length > 0) msgs.push({ icon: "notifications", text: `${bills.filter(b => !b.paid).length} unpaid bill(s) this month.`, color: "text-orange-600", bg: "bg-orange-50" });
        return msgs.slice(0, 4);
    }, [expenses, incomes, netBalance, currentMonthTotal, categoryData, bills]);

    const getDisplayName = () => {
        if (!user) { try { const p = JSON.parse(atob((token || "..").split(".")[1])); return p.sub || p.username || "User"; } catch { return "User"; } }
        if (user.firstName || user.lastName) return `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username || "User";
        return user.fullName || user.username || "User";
    };

    const inputCls = "w-full px-4 py-2.5 rounded-full border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm";
    const labelCls = "block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5";

    // ── Quick action cards ──
    const primaryActions = [
        { label: "Add expense", detail: "Record new spending", icon: CircleMinus, image: expenseActionImage, action: () => setModal("expense") },
        { label: "Add income", detail: "Record money received", icon: CirclePlus, image: incomeActionImage, action: () => setModal("income") },
        { label: "View reports", detail: "Understand your trends", icon: FileChartColumn, image: reportsActionImage, action: () => navigate("/reports") },
    ];

    const secondaryActions = [
        { label: "Recurring", icon: Repeat2, action: () => setModal("recurring") },
        { label: "Bill reminder", icon: BellRing, action: () => setModal("bill") },
        { label: "Settings", icon: Settings, action: () => navigate("/account-settings") },
    ];

    return (
        <div className="min-h-screen bg-gray-50 font-sans">

            {/* ── MODAL ── */}
            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={closeModal}>
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                    <div
                        className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg p-7 z-10"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                    modal === "expense" ? "bg-red-50" : modal === "income" ? "bg-green-50" : modal === "recurring" ? "bg-indigo-50" : "bg-orange-50"
                                }`}>
                                    <span className={`material-symbols-rounded ${
                                        modal === "expense" ? "text-red-500" : modal === "income" ? "text-green-500" : modal === "recurring" ? "text-indigo-500" : "text-orange-500"
                                    }`}>
                                        {modal === "expense" ? "remove_circle" : modal === "income" ? "add_circle" : modal === "recurring" ? "autorenew" : "notifications"}
                                    </span>
                                </div>
                                <h2 className="text-xl font-extrabold text-gray-900">
                                    {modal === "expense" ? "Add Expense" : modal === "income" ? "Add Income" : modal === "recurring" ? "Add Recurring" : "Add Bill Reminder"}
                                </h2>
                            </div>
                            <button onClick={closeModal} className="p-2 rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
                                <span className="material-symbols-rounded">close</span>
                            </button>
                        </div>

                        {/* Expense Form */}
                        {modal === "expense" && (
                            <form onSubmit={addExpense} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><label className={labelCls}>Description *</label><input type="text" placeholder="e.g. Grocery shopping" value={description} onChange={e => setDescription(e.target.value)} className={inputCls} required /></div>
                                    <div>
                                        <label className={labelCls}>Amount *</label>
                                        <input type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} className={inputCls} step="0.01" required />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <CategorySelect type="expense" label="Category" value={category} onChange={setCategory} />
                                    <div><label className={labelCls}>Date *</label><input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputCls} required /></div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><label className={labelCls}>Tags</label><input type="text" placeholder="work, travel" value={tags} onChange={e => setTags(e.target.value)} className={inputCls} /></div>
                                    <div><label className={labelCls}>Notes</label><input type="text" placeholder="Optional details" value={notes} onChange={e => setNotes(e.target.value)} className={inputCls} /></div>
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button type="submit" className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-full transition-all flex items-center justify-center gap-2">
                                        <span className="material-symbols-rounded text-[18px]">add</span> Add Expense
                                    </button>
                                    <button type="button" onClick={closeModal} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-full transition-all">Cancel</button>
                                </div>
                            </form>
                        )}

                        {/* Income Form */}
                        {modal === "income" && (
                            <form onSubmit={addIncome} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><label className={labelCls}>Description *</label><input type="text" placeholder="e.g. Monthly salary" value={incomeDescription} onChange={e => setIncomeDescription(e.target.value)} className={inputCls} required /></div>
                                    <div><label className={labelCls}>Amount *</label><input type="number" placeholder="0.00" value={incomeAmount} onChange={e => setIncomeAmount(e.target.value)} className={inputCls} step="0.01" required /></div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <CategorySelect type="income" label="Source" value={incomeSource} onChange={setIncomeSource} />
                                    <div><label className={labelCls}>Date *</label><input type="date" value={incomeDate} onChange={e => setIncomeDate(e.target.value)} className={inputCls} required /></div>
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button type="submit" className="flex-1 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-full transition-all flex items-center justify-center gap-2">
                                        <span className="material-symbols-rounded text-[18px]">add</span> Add Income
                                    </button>
                                    <button type="button" onClick={closeModal} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-full transition-all">Cancel</button>
                                </div>
                            </form>
                        )}

                        {/* Recurring Form */}
                        {modal === "recurring" && (
                            <form onSubmit={addRecurring} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><label className={labelCls}>Type</label>
                                        <select value={rForm.type} onChange={e => setRForm({ ...rForm, type: e.target.value })} className={inputCls}>
                                            <option value="expense">Expense</option><option value="income">Income</option>
                                        </select>
                                    </div>
                                    <div><label className={labelCls}>Frequency</label>
                                        <select value={rForm.frequency} onChange={e => setRForm({ ...rForm, frequency: e.target.value })} className={inputCls}>
                                            <option value="DAILY">Daily</option><option value="WEEKLY">Weekly</option><option value="MONTHLY">Monthly</option>
                                        </select>
                                    </div>
                                </div>
                                <div><label className={labelCls}>Description *</label><input placeholder="e.g. Netflix subscription" value={rForm.description} onChange={e => setRForm({ ...rForm, description: e.target.value })} className={inputCls} required /></div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><label className={labelCls}>Amount *</label><input type="number" placeholder="0.00" value={rForm.amount} onChange={e => setRForm({ ...rForm, amount: e.target.value })} className={inputCls} required /></div>
                                    <div><label className={labelCls}>Next Due Date *</label><input type="date" value={rForm.nextDueDate} onChange={e => setRForm({ ...rForm, nextDueDate: e.target.value })} className={inputCls} required /></div>
                                </div>
                                <CategorySelect type={rForm.type === "income" ? "income" : "expense"} label="Category" value={rForm.category} onChange={(value) => setRForm({ ...rForm, category: value })} />
                                <div className="flex gap-3 pt-2">
                                    <button type="submit" className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full transition-all flex items-center justify-center gap-2">
                                        <span className="material-symbols-rounded text-[18px]">save</span> Save Recurring
                                    </button>
                                    <button type="button" onClick={closeModal} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-full transition-all">Cancel</button>
                                </div>
                            </form>
                        )}

                        {/* Bill Form */}
                        {modal === "bill" && (
                            <form onSubmit={addBill} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><label className={labelCls}>Bill Name *</label><input placeholder="e.g. Electricity" value={bForm.name} onChange={e => setBForm({ ...bForm, name: e.target.value })} className={inputCls} required /></div>
                                    <div><label className={labelCls}>Amount *</label><input type="number" placeholder="0.00" value={bForm.amount} onChange={e => setBForm({ ...bForm, amount: e.target.value })} className={inputCls} required /></div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><label className={labelCls}>Due Day (1–31) *</label><input type="number" min="1" max="31" placeholder="e.g. 15" value={bForm.dueDay} onChange={e => setBForm({ ...bForm, dueDay: e.target.value })} className={inputCls} required /></div>
                                    <CategorySelect type="expense" label="Category" value={bForm.category} onChange={(value) => setBForm({ ...bForm, category: value })} />
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button type="submit" className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full transition-all flex items-center justify-center gap-2">
                                        <span className="material-symbols-rounded text-[18px]">save</span> Save Bill
                                    </button>
                                    <button type="button" onClick={closeModal} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-full transition-all">Cancel</button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* ── MAIN CONTENT ── */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

                {/* ── TOP HEADER ── */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="font-light text-3xl text-slate-950">Dashboard</h1>
                        <p className="mt-1 text-sm font-medium text-slate-500">Welcome back, {getDisplayName()}. Here is your money overview.</p>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3" ref={profileRef}>
                        <button onClick={() => setModal("expense")} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-red-500 px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-red-600 sm:flex-none sm:px-5">
                            <CircleMinus className="h-4 w-4" /> Add Expense
                        </button>
                        <button onClick={() => setModal("income")} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-purple-600 px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-purple-700 sm:flex-none sm:px-5">
                            <CirclePlus className="h-4 w-4" /> Add Income
                        </button>

                        {/* Profile dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(p => !p)}
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-600 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-purple-700"
                            >
                                {user?.profilePictureUrl
                                    ? <img src={user.profilePictureUrl} alt="" className="h-11 w-11 rounded-full object-cover" />
                                    : (getDisplayName().charAt(0).toUpperCase())}
                            </button>
                            {isProfileOpen && (
                                <div className="absolute right-0 top-12 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-30">
                                    <div className="px-4 py-2 border-b border-gray-100 mb-1">
                                        <p className="font-bold text-gray-900 text-sm truncate">{getDisplayName()}</p>
                                        <p className="text-xs text-gray-400 truncate">{user?.email || ""}</p>
                                    </div>
                                    {[
                                        { label: "Profile", icon: "person", path: "/profile" },
                                        { label: "Settings", icon: "settings", path: "/account-settings" },
                                    ].map(item => (
                                        <button key={item.path} onClick={() => { navigate(item.path); setIsProfileOpen(false); }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                                            <span className="material-symbols-rounded text-[18px] text-gray-400">{item.icon}</span>{item.label}
                                        </button>
                                    ))}
                                    <div className="border-t border-gray-100 mt-1 pt-1">
                                        <button onClick={handleLogout} className="mx-2 flex w-[calc(100%-1rem)] items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700">
                                            <span className="material-symbols-rounded text-[21px] leading-none" aria-hidden="true">toggle_on</span> Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── OVERVIEW CARDS ── */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        { label: "Total income", value: `${sym()}${totalIncome.toFixed(2)}`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50", note: "Recorded income" },
                        { label: "Total expenses", value: `${sym()}${totalExpenses.toFixed(2)}`, icon: TrendingDown, color: "text-red-600", bg: "bg-red-50", note: "Recorded spending" },
                        { label: "Net balance", value: `${netBalance < 0 ? "-" : ""}${sym()}${Math.abs(netBalance).toFixed(2)}`, icon: Landmark, color: netBalance >= 0 ? "text-blue-600" : "text-red-600", bg: netBalance >= 0 ? "bg-blue-50" : "bg-red-50", note: "Current position" },
                        { label: "Savings rate", value: `${savingsRate.toFixed(1)}%`, icon: PiggyBank, color: "text-purple-600", bg: "bg-purple-50", note: "Income retained" },
                    ].map(card => (
                        <div key={card.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-bold uppercase text-slate-500">{card.label}</p>
                                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.bg}`}>
                                    <card.icon className={`h-4 w-4 ${card.color}`} />
                                </div>
                            </div>
                            <p className="mb-2 text-2xl font-extrabold text-slate-950">{card.value}</p>
                            <span className="text-xs font-semibold text-slate-400">{card.note}</span>
                        </div>
                    ))}
                </div>

                {/* ── QUICK ACTIONS ── */}
                <section className="py-2">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase text-purple-700">Money workspace</p>
                            <h2 className="mt-1 font-light text-3xl text-slate-950">What would you like to do?</h2>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {secondaryActions.map(action => {
                                const Icon = action.icon;
                                return (
                                    <button key={action.label} type="button" onClick={action.action} className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700">
                                        <Icon className="h-4 w-4" /> {action.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-3">
                        {primaryActions.map(action => {
                            const Icon = action.icon;
                            return (
                                <button
                                    key={action.label}
                                    type="button"
                                    onClick={action.action}
                                    className="group relative aspect-square overflow-hidden rounded-none bg-slate-900 text-left shadow-sm transition-shadow hover:shadow-lg"
                                >
                                    <img src={action.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                    <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                                    <span className="absolute inset-x-0 bottom-0 p-6 text-white">
                                        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/10 backdrop-blur"><Icon className="h-5 w-5" /></span>
                                        <span className="flex items-end justify-between gap-4">
                                            <span>
                                                <span className="block font-light text-2xl">{action.label}</span>
                                                <span className="mt-1 block text-xs font-bold uppercase text-white/80">{action.detail}</span>
                                            </span>
                                            <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* ── CHARTS ROW ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Expenses Overview (Doughnut) */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-base font-extrabold text-gray-900 mb-4">Expenses Overview</h2>
                        {pieLabels.length > 0 ? (
                            <div className="flex items-center gap-6">
                                <div className="w-44 h-44 relative shrink-0">
                                    <Pie data={pieData} options={pieOptions} />
                                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                        <span className="text-lg font-extrabold text-gray-900">{sym()}{totalExpenses.toFixed(0)}</span>
                                        <span className="text-xs text-gray-400 font-semibold">Total</span>
                                    </div>
                                </div>
                                <div className="flex-1 space-y-2.5 overflow-hidden">
                                    {pieLabels.slice(0, 6).map((label, i) => (
                                        <div key={label} className="flex items-center justify-between text-sm gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: pieColors[i] }} />
                                                <span className="text-gray-600 font-medium truncate">{label}</span>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="font-bold text-gray-900">{sym()}{pieValues[i].toFixed(0)}</span>
                                                <span className="text-gray-400 text-xs w-8 text-right">{totalExpenses > 0 ? ((pieValues[i]/totalExpenses)*100).toFixed(0) : 0}%</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                                <span className="material-symbols-rounded text-[48px] mb-3 opacity-40">pie_chart</span>
                                <p className="font-medium">No expense data yet</p>
                                <button onClick={() => setModal("expense")} className="mt-3 text-indigo-600 font-bold text-sm hover:underline">Add your first expense →</button>
                            </div>
                        )}
                    </div>

                    {/* Income vs Expenses (Line) */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-base font-extrabold text-gray-900 mb-4">Income vs Expenses</h2>
                        <div className="min-h-[200px]">
                            <Line data={trendsData} options={trendsOptions} />
                        </div>
                    </div>
                </div>

                {/* ── RECENT TRANSACTIONS + BUDGET ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Transactions */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-base font-extrabold text-gray-900">Recent Expenses</h2>
                            <button onClick={() => navigate("/expenses")} className="text-sm font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-xl transition-colors">
                                View All
                            </button>
                        </div>
                        <div className="space-y-3">
                            {expenses.length > 0 ? expenses.slice(0, 5).map(exp => (
                                <div key={exp.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                                        <span className="material-symbols-rounded text-red-500 text-[20px]">receipt_long</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        {editingId === exp.id ? (
                                            <div className="space-y-1">
                                                <input value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} className="w-full text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white" />
                                                <div className="flex gap-1">
                                                    <input value={editForm.amount} type="number" onChange={e => setEditForm({ ...editForm, amount: e.target.value })} className="w-20 text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white" />
                                                    <button onClick={() => saveEdit(exp.id)} className="text-xs px-2 py-1 bg-green-500 text-white rounded-lg font-bold">Save</button>
                                                    <button onClick={cancelEdit} className="text-xs px-2 py-1 bg-gray-200 text-gray-700 rounded-lg">Cancel</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <p className="font-bold text-sm text-gray-800 truncate">{exp.description}</p>
                                                <p className="text-xs text-gray-400">{exp.category || "Expense"} · {exp.date ? new Date(exp.date).toLocaleDateString() : ""}</p>
                                            </>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="text-sm font-bold text-red-500">-{sym()}{parseFloat(exp.amount || 0).toFixed(2)}</span>
                                        {editingId !== exp.id && (
                                            <div className="hidden group-hover:flex items-center gap-1">
                                                <button onClick={() => startEdit(exp)} className="p-1 rounded-lg hover:bg-indigo-50 text-indigo-400 hover:text-indigo-600 transition-colors">
                                                    <span className="material-symbols-rounded text-[16px]">edit</span>
                                                </button>
                                                <button onClick={() => deleteExpense(exp.id)} className="p-1 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors">
                                                    <span className="material-symbols-rounded text-[16px]">delete</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-10 text-gray-400">
                                    <span className="material-symbols-rounded text-[40px] block mb-2 opacity-40">receipt_long</span>
                                    <p className="font-medium text-sm">No expenses yet</p>
                                    <button onClick={() => setModal("expense")} className="mt-2 text-indigo-600 font-bold text-sm hover:underline">Add your first →</button>
                                </div>
                            )}
                        </div>

                        {/* Recent Income */}
                        <div className="mt-6 pt-5 border-t border-gray-100">
                            <h3 className="text-sm font-extrabold text-gray-900 mb-3">Recent Income</h3>
                            <div className="space-y-2.5">
                                {incomes.length > 0 ? incomes.slice(0, 3).map(inc => (
                                    <div key={inc.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors group">
                                        <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
                                            <span className="material-symbols-rounded text-green-500 text-[18px]">savings</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-sm text-gray-800 truncate">{inc.description}</p>
                                            <p className="text-xs text-gray-400">{inc.source || "Income"} · {inc.date ? new Date(inc.date).toLocaleDateString() : ""}</p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className="text-sm font-bold text-green-500">+{sym()}{parseFloat(inc.amount || 0).toFixed(2)}</span>
                                            <button onClick={() => deleteIncome(inc.id)} className="hidden group-hover:block p-1 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors">
                                                <span className="material-symbols-rounded text-[16px]">delete</span>
                                            </button>
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-center text-gray-400 py-4 text-sm">No income entries yet</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right column: Budget Summary + Insights + Bills */}
                    <div className="space-y-6">
                        {/* Budget by Category */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-base font-extrabold text-gray-900">Spending by Category</h2>
                            </div>
                            {pieLabels.length > 0 ? (
                                <div className="space-y-4">
                                    {pieLabels.slice(0, 5).map((label, idx) => {
                                        const spent = pieValues[idx] || 0;
                                        const budget = spent * 1.25;
                                        const pct = Math.min((spent / budget) * 100, 100);
                                        return (
                                            <div key={label}>
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pieColors[idx] }} />
                                                        <span className="text-sm font-bold text-gray-700">{label}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-sm font-bold text-gray-900">{sym()}{spent.toFixed(2)}</span>
                                                        <span className="text-xs text-gray-400 w-8 text-right">{pct.toFixed(0)}%</span>
                                                    </div>
                                                </div>
                                                <div className="w-full h-1.5 bg-gray-100 rounded-full">
                                                    <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, backgroundColor: pieColors[idx] }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-center text-gray-400 py-8 text-sm">Add expenses to see budget breakdown</p>
                            )}
                        </div>

                        {/* AI Insights */}
                        {insights.length > 0 && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-base font-extrabold text-gray-900 mb-4">Smart Insights</h2>
                                <div className="space-y-2.5">
                                    {insights.map((ins, i) => (
                                        <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${ins.bg}`}>
                                            <span className={`material-symbols-rounded text-[18px] shrink-0 mt-0.5 ${ins.color}`}>{ins.icon}</span>
                                            <p className={`text-sm font-semibold ${ins.color}`}>{ins.text}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        <MiniCalendar />
                    </div>
                </div>

                {/* ── RECURRING & BILLS ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recurring */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                                <span className="material-symbols-rounded text-indigo-500 text-[20px]">autorenew</span> Recurring
                            </h2>
                            <button onClick={() => setModal("recurring")} className="flex items-center gap-1 text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl hover:bg-indigo-100 transition-colors">
                                <span className="material-symbols-rounded text-[16px]">add</span> Add
                            </button>
                        </div>
                        <div className="space-y-2.5">
                            {recurring.length > 0 ? recurring.map(r => (
                                <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm text-gray-800 truncate">{r.description}</p>
                                        <p className="text-xs text-gray-400">{r.frequency} · Due {r.nextDueDate ? new Date(r.nextDueDate).toLocaleDateString() : "—"}</p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 pl-2">
                                        <span className={`text-sm font-bold ${r.type === "income" ? "text-green-500" : "text-red-500"}`}>{sym()}{parseFloat(r.amount || 0).toFixed(2)}</span>
                                        <button onClick={() => executeRecurring(r.id)} title="Execute now" className="p-1 rounded-lg hover:bg-green-100 text-green-500 transition-colors">
                                            <span className="material-symbols-rounded text-[16px]">play_circle</span>
                                        </button>
                                        <button onClick={() => deleteRecurring(r.id)} className="p-1 rounded-lg hover:bg-red-100 text-red-400 transition-colors">
                                            <span className="material-symbols-rounded text-[16px]">delete</span>
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-8 text-gray-400">
                                    <span className="material-symbols-rounded text-[36px] block mb-2 opacity-40">autorenew</span>
                                    <p className="text-sm">No recurring transactions</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bills */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                                <span className="material-symbols-rounded text-orange-500 text-[20px]">notifications</span> Bill Reminders
                            </h2>
                            <button onClick={() => setModal("bill")} className="flex items-center gap-1 text-sm font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-xl hover:bg-orange-100 transition-colors">
                                <span className="material-symbols-rounded text-[16px]">add</span> Add
                            </button>
                        </div>
                        <div className="space-y-2.5">
                            {bills.length > 0 ? bills.map(bill => (
                                <div key={bill.id} className={`flex items-center justify-between p-3 rounded-xl transition-colors ${bill.paid ? "bg-green-50 opacity-70" : "bg-orange-50 hover:bg-orange-100"}`}>
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm text-gray-800 truncate flex items-center gap-2">
                                            {bill.name}
                                            {bill.paid && <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">Paid</span>}
                                        </p>
                                        <p className="text-xs text-gray-400">Due day: {bill.dueDay} {bill.category ? `· ${bill.category}` : ""}</p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 pl-2">
                                        <span className="text-sm font-bold text-orange-600">{sym()}{parseFloat(bill.amount || 0).toFixed(2)}</span>
                                        {!bill.paid && (
                                            <button onClick={() => payBill(bill.id)} title="Mark as paid" className="p-1 rounded-lg hover:bg-green-100 text-green-500 transition-colors">
                                                <span className="material-symbols-rounded text-[16px]">check_circle</span>
                                            </button>
                                        )}
                                        <button onClick={() => deleteBill(bill.id)} className="p-1 rounded-lg hover:bg-red-100 text-red-400 transition-colors">
                                            <span className="material-symbols-rounded text-[16px]">delete</span>
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-8 text-gray-400">
                                    <span className="material-symbols-rounded text-[36px] block mb-2 opacity-40">notifications</span>
                                    <p className="text-sm">No bill reminders</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── EXPORT REPORTS ── */}
                <div className="bg-purple-600 rounded-none p-6 shadow-lg">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h2 className="text-lg font-extrabold text-white mb-1">Export Reports</h2>
                            <p className="text-indigo-200 text-sm">Download your expense reports as PDF</p>
                        </div>
                        <div className="flex gap-3 flex-wrap">
                            {["daily", "weekly", "monthly"].map(period => (
                                <button
                                    key={period}
                                    onClick={() => downloadPdf(period)}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold rounded-full text-sm transition-all border border-white/20"
                                >
                                    <span className="material-symbols-rounded text-[18px]">download</span>
                                    {period.charAt(0).toUpperCase() + period.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
