import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { mode, toggleTheme } = useTheme();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    tenantSlug: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showTenantField, setShowTenantField] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrorMessage('Please fill in your email and password');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');

      const payload = {
        email: formData.email.trim(),
        password: formData.password,
        ...(formData.tenantSlug.trim() ? { tenantSlug: formData.tenantSlug.trim().toLowerCase() } : {}),
      };

      await login(payload);

      navigate('/dashboard');
    } catch (err) {
      const serverMessage =
        err.response?.data?.message || 'Login failed. Please check your credentials.';
      setErrorMessage(serverMessage);

      if (serverMessage.toLowerCase().includes('tenant slug')) {
        setShowTenantField(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen font-manrope flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-ow-lightBg dark:bg-ow-bg transition-colors">
      <div className="absolute top-4 right-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightCard dark:bg-ow-card text-ow-lightText dark:text-ow-text hover:border-ow-grass/60 transition"
          aria-label="Toggle theme"
        >
          {mode === 'light' ? (
            <DarkModeIcon sx={{ fontSize: 20 }} />
          ) : (
            <LightModeIcon sx={{ fontSize: 20 }} className="text-ow-oak" />
          )}
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="h-12 w-12 rounded-xl bg-ow-grass border-b-[3px] border-ow-emerald flex items-center justify-center text-ow-bg shadow-md">
            <LockOutlinedIcon sx={{ fontSize: 24 }} />
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-ow-lightText dark:text-ow-text">
          Sign in to your account
        </h2>
        <p className="mt-1 text-center text-sm text-ow-lightMuted dark:text-ow-stone">
          Sufinex Multi-Tenant SaaS Platform
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-ow-lightCard dark:bg-ow-card py-8 px-6 shadow-owLightCard dark:shadow-owCard border border-ow-lightBorder dark:border-ow-stone/35 sm:rounded-2xl sm:px-10">
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-sm text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-ow-lightText dark:text-ow-text"
              >
                Work Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated px-3.5 py-2.5 text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-ow-lightText dark:text-ow-text"
              >
                Password
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated px-3.5 py-2.5 pr-10 text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-ow-lightMuted dark:text-ow-stone hover:text-ow-lightText dark:hover:text-ow-text"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <VisibilityOffIcon sx={{ fontSize: 18 }} />
                  ) : (
                    <VisibilityIcon sx={{ fontSize: 18 }} />
                  )}
                </button>
              </div>
            </div>

            <div>
              {!showTenantField ? (
                <button
                  type="button"
                  onClick={() => setShowTenantField(true)}
                  className="text-xs font-semibold text-ow-emerald dark:text-ow-grass hover:underline"
                >
                  + Specify organization slug (optional if unique email)
                </button>
              ) : (
                <div className="animate-fadeIn">
                  <div className="flex justify-between items-center">
                    <label
                      htmlFor="tenantSlug"
                      className="block text-sm font-semibold text-ow-lightText dark:text-ow-text"
                    >
                      Organization Slug
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowTenantField(false);
                        setFormData((prev) => ({ ...prev, tenantSlug: '' }));
                      }}
                      className="text-xs text-ow-lightMuted dark:text-ow-stone hover:underline"
                    >
                      Hide
                    </button>
                  </div>
                  <div className="mt-1">
                    <input
                      id="tenantSlug"
                      name="tenantSlug"
                      type="text"
                      value={formData.tenantSlug}
                      onChange={handleChange}
                      placeholder="e.g. acme-corp"
                      className="w-full rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated px-3.5 py-2.5 text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass transition"
                    />
                    <p className="mt-1 text-xs text-ow-lightMuted dark:text-ow-stone">
                      Required if your email exists under multiple tenant organizations.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center py-2.5 px-4 rounded-xl text-sm font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald border-b-[3px] border-ow-emerald focus:outline-none focus:ring-2 focus:ring-ow-grass disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition"
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-ow-lightBorder dark:border-ow-stone/25 text-center">
            <p className="text-sm text-ow-lightMuted dark:text-ow-stone">
              New organization?{' '}
              <Link
                to="/register"
                className="font-bold text-ow-emerald dark:text-ow-grass hover:underline"
              >
                Register a new tenant
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
