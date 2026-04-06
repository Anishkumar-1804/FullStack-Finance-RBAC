// Main Finance Dashboard page at /.
// Fetches all dashboard data in parallel on mount and renders the tabbed layout.
// Redirects to /login if no auth token is present.
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart2, LogOut, LayoutDashboard, FileText, Users,
  RefreshCw, Menu, X,
} from 'lucide-react';
import { api } from '../utils/financeApi';
import { useFinanceAuth } from '../context/FinanceAuthContext';
import SummaryCards       from '../components/finance/SummaryCards';
import CategoryChart      from '../components/finance/CategoryChart';
import TrendsChart        from '../components/finance/TrendsChart';
import RecentTransactions from '../components/finance/RecentTransactions';
import InsightsPanel      from '../components/finance/InsightsPanel';
import RecordsTable       from '../components/finance/RecordsTable';
import UserManagement     from '../components/finance/UserManagement';

// Which tabs are visible per role
const ROLE_TABS = {
  VIEWER:  ['dashboard'],
  ANALYST: ['dashboard', 'records'],
  ADMIN:   ['dashboard', 'records', 'users'],
};

export default function FinanceDashboard() {
  const navigate = useNavigate();
  const { user, logout, loading: authLoading } = useFinanceAuth();

  const [tab, setTab]             = useState('dashboard');
  const [period, setPeriod]       = useState('monthly');
  const [mobileNav, setMobileNav] = useState(false);

  // Dashboard data
  const [summary, setSummary]         = useState(null);
  const [categories, setCategories]   = useState([]);
  const [trends, setTrends]           = useState([]);
  const [recent, setRecent]           = useState([]);
  const [health, setHealth]           = useState(null);
  const [topCategory, setTopCategory] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError]     = useState('');

  // Redirect if not authenticated — path changed from /finance/login to /login
  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [authLoading, user, navigate]);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);
    setDataError('');
    try {
      const role = user.role;
      const calls = [
        api.get('/dashboard/summary').catch(() => null),
        api.get('/dashboard/categories').catch(() => null),
        api.get(`/dashboard/trends?period=${period}`).catch(() => null),
        api.get('/dashboard/recent?limit=8').catch(() => null),
      ];
      // Insights only for ANALYST/ADMIN
      if (role === 'ANALYST' || role === 'ADMIN') {
        calls.push(api.get('/insights/health').catch(() => null));
        calls.push(api.get('/insights/top-category').catch(() => null));
      }
      const [sumRes, catRes, trendRes, recentRes, healthRes, topRes] = await Promise.all(calls);

      setSummary(sumRes?.data || sumRes || null);
      setCategories(catRes?.data?.categories || catRes?.categories || (Array.isArray(catRes) ? catRes : []));
      setTrends(trendRes?.data?.trends || trendRes?.trends || (Array.isArray(trendRes) ? trendRes : []));
      setRecent(recentRes?.data?.transactions || recentRes?.transactions || (Array.isArray(recentRes) ? recentRes : []));
      setHealth(healthRes?.data   || healthRes  || null);
      setTopCategory(topRes?.data || topRes     || null);
    } catch (err) {
      setDataError(err.message);
    } finally {
      setDataLoading(false);
    }
  }, [user, period]);

  useEffect(() => {
    if (tab === 'dashboard') loadDashboard();
  }, [tab, loadDashboard]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="w-8 h-8 border-4 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return null;

  const allowedTabs = ROLE_TABS[user.role] || ['dashboard'];

  const TAB_META = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'records',   label: 'Records',   icon: <FileText className="w-4 h-4" /> },
    { id: 'users',     label: 'Users',     icon: <Users className="w-4 h-4" /> },
  ].filter((t) => allowedTabs.includes(t.id));

  // Logout redirects to /login (not /finance/login)
  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Top Nav */}
      <header className="fixed top-0 w-full bg-white/90 backdrop-blur-md shadow-sm z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo — no Heartly branding, this is a standalone Finance app */}
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-1.5 rounded-lg">
              <BarChart2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-800 text-sm sm:text-base">
              Finance <span className="text-blue-600">Dashboard</span>
            </span>
          </div>

          {/* Desktop tabs */}
          <nav className="hidden md:flex items-center gap-1">
            {TAB_META.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-xs font-semibold text-gray-800">{user.name}</span>
              <span className="text-xs text-blue-600 font-medium">{user.role}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-sm min-h-[44px]"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 text-gray-600 hover:text-blue-600 min-h-[44px] min-w-[44px] flex items-center justify-center"
              onClick={() => setMobileNav((v) => !v)}
              aria-label="Toggle navigation"
            >
              {mobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav dropdown */}
        {mobileNav && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 flex flex-col gap-1">
            {TAB_META.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setMobileNav(false); }}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors text-left ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">

        {/* ── DASHBOARD TAB ── */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Overview</h2>
                <p className="text-sm text-gray-500 mt-0.5">Welcome back, {user.name}</p>
              </div>
              <button
                onClick={loadDashboard}
                disabled={dataLoading}
                className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors min-h-[44px] disabled:opacity-50"
                aria-label="Refresh dashboard"
              >
                <RefreshCw className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>

            {dataError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">
                {dataError}
              </div>
            )}

            {/* KPI cards */}
            <SummaryCards summary={summary} />

            {/* Insights (ANALYST / ADMIN only) */}
            {(user.role === 'ANALYST' || user.role === 'ADMIN') && (
              <InsightsPanel health={health} topCategory={topCategory} />
            )}

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-semibold text-gray-800 mb-4 text-sm">Spending by Category</h3>
                <CategoryChart categories={categories} />
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-semibold text-gray-800 mb-1 text-sm">Income vs Expense Trends</h3>
                <TrendsChart trends={trends} period={period} onPeriodChange={setPeriod} />
              </div>
            </div>

            {/* Recent transactions */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4 text-sm">Recent Transactions</h3>
              <RecentTransactions records={recent} />
            </div>
          </div>
        )}

        {/* ── RECORDS TAB ── */}
        {tab === 'records' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Financial Records</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <RecordsTable />
            </div>
          </div>
        )}

        {/* ── USERS TAB (ADMIN only) ── */}
        {tab === 'users' && user.role === 'ADMIN' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">User Management</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <UserManagement />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
