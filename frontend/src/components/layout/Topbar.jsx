import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import PixelAvatar from '../common/PixelAvatar';
import MenuIcon from '@mui/icons-material/Menu';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LogoutIcon from '@mui/icons-material/Logout';
import BusinessIcon from '@mui/icons-material/Business';

const Topbar = ({ onOpenSidebar }) => {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'TENANT_ADMIN':
        return 'bg-ow-grass/20 text-ow-lightText dark:text-ow-grass border-ow-grass/45';
      default:
        return 'bg-ow-emerald/15 text-ow-emerald dark:text-ow-emerald border-ow-emerald/40';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-ow-lightCard/95 dark:bg-ow-sidebar/95 backdrop-blur border-b border-ow-lightBorder dark:border-ow-stone/25 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="flex items-center space-x-3">
        {/* Mobile menu button */}
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-lg text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated transition"
          aria-label="Open menu"
        >
          <MenuIcon sx={{ fontSize: 22 }} />
        </button>

        {/* Tenant badge (desktop) */}
        {user?.tenant && (
          <div className="hidden sm:flex items-center space-x-2 px-3 py-1 rounded-lg bg-ow-lightElevated dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 text-xs font-semibold text-ow-lightText dark:text-ow-text">
            <BusinessIcon sx={{ fontSize: 15 }} className="text-ow-oak" />
            <span>{user.tenant.name}</span>
            <span className="text-ow-lightMuted dark:text-ow-stone font-mono">
              ({user.tenant.slug})
            </span>
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-3">
        {/* User Info */}
        <div className="flex items-center space-x-2.5">
          <PixelAvatar name={user?.name} role={user?.role} size="sm" className="hidden sm:inline-flex" />
          <div className="hidden md:flex flex-col text-right">
            <span className="text-xs font-bold text-ow-lightText dark:text-ow-text">
              {user?.name}
            </span>
            <span className="text-[11px] text-ow-lightMuted dark:text-ow-stone">
              {user?.email}
            </span>
          </div>
          <span
            className={`px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${getRoleBadge(
              user?.role
            )}`}
          >
            {user?.role}
          </span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-card text-ow-lightText dark:text-ow-text hover:border-ow-grass/60 transition"
          title={`Switch to ${mode === 'light' ? 'Dark' : 'Light'} mode`}
          aria-label="Toggle theme"
        >
          {mode === 'light' ? (
            <DarkModeIcon sx={{ fontSize: 18 }} />
          ) : (
            <LightModeIcon sx={{ fontSize: 18 }} className="text-ow-oak" />
          )}
        </button>

        {/* Logout */}
        <button
          onClick={logout}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-900 transition"
          title="Sign out"
        >
          <LogoutIcon sx={{ fontSize: 16 }} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
