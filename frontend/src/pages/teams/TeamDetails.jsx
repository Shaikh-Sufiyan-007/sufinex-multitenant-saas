import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teamApi } from '../../api/teamApi';
import { userApi } from '../../api/userApi';
import { useAuth } from '../../context/AuthContext';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PixelAvatar from '../../components/common/PixelAvatar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GroupsIcon from '@mui/icons-material/Groups';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

const TeamDetails = () => {
  const { teamId } = useParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isTenantAdmin = user?.role === 'TENANT_ADMIN';

  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [removeMemberTarget, setRemoveMemberTarget] = useState(null);

  // Forms
  const [editFormData, setEditFormData] = useState({ name: '', description: '' });
  const [selectedUserId, setSelectedUserId] = useState('');
  const [formError, setFormError] = useState('');

  const {
    data: teamResponse,
    isLoading: isTeamLoading,
    error: teamError,
  } = useQuery({
    queryKey: ['team', teamId],
    queryFn: () => teamApi.getTeamById(teamId),
  });

  const team = teamResponse?.data?.data || teamResponse?.data;

  const {
    data: membersResponse,
    isLoading: isMembersLoading,
  } = useQuery({
    queryKey: ['teamMembers', teamId],
    queryFn: () => teamApi.getTeamMembers(teamId),
  });

  const members = membersResponse?.data?.data || membersResponse?.data || [];

  const { data: usersResponse } = useQuery({
    queryKey: ['tenantUsersForTeam', teamId],
    queryFn: () => userApi.getTenantUsers({ size: 100, status: 'ACTIVE' }),
    enabled: isTenantAdmin && isAddMemberModalOpen,
  });

  const availableUsers = (usersResponse?.data?.content || []).filter(
    (u) => !members.some((m) => m.userId === u.id)
  );

  const editTeamMutation = useMutation({
    mutationFn: (data) => teamApi.updateTeam(teamId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team', teamId] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setIsEditModalOpen(false);
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to update team');
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (userId) => teamApi.addTeamMember(teamId, { userId: Number(userId) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMembers', teamId] });
      queryClient.invalidateQueries({ queryKey: ['team', teamId] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setIsAddMemberModalOpen(false);
      setSelectedUserId('');
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to add member to team');
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId) => teamApi.removeTeamMember(teamId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMembers', teamId] });
      queryClient.invalidateQueries({ queryKey: ['team', teamId] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setRemoveMemberTarget(null);
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to remove member');
      setRemoveMemberTarget(null);
    },
  });

  if (isTeamLoading) {
    return (
      <div className="py-24 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (teamError || !team) {
    return (
      <div className="p-8 text-center bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30">
        <h2 className="text-xl font-bold text-ow-lightText dark:text-ow-text mb-2">Team Not Found</h2>
        <p className="text-sm text-ow-lightMuted dark:text-ow-stone mb-6">
          {teamError?.response?.data?.message || 'The requested team does not exist or you do not have permission to view it.'}
        </p>
        <Link
          to="/teams"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-ow-grass text-ow-bg font-bold text-sm"
        >
          <ArrowBackIcon sx={{ fontSize: 18 }} />
          <span>Back to Teams</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/teams"
          className="inline-flex items-center space-x-1.5 text-sm font-semibold text-ow-lightMuted hover:text-ow-emerald dark:text-ow-stone dark:hover:text-ow-grass transition-colors"
        >
          <ArrowBackIcon sx={{ fontSize: 18 }} />
          <span>Back to Teams</span>
        </Link>

        {isTenantAdmin && (
          <button
            onClick={() => {
              setEditFormData({
                name: team.name,
                description: team.description || '',
              });
              setFormError('');
              setIsEditModalOpen(true);
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightCard dark:bg-ow-card hover:border-ow-grass/60 text-ow-lightText dark:text-ow-text text-xs font-bold transition-colors"
          >
            <EditIcon sx={{ fontSize: 16 }} />
            <span>Edit Team</span>
          </button>
        )}
      </div>

      {/* Team Header Banner */}
      <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-l-4 border-l-ow-grass p-6 md:p-8 shadow-owLightCard dark:shadow-owCard">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="h-14 w-14 rounded-2xl bg-ow-grass/20 border border-ow-grass/40 flex items-center justify-center text-ow-emerald dark:text-ow-grass font-bold text-2xl shadow-sm shrink-0">
              <GroupsIcon sx={{ fontSize: 32 }} />
            </div>
            <div>
              <span className="font-pixel text-[9px] uppercase tracking-wider text-ow-oak">
                TEAM ROSTER
              </span>
              <h1 className="text-2xl font-extrabold text-ow-lightText dark:text-ow-text tracking-tight">
                {team.name}
              </h1>
              <p className="text-sm text-ow-lightMuted dark:text-ow-text/75 mt-1 max-w-2xl">
                {team.description || 'No description provided for this team.'}
              </p>
              <div className="flex items-center space-x-4 mt-3 text-xs text-ow-lightMuted dark:text-ow-stone">
                <span>Created by <strong className="text-ow-lightText dark:text-ow-text">{team.createdByName}</strong></span>
                <span>&bull;</span>
                <span>Created on {new Date(team.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <div className="px-4 py-3 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25 text-center min-w-[100px]">
              <span className="block text-2xl font-extrabold text-ow-lightText dark:text-ow-text">
                {team.memberCount || members.length}
              </span>
              <span className="text-[11px] font-bold text-ow-lightMuted dark:text-ow-stone uppercase tracking-wider">
                Members
              </span>
            </div>
            <div className="px-4 py-3 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25 text-center min-w-[100px]">
              <span className="block text-2xl font-extrabold text-ow-emerald dark:text-ow-grass">
                {team.projectCount || 0}
              </span>
              <span className="text-[11px] font-bold text-ow-lightMuted dark:text-ow-stone uppercase tracking-wider">
                Projects
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Team Members Section with Pixel Character Avatars */}
      <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 p-6 shadow-owLightCard dark:shadow-owCard">
        <div className="flex items-center justify-between pb-5 border-b border-ow-lightBorder dark:border-ow-stone/25">
          <div>
            <h2 className="text-lg font-extrabold text-ow-lightText dark:text-ow-text tracking-tight">
              Team Members ({members.length})
            </h2>
            <p className="text-xs text-ow-lightMuted dark:text-ow-stone mt-0.5">
              People who have access to projects assigned to this team.
            </p>
          </div>

          {isTenantAdmin && (
            <button
              onClick={() => {
                setSelectedUserId('');
                setFormError('');
                setIsAddMemberModalOpen(true);
              }}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-ow-grass hover:bg-ow-emerald text-ow-bg border-b-2 border-ow-emerald font-bold text-xs shadow-xs transition-colors"
            >
              <PersonAddIcon sx={{ fontSize: 16 }} />
              <span>Add Member</span>
            </button>
          )}
        </div>

        {isMembersLoading ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : members.length === 0 ? (
          <div className="py-12 text-center text-ow-lightMuted dark:text-ow-stone text-sm">
            No members in this team yet.
          </div>
        ) : (
          <div className="divide-y divide-ow-lightBorder dark:divide-ow-stone/20">
            {members.map((member) => (
              <div
                key={member.id}
                className="py-4 flex items-center justify-between hover:bg-ow-lightElevated/60 dark:hover:bg-ow-elevated/40 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-center space-x-3.5">
                  <PixelAvatar name={member.userName} role={member.userRole} size="md" />
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-ow-lightText dark:text-ow-text">
                        {member.userName}
                      </span>
                      {member.userRole === 'TENANT_ADMIN' ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-ow-oak/20 text-ow-oak border border-ow-oak/35">
                          <AdminPanelSettingsIcon sx={{ fontSize: 12 }} />
                          <span>Tenant Admin</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-ow-lightElevated dark:bg-ow-elevated text-ow-lightMuted dark:text-ow-stone border border-ow-lightBorder dark:border-ow-stone/25">
                          <PersonIcon sx={{ fontSize: 12 }} />
                          <span>User</span>
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-ow-lightMuted dark:text-ow-stone">
                      {member.userEmail} &bull; Joined {new Date(member.joinedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {isTenantAdmin && (
                  <button
                    onClick={() => setRemoveMemberTarget(member)}
                    className="p-1.5 text-ow-lightMuted dark:text-ow-stone hover:text-rose-500 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    title="Remove member from team"
                  >
                    <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Team Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ow-bg/75 backdrop-blur-sm">
          <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl max-w-md w-full p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35">
            <div className="flex items-center justify-between pb-4 border-b border-ow-lightBorder dark:border-ow-stone/25">
              <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">Edit Team</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-ow-lightMuted dark:text-ow-stone hover:text-ow-lightText dark:hover:text-ow-text"
              >
                <CloseIcon sx={{ fontSize: 20 }} />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
                {formError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editFormData.name.trim()) {
                  setFormError('Team name is required');
                  return;
                }
                editTeamMutation.mutate(editFormData);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Team Name *
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass resize-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-ow-lightBorder dark:border-ow-stone/25">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editTeamMutation.isPending}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-ow-grass hover:bg-ow-emerald text-ow-bg disabled:opacity-50"
                >
                  {editTeamMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {isAddMemberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ow-bg/75 backdrop-blur-sm">
          <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl max-w-md w-full p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35">
            <div className="flex items-center justify-between pb-4 border-b border-ow-lightBorder dark:border-ow-stone/25">
              <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">Add Team Member</h3>
              <button
                onClick={() => setIsAddMemberModalOpen(false)}
                className="text-ow-lightMuted dark:text-ow-stone hover:text-ow-lightText dark:hover:text-ow-text"
              >
                <CloseIcon sx={{ fontSize: 20 }} />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
                {formError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!selectedUserId) {
                  setFormError('Please select a user to add');
                  return;
                }
                addMemberMutation.mutate(selectedUserId);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Select User *
                </label>
                {availableUsers.length === 0 ? (
                  <p className="text-sm text-ow-lightMuted dark:text-ow-stone py-3">
                    All active users in your organization are already in this team.
                  </p>
                ) : (
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  >
                    <option value="">-- Choose a user --</option>
                    {availableUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email}) - {u.role}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-ow-lightBorder dark:border-ow-stone/25">
                <button
                  type="button"
                  onClick={() => setIsAddMemberModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addMemberMutation.isPending || !selectedUserId}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-ow-grass hover:bg-ow-emerald text-ow-bg disabled:opacity-50"
                >
                  {addMemberMutation.isPending ? 'Adding...' : 'Add to Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove Member Confirmation */}
      {removeMemberTarget && (
        <ConfirmationModal
          isOpen={!!removeMemberTarget}
          title="Remove Team Member"
          message={`Are you sure you want to remove "${removeMemberTarget.userName}" from this team?`}
          confirmLabel="Remove"
          isDanger={true}
          isLoading={removeMemberMutation.isPending}
          onConfirm={() => removeMemberMutation.mutate(removeMemberTarget.userId)}
          onClose={() => setRemoveMemberTarget(null)}
        />
      )}
    </div>
  );
};

export default TeamDetails;
