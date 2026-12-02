import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import DomainAddIcon from '@mui/icons-material/DomainAdd';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { mode, toggleTheme } = useTheme();

  const [formData, setFormData] = useState({
    tenantName: '',
    tenantSlug: '',
    userName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'tenantName' && (!formData.tenantSlug || formData.tenantSlug === generateSlug(formData.tenantName))) {
      setFormData((prev) => ({
        ...prev,
        tenantName: value,
        tenantSlug: generateSlug(value),
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (errorMessage) setErrorMessage('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');
      setFieldErrors({});

      const payload = {
        tenantName: formData.tenantName.trim(),
        tenantSlug: formData.tenantSlug.trim().toLowerCase(),
        userName: formData.userName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      };

      await register(payload);
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.data?.errors) {
        setFieldErrors(err.response.data.errors);
      }
      setErrorMessage(
        err.response?.data?.message || 'Registration failed. Please check the details provided.'
      );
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
            <DomainAddIcon sx={{ fontSize: 26 }} />
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-ow-lightText dark:text-ow-text">
          Create a New Tenant
        </h2>
        <p className="mt-1 text-center text-sm text-ow-lightMuted dark:text-ow-stone">
          Set up your organization and administrator account
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg px-4 sm:px-0">
        <div className="bg-ow-lightCard dark:bg-ow-card py-8 px-6 shadow-owLightCard dark:shadow-owCard border border-ow-lightBorder dark:border-ow-stone/35 sm:rounded-2xl sm:px-10">
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-sm text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="tenantName"
                className="block text-sm font-semibold text-ow-lightText dark:text-ow-text"
              >
                Organization / Company Name
              </label>
              <div className="mt-1">
                <input
                  id="tenantName"
                  name="tenantName"
                  type="text"
                  required
                  value={formData.tenantName}
                  onChange={handleChange}
                  placeholder="e.g. Acme Global Inc."
                  className="w-full rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated px-3.5 py-2.5 text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass transition"
                />
                {fieldErrors.tenantName && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.tenantName}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="tenantSlug"
                className="block text-sm font-semibold text-ow-lightText dark:text-ow-text"
              >
                Organization Slug (Subdomain identifier)
              </label>
              <div className="mt-1">
                <input
                  id="tenantSlug"
                  name="tenantSlug"
                  type="text"
                  required
                  value={formData.tenantSlug}
                  onChange={handleChange}
                  placeholder="e.g. acme-global"
                  className="w-full rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated px-3.5 py-2.5 text-sm font-mono text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass transition"
                />
                {fieldErrors.tenantSlug && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.tenantSlug}</p>
                )}
                <p className="mt-1 text-xs text-ow-lightMuted dark:text-ow-stone">
                  Unique identifier used for tenant isolation (lowercase letters, numbers, hyphens).
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="userName"
                className="block text-sm font-semibold text-ow-lightText dark:text-ow-text"
              >
                Administrator Full Name
              </label>
              <div className="mt-1">
                <input
                  id="userName"
                  name="userName"
                  type="text"
                  required
                  value={formData.userName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated px-3.5 py-2.5 text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass transition"
                />
                {fieldErrors.userName && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.userName}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-ow-lightText dark:text-ow-text"
              >
                Administrator Work Email
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@acme.com"
                  className="w-full rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated px-3.5 py-2.5 text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass transition"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-semibold text-ow-lightText dark:text-ow-text"
                >
                  Confirm Password
                </label>
                <div className="mt-1">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated px-3.5 py-2.5 text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass transition"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-ow-grass/15 border border-ow-grass/30">
              <p className="text-xs text-ow-lightText dark:text-ow-text leading-relaxed">
                <span className="font-bold">Role Assignment:</span> The initial user will automatically be assigned the <span className="font-mono font-bold text-ow-emerald dark:text-ow-grass">TENANT_ADMIN</span> role with administrative control over this tenant.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center py-2.5 px-4 rounded-xl text-sm font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald border-b-[3px] border-ow-emerald focus:outline-none focus:ring-2 focus:ring-ow-grass disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition"
              >
                {isSubmitting ? 'Registering Organization...' : 'Register & Create Tenant'}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-ow-lightBorder dark:border-ow-stone/25 text-center">
            <p className="text-sm text-ow-lightMuted dark:text-ow-stone">
              Already have an organization?{' '}
              <Link
                to="/login"
                className="font-bold text-ow-emerald dark:text-ow-grass hover:underline"
              >
                Sign in to your account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
