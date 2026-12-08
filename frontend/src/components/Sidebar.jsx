import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    BarChart3,
    ChevronRight,
    LayoutDashboard,
    ReceiptText,
    Settings,
    Tags,
    Target,
    UserCircle,
    WalletCards,
} from 'lucide-react';

const Sidebar = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) return;

        let active = true;
        axios.get('/api/users/me', { headers: { Authorization: `Bearer ${token}` } })
            .then((response) => {
                if (active) setUser(response.data);
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, []);

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Transactions', path: '/expenses', icon: ReceiptText },
        { name: 'Categories', path: '/categories', icon: Tags },
        { name: 'Budgets', path: '/budgets', icon: WalletCards },
        { name: 'Goals', path: '/savings-goals', icon: Target },
        { name: 'Reports', path: '/reports', icon: BarChart3 },
        { name: 'Profile', path: '/profile', icon: UserCircle },
        { name: 'Settings', path: '/account-settings', icon: Settings },
    ];

    const handleLogout = () => {
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        navigate('/login');
    };

    const renderNavLink = (item, compact = false) => {
        const Icon = item.icon;
        const avatarUrl = user?.profilePictureUrl || user?.avatarUrl || '';
        const isProfile = item.path === '/profile';

        return (
            <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                    compact
                        ? `flex min-w-[4.75rem] flex-col items-center justify-center gap-1 rounded-lg px-3 py-2 text-[11px] font-bold transition-all ${
                            isActive
                                ? 'bg-purple-600 text-white shadow-sm'
                                : 'text-slate-500 hover:bg-purple-50 hover:text-purple-700'
                        }`
                        : `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold transition-all ${
                            isActive
                                ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
                                : 'text-slate-500 hover:bg-purple-50 hover:text-purple-700'
                        }`
                }
            >
                {({ isActive }) => (
                    <>
                        {isProfile && avatarUrl ? (
                            <span className={`${compact ? 'h-4 w-4' : 'h-5 w-5'} shrink-0 overflow-hidden rounded-full ring-1 ring-current/20`}>
                                <img src={avatarUrl} alt="" className="h-full w-full rounded-full object-cover" />
                            </span>
                        ) : (
                            <Icon className={compact ? 'h-4 w-4' : 'h-5 w-5'} strokeWidth={2} />
                        )}
                        <span className={compact ? 'leading-none' : 'flex-1'}>{item.name}</span>
                        {!compact && isActive && <ChevronRight className="h-4 w-4 text-white/70" />}
                    </>
                )}
            </NavLink>
        );
    };

    return (
        <>
            <aside className="sticky top-0 z-20 hidden h-screen w-72 shrink-0 border-r border-slate-200 bg-white md:flex md:flex-col">
                <div className="px-5 py-5">
                    <NavLink to="/dashboard" className="flex items-center gap-3">
                        <img src="/logo.png" alt="SmartSpend logo" className="h-10 w-10 rounded-lg object-contain" />
                        <div>
                            <p className="text-lg font-black tracking-tight text-slate-950">SmartSpend</p>
                            <p className="text-xs font-semibold text-slate-400">Personal finance hub</p>
                        </div>
                    </NavLink>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-2">
                    {navItems.map((item) => renderNavLink(item))}
                </nav>

                <div className="border-t border-slate-200 p-4">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex h-9 w-full items-center justify-center gap-2 rounded-full bg-red-600 px-4 text-xs font-bold text-white shadow-sm shadow-red-200 transition-colors hover:bg-red-700"
                    >
                        <span className="material-symbols-rounded text-[18px] leading-none" aria-hidden="true">toggle_on</span>
                        Log out
                    </button>
                </div>
            </aside>

            <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 py-2 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] backdrop-blur md:hidden">
                <div className="flex gap-1 overflow-x-auto pb-1">
                    {navItems.map((item) => renderNavLink(item, true))}
                </div>
            </nav>
        </>
    );
};

export default Sidebar;
