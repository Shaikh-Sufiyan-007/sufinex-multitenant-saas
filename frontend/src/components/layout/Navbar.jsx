import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import PixelAvatar from '../common/PixelAvatar';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LogoutIcon from '@mui/icons-material/Logout';
import BusinessIcon from '@mui/icons-material/Business';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'TENANT_ADMIN':
        return 'bg-ow-grass/20 text-ow-lightText dark:text-ow-grass border-ow-grass/40';
      default:
        return 'bg-ow-emerald/15 text-ow-emerald border-ow-emerald/40';
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-ow-lightCard/95 dark:bg-ow-sidebar/95 backdrop-blur border-b border-ow-lightBorder dark:border-ow-stone/25 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-ow-grass border-b-2 border-ow-emerald flex items-center justify-center text-ow-bg font-extrabold text-lg shadow-sm">
              S
            </div>
            <div>
              <span className="text-lg font-extrabold text-ow-lightText dark:text-ow-text tracking-tight">
                Sufinex SaaS
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {user && (
              <>
                {user.tenant && (
                  <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-ow-lightElevated dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 text-xs font-semibold text-ow-lightText dark:text-ow-text">
                    <BusinessIcon sx={{ fontSize: 16 }} className="text-ow-oak" />
                    <span>{user.tenant.name}</span>
                    <span className="text-ow-lightMuted dark:text-ow-stone font-mono">
                      ({user.tenant.slug})
                    </span>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <PixelAvatar name={user.name} role={user.role} size="sm" />
                  <div className="hidden sm:flex flex-col text-right">
                    <span className="text-sm font-bold text-ow-lightText dark:text-ow-text">
                      {user.name}
                    </span>
                    <span className="text-xs text-ow-lightMuted dark:text-ow-stone truncate max-w-[140px]">
                      {user.email}
                    </span>
                  </div>

                  <span
                    className={`px-2 py-0.5 text-xs font-bold rounded-md border ${getRoleBadgeColor(
                      user.role
                    )}`}
                  >
                    {user.role}
                  </span>
                </div>
              </>
            )}

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-ow-lightBorder dark:border-ow-stone/35 text-ow-lightText dark:text-ow-text hover:bg-ow-lightElevated dark:hover:bg-ow-elevated transition"
              title={`Switch to ${mode === 'light' ? 'Dark' : 'Light'} mode`}
              aria-label="Toggle theme"
            >
              {mode === 'light' ? (
                <DarkModeIcon sx={{ fontSize: 20 }} />
              ) : (
                <LightModeIcon sx={{ fontSize: 20 }} className="text-ow-oak" />
              )}
            </button>

            {user && (
              <button
                onClick={logout}
                className="flex items-center space-x-1.5 px-3 py-2 text-sm font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition"
                title="Sign out"
              >
                <LogoutIcon sx={{ fontSize: 18 }} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
