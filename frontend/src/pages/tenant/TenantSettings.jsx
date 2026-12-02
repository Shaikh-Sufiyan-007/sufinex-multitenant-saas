import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tenantApi } from '../../api/tenantApi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import BusinessIcon from '@mui/icons-material/Business';
import LockIcon from '@mui/icons-material/Lock';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const TenantSettings = () => {
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const {
    data: tenantData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['currentTenantSettings'],
    queryFn: tenantApi.getCurrentTenant,
  });

  const tenant = tenantData?.data;

  useEffect(() => {
    if (tenant?.name) {
      setName(tenant.name);
    }
  }, [tenant]);

  const updateMutation = useMutation({
    mutationFn: tenantApi.updateCurrentTenant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentTenantSettings'] });
      queryClient.invalidateQueries({ queryKey: ['currentTenant'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setSuccessMessage('Organization profile updated successfully');
      setErrorMessage('');
      setTimeout(() => setSuccessMessage(''), 4000);
    },
    onError: (err) => {
      setErrorMessage(
        err.response?.data?.message || 'Failed to update organization profile'
      );
      setSuccessMessage('');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateMutation.mutate({ name: name.trim() });
  };

  if (isLoading) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner size="md" text="Loading organization details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
        Failed to load tenant settings.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <span className="font-pixel text-[10px] uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
          REALM CONFIG
        </span>
        <h1 className="text-2xl font-extrabold text-ow-lightText dark:text-ow-text mt-0.5">
          Tenant Settings
        </h1>
        <p className="mt-0.5 text-xs text-ow-lightMuted dark:text-ow-stone">
          Manage your organization name and inspect tenant isolation metadata
        </p>
      </div>

      {successMessage && (
        <div className="p-3 rounded-xl bg-ow-grass/20 border border-ow-grass/40 text-ow-emerald dark:text-ow-grass text-xs flex items-center space-x-2 font-semibold">
          <CheckCircleIcon sx={{ fontSize: 16 }} />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
          {errorMessage}
        </div>
      )}

      <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard p-6 sm:p-8 space-y-6">
        <div className="flex items-center space-x-3 pb-6 border-b border-ow-lightBorder dark:border-ow-stone/25">
          <div className="p-2.5 rounded-xl bg-ow-grass/15 border border-ow-grass/30 text-ow-emerald dark:text-ow-grass">
            <BusinessIcon sx={{ fontSize: 24 }} />
          </div>
          <div>
            <h2 className="text-base font-bold text-ow-lightText dark:text-ow-text">
              Organization Profile
            </h2>
            <p className="text-xs text-ow-lightMuted dark:text-ow-stone">
              Unique Tenant ID: <span className="font-mono font-bold text-ow-sky">#{tenant?.id}</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
              Organization Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text">
                Organization Slug (Subdomain key)
              </label>
              <span className="text-[11px] text-ow-oak flex items-center space-x-1 font-semibold">
                <LockIcon sx={{ fontSize: 13 }} />
                <span>Immutable identifier</span>
              </span>
            </div>
            <input
              type="text"
              disabled
              value={tenant?.slug || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-ow-lightBorder dark:border-ow-stone/25 bg-ow-lightElevated/60 dark:bg-ow-sidebar text-ow-lightMuted dark:text-ow-stone font-mono text-xs cursor-not-allowed"
            />
            <p className="mt-1 text-[11px] text-ow-lightMuted dark:text-ow-stone">
              The tenant slug uniquely identifies your tenant in backend isolation checks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-3.5 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25">
              <span className="text-[11px] text-ow-lightMuted dark:text-ow-stone block">Tenant Status</span>
              <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-ow-grass/20 text-ow-emerald dark:text-ow-grass border border-ow-grass/35">
                <span className="w-1.5 h-1.5 rounded-full bg-ow-grass mr-1.5" />
                {tenant?.status}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25">
              <span className="text-[11px] text-ow-lightMuted dark:text-ow-stone block">Registered On</span>
              <span className="mt-1 block text-xs font-bold text-ow-lightText dark:text-ow-text">
                {tenant?.createdAt ? new Date(tenant.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={updateMutation.isPending || name.trim() === tenant?.name}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald border-b-2 border-ow-emerald disabled:opacity-50 shadow-sm transition"
            >
              {updateMutation.isPending ? 'Saving Changes...' : 'Save Organization Name'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TenantSettings;
