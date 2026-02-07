import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AccountSettings from './components/AccountSettings';
import Home from './components/Home';
import Register from './components/register';

function App() {
    const isAuthenticated = () => !!(localStorage.getItem('token') || sessionStorage.getItem('token'));  // Check token

    return (
        <Router>
            <Routes>
                <Route
                    path="/"
                    element={isAuthenticated() ? <Navigate to="/dashboard" /> : <Home />}
                />
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={isAuthenticated() ? <Dashboard /> : <Navigate to="/login" />} />
                <Route path="/account-settings" element={isAuthenticated() ? <AccountSettings /> : <Navigate to="/login" />} />
                <Route path="/register" element={<Register />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Router>
    );
}

export default App;