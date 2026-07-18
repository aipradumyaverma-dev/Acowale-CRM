import React from 'react';
import { MessageSquareCode, ShieldAlert, Wifi, WifiOff } from 'lucide-react';

interface HeaderProps {
    activeTab: 'submit' | 'admin';
    setActiveTab: (tab: 'submit' | 'admin') => void;
    isSandbox: boolean;
    isAdminLoggedIn: boolean;
    adminName: string | null;
    onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
    activeTab,
    setActiveTab,
    isSandbox,
    isAdminLoggedIn,
    adminName,
    onLogout,
}) => {
    return (
        <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* Brand Logo */}
                <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                        <MessageSquareCode className="h-5.5 w-5.5" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">
                            Acowale<span className="text-indigo-600 font-extrabold">CRM</span>
                        </h1>
                        <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest mt-[-2px]">
                            Feedback Portal
                        </p>
                    </div>
                </div>

                {/* Global Connection Badge Status */}
                <div className="hidden sm:flex items-center gap-2">
                    {isSandbox ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/10">
                            <WifiOff className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                            Sandbox Mode
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                            <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                            Live Server Connected
                        </span>
                    )}
                </div>

                {/* Navigation Tabs and Auth Button */}
                <div className="flex items-center gap-4">
                    <nav className="flex space-x-1.5 rounded-xl bg-slate-100 p-1">
                        <button
                            onClick={() => setActiveTab('submit')}
                            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all duration-300 ${activeTab === 'submit'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            Submit Feedback
                        </button>
                        <button
                            onClick={() => setActiveTab('admin')}
                            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all duration-300 ${activeTab === 'admin'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            Admin Dashboard
                        </button>
                    </nav>

                    {isAdminLoggedIn && activeTab === 'admin' && (
                        <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
                            <div className="hidden md:block text-right">
                                <p className="text-xs font-semibold text-slate-800">{adminName || 'Admin User'}</p>
                                <p className="text-[10px] text-slate-500">System Root</p>
                            </div>
                            <button
                                onClick={onLogout}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-rose-600 transition-colors"
                            >
                                Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile Sandbox Alert Bar */}
            {isSandbox && (
                <div className="sm:hidden flex items-center justify-center gap-1.5 bg-amber-500 py-1 text-center text-[10px] font-bold text-white uppercase tracking-wider">
                    <ShieldAlert className="h-3 w-3" /> Sandbox Mode
                </div>
            )}
        </header>
    );
};
