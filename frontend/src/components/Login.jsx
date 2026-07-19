import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Forgot password state
    const [showForgot, setShowForgot] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotStatus, setForgotStatus] = useState("");
    const [forgotMsg, setForgotMsg] = useState("");

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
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
        } catch (err) {
            setError(err.response?.data?.message || "Login failed. Please check your credentials.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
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
            setForgotMsg("Password reset email sent! Check your inbox.");
        } catch (err) {
            setForgotStatus("error");
            setForgotMsg(err.response?.data?.message || "Could not send reset email. Please try again.");
        }
    };

    const closeForgot = () => {
        setShowForgot(false);
        setForgotEmail("");
        setForgotStatus("");
        setForgotMsg("");
    };

    const inputCls = "w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-gray-400";
    const labelCls = "block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2";

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {/* Header */}
            <div className="px-6 py-4 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
                        <span className="material-symbols-rounded text-white text-[18px]">account_balance_wallet</span>
                    </div>
                    <span className="text-lg font-extrabold text-gray-900 tracking-tight">ExpenseTracker</span>
                </Link>
                <Link to="/register" className="text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
                    Create account →
                </Link>
            </div>

            {/* Main */}
            <main className="flex-1 flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-md">
                    {/* Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                        {/* Header */}
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                                <span className="material-symbols-rounded text-indigo-600">lock</span>
                            </div>
                            <div>
                                <h1 className="text-2xl font-extrabold text-gray-900">Welcome back</h1>
                                <p className="text-sm text-gray-500 font-medium">Sign in to your account</p>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm font-semibold">
                                <span className="material-symbols-rounded text-[20px]">error</span>
                                {error}
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleLogin} className="space-y-5">
                            <div>
                                <label className={labelCls}>Username or Email</label>
                                <input
                                    type="text"
                                    className={inputCls}
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username or email"
                                    disabled={isLoading}
                                    autoComplete="username"
                                />
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className={labelCls} style={{ marginBottom: 0 }}>Password</label>
                                    <button
                                        type="button"
                                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                                        onClick={() => setShowForgot(true)}
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        className={inputCls + " pr-12"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        disabled={isLoading}
                                        autoComplete="current-password"
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                        onClick={() => setShowPassword((s) => !s)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        <span className="material-symbols-rounded text-[20px]">
                                            {showPassword ? "visibility_off" : "visibility"}
                                        </span>
                                    </button>
                                </div>
                            </div>

                            <button
                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                        </svg>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        <span className="material-symbols-rounded text-[20px]">login</span>
                                        Sign In
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Footer */}
                        <p className="text-center text-sm text-gray-500 font-medium mt-6">
                            Don't have an account?{" "}
                            <Link className="font-bold text-indigo-600 hover:text-indigo-700" to="/register">
                                Create one
                            </Link>
                        </p>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <div className="px-6 py-4 text-center text-xs text-gray-400 font-medium">
                © {new Date().getFullYear()} ExpenseTracker
            </div>

            {/* ── Forgot Password Modal ── */}
            {showForgot && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={closeForgot}>
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                    <div
                        className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md p-8 z-10"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="absolute top-4 right-4 p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                            onClick={closeForgot}
                            aria-label="Close"
                        >
                            <span className="material-symbols-rounded">close</span>
                        </button>

                        {forgotStatus === "sent" ? (
                            <div className="text-center py-4">
                                <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center mx-auto mb-4">
                                    <span className="material-symbols-rounded text-green-600 text-[30px]">mark_email_read</span>
                                </div>
                                <h2 className="text-xl font-extrabold text-gray-900 mb-2">Check your inbox</h2>
                                <p className="text-gray-500 text-sm mb-6">{forgotMsg}</p>
                                <button
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all"
                                    onClick={closeForgot}
                                >
                                    Back to Login
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                                        <span className="material-symbols-rounded text-indigo-600">key</span>
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-extrabold text-gray-900">Forgot Password?</h2>
                                        <p className="text-sm text-gray-500">We'll send you a reset link</p>
                                    </div>
                                </div>

                                <form onSubmit={handleForgotPassword} className="space-y-4">
                                    <div>
                                        <label className={labelCls}>Email Address</label>
                                        <input
                                            type="email"
                                            className={inputCls}
                                            value={forgotEmail}
                                            onChange={(e) => setForgotEmail(e.target.value)}
                                            placeholder="Enter your email address"
                                            autoComplete="email"
                                            disabled={forgotStatus === "loading"}
                                        />
                                    </div>

                                    {forgotMsg && forgotStatus === "error" && (
                                        <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
                                            <span className="material-symbols-rounded text-[18px]">error</span>
                                            {forgotMsg}
                                        </div>
                                    )}

                                    <button
                                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                        type="submit"
                                        disabled={forgotStatus === "loading"}
                                    >
                                        {forgotStatus === "loading" ? (
                                            <>
                                                <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                                </svg>
                                                Sending...
                                            </>
                                        ) : "Send Reset Link"}
                                    </button>

                                    <p className="text-center text-sm text-gray-500 font-medium">
                                        Remember your password?{" "}
                                        <button type="button" className="font-bold text-indigo-600 hover:text-indigo-700" onClick={closeForgot}>
                                            Sign in
                                        </button>
                                    </p>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
