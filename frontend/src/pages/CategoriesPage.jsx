import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { getCurrencySymbol } from "../utils/currency";
import { motion } from "framer-motion";

/* ── Default category config (icon, gradient, accent) ── */
const CATEGORY_THEMES = {
    Food:          { icon: "restaurant",        gradient: "from-orange-400 to-rose-400",     accent: "bg-orange-500",  light: "bg-orange-50  text-orange-600" },
    Transport:     { icon: "directions_car",     gradient: "from-blue-400 to-cyan-400",       accent: "bg-blue-500",    light: "bg-blue-50    text-blue-600" },
    Shopping:      { icon: "shopping_bag",        gradient: "from-pink-400 to-fuchsia-400",    accent: "bg-pink-500",    light: "bg-pink-50    text-pink-600" },
    Bills:         { icon: "receipt_long",         gradient: "from-amber-400 to-yellow-400",    accent: "bg-amber-500",   light: "bg-amber-50   text-amber-600" },
    Health:        { icon: "favorite",             gradient: "from-red-400 to-pink-400",        accent: "bg-red-500",     light: "bg-red-50     text-red-600" },
    Entertainment: { icon: "movie",                gradient: "from-purple-400 to-violet-400",   accent: "bg-purple-500",  light: "bg-purple-50  text-purple-600" },
    Education:     { icon: "school",               gradient: "from-indigo-400 to-blue-400",     accent: "bg-indigo-500",  light: "bg-indigo-50  text-indigo-600" },
    Travel:        { icon: "flight",               gradient: "from-teal-400 to-emerald-400",    accent: "bg-teal-500",    light: "bg-teal-50    text-teal-600" },
    Rent:          { icon: "home",                 gradient: "from-slate-400 to-gray-500",      accent: "bg-slate-500",   light: "bg-slate-50   text-slate-600" },
    Utilities:     { icon: "bolt",                 gradient: "from-yellow-400 to-amber-500",    accent: "bg-yellow-500",  light: "bg-yellow-50  text-yellow-600" },
    Insurance:     { icon: "shield",               gradient: "from-emerald-400 to-green-500",   accent: "bg-emerald-500", light: "bg-emerald-50 text-emerald-600" },
    Groceries:     { icon: "local_grocery_store",   gradient: "from-lime-400 to-green-400",     accent: "bg-lime-500",    light: "bg-lime-50    text-lime-600" },
    Subscription:  { icon: "subscriptions",         gradient: "from-violet-400 to-purple-500",  accent: "bg-violet-500",  light: "bg-violet-50  text-violet-600" },
    Salary:        { icon: "payments",              gradient: "from-green-400 to-emerald-400",  accent: "bg-green-500",   light: "bg-green-50   text-green-600" },
    Freelance:     { icon: "work",                  gradient: "from-sky-400 to-blue-400",       accent: "bg-sky-500",     light: "bg-sky-50     text-sky-600" },
    Investment:    { icon: "trending_up",            gradient: "from-cyan-400 to-teal-400",     accent: "bg-cyan-500",    light: "bg-cyan-50    text-cyan-600" },
    Gift:          { icon: "redeem",                 gradient: "from-rose-400 to-red-400",      accent: "bg-rose-500",    light: "bg-rose-50    text-rose-600" },
    Other:         { icon: "more_horiz",             gradient: "from-gray-400 to-slate-400",    accent: "bg-gray-500",    light: "bg-gray-50    text-gray-600" },
};

const DEFAULT_THEME = { icon: "category", gradient: "from-indigo-400 to-purple-400", accent: "bg-indigo-500", light: "bg-indigo-50 text-indigo-600" };

const getTheme = (cat) => CATEGORY_THEMES[cat] || DEFAULT_THEME;

/* ── Decorative SVG pattern for card backgrounds ── */
const CardPattern = () => (
    <svg className="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="white" />
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
);

const CategoriesPage = () => {
    const [expenses, setExpenses] = useState([]);
    const [incomes, setIncomes] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resExp, resInc] = await Promise.all([
                    axios.get("/api/expenses", { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get("/api/incomes", { headers: { Authorization: `Bearer ${token}` } }),
                ]);
                setExpenses(Array.isArray(resExp.data) ? resExp.data : []);
                setIncomes(Array.isArray(resInc.data) ? resInc.data : []);
            } catch (e) {
                console.error("Failed to fetch data", e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [token]);

    /* ── Build category summary ── */
    const categories = useMemo(() => {
        const map = {};

        expenses.forEach((exp) => {
            const cat = exp.category || "Other";
            if (!map[cat]) map[cat] = { name: cat, total: 0, count: 0, type: "expense", lastDate: null };
            map[cat].total += parseFloat(exp.amount || 0);
            map[cat].count += 1;
            const d = exp.date ? new Date(exp.date) : null;
            if (d && (!map[cat].lastDate || d > map[cat].lastDate)) map[cat].lastDate = d;
        });

        incomes.forEach((inc) => {
            const cat = inc.source || "Other";
            if (!map[cat]) map[cat] = { name: cat, total: 0, count: 0, type: "income", lastDate: null };
            map[cat].total += parseFloat(inc.amount || 0);
            map[cat].count += 1;
            const d = inc.date ? new Date(inc.date) : null;
            if (d && (!map[cat].lastDate || d > map[cat].lastDate)) map[cat].lastDate = d;
        });

        return Object.values(map).sort((a, b) => b.total - a.total);
    }, [expenses, incomes]);

    const totalCategories = categories.length;
    const totalSpent = categories.filter(c => c.type === "expense").reduce((s, c) => s + c.total, 0);
    const totalEarned = categories.filter(c => c.type === "income").reduce((s, c) => s + c.total, 0);

    const sym = getCurrencySymbol;

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

                {/* ── Header ── */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-900">Categories</h1>
                        <p className="text-gray-500 text-sm mt-0.5 font-medium">
                            All your spending and income categories at a glance
                        </p>
                    </div>
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl text-sm transition-all shadow-sm hover:bg-gray-50"
                    >
                        <span className="material-symbols-rounded text-[18px]">arrow_back</span>
                        Back to Dashboard
                    </button>
                </div>

                {/* ── Stats Row ── */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { label: "Total Categories", value: totalCategories, icon: "category", color: "text-indigo-600", bg: "bg-indigo-50" },
                        { label: "Total Spent", value: `${sym()}${totalSpent.toFixed(2)}`, icon: "trending_down", color: "text-red-600", bg: "bg-red-50" },
                        { label: "Total Earned", value: `${sym()}${totalEarned.toFixed(2)}`, icon: "trending_up", color: "text-green-600", bg: "bg-green-50" },
                    ].map((stat) => (
                        <div key={stat.label} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{stat.label}</p>
                                <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center`}>
                                    <span className={`material-symbols-rounded text-[20px] ${stat.color}`}>{stat.icon}</span>
                                </div>
                            </div>
                            <p className="text-2xl font-extrabold text-gray-900">{stat.value}</p>
                        </div>
                    ))}
                </div>

                {/* ── Loading State ── */}
                {loading && (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                    </div>
                )}

                {/* ── Empty State ── */}
                {!loading && categories.length === 0 && (
                    <div className="text-center py-20">
                        <span className="material-symbols-rounded text-[64px] text-gray-300 block mb-4">category</span>
                        <h3 className="text-lg font-bold text-gray-600 mb-2">No categories yet</h3>
                        <p className="text-gray-400 text-sm mb-4">Add expenses or incomes to see your categories here</p>
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all"
                        >
                            Go to Dashboard
                        </button>
                    </div>
                )}

                {/* ── Category Cards Grid ── */}
                {!loading && categories.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {categories.map((cat, i) => {
                            const theme = getTheme(cat.name);
                            const lastDateStr = cat.lastDate
                                ? cat.lastDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
                                : "";
                            const lastMonthStr = cat.lastDate
                                ? cat.lastDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase()
                                : "";
                            const lastDayStr = cat.lastDate
                                ? cat.lastDate.getDate().toString().padStart(2, "0")
                                : "";

                            return (
                                <motion.div
                                    key={cat.name}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05, duration: 0.4, ease: "easeOut" }}
                                    className="group cursor-pointer"
                                    onClick={() => navigate("/expenses")}
                                >
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                        {/* Card Image Area */}
                                        <div className={`relative h-40 bg-gradient-to-br ${theme.gradient} overflow-hidden`}>
                                            <CardPattern />

                                            {/* Large Background Icon */}
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <span className="material-symbols-rounded text-white/20 text-[120px] group-hover:scale-110 transition-transform duration-500">
                                                    {theme.icon}
                                                </span>
                                            </div>

                                            {/* Foreground Icon */}
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 shadow-lg group-hover:scale-105 transition-transform duration-300">
                                                    <span className="material-symbols-rounded text-white text-[32px]">
                                                        {theme.icon}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Date Badge (last transaction) */}
                                            {cat.lastDate && (
                                                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-2.5 py-1.5 shadow-sm">
                                                    <p className="text-[10px] font-bold text-gray-500 uppercase leading-none">{lastMonthStr}</p>
                                                    <p className="text-lg font-extrabold text-gray-900 leading-tight">{lastDayStr}</p>
                                                </div>
                                            )}

                                            {/* Transaction count badge */}
                                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 shadow-sm">
                                                <span className="text-xs font-bold text-gray-700">{cat.count} txn{cat.count !== 1 ? "s" : ""}</span>
                                            </div>

                                            {/* Type badge */}
                                            <div className="absolute bottom-3 right-3">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm shadow-sm ${
                                                    cat.type === "income"
                                                        ? "bg-green-500/80 text-white"
                                                        : "bg-red-500/80 text-white"
                                                }`}>
                                                    {cat.type}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Card Content */}
                                        <div className="p-4">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${theme.light}`}>
                                                    {cat.type === "income" ? "Income" : "Expense"}
                                                </span>
                                            </div>
                                            <h3 className="text-base font-extrabold text-gray-900 mb-1 group-hover:text-indigo-600 transition-colors">
                                                {cat.name}
                                            </h3>
                                            <div className="flex items-center justify-between">
                                                <p className={`text-lg font-bold ${cat.type === "income" ? "text-green-500" : "text-red-500"}`}>
                                                    {cat.type === "income" ? "+" : "-"}{sym()}{cat.total.toFixed(2)}
                                                </p>
                                                <span className="material-symbols-rounded text-gray-300 text-[20px] group-hover:text-indigo-400 group-hover:translate-x-1 transition-all">
                                                    arrow_forward
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CategoriesPage;
