import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const features = [
    {
        icon: "account_balance_wallet",
        title: "Track Expenses",
        desc: "Record daily spending with categories and notes in seconds.",
        color: "text-indigo-600",
        bg: "bg-indigo-50",
    },
    {
        icon: "insights",
        title: "Smart Insights",
        desc: "Visualize trends, breakdowns, and monthly summaries at a glance.",
        color: "text-purple-600",
        bg: "bg-purple-50",
    },
    {
        icon: "notifications_active",
        title: "Budget Alerts",
        desc: "Get notified before you overspend with smart budget tracking.",
        color: "text-green-600",
        bg: "bg-green-50",
    },
];

const steps = [
    { num: "01", text: "Create Account" },
    { num: "02", text: "Log Expenses" },
    { num: "03", text: "View Dashboard" },
    { num: "04", text: "Improve Budget" },
];

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
};

export default function Home() {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [showTop, setShowTop] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 10);
            setShowTop(window.scrollY > 300);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 font-sans" id="top">
            {/* ── HEADER ── */}
            <motion.header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/90 backdrop-blur-md shadow-sm border-b border-gray-100" : "bg-transparent"}`}
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
                            <span className="material-symbols-rounded text-white text-[18px]">account_balance_wallet</span>
                        </div>
                        <span className="text-lg font-extrabold text-gray-900 tracking-tight">ExpenseTracker</span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-1">
                        {[["#top", "Home"], ["#features", "Features"], ["#about", "About"]].map(([href, label]) => (
                            <a key={href} href={href} className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                                {label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate("/login")} className="px-4 py-2 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-colors">
                            Sign In
                        </button>
                        <button onClick={() => navigate("/register")} className="px-4 py-2 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm">
                            Get Started
                        </button>
                    </div>
                </div>
            </motion.header>

            {/* ── HERO ── */}
            <section className="pt-36 pb-24 px-6 text-center">
                <motion.div className="max-w-3xl mx-auto" variants={stagger} initial="hidden" animate="show">
                    <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-bold px-4 py-2 rounded-full mb-6">
                        <span className="material-symbols-rounded text-[18px]">auto_awesome</span>
                        Your Premium Financial Hub
                    </motion.div>

                    <motion.h1 variants={fadeUp} className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight tracking-tight mb-6">
                        Take control of your <span className="text-indigo-600">finances</span>
                    </motion.h1>

                    <motion.p variants={fadeUp} className="text-xl text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed">
                        Track spending, stay on budget, and understand your money with a clean and powerful dashboard.
                    </motion.p>

                    <motion.div variants={fadeUp} className="flex items-center justify-center gap-4 flex-wrap">
                        <button
                            onClick={() => navigate("/register")}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
                        >
                            <span className="material-symbols-rounded text-[20px]">rocket_launch</span>
                            Start for Free
                        </button>
                        <button
                            onClick={() => navigate("/login")}
                            className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-bold rounded-xl shadow-sm hover:shadow transition-all"
                        >
                            <span className="material-symbols-rounded text-[20px]">login</span>
                            Sign In
                        </button>
                    </motion.div>
                </motion.div>
            </section>

            {/* ── FEATURES ── */}
            <section id="features" className="py-20 px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        className="text-center mb-14"
                        variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
                    >
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Everything you need</h2>
                        <p className="text-gray-500 max-w-md mx-auto">Powerful features to help you understand and control your money.</p>
                    </motion.div>

                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-3 gap-6"
                        variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}
                    >
                        {features.map((f) => (
                            <motion.div
                                key={f.title}
                                variants={fadeUp}
                                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all"
                            >
                                <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                                    <span className={`material-symbols-rounded ${f.color}`}>{f.icon}</span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ── ABOUT ── */}
            <section id="about" className="py-20 px-6 bg-white border-t border-gray-100">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        className="text-center mb-14"
                        variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
                    >
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Simple. Fast. Clear.</h2>
                        <p className="text-gray-500 max-w-lg mx-auto">
                            ExpenseTracker is designed to make expense tracking easy for students and everyday users.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
                            {[
                                { icon: "bolt", title: "Quick expense recording", desc: "Add expenses in seconds with category and date." },
                                { icon: "bar_chart", title: "Clear insights", desc: "Understand trends and improve spending decisions." },
                                { icon: "savings", title: "Better budgeting", desc: "Track monthly spending and reduce wasteful costs." },
                            ].map((item) => (
                                <motion.div key={item.title} variants={fadeUp} className="flex items-start gap-4 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                                        <span className="material-symbols-rounded text-indigo-600">{item.icon}</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900 mb-1">{item.title}</p>
                                        <p className="text-gray-500 text-sm">{item.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>

                        <motion.div
                            variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}
                            className="grid grid-cols-2 gap-4"
                        >
                            <motion.img
                                variants={fadeUp}
                                className="rounded-2xl object-cover w-full h-48 shadow-md"
                                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80"
                                alt="Budget planning"
                            />
                            <motion.img
                                variants={fadeUp}
                                className="rounded-2xl object-cover w-full h-48 shadow-md mt-6"
                                src="https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=800&q=80"
                                alt="Expense tracking"
                            />
                        </motion.div>
                    </div>

                    {/* Steps */}
                    <motion.div
                        variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}
                        className="mt-16 flex items-center justify-center gap-4 flex-wrap"
                    >
                        {steps.map((s, i) => (
                            <React.Fragment key={s.num}>
                                <motion.div variants={fadeUp} className="flex items-center gap-3 bg-gray-50 border border-gray-100 px-5 py-3 rounded-xl">
                                    <span className="text-indigo-600 font-black text-sm">{s.num}</span>
                                    <span className="font-bold text-gray-800 text-sm">{s.text}</span>
                                </motion.div>
                                {i < steps.length - 1 && (
                                    <span className="material-symbols-rounded text-gray-300 hidden md:block">arrow_forward</span>
                                )}
                            </React.Fragment>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="py-20 px-6">
                <motion.div
                    variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
                    className="max-w-2xl mx-auto text-center bg-indigo-600 rounded-3xl p-12 shadow-xl"
                >
                    <h2 className="text-3xl font-extrabold text-white mb-4">Ready to take control?</h2>
                    <p className="text-indigo-200 mb-8">Join thousands of users who manage their finances smarter.</p>
                    <button
                        onClick={() => navigate("/register")}
                        className="px-8 py-3 bg-white text-indigo-700 font-extrabold rounded-xl hover:bg-indigo-50 transition-colors shadow-sm"
                    >
                        Create Free Account
                    </button>
                </motion.div>
            </section>

            {/* ── FOOTER ── */}
            <footer className="bg-white border-t border-gray-100 py-10 px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                            <span className="material-symbols-rounded text-white text-[16px]">account_balance_wallet</span>
                        </div>
                        <span className="font-extrabold text-gray-900">ExpenseTracker</span>
                    </div>

                    <nav className="flex items-center gap-6">
                        {[["#top", "Home"], ["#features", "Features"], ["#about", "About"]].map(([href, label]) => (
                            <a key={href} href={href} className="text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">{label}</a>
                        ))}
                    </nav>

                    <p className="text-sm text-gray-400">© {new Date().getFullYear()} ExpenseTracker. All rights reserved.</p>
                </div>
            </footer>

            {/* Back to top */}
            {showTop && (
                <button
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="fixed bottom-6 right-6 w-12 h-12 rounded-2xl bg-indigo-600 text-white shadow-lg flex items-center justify-center hover:bg-indigo-700 transition-colors z-50"
                    aria-label="Back to top"
                >
                    <span className="material-symbols-rounded">arrow_upward</span>
                </button>
            )}
        </div>
    );
}
