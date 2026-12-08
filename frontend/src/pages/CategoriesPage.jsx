import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { getCurrencySymbol } from "../utils/currency";
import { motion } from "framer-motion";

/* ── Default category config (icon, gradient, accent, image) ── */
const CATEGORY_THEMES = {
    Food:          { icon: "restaurant",        gradient: "from-orange-400 to-rose-400",     accent: "bg-orange-500",  light: "bg-orange-50  text-orange-600", image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80" },
    Transport:     { icon: "directions_car",     gradient: "from-blue-400 to-cyan-400",       accent: "bg-blue-500",    light: "bg-blue-50    text-blue-600", image: "https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?w=600&q=80" },
    Shopping:      { icon: "shopping_bag",        gradient: "from-pink-400 to-fuchsia-400",    accent: "bg-pink-500",    light: "bg-pink-50    text-pink-600", image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80" },
    Bills:         { icon: "receipt_long",         gradient: "from-amber-400 to-yellow-400",    accent: "bg-amber-500",   light: "bg-amber-50   text-amber-600", image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80" },
    Health:        { icon: "favorite",             gradient: "from-red-400 to-pink-400",        accent: "bg-red-500",     light: "bg-red-50     text-red-600", image: "https://images.unsplash.com/photo-1494597564530-871f2b93ac55?w=600&q=80" },
    Entertainment: { icon: "movie",                gradient: "from-purple-400 to-violet-400",   accent: "bg-purple-500",  light: "bg-purple-50  text-purple-600", image: "https://images.unsplash.com/photo-1717295248230-93ea71f48f92?w=600&q=80" },
    Education:     { icon: "school",               gradient: "from-indigo-400 to-blue-400",     accent: "bg-indigo-500",  light: "bg-indigo-50  text-indigo-600", image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&q=80" },
    Travel:        { icon: "flight",               gradient: "from-teal-400 to-emerald-400",    accent: "bg-teal-500",    light: "bg-teal-50    text-teal-600", image: "https://images.unsplash.com/photo-1552055568-e9943cd2a08f?w=600&q=80" },
    Rent:          { icon: "home",                 gradient: "from-slate-400 to-gray-500",      accent: "bg-slate-500",   light: "bg-slate-50   text-slate-600", image: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=600&q=80" },
    Utilities:     { icon: "bolt",                 gradient: "from-yellow-400 to-amber-500",    accent: "bg-yellow-500",  light: "bg-yellow-50  text-yellow-600", image: "https://images.unsplash.com/photo-1644567103258-6da3857faab4?w=600&q=80" },
    Insurance:     { icon: "shield",               gradient: "from-emerald-400 to-green-500",   accent: "bg-emerald-500", light: "bg-emerald-50 text-emerald-600", image: "https://images.unsplash.com/photo-1544717304-a2db4a7b16ee?w=600&q=80" },
    Groceries:     { icon: "local_grocery_store",   gradient: "from-lime-400 to-green-400",     accent: "bg-lime-500",    light: "bg-lime-50    text-lime-600", image: "https://images.unsplash.com/photo-1628102491629-778571d893a3?w=600&q=80" },
    Subscription:  { icon: "subscriptions",         gradient: "from-violet-400 to-purple-500",  accent: "bg-violet-500",  light: "bg-violet-50  text-violet-600", image: "https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=600&q=80" },
    Salary:        { icon: "payments",              gradient: "from-green-400 to-emerald-400",  accent: "bg-green-500",   light: "bg-green-50   text-green-600", image: "https://images.unsplash.com/photo-1518183214770-9cffbec72538?w=600&q=80" },
    Freelance:     { icon: "work",                  gradient: "from-sky-400 to-blue-400",       accent: "bg-sky-500",     light: "bg-sky-50     text-sky-600", image: "https://images.unsplash.com/photo-1661961111247-e218f67d1cd2?w=600&q=80" },
    Investment:    { icon: "trending_up",            gradient: "from-cyan-400 to-teal-400",     accent: "bg-cyan-500",    light: "bg-cyan-50    text-cyan-600", image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&q=80" },
    Gift:          { icon: "redeem",                 gradient: "from-rose-400 to-red-400",      accent: "bg-rose-500",    light: "bg-rose-50    text-rose-600", image: "https://images.unsplash.com/photo-1707944145479-12755f0434d8?w=600&q=80" },
    Other:         { icon: "more_horiz",             gradient: "from-gray-400 to-slate-400",    accent: "bg-gray-500",    light: "bg-gray-50    text-gray-600", image: "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?w=600&q=80" },
};

const DEFAULT_THEME = { icon: "category", gradient: "from-indigo-400 to-purple-400", accent: "bg-indigo-500", light: "bg-indigo-50 text-indigo-600", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80" };

const getTheme = (cat) => {
    if (!cat) return DEFAULT_THEME;
    const normalized = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
    return CATEGORY_THEMES[normalized] || CATEGORY_THEMES[cat] || DEFAULT_THEME;
};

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

        Object.keys(CATEGORY_THEMES).forEach(catName => {
            const isIncome = ["Salary", "Freelance", "Investment", "Gift"].includes(catName);
            map[catName] = { name: catName, total: 0, count: 0, type: isIncome ? "income" : "expense", lastDate: null };
        });

        expenses.forEach((exp) => {
            const cat = exp.category || "Other";
            const normalized = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
            const mapKey = map[normalized] ? normalized : cat;

            if (!map[mapKey]) map[mapKey] = { name: mapKey, total: 0, count: 0, type: "expense", lastDate: null };
            
            map[mapKey].total += parseFloat(exp.amount || 0);
            map[mapKey].count += 1;
            const d = exp.date ? new Date(exp.date) : null;
            if (d && (!map[mapKey].lastDate || d > map[mapKey].lastDate)) map[mapKey].lastDate = d;
        });

        incomes.forEach((inc) => {
            const cat = inc.source || "Other";
            const normalized = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
            const mapKey = map[normalized] ? normalized : cat;

            if (!map[mapKey]) {
                map[mapKey] = { name: mapKey, total: 0, count: 0, type: "income", lastDate: null };
            } else if (map[mapKey].count === 0 && map[mapKey].total === 0) {
                map[mapKey].type = "income";
            }
            
            map[mapKey].total += parseFloat(inc.amount || 0);
            map[mapKey].count += 1;
            const d = inc.date ? new Date(inc.date) : null;
            if (d && (!map[mapKey].lastDate || d > map[mapKey].lastDate)) map[mapKey].lastDate = d;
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
                                    <div className="relative h-[260px] bg-slate-900 rounded-none shadow-sm border border-slate-200 overflow-hidden">
                                        <img src={theme.image} alt={cat.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                                        
                                        {cat.lastDate && (
                                            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-2.5 py-1.5 shadow-sm">
                                                <p className="text-[10px] font-bold text-gray-500 uppercase leading-none">{lastMonthStr}</p>
                                                <p className="text-lg font-extrabold text-gray-900 leading-tight">{lastDayStr}</p>
                                            </div>
                                        )}
                                        
                                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 shadow-sm">
                                            <span className="text-xs font-bold text-gray-700">{cat.count} txn{cat.count !== 1 ? "s" : ""}</span>
                                        </div>

                                        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                                                    cat.type === "income" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                                                }`}>
                                                    {cat.type}
                                                </span>
                                            </div>
                                            <h3 className="text-2xl font-light mb-1 truncate">{cat.name}</h3>
                                            <p className={`text-lg font-bold ${cat.type === "income" ? "text-green-400" : "text-red-400"}`}>
                                                {cat.type === "income" ? "+" : "-"}{sym()}{cat.total.toFixed(2)}
                                            </p>
                                        </div>
                                        
                                        <div className="absolute bottom-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-transform group-hover:scale-110 border border-slate-700">
                                            <span className="material-symbols-rounded text-[18px]">arrow_forward</span>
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
