import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../../api/dashboardApi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PixelAvatar from '../../components/common/PixelAvatar';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const { mode } = useTheme();
  const role = user?.role;

  const {
    data: statsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardApi.getDashboardStats,
    staleTime: 30 * 1000,
  });

  const stats = statsData?.data;

  if (isLoading) {
    return (
      <div className="py-12 flex justify-center">
        <LoadingSpinner size="lg" text="Loading dashboard metrics..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm">
        Failed to load dashboard metrics. Please refresh or try again.
      </div>
    );
  }

  // ==========================================
  // TENANT_ADMIN Dashboard
  // ==========================================
  if (role === 'TENANT_ADMIN') {
    const userBarData = [
      { name: 'Active', count: stats?.activeUsers || 0 },
      { name: 'Inactive', count: stats?.inactiveUsers || 0 },
    ];

    return (
      <div className="space-y-6">
        {/* Welcome Header — Stone surface with subtle Oak trim */}
        <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 border-l-4 border-l-ow-oak shadow-owLightCard dark:shadow-owCard">
          <div>
            <span className="inline-block font-pixel text-[10px] uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
              COMMAND OVERVIEW
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold text-ow-lightText dark:text-ow-text tracking-tight">
              {stats?.tenantName || user?.tenant?.name}
            </h1>
            <p className="mt-1 text-xs text-ow-lightMuted dark:text-ow-stone">
              Tenant slug: <span className="font-mono text-ow-sky">{stats?.tenantSlug || user?.tenant?.slug}</span> &bull; Signed in as {user?.name}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Link
              to="/users"
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald border-b-[3px] border-ow-emerald shadow-sm transition"
            >
              <span>Manage Users</span>
              <ArrowForwardIcon sx={{ fontSize: 16 }} />
            </Link>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ow-lightMuted dark:text-ow-stone">Total Tenant Users</span>
              <div className="p-2 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated text-ow-sky border border-ow-lightBorder dark:border-ow-stone/25">
                <PeopleIcon sx={{ fontSize: 20 }} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-ow-lightText dark:text-ow-text">
              {stats?.totalUsers ?? 0}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ow-lightMuted dark:text-ow-stone">Active Users</span>
              <div className="p-2 rounded-xl bg-ow-grass/15 text-ow-emerald dark:text-ow-grass border border-ow-grass/30">
                <CheckCircleIcon sx={{ fontSize: 20 }} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-ow-emerald dark:text-ow-grass">
              {stats?.activeUsers ?? 0}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ow-lightMuted dark:text-ow-stone">Inactive Users</span>
              <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900">
                <BlockIcon sx={{ fontSize: 20 }} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-rose-600 dark:text-rose-400">
              {stats?.inactiveUsers ?? 0}
            </p>
          </div>
        </div>

        {/* Visual Chart */}
        <div className="p-6 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ow-lightText dark:text-ow-text">
              User Account Breakdown
            </h2>
            <span className="font-pixel text-[9px] uppercase tracking-wider px-2 py-1 rounded bg-ow-lightElevated dark:bg-ow-elevated text-ow-lightMuted dark:text-ow-stone">
              LIVE METRICS
            </span>
          </div>
          {(stats?.totalUsers ?? 0) === 0 ? (
            <div className="py-12 text-center text-xs text-ow-lightMuted dark:text-ow-stone">
              No user account records yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={userBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#737E76" opacity={0.2} />
                  <XAxis dataKey="name" stroke={mode === 'dark' ? '#A4B0A6' : '#4F5E52'} fontSize={12} />
                  <YAxis allowDecimals={false} stroke={mode === 'dark' ? '#A4B0A6' : '#4F5E52'} fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: mode === 'dark' ? '#172319' : '#FFFFFF',
                      borderRadius: '10px',
                      border: '1px solid rgba(115,126,118,0.4)',
                      color: mode === 'dark' ? '#F1F4EA' : '#162118',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#78BE4B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // USER Dashboard
  // ==========================================
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 p-6 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 border-l-4 border-l-ow-grass shadow-owLightCard dark:shadow-owCard">
        <PixelAvatar name={stats?.userName || user?.name} role={user?.role} size="lg" />
        <div>
          <span className="font-pixel text-[10px] uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
            MEMBER WORKSPACE
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-ow-lightText dark:text-ow-text">
            Welcome, {stats?.userName || user?.name}!
          </h1>
          <p className="mt-0.5 text-xs text-ow-lightMuted dark:text-ow-stone">
            You are a member of{' '}
            <span className="font-bold text-ow-lightText dark:text-ow-text">
              {stats?.tenantName || user?.tenant?.name}
            </span>
            .
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Profile Card */}
        <div className="p-5 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
          <h2 className="text-sm font-bold text-ow-lightText dark:text-ow-text mb-3">Your Account</h2>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1.5 border-b border-ow-lightBorder dark:border-ow-stone/20">
              <dt className="text-ow-lightMuted dark:text-ow-stone">Email</dt>
              <dd className="font-semibold text-ow-lightText dark:text-ow-text">{stats?.email || user?.email}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-ow-lightBorder dark:border-ow-stone/20">
              <dt className="text-ow-lightMuted dark:text-ow-stone">Role</dt>
              <dd className="font-bold text-ow-emerald dark:text-ow-grass">{user?.role}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-ow-lightMuted dark:text-ow-stone">Status</dt>
              <dd className="font-bold text-ow-emerald dark:text-ow-grass">
                {stats?.userStatus || user?.status || 'ACTIVE'}
              </dd>
            </div>
          </dl>
          <div className="mt-4">
            <Link
              to="/profile"
              className="text-xs font-bold text-ow-emerald dark:text-ow-grass hover:underline"
            >
              Update Profile or Change Password &rarr;
            </Link>
          </div>
        </div>

        {/* Tenant Information */}
        <div className="p-5 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
          <h2 className="text-sm font-bold text-ow-lightText dark:text-ow-text mb-3">Organization Context</h2>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1.5 border-b border-ow-lightBorder dark:border-ow-stone/20">
              <dt className="text-ow-lightMuted dark:text-ow-stone">Organization</dt>
              <dd className="font-bold text-ow-lightText dark:text-ow-text">{stats?.tenantName || user?.tenant?.name}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-ow-lightMuted dark:text-ow-stone">Slug</dt>
              <dd className="font-mono text-ow-sky">{stats?.tenantSlug || user?.tenant?.slug}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
