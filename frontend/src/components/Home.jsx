import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowRight,
    BarChart3,
    BellRing,
    Check,
    FileText,
    Globe2,
    PiggyBank,
    ReceiptText,
    Repeat2,
    ShieldCheck,
    Tags,
    Target,
} from "lucide-react";
import heroImage from "../assets/5.jpg";

const planningImage = "https://images.unsplash.com/photo-1599687349320-469385c7e429?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
const budgetImage = "https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
const savingsImage = "https://images.unsplash.com/photo-1633158829875-e5316a358c6f?auto=format&fit=crop&w=1200&q=85";

const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const workflows = [
    {
        title: "Track every transaction",
        detail: "Expenses and income in one clear timeline",
        image: planningImage,
        icon: ReceiptText,
    },
    {
        title: "Plan better budgets",
        detail: "Useful category limits for every month",
        image: budgetImage,
        icon: BarChart3,
    },
    {
        title: "Grow your savings",
        detail: "Goals and progress that stay visible",
        image: savingsImage,
        icon: PiggyBank,
    },
];

const capabilities = [
    { icon: Tags, title: "Flexible categories", text: "Start with practical defaults and create your own categories whenever you need them." },
    { icon: Repeat2, title: "Recurring money", text: "Keep subscriptions, repeat income, and regular expenses visible in one place." },
    { icon: BellRing, title: "Bill reminders", text: "Track due dates and mark bills paid without adding another calendar." },
    { icon: FileText, title: "Clear reports", text: "Review trends and export useful reports for your own records." },
];

export default function Home() {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 12);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <div id="top" className="min-h-screen bg-white font-sans text-slate-950">
            <motion.header
                className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur" : "bg-transparent"}`}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link to="/" className="flex min-w-0 items-center gap-3">
                        <img src="/logo.png" alt="SmartSpend logo" className="h-11 w-11 shrink-0 rounded-lg object-contain" />
                        <span className="truncate text-base font-extrabold text-slate-950 sm:text-xl">SmartSpend</span>
                    </Link>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <button type="button" onClick={() => navigate("/login")} className="hidden h-11 items-center rounded-full px-5 text-sm font-bold text-slate-700 transition-colors hover:bg-white/70 sm:inline-flex">Log in</button>
                        <button type="button" onClick={() => navigate("/register")} className="inline-flex h-11 items-center rounded-full bg-purple-600 px-5 text-sm font-extrabold text-white shadow-md shadow-purple-200 transition-colors hover:bg-purple-700"><span className="sm:hidden">Sign up</span><span className="hidden sm:inline">Create account</span></button>
                    </div>
                </div>
            </motion.header>

            <section className="relative flex min-h-[760px] items-center overflow-hidden pt-20">
                <img src={heroImage} alt="A person holding a savings jar" className="absolute inset-0 h-full w-full object-cover object-center" />

                <motion.div
                    className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-12"
                    initial="hidden"
                    animate="show"
                    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
                >
                    <div className="max-w-2xl">
                        <motion.p variants={fadeUp} className="mb-5 text-sm font-extrabold uppercase text-purple-700">Personal finance, made calmer</motion.p>
                        <motion.h1 variants={fadeUp} className="font-light text-4xl leading-[1.04] text-slate-950 sm:text-6xl lg:text-7xl">
                            SmartSpend
                        </motion.h1>
                        <motion.p variants={fadeUp} className="mt-4 max-w-xl font-light text-3xl leading-tight text-slate-800 sm:text-4xl">
                            A clearer way to manage your money.
                        </motion.p>
                        <motion.p variants={fadeUp} className="mt-7 max-w-xl text-base font-medium leading-8 text-black sm:text-lg">
                            Track spending, plan budgets, remember bills, and build savings goals in one free personal finance workspace.
                        </motion.p>
                        <motion.div variants={fadeUp} className="mt-9 flex flex-col gap-3 sm:flex-row">
                            <button type="button" onClick={() => navigate("/register")} className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-purple-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-purple-200 transition-colors hover:bg-purple-700">
                                Start for free <ArrowRight className="h-4 w-4" />
                            </button>
                            <a href="#workflows" className="inline-flex h-13 items-center justify-center rounded-full border border-slate-300 bg-white/80 px-7 py-3.5 text-sm font-extrabold text-slate-800 backdrop-blur transition-colors hover:bg-white">See how it works</a>
                        </motion.div>
                    </div>
                </motion.div>
            </section>

            <section className="border-y border-slate-200 bg-white">
                <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-slate-200 px-4 md:grid-cols-4 md:divide-y-0">
                    {[
                        ["6+", "Money tools"],
                        ["Custom", "Categories"],
                        ["PDF", "Reports"],
                        ["Free", "No hidden fees"],
                    ].map(([value, label]) => (
                        <div key={label} className="px-4 py-7 text-center sm:py-9">
                            <p className="font-light text-3xl text-slate-950 sm:text-4xl">{value}</p>
                            <p className="mt-1 text-xs font-bold uppercase text-slate-400">{label}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section id="workflows" className="bg-white px-5 py-20 sm:px-8 lg:py-24">
                <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="mx-auto max-w-4xl text-center">
                    <p className="text-sm font-extrabold uppercase text-purple-700">Everyday money routines</p>
                    <h2 className="mt-4 font-light text-4xl leading-tight text-slate-950 sm:text-5xl">Plan, understand, and improve your finances.</h2>
                    <p className="mx-auto mt-5 max-w-3xl text-base font-medium leading-8 text-slate-600 sm:text-lg">SmartSpend brings the important parts of personal finance together without clutter, subscriptions, or complicated setup.</p>
                </motion.div>

                <div className="mx-auto mt-14 grid max-w-7xl gap-5 lg:grid-cols-3">
                    {workflows.map((workflow, index) => {
                        const Icon = workflow.icon;
                        return (
                            <motion.article key={workflow.title} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} transition={{ delay: index * 0.06 }} className="group relative min-h-[430px] overflow-hidden rounded-none bg-slate-900 shadow-sm border border-slate-200">
                                <img src={workflow.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-7 text-center text-white">
                                    <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/70 bg-white/10 backdrop-blur"><Icon className="h-5 w-5" /></span>
                                    <h3 className="font-light text-3xl">{workflow.title}</h3>
                                    <p className="mt-2 text-sm font-bold uppercase text-white/80">{workflow.detail}</p>
                                </div>
                                <div className="absolute bottom-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-transform hover:scale-110 border border-slate-700">
                                    <ArrowRight className="h-4 w-4" />
                                </div>
                            </motion.article>
                        );
                    })}
                </div>
            </section>

            <section id="features" className="border-y border-slate-200 bg-slate-50 px-5 py-20 sm:px-8 lg:py-24">
                <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                    <div className="lg:sticky lg:top-28">
                        <p className="text-sm font-extrabold uppercase text-purple-700">Designed for real life</p>
                        <h2 className="mt-4 max-w-xl font-light text-4xl leading-tight text-slate-950 sm:text-5xl">Everything useful, nothing noisy.</h2>
                        <p className="mt-5 max-w-lg text-base font-medium leading-8 text-slate-600">A focused toolkit for the money decisions you make every week.</p>
                    </div>
                    <div className="grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-2">
                        {capabilities.map((item) => {
                            const Icon = item.icon;
                            return (
                                <article key={item.title} className="bg-white p-7 sm:p-8">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-purple-50 text-purple-700"><Icon className="h-5 w-5" /></span>
                                    <h3 className="mt-5 font-light text-2xl text-slate-950">{item.title}</h3>
                                    <p className="mt-3 text-sm font-medium leading-7 text-slate-600">{item.text}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section id="about" className="relative flex min-h-[480px] items-center overflow-hidden bg-slate-900">
                <img src={planningImage} alt="A person planning finances with a calculator and notebook" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-slate-950/55" />
                <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
                    <div className="max-w-2xl text-white">
                        <p className="text-sm font-extrabold uppercase text-purple-200">Start today</p>
                        <h2 className="mt-4 font-light text-4xl leading-tight sm:text-6xl">Ready for a clearer money routine?</h2>
                        <p className="mt-5 max-w-xl text-base font-medium leading-8 text-slate-200 sm:text-lg">Create an account and turn your dashboard into a practical weekly finance check-in.</p>
                        <button type="button" onClick={() => navigate("/register")} className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-purple-600 px-7 text-sm font-extrabold text-white transition-colors hover:bg-purple-700">
                            Create free account <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </section>

            <footer className="border-t border-slate-200 bg-white px-5 pb-6 pt-14 sm:px-8">
                <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.5fr_0.7fr_0.7fr_1fr]">
                    <div className="max-w-sm">
                        <Link to="/" className="inline-flex items-center gap-3">
                            <img src="/logo.png" alt="SmartSpend logo" className="h-10 w-10 rounded-lg object-contain" />
                            <span className="text-lg font-extrabold text-slate-950">SmartSpend</span>
                        </Link>
                        <p className="mt-4 text-sm font-medium leading-6 text-slate-500">A free personal finance workspace for tracking expenses, planning budgets, and building better money habits.</p>
                    </div>
                    <div>
                        <p className="text-xs font-extrabold uppercase text-slate-400">Explore</p>
                        <nav className="mt-4 flex flex-col gap-3">
                            <a href="#workflows" className="text-sm font-semibold text-slate-600 hover:text-purple-700">Workflows</a>
                            <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-purple-700">Features</a>
                            <a href="#top" className="text-sm font-semibold text-slate-600 hover:text-purple-700">Back to top</a>
                        </nav>
                    </div>
                    <div>
                        <p className="text-xs font-extrabold uppercase text-slate-400">Account</p>
                        <nav className="mt-4 flex flex-col gap-3">
                            <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-purple-700">Log in</Link>
                            <Link to="/register" className="text-sm font-semibold text-slate-600 hover:text-purple-700">Create account</Link>
                        </nav>
                    </div>
                    <div>
                        <p className="text-xs font-extrabold uppercase text-slate-400">Built for trust</p>
                        <div className="mt-4 space-y-3 text-sm font-semibold text-slate-600">
                            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Secure account access</p>
                            <p className="flex items-center gap-2"><Globe2 className="h-4 w-4 text-purple-600" /> Multi-currency ready</p>
                            <p className="flex items-center gap-2"><Target className="h-4 w-4 text-blue-600" /> Goal focused planning</p>
                        </div>
                    </div>
                </div>
                <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-3 border-t border-slate-200 pt-6 text-xs font-semibold text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                    <p>&copy; {new Date().getFullYear()} SmartSpend. All rights reserved.</p>
                    <p className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5" /> Free to use. No ads. No hidden fees.</p>
                </div>
            </footer>
        </div>
    );
}
