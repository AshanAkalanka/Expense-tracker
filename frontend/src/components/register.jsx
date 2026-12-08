import React, { useMemo, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
    AlertCircle,
    ArrowRight,
    Check,
    CheckCircle2,
    Circle,
    Eye,
    EyeOff,
    KeyRound,
    Mail,
    ShieldCheck,
    UserPlus,
    UserRound
} from "lucide-react";

const authImage = "https://images.unsplash.com/photo-1625225233840-695456021cde?auto=format&fit=crop&w=1920&q=80";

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
        if (password.length >= 8) strength += 1;
        if (/[A-Z]/.test(password)) strength += 1;
        if (/[a-z]/.test(password)) strength += 1;
        if (/[0-9]/.test(password)) strength += 1;
        if (/[^A-Za-z0-9]/.test(password)) strength += 1;
        return strength;
    };

    const passwordStrength = useMemo(() => checkPasswordStrength(formData.password), [formData.password]);
    const passwordRequirements = useMemo(() => [
        { label: "8+ characters", met: formData.password.length >= 8 },
        { label: "Uppercase", met: /[A-Z]/.test(formData.password) },
        { label: "Lowercase", met: /[a-z]/.test(formData.password) },
        { label: "Number", met: /[0-9]/.test(formData.password) },
        { label: "Symbol", met: /[^A-Za-z0-9]/.test(formData.password) },
    ], [formData.password]);

    const strengthLabel = () => {
        if (!formData.password) return { text: "", color: "text-slate-400" };
        if (passwordStrength <= 2) return { text: "Weak", color: "text-red-600" };
        if (passwordStrength === 3) return { text: "Fair", color: "text-amber-600" };
        if (passwordStrength === 4) return { text: "Good", color: "text-blue-600" };
        return { text: "Strong", color: "text-emerald-600" };
    };

    const strengthBarColor = () => {
        if (passwordStrength <= 2) return "bg-red-500";
        if (passwordStrength === 3) return "bg-amber-500";
        if (passwordStrength === 4) return "bg-blue-500";
        return "bg-emerald-500";
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const validateForm = () => {
        const { username, email, password, confirmPassword } = formData;
        if (!username.trim() || !email.trim() || !password || !confirmPassword) {
            setError("Please fill in all required fields.");
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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

    const handleSubmit = async (event) => {
        event.preventDefault();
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
            setSuccess("Registration successful. Redirecting to login...");
            setTimeout(() => navigate("/login"), 1600);
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const mismatch = formData.confirmPassword && formData.password !== formData.confirmPassword;
    const inputClass = "h-11 w-full rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100";
    const labelClass = "mb-2 block text-sm font-bold text-slate-700";
    const strength = strengthLabel();

    return (
        <div className="min-h-screen bg-white font-sans lg:grid lg:grid-cols-[1.05fr_0.95fr]">
            <aside className="relative hidden h-screen overflow-hidden lg:sticky lg:top-0 lg:block">
                <img src={authImage} alt="Personal budgeting and savings workspace" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-slate-950/45" />
                <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
                    <Link to="/" className="inline-flex w-fit items-center gap-3 text-white">
                        <img src="/logo.png" alt="SmartSpend logo" className="h-11 w-11 shrink-0 rounded-lg object-contain bg-white p-1" />
                        <span className="text-xl font-extrabold">SmartSpend</span>
                    </Link>
                    <div className="max-w-xl pb-8">
                        <p className="text-xs font-extrabold uppercase tracking-widest text-purple-200">Free personal finance workspace</p>
                        <h2 className="mt-4 font-light text-4xl leading-tight text-white xl:text-5xl">Start building better money habits today.</h2>
                        <div className="mt-8 space-y-3 text-sm font-bold text-white">
                            <p className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-emerald-600"><Check className="h-4 w-4" /></span> Track income, spending, bills, and goals</p>
                            <p className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-blue-600"><Check className="h-4 w-4" /></span> Create custom categories and budgets</p>
                            <p className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-purple-600"><ShieldCheck className="h-4 w-4" /></span> Secure account access</p>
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
                    <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-bold text-purple-700 hover:text-purple-800">Sign in <ArrowRight className="h-4 w-4" /></Link>
                </header>

                <main className="flex flex-1 justify-center px-5 py-10 sm:px-8 lg:py-12">
                    <div className="w-full max-w-lg">
                        <div className="mb-7">
                            <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-purple-50 text-purple-700"><UserPlus className="h-5 w-5" /></span>
                            <h1 className="font-light text-3xl text-slate-950">Create your account</h1>
                            <p className="mt-2 text-sm font-medium text-slate-500">Set up your free personal finance workspace.</p>
                        </div>

                        {success && <div className="mb-5 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{success}</div>}
                        {error && <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>First name</label>
                                    <input className={`${inputClass} px-3.5`} type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="First name" disabled={isLoading} autoComplete="given-name" />
                                </div>
                                <div>
                                    <label className={labelClass}>Last name</label>
                                    <input className={`${inputClass} px-3.5`} type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Last name" disabled={isLoading} autoComplete="family-name" />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Username *</label>
                                <div className="relative">
                                    <UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input className={`${inputClass} pl-11 pr-3.5`} type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Choose a username" disabled={isLoading} required autoComplete="username" />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Email address *</label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input className={`${inputClass} pl-11 pr-3.5`} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" disabled={isLoading} required autoComplete="email" />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Password *</label>
                                <div className="relative">
                                    <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input className={`${inputClass} pl-11 pr-11`} type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} placeholder="Create a strong password" disabled={isLoading} required autoComplete="new-password" />
                                    <button type="button" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-700" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                                </div>

                                {formData.password && (
                                    <div className="mt-3 rounded-lg bg-slate-50 p-3">
                                        <div className="flex items-center justify-between text-xs font-bold">
                                            <span className="text-slate-500">Password strength</span>
                                            <span className={strength.color}>{strength.text}</span>
                                        </div>
                                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                                            <div className={`h-full rounded-full transition-all ${strengthBarColor()}`} style={{ width: `${(passwordStrength / 5) * 100}%` }} />
                                        </div>
                                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                            {passwordRequirements.map((requirement) => (
                                                <div key={requirement.label} className={`flex items-center gap-1.5 text-[11px] font-semibold ${requirement.met ? "text-emerald-700" : "text-slate-400"}`}>
                                                    {requirement.met ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                                                    {requirement.label}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>Confirm password *</label>
                                <div className="relative">
                                    <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input className={`${inputClass} pl-11 pr-11 ${mismatch ? "border-red-400 focus:border-red-500 focus:ring-red-100" : ""}`} type={showConfirmPassword ? "text" : "password"} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Repeat your password" disabled={isLoading} required autoComplete="new-password" />
                                    <button type="button" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-700" onClick={() => setShowConfirmPassword((current) => !current)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}>{showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                                </div>
                                {mismatch && <p className="mt-1.5 text-xs font-semibold text-red-600">Passwords do not match.</p>}
                            </div>

                            <button type="submit" disabled={isLoading} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-5 text-sm font-extrabold text-white shadow-sm shadow-purple-200 transition-colors hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60">
                                {isLoading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <UserPlus className="h-4 w-4" />}
                                {isLoading ? "Creating account..." : "Create free account"}
                            </button>

                            <p className="text-center text-sm font-medium text-slate-500">Already have an account? <Link to="/login" className="font-bold text-purple-700 hover:text-purple-800">Sign in</Link></p>
                        </form>
                    </div>
                </main>

                <footer className="px-5 py-5 text-center text-xs font-semibold text-slate-400">&copy; {new Date().getFullYear()} SmartSpend</footer>
            </section>
        </div>
    );
}
