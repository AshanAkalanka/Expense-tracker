import React, { useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, User, Mail, Lock, CheckCircle, XCircle } from "lucide-react";
import "./Register.css";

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

    // Password strength checker (0-5)
    const checkPasswordStrength = (password) => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        return strength;
    };

    const passwordStrength = useMemo(
        () => checkPasswordStrength(formData.password),
        [formData.password]
    );

    const passwordRequirements = useMemo(
        () => [
            { label: "At least 8 characters", met: formData.password.length >= 8 },
            { label: "Uppercase letter", met: /[A-Z]/.test(formData.password) },
            { label: "Lowercase letter", met: /[a-z]/.test(formData.password) },
            { label: "Number", met: /[0-9]/.test(formData.password) },
            { label: "Special character", met: /[^A-Za-z0-9]/.test(formData.password) },
        ],
        [formData.password]
    );

    const strengthText = () => {
        if (!formData.password) return "No password";
        if (passwordStrength <= 2) return "Weak";
        if (passwordStrength === 3) return "Fair";
        if (passwordStrength === 4) return "Good";
        return "Strong";
    };

    const strengthPercent = () => {
        if (!formData.password) return 0;
        return Math.min(100, Math.round((passwordStrength / 5) * 100));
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

    return (
        <div className="regPage">
            <div className="regWrap">
                {/* Brand */}
                <Link to="/" className="regBrand">
                    <span className="regBrandText">ExpenseTracker</span>
                </Link>

                <div className="regCard">
                    <div className="regHeader">
                        <h1 className="regTitle">Create account</h1>
                        <p className="regSub">Fill your details to get started</p>
                    </div>

                    {success && (
                        <div className="msg success">
                            <CheckCircle size={18} />
                            <span>{success}</span>
                        </div>
                    )}

                    {error && (
                        <div className="msg error">
                            <XCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="regForm">
                        {/* Names */}
                        <div className="twoCol">
                            <div className="field">
                                <label className="label">First name</label>
                                <div className="inputWrap">
                                    <User size={18} className="leftIcon" />
                                    <input
                                        className="input"
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        placeholder="First name"
                                        disabled={isLoading}
                                        autoComplete="given-name"
                                    />
                                </div>
                            </div>

                            <div className="field">
                                <label className="label">Last name</label>
                                <div className="inputWrap">
                                    <User size={18} className="leftIcon" />
                                    <input
                                        className="input"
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
                        </div>

                        {/* Username */}
                        <div className="field">
                            <label className="label">Username *</label>
                            <div className="inputWrap">
                                <User size={18} className="leftIcon" />
                                <input
                                    className="input"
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
                        <div className="field">
                            <label className="label">Email *</label>
                            <div className="inputWrap">
                                <Mail size={18} className="leftIcon" />
                                <input
                                    className="input"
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
                        <div className="field">
                            <label className="label">Password *</label>
                            <div className="inputWrap">
                                <Lock size={18} className="leftIcon" />
                                <input
                                    className="input"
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
                                    className="rightBtn"
                                    onClick={() => setShowPassword((s) => !s)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            {/* Strength + requirements */}
                            {formData.password && (
                                <div className="strengthBox">
                                    <div className="strengthTop">
                                        <span className="strengthLabel">Password strength</span>
                                        <span className={`strengthText s${passwordStrength}`}>{strengthText()}</span>
                                    </div>

                                    <div className="meter">
                                        <div className="meterFill" style={{ width: `${strengthPercent()}%` }} />
                                    </div>

                                    <div className="reqGrid">
                                        {passwordRequirements.map((req, idx) => (
                                            <div className="req" key={idx}>
                                                {req.met ? (
                                                    <CheckCircle size={16} className="reqOk" />
                                                ) : (
                                                    <span className="reqDot" />
                                                )}
                                                <span className={req.met ? "reqText ok" : "reqText"}>{req.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Confirm password */}
                        <div className="field">
                            <label className="label">Confirm password *</label>
                            <div className="inputWrap">
                                <Lock size={18} className="leftIcon" />
                                <input
                                    className={`input ${mismatch ? "bad" : ""}`}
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
                                    className="rightBtn"
                                    onClick={() => setShowConfirmPassword((s) => !s)}
                                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            {mismatch && <p className="hintBad">Passwords do not match.</p>}
                        </div>

                        {/* Submit */}
                        <button className="submitBtn" type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <span className="loadingRow">
                  <span className="spinner" />
                  Creating...
                </span>
                            ) : (
                                "Create account"
                            )}
                        </button>

                        <p className="bottomText">
                            Already have an account?{" "}
                            <Link to="/login" className="link strong">
                                Sign in
                            </Link>
                        </p>
                    </form>
                </div>

                <div className="regFooter">
                    <span>© {new Date().getFullYear()} ExpenseTracker</span>
                    <span className="dot">•</span>
                    <span className="muted">support@expensetracker.com</span>
                </div>
            </div>
        </div>
    );
}
