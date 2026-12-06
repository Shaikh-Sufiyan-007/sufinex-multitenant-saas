import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../../api/userApi';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PixelAvatar from '../../components/common/PixelAvatar';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import CloseIcon from '@mui/icons-material/Close';

const UsersList = () => {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'TENANT_ADMIN';

  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [statusConfirmTarget, setStatusConfirmTarget] = useState(null);
  const [statusError, setStatusError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'USER',
  });
  const [formError, setFormError] = useState('');

  const {
    data: usersData,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['tenantUsers', page, pageSize, debouncedSearch],
    queryFn: () =>
      userApi.getTenantUsers({
        page,
        size: pageSize,
        search: debouncedSearch || undefined,
      }),
    enabled: isAdmin,
    placeholderData: (previousData) => previousData,
  });

  const users = Array.isArray(usersData?.data?.content) ? usersData.data.content : [];
  const totalPages = usersData?.data?.totalPages || 0;
  const totalElements = usersData?.data?.totalElements || 0;

  if (!isAdmin) {
    return (
      <div className="p-8 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 text-center space-y-2">
        <h2 className="text-base font-bold text-ow-lightText dark:text-ow-text">
          Access Denied
        </h2>
        <p className="text-xs text-ow-lightMuted dark:text-ow-stone">
          Only Tenant Administrators can view and manage organization users.
        </p>
      </div>
    );
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setDebouncedSearch(searchTerm);
    setPage(0);
  };

  const createMutation = useMutation({
    mutationFn: userApi.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantUsers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddModalOpen(false);
      setFormData({ name: '', email: '', password: '', role: 'USER' });
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to create user');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => userApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantUsers'] });
      setIsEditModalOpen(false);
      setSelectedUser(null);
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to update user');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => userApi.updateUserStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantUsers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setStatusError('');
      setStatusConfirmTarget(null);
    },
    onError: (err) => {
      setStatusError(err.response?.data?.message || 'Failed to update user status');
      setStatusConfirmTarget(null);
    },
  });

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      role: user.role,
    });
    setFormError('');
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="font-pixel text-[10px] uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
            DIRECTORY
          </span>
          <h1 className="text-2xl font-extrabold text-ow-lightText dark:text-ow-text mt-0.5">
            User Management
          </h1>
          <p className="mt-0.5 text-xs text-ow-lightMuted dark:text-ow-stone">
            Manage member accounts and permissions for your organization
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({ name: '', email: '', password: '', role: 'USER' });
            setFormError('');
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald border-b-[3px] border-ow-emerald shadow-sm transition"
        >
          <PersonAddIcon sx={{ fontSize: 18 }} />
          <span>Add New Member</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard flex flex-col sm:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-md">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass"
          />
          <SearchIcon
            sx={{ fontSize: 18 }}
            className="absolute left-3 top-2.5 text-ow-lightMuted dark:text-ow-stone pointer-events-none"
          />
        </form>

        {isFetching && !isLoading && (
          <span className="text-xs text-ow-emerald dark:text-ow-grass animate-pulse font-semibold">Updating...</span>
        )}
      </div>

      {/* Users Table */}
      {statusError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between">
          <span>{statusError}</span>
          <button
            type="button"
            onClick={() => setStatusError('')}
            className="font-bold underline ml-3"
          >
            Dismiss
          </button>
        </div>
      )}
      <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner size="md" text="Loading users..." />
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
              {error?.response?.status === 403
                ? 'You do not have permission to access organization users.'
                : error?.response?.data?.message || 'Failed to load users. Please try again.'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald transition"
            >
              Retry
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-semibold text-ow-lightText dark:text-ow-text">
              No users found.
            </p>
            <p className="text-xs text-ow-lightMuted dark:text-ow-stone mt-1">
              Add your first organization member using the button above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-ow-lightBorder dark:border-ow-stone/25 bg-ow-lightElevated/80 dark:bg-ow-elevated/60 text-[11px] font-bold text-ow-lightMuted dark:text-ow-stone uppercase tracking-wider">
                  <th className="px-6 py-3.5">Member</th>
                  <th className="px-6 py-3.5">Email</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ow-lightBorder dark:divide-ow-stone/20 text-xs">
                {users.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-ow-lightElevated/50 dark:hover:bg-ow-elevated/40 transition-colors"
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center space-x-3">
                        <PixelAvatar name={item.name} role={item.role} size="sm" />
                        <span className="font-bold text-ow-lightText dark:text-ow-text">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-ow-lightMuted dark:text-ow-text/80">
                      {item.email}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide border ${
                          item.role === 'TENANT_ADMIN'
                            ? 'bg-ow-oak/20 text-ow-oak border-ow-oak/35'
                            : 'bg-ow-lightElevated dark:bg-ow-elevated text-ow-lightText dark:text-ow-text border-ow-lightBorder dark:border-ow-stone/25'
                        }`}
                      >
                        {item.role}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          item.status === 'ACTIVE'
                            ? 'bg-ow-grass/20 text-ow-emerald dark:text-ow-grass border-ow-grass/35'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            item.status === 'ACTIVE' ? 'bg-ow-grass' : 'bg-rose-500'
                          }`}
                        />
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 rounded-lg text-ow-lightMuted dark:text-ow-stone hover:text-ow-emerald dark:hover:text-ow-grass hover:bg-ow-lightElevated dark:hover:bg-ow-elevated transition"
                        title="Edit User"
                      >
                        <EditIcon sx={{ fontSize: 16 }} />
                      </button>

                      {item.id !== currentUser?.id && (
                        <button
                          onClick={() => setStatusConfirmTarget(item)}
                          className={`p-1.5 rounded-lg transition ${
                            item.status === 'ACTIVE'
                              ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                              : 'text-ow-emerald dark:text-ow-grass hover:bg-ow-grass/15'
                          }`}
                          title={item.status === 'ACTIVE' ? 'Deactivate User' : 'Activate User'}
                        >
                          {item.status === 'ACTIVE' ? (
                            <ToggleOnIcon sx={{ fontSize: 22 }} />
                          ) : (
                            <ToggleOffIcon sx={{ fontSize: 22 }} />
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalElements={totalElements}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-ow-bg/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-ow-lightCard dark:bg-ow-card p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35">
            <div className="flex items-center justify-between pb-3 border-b border-ow-lightBorder dark:border-ow-stone/25">
              <h2 className="text-base font-bold text-ow-lightText dark:text-ow-text">
                Add User to Organization
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-ow-lightMuted dark:text-ow-stone hover:text-ow-lightText dark:hover:text-ow-text"
              >
                <CloseIcon sx={{ fontSize: 20 }} />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
                {formError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate(formData);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Jane Smith"
                  className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="jane@organization.com"
                  className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                  Initial Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                  Assigned Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                >
                  <option value="USER">USER (Standard Member)</option>
                  <option value="TENANT_ADMIN">TENANT_ADMIN (Administrator)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 text-xs font-semibold text-ow-lightText dark:text-ow-text hover:bg-ow-lightElevated dark:hover:bg-ow-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald disabled:opacity-50"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 bg-ow-bg/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-ow-lightCard dark:bg-ow-card p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35">
            <div className="flex items-center justify-between pb-3 border-b border-ow-lightBorder dark:border-ow-stone/25">
              <h2 className="text-base font-bold text-ow-lightText dark:text-ow-text">
                Edit Member: {selectedUser.email}
              </h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-ow-lightMuted dark:text-ow-stone hover:text-ow-lightText dark:hover:text-ow-text"
              >
                <CloseIcon sx={{ fontSize: 20 }} />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
                {formError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateMutation.mutate({
                  id: selectedUser.id,
                  data: {
                    name: formData.name,
                    role: formData.role,
                  },
                });
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text mb-1">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                >
                  <option value="USER">USER (Standard Member)</option>
                  <option value="TENANT_ADMIN">TENANT_ADMIN (Administrator)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 text-xs font-semibold text-ow-lightText dark:text-ow-text hover:bg-ow-lightElevated dark:hover:bg-ow-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald disabled:opacity-50"
                >
                  {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Activate/Deactivate Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!statusConfirmTarget}
        title={
          statusConfirmTarget?.status === 'ACTIVE'
            ? 'Deactivate User Account'
            : 'Activate User Account'
        }
        message={
          statusConfirmTarget?.status === 'ACTIVE'
            ? `Are you sure you want to deactivate ${statusConfirmTarget?.name}? They will immediately be denied authentication until reactivated.`
            : `Activate ${statusConfirmTarget?.name}'s account so they can sign in again?`
        }
        confirmText={
          statusConfirmTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'
        }
        isDanger={statusConfirmTarget?.status === 'ACTIVE'}
        isLoading={statusMutation.isPending}
        onConfirm={() => {
          if (!statusConfirmTarget) return;
          const nextStatus =
            statusConfirmTarget.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
          statusMutation.mutate({
            id: statusConfirmTarget.id,
            status: nextStatus,
          });
        }}
        onClose={() => setStatusConfirmTarget(null)}
      />
    </div>
  );
};

export default UsersList;
