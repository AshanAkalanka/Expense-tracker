import React from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
    return (
        <div className="flex min-h-screen bg-slate-50 font-sans text-slate-800">
            <Sidebar />
            <main className="relative flex min-w-0 flex-1 flex-col">
                <div className="flex-1 px-4 py-5 pb-28 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
