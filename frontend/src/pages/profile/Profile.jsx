import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../../api/userApi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PixelAvatar from '../../components/common/PixelAvatar';
import LockIcon from '@mui/icons-material/Lock';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const Profile = () => {
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const {
    data: profileData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['myProfile'],
    queryFn: userApi.getMyProfile,
  });

  const profile = profileData?.data;

  useEffect(() => {
    if (profile?.name) {
      setName(profile.name);
    }
  }, [profile]);

  const updateProfileMutation = useMutation({
    mutationFn: userApi.updateMyProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProfile'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setProfileSuccess('Profile name updated successfully');
      setProfileError('');
      setTimeout(() => setProfileSuccess(''), 4000);
    },
    onError: (err) => {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
      setProfileSuccess('');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: userApi.changePassword,
    onSuccess: () => {
      setPasswordSuccess('Password changed successfully');
      setPasswordError('');
      setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      setTimeout(() => setPasswordSuccess(''), 4000);
    },
    onError: (err) => {
      setPasswordError(err.response?.data?.message || 'Failed to change password');
      setPasswordSuccess('');
    },
  });

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfileMutation.mutate({ name: name.trim() });
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long');
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });
  };

  if (isLoading) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner size="md" text="Loading profile..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
        Failed to load profile. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <span className="font-pixel text-[10px] uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
          ACCOUNT
        </span>
        <h1 className="text-2xl font-extrabold text-ow-lightText dark:text-ow-text mt-0.5">
          My Profile
        </h1>
        <p className="mt-0.5 text-xs text-ow-lightMuted dark:text-ow-stone">
          Manage your personal account details and security settings
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Details Form */}
        <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard p-6 space-y-4">
          <div className="flex items-center space-x-3 pb-4 border-b border-ow-lightBorder dark:border-ow-stone/25">
            <PixelAvatar name={profile?.name} role={profile?.role} size="md" />
            <h2 className="text-base font-bold text-ow-lightText dark:text-ow-text">
              Account Information
            </h2>
          </div>

          {profileSuccess && (
            <div className="p-3 rounded-xl bg-ow-grass/20 border border-ow-grass/40 text-ow-emerald dark:text-ow-grass text-xs flex items-center space-x-2 font-semibold">
              <CheckCircleIcon sx={{ fontSize: 16 }} />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={profile?.email || ''}
                className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/25 bg-ow-lightElevated/60 dark:bg-ow-sidebar text-ow-lightMuted dark:text-ow-stone text-xs cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-[11px] text-ow-lightMuted dark:text-ow-stone block">Assigned Role</span>
                <span className="mt-0.5 inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-ow-oak/20 text-ow-oak border border-ow-oak/35">
                  {profile?.role}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-ow-lightMuted dark:text-ow-stone block">Account Status</span>
                <span className="mt-0.5 inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-ow-grass/20 text-ow-emerald dark:text-ow-grass border border-ow-grass/35">
                  {profile?.status}
                </span>
              </div>
            </div>

            {profile?.tenant && (
              <div className="p-3 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25 text-xs">
                <span className="text-ow-lightMuted dark:text-ow-stone block text-[11px]">Organization</span>
                <span className="font-bold text-ow-lightText dark:text-ow-text">
                  {profile.tenant.name}{' '}
                  <span className="text-ow-sky font-mono">({profile.tenant.slug})</span>
                </span>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={updateProfileMutation.isPending || name.trim() === profile?.name}
                className="px-4 py-2 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald border-b-2 border-ow-emerald disabled:opacity-50 transition"
              >
                {updateProfileMutation.isPending ? 'Saving...' : 'Update Name'}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard p-6 space-y-4">
          <div className="flex items-center space-x-3 pb-4 border-b border-ow-lightBorder dark:border-ow-stone/25">
            <div className="p-2 rounded-xl bg-ow-grass/15 border border-ow-grass/30 text-ow-emerald dark:text-ow-grass">
              <LockIcon sx={{ fontSize: 22 }} />
            </div>
            <h2 className="text-base font-bold text-ow-lightText dark:text-ow-text">
              Change Password
            </h2>
          </div>

          {passwordSuccess && (
            <div className="p-3 rounded-xl bg-ow-grass/20 border border-ow-grass/40 text-ow-emerald dark:text-ow-grass text-xs flex items-center space-x-2 font-semibold">
              <CheckCircleIcon sx={{ fontSize: 16 }} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
              {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, currentPassword: e.target.value })
                }
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, newPassword: e.target.value })
                }
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={passwordData.confirmNewPassword}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, confirmNewPassword: e.target.value })
                }
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={changePasswordMutation.isPending}
                className="px-4 py-2 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald border-b-2 border-ow-emerald disabled:opacity-50 transition"
              >
                {changePasswordMutation.isPending ? 'Updating...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
