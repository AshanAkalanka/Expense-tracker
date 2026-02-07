import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./components/Home";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Register from "./components/register";
import AccountSettings from "./components/AccountSettings";
import UserProfile from "./components/UserProfile";
import ExpensesPage from "./pages/ExpensesPage";

function App() {
    const isAuthenticated = () => !!(localStorage.getItem("token") || sessionStorage.getItem("token"));

    return (
        <BrowserRouter>
            <Routes>
                {/* Public landing: if logged in, go straight to dashboard */}
                <Route
                    path="/"
                    element={isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Home />}
                />
                <Route
                    path="/home"
                    element={isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Home />}
                />

                {/* Auth routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected routes */}
                <Route
                    path="/dashboard"
                    element={isAuthenticated() ? <Dashboard /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/expenses"
                    element={isAuthenticated() ? <ExpensesPage /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/profile"
                    element={isAuthenticated() ? <UserProfile /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="/account-settings"
                    element={isAuthenticated() ? <AccountSettings /> : <Navigate to="/login" replace />}
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;