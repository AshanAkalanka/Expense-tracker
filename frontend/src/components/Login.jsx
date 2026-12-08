import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {AlertCircle, ArrowRight, BarChart3, CheckCircle2, Eye, EyeOff, KeyRound, LockKeyhole, LogIn, Mail, ShieldCheck, UserRound, X,} from "lucide-react";

const authImage = "https://images.unsplash.com/photo-1625225233840-695456021cde?auto=format&fit=crop&w=1920&q=80";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [showForgot, setShowForgot] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotStatus, setForgotStatus] = useState("");
    const [forgotMsg, setForgotMsg] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (event) => {
        event.preventDefault();
        setError("");
        setIsLoading(true);

        if (!username.trim() || !password.trim()) {
            setError("Please fill in all fields");
            setIsLoading(false);
            return;
        }

        try {
            const response = await axios.post("/api/auth/login", { username, password });
            localStorage.setItem("token", response.data.token);
            navigate("/dashboard");
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Login failed. Please check your credentials.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleForgotPassword = async (event) => {
        event.preventDefault();
        if (!forgotEmail.trim()) {
            setForgotMsg("Please enter your email address.");
            setForgotStatus("error");
            return;
        }
        setForgotStatus("loading");
        setForgotMsg("");
        try {
            await axios.post("/api/auth/forgot-password", { email: forgotEmail });
            setForgotStatus("sent");
            setForgotMsg("Password reset email sent. Check your inbox.");
        } catch (requestError) {
            setForgotStatus("error");
            setForgotMsg(requestError.response?.data?.message || "Could not send the reset email. Please try again.");
        }
    };

    const closeForgot = () => {
        setShowForgot(false);
        setForgotEmail("");
        setForgotStatus("");
        setForgotMsg("");
    };

    const inputClass = "h-12 w-full rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100";
    const labelClass = "mb-2 block text-sm font-bold text-slate-700";

    return (
        <div className="min-h-screen bg-white font-sans lg:grid lg:grid-cols-[1.05fr_0.95fr]">
            <aside className="relative hidden min-h-screen overflow-hidden lg:block">
                <img src={authImage} alt="Financial planning workspace" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-slate-950/45" />
                <div className="relative z-10 flex h-full min-h-screen flex-col justify-between p-10 xl:p-14">
                    <Link to="/" className="inline-flex w-fit items-center gap-3 text-white">
                        <img src="/logo.png" alt="SmartSpend logo" className="h-11 w-11 shrink-0 rounded-lg object-contain bg-white p-1" />
                        <span className="text-xl font-extrabold">SmartSpend</span>
                    </Link>
                    <div className="max-w-xl pb-8">
                        <p className="text-xs font-extrabold uppercase tracking-widest text-purple-200">Your money, clearly organized</p>
                        <h2 className="mt-4 font-light text-4xl leading-tight text-white xl:text-5xl">Welcome back to a clearer financial picture.</h2>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <span className="inline-flex items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-xs font-bold text-slate-700"><BarChart3 className="h-4 w-4 text-blue-600" /> Smart reports</span>
                            <span className="inline-flex items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-xs font-bold text-slate-700"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Secure access</span>
                        </div>
                    </div>
                </div>
            </aside>

            <section className="flex min-h-screen flex-col bg-white">
                <header className="flex h-20 items-center justify-between border-b border-slate-100 px-5 sm:px-8 lg:justify-end">
                    <Link to="/" className="inline-flex items-center gap-2 lg:hidden">
                        <img src="/logo.png" alt="SmartSpend logo" className="h-9 w-9 shrink-0 rounded-lg object-contain bg-white p-1" />
                        <span className="font-extrabold text-slate-950">SmartSpend</span>
                    </Link>
                    <Link to="/register" className="inline-flex items-center gap-1.5 text-sm font-bold text-purple-700 hover:text-purple-800">
                        Create account <ArrowRight className="h-4 w-4" />
                    </Link>
                </header>

                <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
                    <div className="w-full max-w-md">
                        <div className="mb-8">
                            <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-purple-50 text-purple-700"><LockKeyhole className="h-5 w-5" /></span>
                            <h1 className="font-light text-3xl text-slate-950">Welcome back</h1>
                            <p className="mt-2 text-sm font-medium text-slate-500">Sign in to continue to your finance dashboard.</p>
                        </div>

                        {error && (
                            <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
                            </div>
                        )}

                        <form onSubmit={handleLogin} className="space-y-5">
                            <div>
                                <label className={labelClass}>Username or email</label>
                                <div className="relative">
                                    <UserRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input type="text" className={`${inputClass} pl-12 pr-4`} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Enter your username or email" disabled={isLoading} autoComplete="username" />
                                </div>
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label className="text-sm font-bold text-slate-700">Password</label>
                                    <button type="button" className="text-xs font-bold text-purple-700 hover:text-purple-800" onClick={() => setShowForgot(true)}>Forgot password?</button>
                                </div>
                                <div className="relative">
                                    <KeyRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input type={showPassword ? "text" : "password"} className={`${inputClass} pl-12 pr-12`} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" disabled={isLoading} autoComplete="current-password" />
                                    <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-700" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"}>
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            <button type="submit" disabled={isLoading} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-5 text-sm font-extrabold text-white shadow-sm shadow-purple-200 transition-colors hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60">
                                {isLoading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <LogIn className="h-4 w-4" />}
                                {isLoading ? "Signing in..." : "Sign in"}
                            </button>
                        </form>

                        <p className="mt-7 text-center text-sm font-medium text-slate-500">New to SmartSpend? <Link to="/register" className="font-bold text-purple-700 hover:text-purple-800">Create a free account</Link></p>
                    </div>
                </main>

                <footer className="px-5 py-5 text-center text-xs font-semibold text-slate-400">&copy; {new Date().getFullYear()} SmartSpend</footer>
            </section>

            {showForgot && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={closeForgot}>
                    <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" />
                    <div className="relative z-10 w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-2xl sm:p-8" onClick={(event) => event.stopPropagation()}>
                        <button type="button" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700" onClick={closeForgot} aria-label="Close"><X className="h-4 w-4" /></button>

                        {forgotStatus === "sent" ? (
                            <div className="py-3 text-center">
                                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-6 w-6" /></span>
                                <h2 className="text-xl font-extrabold text-slate-950">Check your inbox</h2>
                                <p className="mt-2 text-sm font-medium text-slate-500">{forgotMsg}</p>
                                <button type="button" className="mt-6 h-11 w-full rounded-lg bg-purple-600 text-sm font-bold text-white hover:bg-purple-700" onClick={closeForgot}>Back to login</button>
                            </div>
                        ) : (
                            <>
                                <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-purple-50 text-purple-700"><Mail className="h-5 w-5" /></span>
                                <h2 className="text-2xl font-extrabold text-slate-950">Reset your password</h2>
                                <p className="mt-2 text-sm font-medium text-slate-500">Enter your account email and we will send a reset link.</p>
                                <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
                                    <div>
                                        <label className={labelClass}>Email address</label>
                                        <input type="email" className={`${inputClass} px-4`} value={forgotEmail} onChange={(event) => setForgotEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" disabled={forgotStatus === "loading"} />
                                    </div>
                                    {forgotMsg && forgotStatus === "error" && <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{forgotMsg}</div>}
                                    <button type="submit" disabled={forgotStatus === "loading"} className="h-11 w-full rounded-lg bg-purple-600 text-sm font-bold text-white hover:bg-purple-700 disabled:opacity-60">{forgotStatus === "loading" ? "Sending..." : "Send reset link"}</button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
