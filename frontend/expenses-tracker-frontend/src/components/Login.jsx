import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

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

    return (
        <div className="loginPage">
            <div className="loginWrap">
                <Link to="/" className="loginBrand">
                    <span className="loginBrandText">ExpenseTracker</span>
                </Link>

                <div className="loginCard">
                    <div className="loginHeader">
                        <div className="loginLogo">
                            <i className="fas fa-lock" />
                        </div>
                        <h1 className="loginTitle">Welcome Back</h1>
                        <p className="loginSub">Sign in to access your dashboard</p>
                    </div>

                    {error && (
                        <div className="loginError">
                            <i className="fas fa-triangle-exclamation" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="loginForm">
                        <div className="field">
                            <label className="label">Username or Email</label>
                            <input
                                type="text"
                                className="input"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username or email"
                                disabled={isLoading}
                                autoComplete="username"
                            />
                        </div>

                        <div className="field">
                            <div className="rowBetween">
                                <label className="label">Password</label>
                            </div>

                            <div className="passwordWrap">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="input"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    disabled={isLoading}
                                    autoComplete="current-password"
                                />

                                <button
                                    type="button"
                                    className="eyeBtn"
                                    onClick={() => setShowPassword((s) => !s)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`} />
                                </button>
                            </div>
                        </div>

                        <button className="submitBtn" type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <span className="loadingRow">
                  <span className="spinner" />
                  Signing in...
                </span>
                            ) : (
                                <> Sign In </>
                            )}
                        </button>

                        <p className="bottomText">
                            Don’t have an account?{" "}
                            <Link className="smallLink strong" to="/register">
                                Create one
                            </Link>
                        </p>
                    </form>
                </div>

                <div className="loginFooter">
                    <span>© {new Date().getFullYear()} ExpenseTracker</span>
                    <span className="dot">•</span>
                    <span className="muted">support@expensetracker.com</span>
                </div>
            </div>
        </div>
    );
}
