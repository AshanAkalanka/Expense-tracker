import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { getCurrencySymbol } from "../utils/currency";
import { motion } from "framer-motion";
import { FiArrowLeft, FiPlus, FiTrash2, FiTrendingUp, FiTarget} from "react-icons/fi";

import { FaHome, FaCarAlt, FaPlane, FaLaptop, FaMobileAlt, FaGraduationCap, FaRing, FaUmbrellaBeach, FaPills, FaDumbbell, FaGuitar, FaCamera } from "react-icons/fa";

const GOAL_ICONS = ["🏠", "🚗", "✈️", "💻", "📱", "🎓", "💍", "🏖️", "💊", "🏋️", "🎸", "📷"];

const renderEmojiIcon = (emoji) => {
    switch (emoji) {
        case "🏠": return <FaHome />;
        case "🚗": return <FaCarAlt />;
        case "✈️": return <FaPlane />;
        case "💻": return <FaLaptop />;
        case "📱": return <FaMobileAlt />;
        case "🎓": return <FaGraduationCap />;
        case "💍": return <FaRing />;
        case "🏖️": return <FaUmbrellaBeach />;
        case "💊": return <FaPills />;
        case "🏋️": return <FaDumbbell />;
        case "🎸": return <FaGuitar />;
        case "📷": return <FaCamera />;
        case "🎯": return <FiTarget />;
        default: return <span>{emoji}</span>;
    }
};
const SavingsGoalsPage = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    const [goals, setGoals] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState("");
    const [icon, setIcon] = useState("🏠");
    const [targetAmount, setTargetAmount] = useState("");
    const [deadline, setDeadline] = useState("");
    const [addFundsId, setAddFundsId] = useState(null);
    const [addAmount, setAddAmount] = useState("");

    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => { fetchGoals(); }, []);

    const fetchGoals = async () => {
        try { const r = await axios.get("/api/savings-goals", { headers }); setGoals(r.data); }
        catch (e) { console.error(e); }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        await axios.post("/api/savings-goals", { name, icon, targetAmount: parseFloat(targetAmount), savedAmount: 0, deadline: deadline || null }, { headers });
        setName(""); setIcon("🏠"); setTargetAmount(""); setDeadline(""); setShowForm(false);
        fetchGoals();
    };

    const handleAddFunds = async (id, currentSaved) => {
        const newSaved = (parseFloat(currentSaved) || 0) + (parseFloat(addAmount) || 0);
        await axios.put(`/api/savings-goals/${id}`, { savedAmount: newSaved }, { headers });
        setAddFundsId(null); setAddAmount("");
        fetchGoals();
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this goal?")) return;
        await axios.delete(`/api/savings-goals/${id}`, { headers });
        fetchGoals();
    };

    const card = "bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm";
    const inputCls = "w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-colors";

    // Circular progress component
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
                            <FiTarget className="text-indigo-500" /> Savings Goals
                        </h1>
                        <p className="mt-1 text-sm font-medium text-slate-500">Track and manage your savings goals.</p>
                    </div>
                    <button onClick={() => setShowForm(!showForm)}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-bold text-white shadow-sm transition-all hover:bg-indigo-700"
                    >
                        <FiPlus className="h-4 w-4" /> New Goal
                    </button>
                </div>

                <div className="space-y-8">
                {/* Create form */}
                {showForm && (
                    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className={`${card} p-6`}>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">New Savings Goal</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1 uppercase tracking-wide">Goal Name</label>
                                    <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. New Laptop" className={inputCls} required />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1 uppercase tracking-wide">Target Amount ($)</label>
                                    <input type="number" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} placeholder="0.00" className={inputCls} min="1" step="0.01" required />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1 uppercase tracking-wide">Deadline (optional)</label>
                                    <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className={inputCls} />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1 uppercase tracking-wide">Icon</label>
                                    <div className="flex flex-wrap gap-2">
                                        {GOAL_ICONS.map(ico => (
                                            <button key={ico} type="button" onClick={() => setIcon(ico)}
                                                className={`text-xl p-1.5 rounded-lg border-2 transition-all ${icon === ico ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/20" : "border-transparent hover:border-gray-300 dark:hover:border-slate-600"}`}>
                                                {renderEmojiIcon(ico)}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full shadow text-sm transition-all flex items-center gap-2">
                                    <FiPlus /> Create Goal
                                </button>
                                <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-semibold rounded-full text-sm transition-all">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}

                {/* Goals grid */}
                {goals.length === 0 && !showForm ? (
                    <div className="text-center py-24 text-gray-400 dark:text-slate-500">
                        <div className="text-6xl mb-4 flex justify-center text-indigo-400 dark:text-indigo-500"><FiTarget /></div>
                        <p className="text-lg font-semibold">No savings goals yet</p>
                        <p className="text-sm mt-1">Click "New Goal" to start saving towards something meaningful</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {goals.map((g, i) => {
                            const saved = parseFloat(g.savedAmount || 0);
                            const target = parseFloat(g.targetAmount || 1);
                            const pct = Math.min((saved / target) * 100, 100);
                            const done = saved >= target;
                            const daysLeft = g.deadline ? Math.ceil((new Date(g.deadline) - new Date()) / 86400000) : null;

                            return (
                                <motion.div key={g.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}
                                    className={`${card} p-6 flex flex-col items-center text-center relative`}>
                                    {done && <span className="absolute top-3 right-3 px-2 py-0.5 bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 text-xs font-bold rounded-full">✓ Done!</span>}
                                    <button onClick={() => handleDelete(g.id)} className="absolute top-3 left-3 p-1.5 text-gray-300 dark:text-slate-600 hover:text-red-500 transition-colors">
                                        <FiTrash2 className="w-4 h-4" />
                                    </button>
                                    <div className="relative mb-3">
                                        <CircularProgress pct={pct} size={96} color={done ? "#22c55e" : "#6366f1"} />
                                        <div className="absolute inset-0 flex items-center justify-center text-xl text-indigo-600 dark:text-indigo-400">{renderEmojiIcon(g.icon || "🎯")}</div>
                                    </div>
                                    <p className="font-bold text-gray-900 dark:text-white text-base">{g.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">{getCurrencySymbol()}{saved.toFixed(2)}</span>
                                        {" "}/{" "}{getCurrencySymbol()}{target.toFixed(2)}
                                    </p>
                                    <div className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{pct.toFixed(0)}% saved</div>
                                    {daysLeft !== null && (
                                        <div className={`text-xs font-semibold mt-1 ${daysLeft < 0 ? "text-red-500" : daysLeft < 30 ? "text-orange-500" : "text-gray-400 dark:text-slate-500"}`}>
                                            {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                                        </div>
                                    )}
                                    {addFundsId === g.id ? (
                                        <div className="mt-4 flex gap-2 w-full">
                                            <input type="number" value={addAmount} onChange={e => setAddAmount(e.target.value)} placeholder="Amount" min="0" step="0.01"
                                                className="flex-1 min-w-0 text-sm px-3 py-2 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-green-500" />
                                            <button onClick={() => handleAddFunds(g.id, g.savedAmount)} className="px-3 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-sm transition-all">+</button>
                                            <button onClick={() => setAddFundsId(null)} className="px-3 py-2 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 rounded-xl text-sm">✕</button>
                                        </div>
                                    ) : (
                                        <button onClick={() => setAddFundsId(g.id)}
                                            className="mt-4 px-5 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-bold rounded-full shadow transition-all flex items-center gap-1.5">
                                            <FiTrendingUp className="w-3.5 h-3.5" /> Add Funds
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

export default SavingsGoalsPage;
