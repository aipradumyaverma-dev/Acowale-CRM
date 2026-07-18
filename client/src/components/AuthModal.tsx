import React, { useState } from 'react';
import { Mail, Lock, User, AlertCircle, ShieldEllipsis, Loader2 } from 'lucide-react';

interface AuthModalProps {
    onAuthSuccess: (token: string, adminName: string) => void;
    onLogin: (credentials: any) => Promise<{ status: string; data: { token: string; name: string } }>;
    onRegister: (userData: any) => Promise<{ status: string; data: { token: string; name: string } }>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
    onAuthSuccess,
    onLogin,
    onRegister,
}) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Submit state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

    const validate = () => {
        const errs: { [key: string]: string } = {};

        if (!isLoginView && !name.trim()) {
            errs.name = 'FullName is required';
        }

        const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        if (!email) {
            errs.email = 'Email address is required';
        } else if (!emailRegex.test(email)) {
            errs.email = 'Please provide a valid email format';
        }

        if (!password) {
            errs.password = 'Password is required';
        } else if (password.length < 6) {
            errs.password = 'Password must be at least 6 characters';
        }

        setFieldErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);

        if (!validate()) return;
        setIsSubmitting(true);

        try {
            if (isLoginView) {
                const res = await onLogin({ email, password });
                onAuthSuccess(res.data.token, res.data.name);
            } else {
                const res = await onRegister({ name, email, password });
                onAuthSuccess(res.data.token, res.data.name);
            }
        } catch (err: any) {
            setErrorMsg(err.message || 'Authentication request failed. Please check credentials.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-md w-full bg-white rounded-3xl p-8 shadow-xl shadow-slate-100 ring-1 ring-slate-100">
            <div className="text-center mb-6">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-4 shadow-sm">
                    <ShieldEllipsis className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    {isLoginView ? 'Admin Authorization' : 'Register Admin Account'}
                </h2>
                <p className="mt-1.5 text-xs text-slate-500">
                    {isLoginView
                        ? 'Verify admin credentials to access analytics dashboard'
                        : 'Initialize primary admin account user credentials'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                    <div className="flex gap-2 rounded-xl bg-rose-50 p-4 text-xs text-rose-800 ring-1 ring-rose-200">
                        <AlertCircle className="h-4.5 w-4.5 shrink-0 text-rose-600" />
                        <p className="font-medium">{errorMsg}</p>
                    </div>
                )}

                {/* Name (Registration Only) */}
                {!isLoginView && (
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                            Full Name
                        </label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <User className="h-4 w-4 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Sarah Connor"
                                className={`block w-full rounded-xl border bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none ${fieldErrors.name ? 'border-rose-300 focus:border-rose-500' : 'border-slate-200'
                                    }`}
                            />
                        </div>
                        {fieldErrors.name && (
                            <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" /> {fieldErrors.name}
                            </p>
                        )}
                    </div>
                )}

                {/* Email */}
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Email Address
                    </label>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <Mail className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@acowale.com"
                            className={`block w-full rounded-xl border bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none ${fieldErrors.email ? 'border-rose-300 focus:border-rose-500' : 'border-slate-200'
                                }`}
                        />
                    </div>
                    {fieldErrors.email && (
                        <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" /> {fieldErrors.email}
                        </p>
                    )}
                </div>

                {/* Password */}
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                        Password
                    </label>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <Lock className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={`block w-full rounded-xl border bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none ${fieldErrors.password ? 'border-rose-300 focus:border-rose-500' : 'border-slate-200'
                                }`}
                        />
                    </div>
                    {fieldErrors.password && (
                        <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" /> {fieldErrors.password}
                        </p>
                    )}
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 hover:shadow-lg focus:outline-none disabled:bg-slate-355 transition-all duration-300"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
                        </>
                    ) : isLoginView ? (
                        'Unlock Dashboard'
                    ) : (
                        'Create Account'
                    )}
                </button>
            </form>

            {/* Switch Toggle View links */}
            <div className="mt-6 text-center">
                <button
                    onClick={() => {
                        setIsLoginView(!isLoginView);
                        setErrorMsg(null);
                        setFieldErrors({});
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                >
                    {isLoginView
                        ? "New admin registration? Register Account"
                        : 'Already have an administrator login? Sign In'}
                </button>
            </div>
        </div>
    );
};
