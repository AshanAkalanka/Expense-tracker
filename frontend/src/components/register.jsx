import React, { useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        firstName: "",
        lastName: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const navigate = useNavigate();

    const checkPasswordStrength = (password) => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        return strength;
    };

    const passwordStrength = useMemo(() => checkPasswordStrength(formData.password), [formData.password]);

    const passwordRequirements = useMemo(() => [
        { label: "At least 8 characters", met: formData.password.length >= 8 },
        { label: "Uppercase letter", met: /[A-Z]/.test(formData.password) },
        { label: "Lowercase letter", met: /[a-z]/.test(formData.password) },
        { label: "Number", met: /[0-9]/.test(formData.password) },
        { label: "Special character", met: /[^A-Za-z0-9]/.test(formData.password) },
    ], [formData.password]);

    const strengthLabel = () => {
        if (!formData.password) return { text: "", color: "" };
        if (passwordStrength <= 2) return { text: "Weak", color: "text-red-500" };
        if (passwordStrength === 3) return { text: "Fair", color: "text-orange-500" };
        if (passwordStrength === 4) return { text: "Good", color: "text-blue-500" };
        return { text: "Strong", color: "text-green-500" };
    };

    const strengthBarColor = () => {
        if (passwordStrength <= 2) return "bg-red-500";
        if (passwordStrength === 3) return "bg-orange-500";
        if (passwordStrength === 4) return "bg-blue-500";
        return "bg-green-500";
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const validateForm = () => {
        const { username, email, password, confirmPassword } = formData;
        if (!username.trim() || !email.trim() || !password || !confirmPassword) {
            setError("Please fill in all required fields.");
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError("Please enter a valid email address.");
            return false;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return false;
        }
        if (passwordStrength < 3) {
            setError("Password is too weak. Add uppercase, lowercase, numbers, and a symbol.");
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        if (!validateForm()) return;
        setIsLoading(true);
        try {
            await axios.post("/api/auth/register", {
                username: formData.username,
                email: formData.email,
                password: formData.password,
                firstName: formData.firstName,
                lastName: formData.lastName,
            });
            setSuccess("Registration successful! Redirecting to login...");
            setTimeout(() => navigate("/login"), 1600);
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const mismatch = formData.confirmPassword && formData.password !== formData.confirmPassword;

    const inputCls = "w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-gray-400";
    const labelCls = "block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2";
    const sl = strengthLabel();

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
                <Link to="/login" className="text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
                    Already have an account? Sign in →
                </Link>
            </div>

            {/* Main */}
            <main className="flex-1 flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-lg">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                        {/* Heading */}
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                                <span className="material-symbols-rounded text-indigo-600">person_add</span>
                            </div>
                            <div>
                                <h1 className="text-2xl font-extrabold text-gray-900">Create account</h1>
                                <p className="text-sm text-gray-500 font-medium">Fill your details to get started</p>
                            </div>
                        </div>

                        {/* Messages */}
                        {success && (
                            <div className="flex items-center gap-3 bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded-xl mb-6 text-sm font-semibold">
                                <span className="material-symbols-rounded text-[20px]">check_circle</span>
                                {success}
                            </div>
                        )}
                        {error && (
                            <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm font-semibold">
                                <span className="material-symbols-rounded text-[20px]">error</span>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Names */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelCls}>First name</label>
                                    <input
                                        className={inputCls}
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        placeholder="First name"
                                        disabled={isLoading}
                                        autoComplete="given-name"
                                    />
                                </div>
                                <div>
                                    <label className={labelCls}>Last name</label>
                                    <input
                                        className={inputCls}
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        placeholder="Last name"
                                        disabled={isLoading}
                                        autoComplete="family-name"
                                    />
                                </div>
                            </div>

                            {/* Username */}
                            <div>
                                <label className={labelCls}>Username *</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        <span className="material-symbols-rounded text-[20px]">person</span>
                                    </span>
                                    <input
                                        className={inputCls + " pl-10"}
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="Choose a username"
                                        disabled={isLoading}
                                        required
                                        autoComplete="username"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label className={labelCls}>Email *</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        <span className="material-symbols-rounded text-[20px]">mail</span>
                                    </span>
                                    <input
                                        className={inputCls + " pl-10"}
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                        disabled={isLoading}
                                        required
                                        autoComplete="email"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label className={labelCls}>Password *</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        <span className="material-symbols-rounded text-[20px]">lock</span>
                                    </span>
                                    <input
                                        className={inputCls + " pl-10 pr-12"}
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create a strong password"
                                        disabled={isLoading}
                                        required
                                        autoComplete="new-password"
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

                                {/* Strength meter */}
                                {formData.password && (
                                    <div className="mt-3 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-gray-400">Password strength</span>
                                            <span className={`text-xs font-bold ${sl.color}`}>{sl.text}</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-1.5 rounded-full transition-all duration-300 ${strengthBarColor()}`}
                                                style={{ width: `${(passwordStrength / 5) * 100}%` }}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-1 pt-1">
                                            {passwordRequirements.map((req) => (
                                                <div key={req.label} className="flex items-center gap-1.5">
                                                    <span className={`material-symbols-rounded text-[14px] ${req.met ? "text-green-500" : "text-gray-300"}`}>
                                                        {req.met ? "check_circle" : "circle"}
                                                    </span>
                                                    <span className={`text-xs font-medium ${req.met ? "text-green-600" : "text-gray-400"}`}>
                                                        {req.label}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Confirm password */}
                            <div>
                                <label className={labelCls}>Confirm password *</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        <span className="material-symbols-rounded text-[20px]">lock</span>
                                    </span>
                                    <input
                                        className={`${inputCls} pl-10 pr-12 ${mismatch ? "border-red-400 focus:ring-red-400" : ""}`}
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Confirm your password"
                                        disabled={isLoading}
                                        required
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                        onClick={() => setShowConfirmPassword((s) => !s)}
                                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                    >
                                        <span className="material-symbols-rounded text-[20px]">
                                            {showConfirmPassword ? "visibility_off" : "visibility"}
                                        </span>
                                    </button>
                                </div>
                                {mismatch && <p className="mt-1.5 text-xs font-semibold text-red-500">Passwords do not match.</p>}
                            </div>

                            {/* Submit */}
                            <button
                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                        </svg>
                                        Creating account...
                                    </>
                                ) : (
                                    <>
                                        <span className="material-symbols-rounded text-[20px]">person_add</span>
                                        Create Account
                                    </>
                                )}
                            </button>

                            <p className="text-center text-sm text-gray-500 font-medium">
                                Already have an account?{" "}
                                <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-700">
                                    Sign in
                                </Link>
                            </p>
                        </form>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <div className="px-6 py-4 text-center text-xs text-gray-400 font-medium">
                © {new Date().getFullYear()} ExpenseTracker
            </div>
        </div>
    );
}
