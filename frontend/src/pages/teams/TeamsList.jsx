import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { teamApi } from '../../api/teamApi';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import SearchIcon from '@mui/icons-material/Search';
import GroupsIcon from '@mui/icons-material/Groups';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';

const TeamsList = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isTenantAdmin = user?.role === 'TENANT_ADMIN';

  const [page, setPage] = useState(0);
  const [pageSize] = useState(9);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Form state
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');

  // Fetch teams query
  const {
    data: teamsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['teams', page, pageSize, debouncedSearch],
    queryFn: () =>
      teamApi.getTeams({
        page,
        size: pageSize,
        search: debouncedSearch || undefined,
      }),
  });

  const pageData = teamsData?.data?.data || teamsData?.data || {};
  const teams = pageData.content || [];
  const totalPages = pageData.totalPages || 0;
  const totalElements = pageData.totalElements || 0;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setDebouncedSearch(searchTerm);
    setPage(0);
  };

  const createMutation = useMutation({
    mutationFn: (data) => teamApi.createTeam(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setIsAddModalOpen(false);
      setFormData({ name: '', description: '' });
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to create team');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => teamApi.deleteTeam(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to delete team');
      setDeleteTarget(null);
    },
  });

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Team name is required');
      return;
    }
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="font-pixel text-[10px] uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
            SQUADS &amp; GUILDS
          </span>
          <h1 className="text-2xl font-extrabold text-ow-lightText dark:text-ow-text tracking-tight mt-0.5">
            {isTenantAdmin ? 'Teams Management' : 'My Teams'}
          </h1>
          <p className="text-sm text-ow-lightMuted dark:text-ow-stone mt-1">
            {isTenantAdmin
              ? 'Organize users into functional teams, manage memberships and track projects.'
              : 'Teams you belong to within your organization.'}
          </p>
        </div>

        {isTenantAdmin && (
          <button
            onClick={() => {
              setFormData({ name: '', description: '' });
              setFormError('');
              setIsAddModalOpen(true);
            }}
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-ow-grass hover:bg-ow-emerald text-ow-bg border-b-[3px] border-ow-emerald font-bold text-sm shadow-sm transition"
          >
            <GroupAddIcon sx={{ fontSize: 20 }} />
            <span>Create Team</span>
          </button>
        )}
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-ow-lightCard dark:bg-ow-card p-4 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard">
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ow-lightMuted dark:text-ow-stone">
              <SearchIcon sx={{ fontSize: 20 }} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search teams by name..."
              className="w-full pl-10 pr-4 py-2 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-ow-lightElevated hover:bg-ow-grass/20 dark:bg-ow-elevated dark:hover:bg-ow-grass/20 border border-ow-lightBorder dark:border-ow-stone/35 text-ow-lightText dark:text-ow-text text-sm font-semibold rounded-xl transition-colors"
          >
            Search
          </button>
          {debouncedSearch && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setDebouncedSearch('');
                setPage(0);
              }}
              className="px-4 py-2 text-sm text-ow-lightMuted hover:text-ow-lightText dark:text-ow-stone dark:hover:text-ow-text"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-center">
          <p className="font-semibold">Failed to load teams</p>
          <p className="text-sm mt-1">{error?.response?.data?.message || error?.message}</p>
        </div>
      ) : teams.length === 0 ? (
        <div className="py-16 text-center bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 p-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-ow-grass/15 border border-ow-grass/30 flex items-center justify-center text-ow-emerald dark:text-ow-grass mb-4">
            <GroupsIcon sx={{ fontSize: 32 }} />
          </div>
          <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">
            {debouncedSearch ? 'No matching teams found' : 'No teams yet'}
          </h3>
          <p className="text-sm text-ow-lightMuted dark:text-ow-stone mt-1 max-w-md mx-auto">
            {debouncedSearch
              ? 'Try adjusting your search criteria.'
              : isTenantAdmin
              ? 'Get started by creating your first team to assign projects and members.'
              : 'You have not been assigned to any teams yet.'}
          </p>
          {isTenantAdmin && !debouncedSearch && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="mt-5 inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-ow-grass hover:bg-ow-emerald text-ow-bg font-bold text-sm transition-colors"
            >
              <GroupAddIcon sx={{ fontSize: 18 }} />
              <span>Create First Team</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {teams.map((team) => (
              <div
                key={team.id}
                className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] p-6 flex flex-col justify-between hover:border-ow-grass/60 transition-all relative group shadow-owLightCard dark:shadow-owCard"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-10 w-10 rounded-xl bg-ow-grass/15 border border-ow-grass/35 text-ow-emerald dark:text-ow-grass flex items-center justify-center font-bold">
                        <GroupsIcon sx={{ fontSize: 22 }} />
                      </div>
                      <span className="font-pixel text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-ow-lightElevated dark:bg-ow-elevated text-ow-oak border border-ow-oak/30">
                        TEAM
                      </span>
                    </div>
                    {isTenantAdmin && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setDeleteTarget(team);
                        }}
                        className="text-ow-lightMuted dark:text-ow-stone hover:text-rose-500 dark:hover:text-rose-400 p-1 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete team"
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 20 }} />
                      </button>
                    )}
                  </div>

                  <h3 className="text-lg font-extrabold text-ow-lightText dark:text-ow-text mt-4 tracking-tight">
                    {team.name}
                  </h3>
                  <p className="text-sm text-ow-lightMuted dark:text-ow-text/70 mt-1 line-clamp-2 min-h-[40px]">
                    {team.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-ow-lightBorder dark:border-ow-stone/25">
                  <div className="flex items-center justify-between text-xs text-ow-lightMuted dark:text-ow-stone mb-4">
                    <span className="flex items-center space-x-1.5 font-semibold">
                      <PeopleAltIcon sx={{ fontSize: 16 }} className="text-ow-emerald dark:text-ow-grass" />
                      <span>{team.memberCount || 0} members</span>
                    </span>
                    <span className="flex items-center space-x-1.5 font-semibold">
                      <AssignmentIcon sx={{ fontSize: 16 }} className="text-ow-sky" />
                      <span>{team.projectCount || 0} projects</span>
                    </span>
                  </div>

                  <Link
                    to={`/teams/${team.id}`}
                    className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-ow-lightElevated hover:bg-ow-grass/20 dark:bg-ow-elevated dark:hover:bg-ow-grass/20 border border-ow-lightBorder dark:border-ow-stone/25 text-ow-lightText dark:text-ow-text text-sm font-semibold transition-colors"
                  >
                    <span>View Team</span>
                    <ArrowForwardIcon sx={{ fontSize: 16 }} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              totalElements={totalElements}
              pageSize={pageSize}
            />
          )}
        </div>
      )}

      {/* Create Team Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ow-bg/75 backdrop-blur-sm">
          <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl max-w-md w-full p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35">
            <div className="flex items-center justify-between pb-4 border-b border-ow-lightBorder dark:border-ow-stone/25">
              <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">Create New Team</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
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

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Team Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Frontend Engineering"
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What is this team responsible for?"
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass resize-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-ow-lightBorder dark:border-ow-stone/25">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-ow-grass hover:bg-ow-emerald text-ow-bg disabled:opacity-50"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <ConfirmationModal
          isOpen={!!deleteTarget}
          title="Delete Team"
          message={`Are you sure you want to delete the team "${deleteTarget.name}"? This action cannot be undone.`}
          confirmLabel="Delete"
          isDanger={true}
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default TeamsList;
