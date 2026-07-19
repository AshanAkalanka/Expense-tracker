import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: 'home' },
        { name: 'Transactions', path: '/expenses', icon: 'receipt_long' },
        { name: 'Categories', path: '/categories', icon: 'category' },
        { name: 'Budgets', path: '/budgets', icon: 'account_balance_wallet' },
        { name: 'Goals', path: '/savings-goals', icon: 'track_changes' },
        { name: 'Reports', path: '/reports', icon: 'bar_chart' },
        { name: 'Settings', path: '/account-settings', icon: 'settings' },
    ];

    return (
        <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0 shrink-0 shadow-sm z-10">
            {/* Logo area */}
            <div className="p-6 flex items-center gap-3">
                <div className="bg-indigo-500 rounded-xl p-1.5 text-white flex items-center justify-center shadow-md">
                    <span className="material-symbols-rounded">trending_up</span>
                </div>
                <span className="text-xl font-extrabold text-gray-800 tracking-tight">ExpenseTracker</span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto mt-2 pb-6">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 font-bold text-sm ${
                                isActive
                                    ? 'bg-indigo-50 text-indigo-600 shadow-sm shadow-indigo-100'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                            }`
                        }
                    >
                        <span className="material-symbols-rounded text-[22px]">{item.icon}</span>
                        {item.name}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
