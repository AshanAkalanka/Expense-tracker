import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
};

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

export default function Home() {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 10);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const categories = [
        { name: "Conferences", count: "24 Events", icon: "forum", color: "text-blue-500", bg: "bg-blue-50" },
        { name: "Concerts", count: "18 Events", icon: "music_note", color: "text-rose-500", bg: "bg-rose-50" },
        { name: "Business", count: "20 Events", icon: "work", color: "text-blue-600", bg: "bg-blue-50" },
        { name: "Workshops", count: "15 Events", icon: "build", color: "text-emerald-500", bg: "bg-emerald-50" },
        { name: "Exhibitions", count: "12 Events", icon: "gallery_thumbnail", color: "text-orange-500", bg: "bg-orange-50" },
        { name: "Festivals", count: "22 Events", icon: "celebration", color: "text-purple-500", bg: "bg-purple-50" },
    ];

    const highlights = [
        {
            title: "Tech Innovation Summit 2025",
            date: { month: "JUN", day: "15" },
            category: "Conference",
            location: "New York, NY",
            price: "$89 - $249",
            image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80"
        },
        {
            title: "Summer Music Festival",
            date: { month: "JUN", day: "22" },
            category: "Concert",
            location: "Austin, TX",
            price: "$59 - $199",
            image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80"
        },
        {
            title: "Business Growth Forum",
            date: { month: "JUL", day: "05" },
            category: "Conference",
            location: "Chicago, IL",
            price: "$129 - $299",
            image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80"
        },
        {
            title: "Digital Marketing Workshop",
            date: { month: "JUL", day: "18" },
            category: "Workshop",
            location: "San Francisco, CA",
            price: "$49 - $99",
            image: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=600&q=80"
        }
    ];

    return (
        <div className="min-h-screen bg-[#F8F9FC] font-sans">
            {/* ── HEADER ── */}
            <motion.header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/90 backdrop-blur-md shadow-sm" : "bg-transparent"}`}
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                            <span className="material-symbols-rounded text-white text-[20px]">account_balance_wallet</span>
                        </div>
                        <span className={`text-xl font-extrabold tracking-tight ${scrolled ? 'text-gray-900' : 'text-white'}`}>ExpenseTracker</span>
                    </Link>

                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate("/login")} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${scrolled ? 'text-gray-700 hover:bg-gray-100' : 'text-white/90 hover:bg-white/10'}`}>
                            Log In
                        </button>
                        <button onClick={() => navigate("/register")} className="px-6 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
                            Sign Up
                        </button>
                    </div>
                </div>
            </motion.header>

            {/* ── HERO ── */}
            <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-slate-900 min-h-[500px] flex items-center justify-center overflow-hidden">
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                    <img 
                        src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1920&q=80" 
                        alt="Background" 
                        className="w-full h-full object-cover opacity-30 mix-blend-overlay"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/90 to-purple-900/90 mix-blend-multiply"></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/50 to-slate-900"></div>
                </div>

                <motion.div className="relative z-10 max-w-4xl mx-auto text-center" variants={stagger} initial="hidden" animate="show">
                    <motion.h1 variants={fadeUp} className="text-5xl md:text-6xl font-extrabold text-white leading-tight tracking-tight mb-6">
                        Plan. Manage. Celebrate.
                    </motion.h1>

                    <motion.p variants={fadeUp} className="text-lg md:text-xl text-indigo-100 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
                        Everything you need to manage your expenses and build a better financial future.
                    </motion.p>

                    {/* Fake Search Bar */}
                    <motion.div variants={fadeUp} className="bg-white p-2 rounded-2xl flex flex-col md:flex-row items-center gap-2 max-w-3xl mx-auto shadow-2xl">
                        <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl w-full">
                            <span className="material-symbols-rounded text-gray-400">search</span>
                            <input type="text" placeholder="Search events, categories or venues..." className="bg-transparent border-none outline-none w-full text-sm text-gray-700" readOnly />
                        </div>
                        <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl w-full border-l border-gray-200 md:border-l-0">
                            <span className="material-symbols-rounded text-gray-400">grid_view</span>
                            <span className="text-sm text-gray-600 flex-1">All Categories</span>
                            <span className="material-symbols-rounded text-gray-400 text-[18px]">expand_more</span>
                        </div>
                        <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl w-full border-l border-gray-200 md:border-l-0">
                            <span className="material-symbols-rounded text-gray-400">calendar_today</span>
                            <span className="text-sm text-gray-600 flex-1">Select Date</span>
                        </div>
                        <button onClick={() => navigate("/register")} className="w-full md:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-md whitespace-nowrap">
                            Get Started
                        </button>
                    </motion.div>
                </motion.div>
            </section>

            {/* ── MAIN DASHBOARD CONTENT ── */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column (Main Content) */}
                    <div className="lg:col-span-2 space-y-8">
                        
                        {/* Event Categories */}
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-extrabold text-gray-900">Expense Categories</h2>
                                <button className="text-sm font-bold text-indigo-600 hover:text-indigo-700">View All</button>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                                {categories.map((cat, i) => (
                                    <div key={i} className="flex flex-col items-center justify-center p-4 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 cursor-pointer group">
                                        <div className={`w-12 h-12 rounded-2xl ${cat.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                            <span className={`material-symbols-rounded ${cat.color} text-[22px]`}>{cat.icon}</span>
                                        </div>
                                        <h3 className="text-xs font-bold text-gray-800 mb-1">{cat.name}</h3>
                                        <p className="text-[10px] text-gray-400 font-medium">{cat.count}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Featured Upcoming Events */}
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-extrabold text-gray-900">Featured Financial Tools</h2>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                {highlights.map((item, i) => (
                                    <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group cursor-pointer flex flex-col h-full">
                                        <div className="relative h-32 overflow-hidden">
                                            <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            {/* Date Badge overlay */}
                                            <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-sm rounded-xl px-2 py-1.5 shadow-sm text-center min-w-[40px]">
                                                <p className="text-[9px] font-bold text-indigo-600 uppercase leading-none">{item.date.month}</p>
                                                <p className="text-sm font-extrabold text-gray-900 leading-tight">{item.date.day}</p>
                                            </div>
                                        </div>
                                        <div className="p-4 flex-1 flex flex-col">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md uppercase tracking-wide">{item.category}</span>
                                            </div>
                                            <h3 className="text-sm font-bold text-gray-900 leading-snug mb-1 line-clamp-2">{item.title}</h3>
                                            <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-auto pt-2">
                                                <span className="material-symbols-rounded text-[14px]">location_on</span>
                                                <span className="truncate">{item.location}</span>
                                            </div>
                                        </div>
                                        <div className="px-4 py-3 bg-gray-50/50 border-t border-gray-50 flex items-center justify-between mt-auto">
                                            <span className="text-xs font-extrabold text-gray-900">{item.price}</span>
                                            <span className="text-[10px] font-bold text-indigo-600 group-hover:underline">View Details</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>

                    {/* Right Column (Sidebar Widgets) */}
                    <div className="space-y-6">
                        
                        {/* Event Statistics */}
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <h3 className="text-sm font-bold text-gray-800 mb-5">Platform Statistics</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-indigo-50/50 p-4 rounded-2xl">
                                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mb-2">
                                        <span className="material-symbols-rounded text-[16px]">groups</span>
                                    </div>
                                    <p className="text-xl font-extrabold text-gray-900">10K+</p>
                                    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Active Users</p>
                                </div>
                                <div className="bg-emerald-50/50 p-4 rounded-2xl">
                                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
                                        <span className="material-symbols-rounded text-[16px]">category</span>
                                    </div>
                                    <p className="text-xl font-extrabold text-gray-900">50+</p>
                                    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Categories</p>
                                </div>
                                <div className="bg-blue-50/50 p-4 rounded-2xl">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
                                        <span className="material-symbols-rounded text-[16px]">speed</span>
                                    </div>
                                    <p className="text-xl font-extrabold text-gray-900">99.9%</p>
                                    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Uptime</p>
                                </div>
                                <div className="bg-purple-50/50 p-4 rounded-2xl">
                                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-2">
                                        <span className="material-symbols-rounded text-[16px]">support_agent</span>
                                    </div>
                                    <p className="text-xl font-extrabold text-gray-900">24/7</p>
                                    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Support</p>
                                </div>
                            </div>
                        </div>

                        {/* Calendar Widget */}
                        <MiniCalendar />

                        {/* Today's Schedule */}
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <h3 className="text-sm font-bold text-gray-800 mb-5">Today's Schedule</h3>
                            <div className="space-y-4 relative before:absolute before:inset-y-2 before:left-[5px] before:w-px before:bg-gray-100">
                                {[
                                    { time: "9:00 AM", title: "Review Monthly Budget", desc: "Main Dashboard", color: "bg-indigo-500" },
                                    { time: "12:00 PM", title: "Bill Payment Due", desc: "Utilities Category", color: "bg-orange-500" },
                                    { time: "4:00 PM", title: "Investment Check", desc: "Portfolio Review", color: "bg-emerald-500" }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-4 relative">
                                        <div className={`w-3 h-3 rounded-full ${item.color} mt-1 relative z-10 ring-4 ring-white`}></div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 mb-0.5">{item.time}</p>
                                            <p className="text-xs font-bold text-gray-900 leading-tight mb-1">{item.title}</p>
                                            <p className="text-[10px] text-gray-500">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="py-20 px-4 sm:px-6">
                <motion.div
                    variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
                    className="max-w-4xl mx-auto text-center bg-gradient-to-r from-indigo-600 to-purple-600 rounded-[2.5rem] p-12 sm:p-16 shadow-2xl relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1200&q=80')] mix-blend-overlay opacity-20 object-cover"></div>
                    <div className="relative z-10">
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Ready to take control?</h2>
                        <p className="text-indigo-100 mb-8 text-lg font-light max-w-xl mx-auto">Join thousands of users who manage their finances smarter.</p>
                        <button
                            onClick={() => navigate("/register")}
                            className="px-8 py-4 bg-white text-indigo-700 font-extrabold rounded-xl hover:bg-indigo-50 transition-colors shadow-lg shadow-indigo-900/20"
                        >
                            Create Free Account
                        </button>
                    </div>
                </motion.div>
            </section>

            {/* ── FOOTER ── */}
            <footer className="bg-white border-t border-gray-100 py-10 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
                            <span className="material-symbols-rounded text-white text-[16px]">account_balance_wallet</span>
                        </div>
                        <span className="font-extrabold text-gray-900 text-lg tracking-tight">ExpenseTracker</span>
                    </div>

                    <nav className="flex items-center gap-6">
                        {["Features", "About", "Contact", "Privacy"].map((label) => (
                            <a key={label} href={`#${label.toLowerCase()}`} className="text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">{label}</a>
                        ))}
                    </nav>

                    <p className="text-sm text-gray-400 font-medium">© {new Date().getFullYear()} ExpenseTracker. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
