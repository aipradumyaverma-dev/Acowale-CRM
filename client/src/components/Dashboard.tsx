import React, { useState } from 'react';
import type { Feedback, AnalyticsData } from '../types';
import {
    ListFilter,
    Search,
    Trash2,
    AlertOctagon,
    Lightbulb,
    MessageSquare,
    ChevronLeft,
    ChevronRight,
    Star,
    TrendingUp,
} from 'lucide-react';

interface DashboardProps {
    feedbacks: Feedback[];
    analytics: AnalyticsData;
    pagination: {
        totalFeedback: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
    onDeleteFeedback: (id: string) => Promise<void>;
    params: {
        search: string;
        category: string;
        rating: string;
        sortBy: string;
        sortOrder: string;
        page: number;
        limit: number;
    };
    setParams: React.Dispatch<
        React.SetStateAction<{
            search: string;
            category: string;
            rating: string;
            sortBy: string;
            sortOrder: string;
            page: number;
            limit: number;
        }>
    >;
}

export const Dashboard: React.FC<DashboardProps> = ({
    feedbacks,
    analytics,
    pagination,
    onDeleteFeedback,
    params,
    setParams,
}) => {
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

    // Search input typing helper
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setParams((prev) => ({ ...prev, search: e.target.value, page: 1 }));
    };

    const handleCategoryFilter = (cat: string) => {
        setParams((prev) => ({ ...prev, category: cat, page: 1 }));
    };

    const handleRatingFilter = (rat: string) => {
        setParams((prev) => ({ ...prev, rating: rat, page: 1 }));
    };

    const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const [field, order] = e.target.value.split('-');
        setParams((prev) => ({ ...prev, sortBy: field, sortOrder: order, page: 1 }));
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setParams((prev) => ({ ...prev, page: newPage }));
        }
    };

    const confirmDelete = async (id: string) => {
        await onDeleteFeedback(id);
        setDeleteConfirmId(null);
    };

    // Pre-calculate statistics safely
    const normalizedAnalytics = analytics || {
        totalFeedback: 0,
        averageRating: 0.0,
        categoryDistribution: { bug: 0, feature_request: 0, billing: 0, other: 0 },
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        dailyTrend: [],
    };

    const catStats = normalizedAnalytics.categoryDistribution || { bug: 0, feature_request: 0, billing: 0, other: 0 };
    const ratStats = normalizedAnalytics.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const totalCatCount = Math.max(
        1,
        Object.values(catStats).reduce((sum, v) => sum + v, 0)
    );

    // Help calculate SVG Donut values
    const donutRadius = 35;
    const donutCircumference = 2 * Math.PI * donutRadius; // ~219.91
    const categoriesList = [
        { label: 'Bug Reports', key: 'bug', val: catStats.bug, color: '#f43f5e', textClass: 'text-rose-500' },
        {
            label: 'Feature Requests',
            key: 'feature_request',
            val: catStats.feature_request,
            color: '#10b981',
            textClass: 'text-emerald-500',
        },
        { label: 'Billing Issues', key: 'billing', val: catStats.billing, color: '#6366f1', textClass: 'text-indigo-500' },
        { label: 'General', key: 'other', val: catStats.other, color: '#f59e0b', textClass: 'text-amber-500' },
    ];

    let accumulatedPercent = 0;

    // Rating percentage calculators
    const maxRatingCount = Math.max(1, ...Object.values(ratStats));

    // Daily wave chart layout calculators
    const dailyTrends = normalizedAnalytics.dailyTrend || [];
    const trendMax = Math.max(1, ...dailyTrends.map((d) => d.count));
    const trendWidth = 500;
    const trendHeight = 110;

    let linePoints = '';
    let fillPoints = '';

    if (dailyTrends.length > 1) {
        const spacing = trendWidth / (dailyTrends.length - 1);
        const coords = dailyTrends.map((t, idx) => {
            const x = idx * spacing;
            const pct = t.count / trendMax;
            const y = trendHeight - (pct * (trendHeight - 20) + 10);
            return { x, y };
        });

        linePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
        fillPoints = `0,${trendHeight} ` + linePoints + ` ${trendWidth},${trendHeight}`;
    }

    return (
        <div className="space-y-6">
            {/* 1. TOP CARDS STATS SUMMARY GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Feedbacks Card */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Feedback</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-slate-600">
                            <MessageSquare className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-bold tracking-tight text-slate-900">
                            {normalizedAnalytics.totalFeedback || 0}
                        </span>
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            <TrendingUp className="h-2.5 w-2.5" /> Platform
                        </span>
                    </div>
                </div>

                {/* Average Rating Card */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Rating</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-amber-500">
                            <Star className="h-5 w-5 fill-amber-505" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-bold tracking-tight text-slate-900">
                            {normalizedAnalytics.averageRating || 0}
                        </span>
                        <span className="text-sm font-semibold text-slate-500">/ 5.0</span>
                    </div>
                </div>

                {/* Bug Reports Cards */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bug Reports</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                            <AlertOctagon className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-bold tracking-tight text-slate-900">{catStats.bug}</span>
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">Action Req</span>
                    </div>
                </div>

                {/* Feature Requests Card */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Features Requested</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
                            <Lightbulb className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-bold tracking-tight text-slate-900">{catStats.feature_request}</span>
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Product roadmap</span>
                    </div>
                </div>
            </div>

            {/* 2. ANALYTICS CHARTS SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Category distribution donut chart (pure custom SVG) */}
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-6">Feedback Categories</h3>
                    </div>
                    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-around gap-6">
                        {/* SVG circle rendering */}
                        <div className="relative h-32 w-32 shrink-0">
                            <svg viewBox="0 0 100 100" className="h-full w-full rotate-[-95deg]">
                                <circle cx="50" cy="50" r={donutRadius} fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                                {categoriesList.map((item) => {
                                    if (item.val === 0) return null;
                                    const ratio = item.val / totalCatCount;
                                    const strokeLength = ratio * donutCircumference;
                                    const strokeOffset = donutCircumference - strokeLength + accumulatedPercent;
                                    accumulatedPercent -= strokeLength;

                                    return (
                                        <circle
                                            key={item.key}
                                            cx="50"
                                            cy="55"
                                            r={donutRadius}
                                            fill="transparent"
                                            stroke={item.color}
                                            strokeWidth="13"
                                            strokeDasharray={donutCircumference}
                                            strokeDashoffset={strokeOffset}
                                            strokeLinecap="round"
                                        />
                                    );
                                })}
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-xl font-bold text-slate-800">{normalizedAnalytics.totalFeedback || 0}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total</span>
                            </div>
                        </div>

                        {/* Labels listings */}
                        <div className="space-y-2.5 w-full">
                            {categoriesList.map((item) => {
                                const percentage =
                                    normalizedAnalytics.totalFeedback > 0 ? Math.round((item.val / totalCatCount) * 100) : 0;
                                return (
                                    <div key={item.key} className="flex items-center justify-between text-xs font-semibold">
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                                            <span>{item.label}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-slate-455 font-normal">({item.val})</span>
                                            <span className={`w-8 text-right font-bold ${item.textClass}`}>{percentage}%</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Rating distribution vertical/horizontal bar graphs */}
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">Rating Breakdown</h3>
                    </div>
                    <div className="space-y-3.5">
                        {[5, 4, 3, 2, 1].map((stars) => {
                            const count = ratStats[stars as 1 | 2 | 3 | 4 | 5] || 0;
                            const ratioPercent = Math.round((count / maxRatingCount) * 100);
                            return (
                                <div key={stars} className="flex items-center gap-3 text-xs">
                                    <div className="flex w-10 items-center gap-1 font-bold text-slate-600 shrink-0">
                                        <span>{stars}</span>
                                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                                    </div>
                                    <div className="h-3.5 w-full rounded-lg bg-slate-100 overflow-hidden">
                                        <div
                                            className="h-full rounded-lg bg-amber-400 transition-all duration-500 ease-out"
                                            style={{ width: `${ratioPercent}%` }}
                                        />
                                    </div>
                                    <span className="w-8 text-right font-bold text-slate-700 shrink-0">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Daily feedback trend line chart */}
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">Trend (Last 7 Days)</h3>
                    </div>
                    {dailyTrends.length < 2 ? (
                        <div className="flex h-36 items-center justify-center text-slate-400 text-xs">
                            Waiting for historical trend details...
                        </div>
                    ) : (
                        <div className="flex flex-col justify-between h-40">
                            <div className="relative w-full h-28">
                                <svg viewBox={`0 0 ${trendWidth} ${trendHeight}`} className="h-full w-full overflow-visible">
                                    <defs>
                                        <linearGradient id="indigo-gradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                                            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                                        </linearGradient>
                                    </defs>

                                    {/* Draw grid lines */}
                                    {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                                        const y = trendHeight - (r * (trendHeight - 20) + 10);
                                        return (
                                            <line
                                                key={i}
                                                x1="0"
                                                y1={y}
                                                x2={trendWidth}
                                                y2={y}
                                                stroke="#f1f5f9"
                                                strokeWidth="1"
                                                strokeDasharray="4 4"
                                            />
                                        );
                                    })}

                                    {/* Fill area below path */}
                                    <polygon points={fillPoints} fill="url(#indigo-gradient)" />

                                    {/* Line path */}
                                    <polyline points={linePoints} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                                    {/* Highlight dots on points */}
                                    {dailyTrends.map((t, idx) => {
                                        const spacing = trendWidth / (dailyTrends.length - 1);
                                        const x = idx * spacing;
                                        const pct = t.count / trendMax;
                                        const y = trendHeight - (pct * (trendHeight - 20) + 10);

                                        return (
                                            <g key={idx}>
                                                <circle
                                                    cx={x}
                                                    cy={y}
                                                    r="5.5"
                                                    fill="white"
                                                    stroke="#6366f1"
                                                    strokeWidth="2.5"
                                                    className="cursor-pointer"
                                                />
                                                <title>{`${t.date}: ${t.count} feedbacks`}</title>
                                            </g>
                                        );
                                    })}
                                </svg>
                            </div>

                            {/* X Axis Labels */}
                            <div className="flex justify-between px-1 text-[9px] font-bold text-slate-400 uppercase mt-2">
                                {dailyTrends.map((d, index) => {
                                    const dObj = new Date(d.date);
                                    const dayName = dObj.toLocaleDateString(undefined, { weekday: 'short' });
                                    return <span key={index}>{dayName}</span>;
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. RECENT FEEDBACKS LIST CONTROLS */}
            <div className="rounded-3xl border border-slate-100 bg-white shadow-xl shadow-slate-100 overflow-hidden">
                {/* Toolbar panel */}
                <div className="border-b border-slate-100 p-5 bg-slate-50/50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                            <ListFilter className="h-5 w-5 text-indigo-500" /> Recent feedback records
                        </h3>

                        {/* Inputs settings */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:flex items-center gap-3">
                            {/* Search bar */}
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <Search className="h-4 w-4 text-slate-400" />
                                </div>
                                <input
                                    type="text"
                                    value={params.search}
                                    onChange={handleSearchChange}
                                    placeholder="Search feedback..."
                                    className="block w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none transition-colors"
                                />
                            </div>

                            {/* Categorize selection */}
                            <select
                                value={params.category}
                                onChange={(e) => handleCategoryFilter(e.target.value)}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-555 focus:outline-none transition-colors"
                            >
                                <option value="all">All Categories</option>
                                <option value="bug">🐛 Bug</option>
                                <option value="feature_request">💡 Feature</option>
                                <option value="billing">💳 Billing</option>
                                <option value="other">💬 General</option>
                            </select>

                            {/* Rating selection */}
                            <select
                                value={params.rating}
                                onChange={(e) => handleRatingFilter(e.target.value)}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-555 focus:outline-none transition-colors"
                            >
                                <option value="all">All Ratings</option>
                                <option value="5">⭐⭐⭐⭐⭐ (5)</option>
                                <option value="4">⭐⭐⭐⭐ (4)</option>
                                <option value="3">⭐⭐⭐ (3)</option>
                                <option value="2">⭐⭐ (2)</option>
                                <option value="1">⭐ (1)</option>
                            </select>

                            {/* Sort selector */}
                            <select
                                onChange={handleSortChange}
                                defaultValue="createdAt-desc"
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-555 focus:outline-none transition-colors"
                            >
                                <option value="createdAt-desc">Newest First</option>
                                <option value="createdAt-asc">Oldest First</option>
                                <option value="rating-desc">Rating: High to Low</option>
                                <option value="rating-asc">Rating: Low to High</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Data list table */}
                <div className="divide-y divide-slate-100 overflow-x-auto">
                    {feedbacks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-12 text-slate-400 text-center">
                            <MessageSquare className="h-10 w-10 text-slate-355 animate-pulse mb-3" />
                            <p className="text-sm font-semibold">No feedback records found</p>
                            <p className="text-xs mt-1">Try adapting search strings or filter criteria settings.</p>
                        </div>
                    ) : (
                        feedbacks.map((item) => (
                            <div
                                key={item._id}
                                className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                            >
                                {/* User Info and Comment text */}
                                <div className="space-y-2.5 max-w-3xl">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="text-sm font-bold text-slate-800">{item.name}</span>
                                        <span className="text-xs text-slate-400">{item.email}</span>
                                        <span className="text-slate-200 select-none">•</span>
                                        <span className="text-[10px] text-slate-400">
                                            {new Date(item.createdAt).toLocaleDateString(undefined, {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </span>
                                    </div>

                                    {/* Rating Stars & Category Badge */}
                                    <div className="flex flex-wrap items-center gap-3.5">
                                        <div className="flex items-center gap-0.5">
                                            {[1, 2, 3, 4, 5].map((str) => (
                                                <Star
                                                    key={str}
                                                    className={`h-3.5 w-3.5 ${str <= item.rating
                                                        ? 'fill-amber-400 text-amber-400'
                                                        : 'text-slate-200'
                                                        }`}
                                                />
                                            ))}
                                        </div>

                                        {/* Category Label */}
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${item.category === 'bug'
                                                ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/10'
                                                : item.category === 'feature_request'
                                                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10'
                                                    : item.category === 'billing'
                                                        ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/10'
                                                        : 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/10'
                                                }`}
                                        >
                                            {item.category === 'bug' ? (
                                                <>🐛 Bug</>
                                            ) : item.category === 'feature_request' ? (
                                                <>💡 Feature</>
                                            ) : item.category === 'billing' ? (
                                                <>💳 Billing</>
                                            ) : (
                                                <>❓ General</>
                                            )}
                                        </span>
                                    </div>

                                    {/* Comment */}
                                    <p className="text-xs text-slate-600 leading-relaxed max-w-2xl whitespace-pre-line">
                                        {item.comment}
                                    </p>
                                </div>

                                {/* Operations panel (trash / confirmation) */}
                                <div className="self-end md:self-start shrink-0">
                                    {deleteConfirmId === item._id ? (
                                        <div className="flex items-center gap-1.5 border border-rose-250 bg-rose-50 rounded-xl p-1.5 shadow-sm text-xs transition-all animate-fade-in">
                                            <span className="font-semibold text-rose-700 px-2.5">Confirm Delete?</span>
                                            <button
                                                onClick={() => confirmDelete(item._id)}
                                                className="rounded-lg bg-rose-600 font-semibold px-2.5 py-1 text-white hover:bg-rose-700 transition"
                                            >
                                                Yes
                                            </button>
                                            <button
                                                onClick={() => setDeleteConfirmId(null)}
                                                className="rounded-lg border border-slate-200 bg-white font-semibold px-2 py-1 text-slate-600 hover:bg-slate-50 transition"
                                            >
                                                No
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setDeleteConfirmId(item._id)}
                                            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition duration-300"
                                            title="Delete Feedback"
                                        >
                                            <Trash2 className="h-4.5 w-4.5" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Paginator bottom footer controls */}
                {pagination.totalPages > 1 && (
                    <div className="border-t border-slate-100 p-5 flex items-center justify-between text-xs font-semibold text-slate-600 bg-slate-50/50">
                        <div>
                            Showing Page <span className="text-slate-800 font-bold">{pagination.currentPage}</span> of{' '}
                            <span className="text-slate-800 font-bold">{pagination.totalPages}</span> (
                            <span className="text-slate-800 font-bold">{pagination.totalFeedback}</span> Total)
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handlePageChange(params.page - 1)}
                                disabled={params.page === 1}
                                className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 disabled:hover:bg-white transition"
                            >
                                <ChevronLeft className="h-4.5 w-4.5" /> Previous
                            </button>
                            <button
                                onClick={() => handlePageChange(params.page + 1)}
                                disabled={params.page === pagination.totalPages}
                                className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 disabled:hover:bg-white transition"
                            >
                                Next <ChevronRight className="h-4.5 w-4.5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
