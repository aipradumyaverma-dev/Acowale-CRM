import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FeedbackForm } from './components/FeedbackForm';
import { AuthModal } from './components/AuthModal';
import { Dashboard } from './components/Dashboard';
import {
  detectSandbox,
  submitFeedback,
  getFeedbacks,
  getAnalytics,
  deleteFeedback,
  loginUser,
  registerUser,
} from './utils/api';
import type { Feedback, AnalyticsData } from './types';
import { Loader2, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'submit' | 'admin'>('submit');
  const [isSandbox, setIsSandbox] = useState(false);
  const [loadingHealth, setLoadingHealth] = useState(true);

  // Auth States
  const [adminToken, setAdminToken] = useState<string | null>(
    localStorage.getItem('acowale_token')
  );
  const [adminName, setAdminName] = useState<string | null>(
    localStorage.getItem('acowale_admin_name')
  );

  // Data States
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [pagination, setPagination] = useState({
    totalFeedback: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 5,
  });

  // Query Params States
  const [params, setParams] = useState({
    search: '',
    category: 'all',
    rating: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: 5,
  });

  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Health and sandbox auto detection
  const checkHealth = async () => {
    setLoadingHealth(true);
    const sandboxActive = await detectSandbox();
    setIsSandbox(sandboxActive);
    setLoadingHealth(false);
  };

  useEffect(() => {
    checkHealth();
  }, []);

  // Fetch Dashboard data whenever params or auth state changes
  useEffect(() => {
    if (activeTab === 'admin' && adminToken) {
      fetchDashboardData();
    }
  }, [activeTab, adminToken, params]);

  const fetchDashboardData = async () => {
    setIsLoadingDashboard(true);
    setDashboardError(null);
    try {
      const fbResponse = await getFeedbacks(params, adminToken || '');
      const analResponse = await getAnalytics(adminToken || '');

      setFeedbacks(fbResponse.data);
      setPagination(fbResponse.pagination);
      setAnalytics(analResponse.data);
    } catch (err: any) {
      setDashboardError(
        err.message || 'Failed to sync with API. Check admin privileges.'
      );
    } finally {
      setIsLoadingDashboard(false);
    }
  };

  // Auth Callbacks
  const handleAuthSuccess = (token: string, name: string) => {
    localStorage.setItem('acowale_token', token);
    localStorage.setItem('acowale_admin_name', name);
    setAdminToken(token);
    setAdminName(name);
    setParams((prev) => ({ ...prev, page: 1 })); // reset page
  };

  const handleLogout = () => {
    localStorage.removeItem('acowale_token');
    localStorage.removeItem('acowale_admin_name');
    localStorage.removeItem('acowale_admin_user');
    setAdminToken(null);
    setAdminName(null);
    setFeedbacks([]);
    setAnalytics(null);
  };

  // Feedback submissions callback
  const handleSubmitFeedback = async (data: {
    name: string;
    email: string;
    category: 'bug' | 'feature_request' | 'billing' | 'other';
    rating: number;
    comment: string;
  }): Promise<boolean> => {
    const res = await submitFeedback(data);
    return res.status === 'success';
  };

  // Feedback deletion callback
  const handleDeleteFeedback = async (id: string): Promise<void> => {
    try {
      await deleteFeedback(id, adminToken || '');
      // Refetch
      fetchDashboardData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete record. Please check permissions.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans">
      {/* Header bar controls */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSandbox={isSandbox}
        isAdminLoggedIn={!!adminToken}
        adminName={adminName}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loadingHealth ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="text-xs font-semibold uppercase tracking-wider">
              Assessing Service Health...
            </p>
          </div>
        ) : activeTab === 'submit' ? (
          /* Submission Tab View */
          <div className="flex flex-col justify-center items-center py-6">
            <FeedbackForm onSubmit={handleSubmitFeedback} />
          </div>
        ) : (
          /* Dashboard Tab View */
          <div className="space-y-6">
            {!adminToken ? (
              /* If Admin is not logged in yet, prompt login modal card */
              <div className="flex justify-center items-center py-8">
                <AuthModal
                  onAuthSuccess={handleAuthSuccess}
                  onLogin={loginUser}
                  onRegister={registerUser}
                />
              </div>
            ) : isLoadingDashboard && !analytics ? (
              /* Loading screen skeleton */
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-650" />
                <p className="text-xs font-semibold uppercase tracking-wider">
                  Syncing Dashboard Metrics...
                </p>
              </div>
            ) : dashboardError ? (
              /* Synced connection error screen */
              <div className="mx-auto max-w-md w-full bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-100 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
                  <RefreshCw className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Sync Pipeline Failure</h3>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  {dashboardError}
                </p>
                <div className="mt-6 flex flex-col gap-2">
                  <button
                    onClick={fetchDashboardData}
                    className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-indigo-700 transition"
                  >
                    Retry Sync
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                  >
                    Re-authenticate User
                  </button>
                </div>
              </div>
            ) : (
              /* Synced active dashboard data view */
              <Dashboard
                feedbacks={feedbacks}
                analytics={analytics!}
                pagination={pagination}
                onDeleteFeedback={handleDeleteFeedback}
                params={params}
                setParams={setParams}
              />
            )}
          </div>
        )}
      </main>

      {/* Global CSS Footer brand detail */}
      <footer className="mt-auto border-t border-slate-100 bg-white/80 py-6 text-center text-xs font-medium text-slate-400">
        <p>© 2026 Acowale CRM. Created with premium UI tokens & modular components.</p>
      </footer>
    </div>
  );
};

export default App;
