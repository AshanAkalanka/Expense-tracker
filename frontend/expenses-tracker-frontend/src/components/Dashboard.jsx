import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";

import {
    FiUser,
    FiHome,
    FiDollarSign,
    FiFileText,
    FiTrendingUp,
    FiCalendar,
    FiSun,
    FiMoon,
} from "react-icons/fi";
import {motion} from "framer-motion";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard = () => {
    const [expenses, setExpenses] = useState([]);
    const [description, setDescription] = useState("");
    const [amount, setAmount] = useState("");
    const [date, setDate] = useState("");
    const [category, setCategory] = useState("");
    const [activePeriod, setActivePeriod] = useState("monthly");
    const [totalExpenses, setTotalExpenses] = useState(0);

    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({
        description: "",
        amount: "",
        date: "",
        category: "",
    });

    // ✅ PROFILE STATE
    const [user, setUser] = useState(null);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

    // ✅ THEME (DARK/LIGHT)
    const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
    useEffect(() => {
        const root = document.documentElement;
        if (theme === "dark") root.classList.add("dark");
        else root.classList.remove("dark");
        localStorage.setItem("theme", theme);
    }, [theme]);
    const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

    const menuRef = useRef(null);
    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    useEffect(() => {
        fetchExpenses();
        fetchMe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const total = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
        setTotalExpenses(total);
    }, [expenses]);

    // ✅ Close profile menu when clicking outside
    useEffect(() => {
        const onClickOutside = (e) => {
            if (!menuRef.current) return;
            if (!menuRef.current.contains(e.target)) setIsProfileMenuOpen(false);
        };
        document.addEventListener("mousedown", onClickOutside);
        return () => document.removeEventListener("mousedown", onClickOutside);
    }, []);

    const fetchExpenses = async () => {
        try {
            const response = await axios.get("/api/expenses", {
                headers: { Authorization: `Bearer ${token}` },
            });

            const sorted = Array.isArray(response.data)
                ? [...response.data].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
                : [];

            setExpenses(sorted);
        } catch (error) {
            console.error("Error fetching expenses", error);
        }
    };

    const fetchMe = async () => {
        try {
            const res = await axios.get("/api/users/me", {
                headers: { Authorization: `Bearer ${token}` },
            });

            setUser(res.data);
        } catch (err) {
            console.warn("Could not fetch user profile. Add /api/users/me endpoint.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
        navigate("/login");
    };

    const addExpense = async (e) => {
        e.preventDefault();
        try {
            await axios.post(
                "/api/expenses",
                { description, amount, date, category },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setDescription("");
            setAmount("");
            setDate("");
            setCategory("");
            fetchExpenses();
        } catch (error) {
            console.error("Error adding expense", error);
        }
    };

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
        } catch (error) {
            console.error("Error updating expense", error);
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
        } catch (error) {
            console.error("Error deleting expense", error);
        }
    };

    const parseExpenseDate = (dateStr) => {
        if (!dateStr) return null;
        const parts = String(dateStr).slice(0, 10).split("-").map(Number);
        if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
        const [year, month, day] = parts;
        return new Date(year, month - 1, day);
    };

    const periodLabel = activePeriod.charAt(0).toUpperCase() + activePeriod.slice(1);

    const groupExpensesByPeriod = () => {
        const grouped = {};
        const sortIndex = {};

        expenses.forEach((exp) => {
            const d = parseExpenseDate(exp.date);
            if (!d) return;

            let label;
            let sortDate;

            if (activePeriod === "daily") {
                label = d.toLocaleDateString();
                sortDate = d;
            } else if (activePeriod === "weekly") {
                const weekStart = new Date(d);
                const day = weekStart.getDay();
                const diffToMonday = day === 0 ? -6 : 1 - day;
                weekStart.setDate(weekStart.getDate() + diffToMonday);
                weekStart.setHours(0, 0, 0, 0);
                label = `Week of ${weekStart.toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                })}`;
                sortDate = weekStart;
            } else {
                const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
                label = `${d.toLocaleString("default", { month: "short" })} ${d.getFullYear()}`;
                sortDate = monthStart;
            }

            if (!grouped[label]) {
                grouped[label] = 0;
                sortIndex[label] = sortDate.getTime();
            }
            grouped[label] += parseFloat(exp.amount || 0);
        });

        const labels = Object.keys(grouped).sort((a, b) => sortIndex[a] - sortIndex[b]);
        return { grouped, labels };
    };

    const { grouped: groupedExpenses, labels: groupedLabels } = groupExpensesByPeriod();

    // ✅ Chart colors kept as-is from your code
    const chartData = {
        labels: groupedLabels,
        datasets: [
            {
                label: "Expenses ($)",
                data: groupedLabels.map((k) => groupedExpenses[k]),
                backgroundColor: "rgba(99, 102, 241, 0.7)",
                borderColor: "rgba(99, 102, 241, 1)",
                borderWidth: 1,
                borderRadius: 8,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { position: "top" },
            title: { display: true, text: `${periodLabel} Expenses Overview` },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { callback: (value) => "$" + value },
            },
        },
    };

    const downloadPdf = async (period) => {
        try {
            const response = await axios.get(`/api/expenses/pdf/${period}`, {
                headers: { Authorization: `Bearer ${token}` },
                responseType: "blob",
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `expenses_${period}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Error downloading PDF", error);
        }
    };

    const recentExpenses = expenses.slice(0, 3);

    const currentMonthTotal = useMemo(() => {
        const now = new Date();
        const m = now.getMonth();
        const y = now.getFullYear();
        return expenses.reduce((sum, exp) => {
            const d = parseExpenseDate(exp.date);
            if (!d) return sum;
            if (d.getMonth() !== m || d.getFullYear() !== y) return sum;
            return sum + parseFloat(exp.amount || 0);
        }, 0);
    }, [expenses]);

    const getUsernameFromToken = () => {
        if (!token) return null;
        try {
            const parts = token.split(".");
            if (parts.length < 2) return null;
            const payload = JSON.parse(atob(parts[1]));
            return payload.sub || payload.username || null;
        } catch (e) {
            return null;
        }
    };

    // Primary name label used in greeting etc. Prefer full name, then username.
    const getDisplayName = () => {
        if (!user) {
            const fromToken = getUsernameFromToken();
            return fromToken || "User";
        }
        if (user.firstName || user.lastName) {
            return `${user.firstName || ""} ${user.lastName || ""}`.trim() || (user.username || "User");
        }
        if (user.fullName) return user.fullName;
        if (user.username) return user.username;
        return "User";
    };

    const getAvatarUrl = () => {
        // Support both possible backend field names
        return user?.avatarUrl || user?.profilePictureUrl || "";
    };

    const highestExpense = useMemo(() => {
        if (!expenses.length) return 0;
        return Math.max(...expenses.map((e) => parseFloat(e.amount || 0)));
    }, [expenses]);

    const lowestExpense = useMemo(() => {
        if (!expenses.length) return 0;
        return Math.min(...expenses.map((e) => parseFloat(e.amount || 0)));
    }, [expenses]);

    const averageExpense = useMemo(() => {
        if (!expenses.length) return 0;
        return totalExpenses / expenses.length;
    }, [expenses, totalExpenses]);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col">
            {/* NAV */}
            <nav className="bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Left: Logo & Nav */}
                        <div className="flex items-center space-x-8">
                            <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-gray-800 dark:text-slate-100">
                  ExpenseTrack
                </span>
                            </div>

                            <div className="hidden md:flex items-center space-x-6">
                <span className="flex items-center space-x-2 text-indigo-600 font-medium">
                  <FiHome />
                  <span>Dashboard</span>
                </span>
                            </div>
                        </div>

                        {/* Right: Theme + User Menu */}
                        <div className="flex items-center space-x-3">
                            {/* Theme toggle */}
                            <button
                                onClick={toggleTheme}
                                type="button"
                                className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50
                           dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800"
                                title={theme === "dark" ? "Switch to Light" : "Switch to Dark"}
                            >
                                {theme === "dark" ? (
                                    <FiSun className="w-5 h-5 text-yellow-400" />
                                ) : (
                                    <FiMoon className="w-5 h-5 text-slate-700 dark:text-slate-200" />
                                )}
                            </button>

                            {/* Profile */}
                            <div className="relative" ref={menuRef}>
                                <button
                                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                    className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-900"
                                    type="button"
                                >
                                    <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center overflow-hidden">
                                        {getAvatarUrl() ? (
                                            <img src={getAvatarUrl()} alt="User" className="w-full h-full object-cover" />
                                        ) : (
                                            <FiUser className="text-white" />
                                        )}
                                    </div>
                                    <div className="hidden md:block text-left">
                                        <p className="font-medium text-gray-800 dark:text-slate-100">
                                            {getDisplayName()}
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-slate-400">
                                            {user?.username || "Account"}
                                        </p>
                                    </div>
                                </button>

                                {isProfileMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-gray-200 dark:border-slate-800 z-50 overflow-hidden">
                                        <div className="p-4 border-b border-gray-100 dark:border-slate-800">
                                            <p className="font-semibold text-gray-800 dark:text-slate-100">
                                                {getDisplayName()}
                                            </p>
                                            {(user?.firstName || user?.lastName) && (
                                                <p className="text-sm text-gray-500 dark:text-slate-400 truncate">
                                                    {(user.firstName || "") + " " + (user.lastName || "")}
                                                </p>
                                            )}
                                            <p className="text-xs text-gray-500 dark:text-slate-500 truncate mt-1">
                                                {user?.username || ""}
                                                {user?.email ? ` • ${user.email}` : ""}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setIsProfileMenuOpen(false);
                                                navigate('/profile');
                                            }}
                                            className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-200"
                                            type="button"
                                        >
                                            View Profile
                                        </button>
                                        <button
                                            onClick={() => navigate('/account-settings')}
                                            className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium"
                                            type="button"
                                        >
                                            Account Settings
                                        </button>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-3 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 font-medium"
                                            type="button"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* MAIN */}
            <main className="flex-1 p-4 md:p-6 bg-gray-50 dark:bg-slate-950">
                <div className="max-w-7xl mx-auto">
                    {/* HERO */}
                    <div className="mb-8">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-gray-200 dark:border-slate-800 overflow-hidden">
                            <div className="grid grid-cols-1 md:grid-cols-2">
                                <div className="p-6 md:p-8">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-sm font-medium">
                                        Personal Expense Manager
                                    </div>

                                    <h2 className="mt-4 text-2xl md:text-3xl font-bold text-gray-800 dark:text-slate-100 leading-snug">
                                        Track and manage your expenses efficiently
                                    </h2>

                                    <p className="mt-4 text-gray-600 dark:text-slate-300 leading-relaxed">
                                        Record daily expenses, categorize spending, and view analytics to identify patterns over time.
                                        Switch between daily, weekly, and monthly views, and export PDF reports whenever needed.
                                    </p>

                                    <div className="mt-6 flex items-center gap-3 text-sm text-gray-600 dark:text-slate-300">
                                        <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center overflow-hidden ring-2 ring-white dark:ring-slate-900">
                                            {getAvatarUrl() ? (
                                                <img src={getAvatarUrl()} alt="User" className="w-full h-full object-cover" />
                                            ) : (
                                                <FiUser className="text-white" />
                                            )}
                                        </div>
                                        <span className="truncate">
                      {getDisplayName() !== "User" ? (
                          <>
                              Welcome back,{" "}
                              <span className="font-semibold text-gray-800 dark:text-slate-100">
                            {getDisplayName()}
                          </span>
                          </>
                      ) : (
                          "Welcome!"
                      )}
                    </span>
                                    </div>
                                </div>

                                <div className="relative min-h-[220px] md:min-h-full bg-gray-50 dark:bg-slate-950">
                                    <img
                                        src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80"
                                        alt="Budget planning"
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/10" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* STATS */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow border border-gray-200 dark:border-slate-800">
                            <div className="flex items-center">
                                <div className="p-3 bg-blue-100 dark:bg-blue-500/15 rounded-xl mr-4">
                                    <FiDollarSign className="w-6 h-6 text-blue-600 dark:text-blue-300" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-slate-400">Total Expenses</p>
                                    <p className="text-2xl font-bold text-gray-800 dark:text-slate-100">
                                        ${totalExpenses.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow border border-gray-200 dark:border-slate-800">
                            <div className="flex items-center">
                                <div className="p-3 bg-green-100 dark:bg-green-500/15 rounded-xl mr-4">
                                    <FiFileText className="w-6 h-6 text-green-600 dark:text-green-300" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-slate-400">Total Transactions</p>
                                    <p className="text-2xl font-bold text-gray-800 dark:text-slate-100">
                                        {expenses.length}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow border border-gray-200 dark:border-slate-800">
                            <div className="flex items-center">
                                <div className="p-3 bg-purple-100 dark:bg-purple-500/15 rounded-xl mr-4">
                                    <FiCalendar className="w-6 h-6 text-purple-600 dark:text-purple-300" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-slate-400">This Month</p>
                                    <p className="text-2xl font-bold text-gray-800 dark:text-slate-100">
                                        ${currentMonthTotal.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* GRID */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* LEFT COLUMN */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* ADD EXPENSE */}
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-gray-200 dark:border-slate-800 p-6">
                                <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100 mb-6 flex items-center">
                                    <FiDollarSign className="w-5 h-5 text-indigo-600 dark:text-indigo-300 mr-2" />
                                    Add New Expense
                                </h2>

                                <form onSubmit={addExpense} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                                                Description
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Enter expense description"
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-700
                                   bg-white dark:bg-slate-950 text-gray-800 dark:text-slate-100
                                   focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                                                Amount ($)
                                            </label>
                                            <input
                                                type="number"
                                                placeholder="0.00"
                                                value={amount}
                                                onChange={(e) => setAmount(e.target.value)}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-700
                                   bg-white dark:bg-slate-950 text-gray-800 dark:text-slate-100
                                   focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                                step="0.01"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                                            Category
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Food, Travel"
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-700
                                 bg-white dark:bg-slate-950 text-gray-800 dark:text-slate-100
                                 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                                            Date
                                        </label>
                                        <input
                                            type="date"
                                            value={date}
                                            onChange={(e) => setDate(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-slate-700
                                 bg-white dark:bg-slate-950 text-gray-800 dark:text-slate-100
                                 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full md:w-auto px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-all shadow hover:shadow-md"
                                    >
                                        Add Expense
                                    </button>
                                </form>
                            </div>

                            {/* ANALYTICS */}
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-gray-200 dark:border-slate-800 p-6">
                                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-6">
                                    <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">
                                        Expense Analytics
                                    </h2>
                                    <div className="flex space-x-2">
                                        {["daily", "weekly", "monthly"].map((period) => (
                                            <button
                                                key={period}
                                                onClick={() => setActivePeriod(period)}
                                                type="button"
                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                                    activePeriod === period
                                                        ? "bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                                                        : "text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                                                }`}
                                            >
                                                {period.charAt(0).toUpperCase() + period.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="h-80 mb-6">
                                    <Bar data={chartData} options={chartOptions} />
                                </div>

                                {/* Tips */}
                                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-slate-800">
                                    <h3 className="text-lg font-bold text-gray-800 dark:text-slate-100 mb-4 flex items-center">
                                        <FiTrendingUp className="w-5 h-5 text-green-600 dark:text-green-300 mr-2" />
                                        Budget Management Tips
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <div className="p-4 bg-blue-50 dark:bg-blue-500/10 rounded-xl border border-blue-100 dark:border-blue-500/20">
                                            <div className="flex items-center mb-2">
                                                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-500/15 rounded-lg flex items-center justify-center mr-3">
                                                    <span className="text-blue-600 dark:text-blue-300 font-bold">1</span>
                                                </div>
                                                <h4 className="font-medium text-gray-800 dark:text-slate-100">Track Daily</h4>
                                            </div>
                                            <p className="text-sm text-gray-600 dark:text-slate-300">
                                                Record expenses daily to maintain accurate spending awareness.
                                            </p>
                                        </div>

                                        <div className="p-4 bg-green-50 dark:bg-green-500/10 rounded-xl border border-green-100 dark:border-green-500/20">
                                            <div className="flex items-center mb-2">
                                                <div className="w-8 h-8 bg-green-100 dark:bg-green-500/15 rounded-lg flex items-center justify-center mr-3">
                                                    <span className="text-green-600 dark:text-green-300 font-bold">2</span>
                                                </div>
                                                <h4 className="font-medium text-gray-800 dark:text-slate-100">Set Limits</h4>
                                            </div>
                                            <p className="text-sm text-gray-600 dark:text-slate-300">
                                                Assign monthly caps to each category to avoid overspending.
                                            </p>
                                        </div>

                                        <div className="p-4 bg-purple-50 dark:bg-purple-500/10 rounded-xl border border-purple-100 dark:border-purple-500/20">
                                            <div className="flex items-center mb-2">
                                                <div className="w-8 h-8 bg-purple-100 dark:bg-purple-500/15 rounded-lg flex items-center justify-center mr-3">
                                                    <span className="text-purple-600 dark:text-purple-300 font-bold">3</span>
                                                </div>
                                                <h4 className="font-medium text-gray-800 dark:text-slate-100">Review Weekly</h4>
                                            </div>
                                            <p className="text-sm text-gray-600 dark:text-slate-300">
                                                Weekly reviews help identify patterns and adjust spending habits.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN */}
                        <div className="space-y-8">
                            {/* Recent Expenses */}
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-gray-200 dark:border-slate-800 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100 flex items-center">
                                        <FiFileText className="w-5 h-5 text-green-600 dark:text-green-300 mr-2" />
                                        Recent Expenses
                                    </h2>

                                    {expenses.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => navigate("/expenses")}
                                            className="text-sm font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
                                        >
                                            View All
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-4">
                                    {recentExpenses.length > 0 ? (
                                        recentExpenses.map((exp) => (
                                            <div
                                                key={exp.id}
                                                className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-slate-950 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors border border-transparent dark:border-slate-800"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-medium text-gray-800 dark:text-slate-100 truncate">
                                                        {exp.description}
                                                    </p>
                                                    <p className="text-sm text-gray-500 dark:text-slate-400">
                                                        {exp.date ? new Date(exp.date).toLocaleDateString() : ""}
                                                    </p>
                                                </div>
                                                <div className="text-right shrink-0 pl-3">
                                                    <p className="font-bold text-gray-800 dark:text-slate-100">
                                                        ${parseFloat(exp.amount || 0).toFixed(2)}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-slate-400">
                                                        {exp.category || "Expense"}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8">
                                            <p className="text-gray-500 dark:text-slate-400">No expenses added yet</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Export Reports */}
                            <div className="bg-indigo-600 rounded-2xl shadow p-6">
                                <h2 className="text-xl font-bold text-white mb-6">Export Reports</h2>
                                <p className="text-indigo-100 mb-6">Download your expense reports in PDF format</p>

                                <div className="space-y-4">
                                    {[
                                        { period: "daily", icon: FiCalendar, color: "bg-white/20" },
                                        { period: "weekly", icon: FiFileText, color: "bg-white/30" },
                                        { period: "monthly", icon: FiTrendingUp, color: "bg-white/40" },
                                    ].map(({ period, icon: Icon, color }) => (
                                        <button
                                            key={period}
                                            onClick={() => downloadPdf(period)}
                                            type="button"
                                            className="w-full flex items-center justify-between p-4 rounded-xl bg-white/10 hover:bg-white/20 transition-all group"
                                        >
                                            <div className="flex items-center">
                                                <div className={`p-2 rounded-lg ${color} mr-4`}>
                                                    <Icon className="w-5 h-5 text-white" />
                                                </div>
                                                <div className="text-left">
                                                    <p className="font-medium text-white">
                                                        {period.charAt(0).toUpperCase() + period.slice(1)} Report
                                                    </p>
                                                    <p className="text-sm text-indigo-200">PDF Format</p>
                                                </div>
                                            </div>
                                            <FiTrendingUp className="w-5 h-5 text-white transform group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-gray-200 dark:border-slate-800 p-6">
                                <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100 mb-6">
                                    Quick Stats
                                </h2>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600 dark:text-slate-300">Highest Expense</span>
                                        <span className="font-bold text-gray-800 dark:text-slate-100">
                      ${highestExpense.toFixed(2)}
                    </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600 dark:text-slate-300">Lowest Expense</span>
                                        <span className="font-bold text-gray-800 dark:text-slate-100">
                      ${lowestExpense.toFixed(2)}
                    </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600 dark:text-slate-300">Average Expense</span>
                                        <span className="font-bold text-gray-800 dark:text-slate-100">
                      ${averageExpense.toFixed(2)}
                    </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
