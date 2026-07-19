import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./components/Home";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Register from "./components/register";
import AccountSettings from "./components/AccountSettings";
import UserProfile from "./components/UserProfile";
import ExpensesPage from "./pages/ExpensesPage";
import BudgetPage from "./components/BudgetPage";
import SavingsGoalsPage from "./components/SavingsGoalsPage";
import CategoriesPage from "./pages/CategoriesPage";
import ReportsPage from "./pages/ReportsPage";
import Layout from "./components/Layout";

const ProtectedRoute = ({ children }) => {
    const isAuth = !!(localStorage.getItem('token') || sessionStorage.getItem('token'));
    return isAuth ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public landing */}
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />

                {/* Auth routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected routes */}
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/expenses" element={<ProtectedRoute><ExpensesPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
                <Route path="/account-settings" element={<ProtectedRoute><AccountSettings /></ProtectedRoute>} />
                <Route path="/budgets" element={<ProtectedRoute><BudgetPage /></ProtectedRoute>} />
                <Route path="/savings-goals" element={<ProtectedRoute><SavingsGoalsPage /></ProtectedRoute>} />
                <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
                <Route path="/categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;