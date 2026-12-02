import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PixelAvatar from '../common/PixelAvatar';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import PersonIcon from '@mui/icons-material/Person';
import GroupsIcon from '@mui/icons-material/Groups';
import FolderIcon from '@mui/icons-material/Folder';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import CloseIcon from '@mui/icons-material/Close';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const role = user?.role;

  // Build navigation items strictly based on user role
  const getNavItems = () => {
    const items = [
      {
        label: 'Dashboard',
        path: '/dashboard',
        icon: <DashboardIcon sx={{ fontSize: 20 }} />,
      },
    ];

    if (role === 'TENANT_ADMIN') {
      items.push(
        {
          label: 'Teams',
          path: '/teams',
          icon: <GroupsIcon sx={{ fontSize: 20 }} />,
        },
        {
          label: 'Projects',
          path: '/projects',
          icon: <FolderIcon sx={{ fontSize: 20 }} />,
        },
        {
          label: 'User Management',
          path: '/users',
          icon: <PeopleIcon sx={{ fontSize: 20 }} />,
        },
        {
          label: 'Tenant Settings',
          path: '/tenant',
          icon: <BusinessIcon sx={{ fontSize: 20 }} />,
        }
      );
    } else if (role === 'USER') {
      items.push(
        {
          label: 'My Teams',
          path: '/teams',
          icon: <GroupsIcon sx={{ fontSize: 20 }} />,
        },
        {
          label: 'My Projects',
          path: '/projects',
          icon: <FolderIcon sx={{ fontSize: 20 }} />,
        },
        {
          label: 'My Tasks',
          path: '/my-tasks',
          icon: <TaskAltIcon sx={{ fontSize: 20 }} />,
        }
      );
    }

    items.push({
      label: 'My Profile',
      path: '/profile',
      icon: <PersonIcon sx={{ fontSize: 20 }} />,
    });

    return items;
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-ow-bg/70 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Dark Forest Sidebar (Moss-Stone in Light Mode) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-ow-lightSidebar dark:bg-ow-sidebar border-r border-ow-lightBorder dark:border-ow-stone/25 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header with subtle Oak accent */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-ow-lightBorder dark:border-ow-stone/25">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg border-b-[3px] border-ow-emerald bg-ow-grass flex items-center justify-center text-ow-bg font-extrabold text-lg shadow-sm">
              S
            </div>
            <div>
              <span className="text-base font-extrabold text-ow-lightText dark:text-ow-text tracking-tight block leading-tight">
                SUFINEX
              </span>
              <span className="block font-pixel text-[9px] uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
                OVERWORLD SAAS
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated"
            aria-label="Close sidebar"
          >
            <CloseIcon sx={{ fontSize: 20 }} />
          </button>
        </div>

        {/* Tenant/Org Context Pill with subtle Oak wood trim */}
        {user?.tenant && (
          <div className="px-5 py-3 border-b border-ow-lightBorder dark:border-ow-stone/20 bg-ow-lightElevated/60 dark:bg-ow-card/60">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[9px] text-ow-oak uppercase tracking-wider">
                REALM
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-ow-grass" aria-hidden="true" />
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs font-bold text-ow-lightText dark:text-ow-text truncate">
                {user.tenant.name}
              </span>
            </div>
          </div>
        )}

        {/* Nav Links */}
        <div className="flex-1 px-3.5 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              onClick={() => {
                if (window.innerWidth < 1024) onClose();
              }}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                  isActive
                    ? 'bg-ow-grass/20 dark:bg-ow-grass/15 text-ow-lightText dark:text-ow-grass border-ow-grass/50 shadow-sm'
                    : 'border-transparent text-ow-lightMuted dark:text-ow-text/70 hover:bg-ow-lightElevated dark:hover:bg-ow-elevated/70 hover:text-ow-lightText dark:hover:text-ow-text'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* User Card at Bottom with Pixel Avatar */}
        <div className="p-3.5 border-t border-ow-lightBorder dark:border-ow-stone/25">
          <div className="flex items-center space-x-3 p-2.5 rounded-xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/25">
            <PixelAvatar name={user?.name} role={user?.role} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-ow-lightText dark:text-ow-text truncate">
                {user?.name}
              </p>
              <span className="inline-block text-[10px] font-bold text-ow-emerald dark:text-ow-grass">
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
