import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import RoleBasedRoute from './RoleBasedRoute';
import AppLayout from '../components/layout/AppLayout';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Dashboard from '../pages/dashboard/Dashboard';
import UsersList from '../pages/users/UsersList';
import TenantSettings from '../pages/tenant/TenantSettings';
import Profile from '../pages/profile/Profile';
import TeamsList from '../pages/teams/TeamsList';
import TeamDetails from '../pages/teams/TeamDetails';
import ProjectsList from '../pages/projects/ProjectsList';
import ProjectDetails from '../pages/projects/ProjectDetails';
import MyTasks from '../pages/tasks/MyTasks';
import NotFound from '../pages/NotFound';
import ErrorBoundary from '../components/common/ErrorBoundary';

const LandingPage = lazy(() => import('../pages/LandingPage'));

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public cinematic landing — code-split so app routes stay lightweight. */}
      <Route
        path="/"
        element={
          <Suspense fallback={<div className="min-h-screen bg-midnight" />}>
            <LandingPage />
          </Suspense>
        }
      />

      {/* Public Authentication Routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Protected SaaS Application Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Universal Profile Route */}
          <Route path="/profile" element={<Profile />} />

          {/* 1. Tenant Organization Routes (Available to TENANT_ADMIN & USER) */}
          <Route element={<RoleBasedRoute allowedRoles={['TENANT_ADMIN', 'USER']} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/teams" element={<TeamsList />} />
            <Route path="/teams/:teamId" element={<TeamDetails />} />
            <Route path="/projects" element={<ProjectsList />} />
            <Route path="/projects/:projectId" element={<ProjectDetails />} />
            <Route path="/my-tasks" element={<MyTasks />} />
          </Route>

          {/* 2. TENANT_ADMIN Only Routes */}
          <Route element={<RoleBasedRoute allowedRoles={['TENANT_ADMIN']} />}>
            <Route
              path="/users"
              element={
                <ErrorBoundary>
                  <UsersList />
                </ErrorBoundary>
              }
            />
            <Route path="/tenant" element={<TenantSettings />} />
          </Route>
        </Route>
      </Route>

      {/* Catch-all 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
