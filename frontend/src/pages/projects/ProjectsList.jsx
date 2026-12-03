import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { projectApi } from '../../api/projectApi';
import { teamApi } from '../../api/teamApi';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import FolderIcon from '@mui/icons-material/Folder';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import GroupsIcon from '@mui/icons-material/Groups';
import CloseIcon from '@mui/icons-material/Close';

const getStatusBadge = (status) => {
  switch (status) {
    case 'ACTIVE':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-ow-grass/20 text-ow-emerald dark:text-ow-grass border border-ow-grass/35">
          Active
        </span>
      );
    case 'COMPLETED':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-ow-sky/15 text-ow-sky border border-ow-sky/35">
          Completed
        </span>
      );
    case 'ARCHIVED':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-ow-stone/20 text-ow-lightMuted dark:text-ow-stone border border-ow-stone/35">
          Archived
        </span>
      );
    default:
      return null;
  }
};

const getPriorityBadge = (priority) => {
  switch (priority) {
    case 'HIGH':
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
          High
        </span>
      );
    case 'MEDIUM':
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-ow-oak/20 text-ow-oak border border-ow-oak/35">
          Medium
        </span>
      );
    case 'LOW':
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-ow-stone/15 text-ow-lightMuted dark:text-ow-stone border border-ow-stone/30">
          Low
        </span>
      );
    default:
      return null;
  }
};

const ProjectsList = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isTenantAdmin = user?.role === 'TENANT_ADMIN';

  const [page, setPage] = useState(0);
  const [pageSize] = useState(9);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priority: 'MEDIUM',
    startDate: '',
    dueDate: '',
    teamId: '',
  });
  const [formError, setFormError] = useState('');

  const {
    data: projectsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['projects', page, pageSize, statusFilter, priorityFilter, debouncedSearch],
    queryFn: () =>
      projectApi.getProjects({
        page,
        size: pageSize,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        search: debouncedSearch || undefined,
      }),
  });

  const pageData = projectsData?.data?.data || projectsData?.data || {};
  const projects = pageData.content || [];
  const totalPages = pageData.totalPages || 0;
  const totalElements = pageData.totalElements || 0;

  const { data: teamsData } = useQuery({
    queryKey: ['teamsForProjectCreate'],
    queryFn: () => teamApi.getTeams({ size: 100 }),
    enabled: isTenantAdmin && isCreateModalOpen,
  });

  const teams = teamsData?.data?.data?.content || teamsData?.data?.content || [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setDebouncedSearch(searchTerm);
    setPage(0);
  };

  const createMutation = useMutation({
    mutationFn: (data) => projectApi.createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsCreateModalOpen(false);
      setFormData({
        name: '',
        description: '',
        priority: 'MEDIUM',
        startDate: '',
        dueDate: '',
        teamId: '',
      });
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to create project');
    },
  });

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Project name is required');
      return;
    }
    if (formData.startDate && formData.dueDate && formData.dueDate < formData.startDate) {
      setFormError('Due date cannot be earlier than start date');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      priority: formData.priority,
      startDate: formData.startDate || null,
      dueDate: formData.dueDate || null,
      teamId: formData.teamId ? Number(formData.teamId) : null,
    };

    createMutation.mutate(payload);
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="font-pixel text-[10px] uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
            WORKSPACES
          </span>
          <h1 className="text-2xl font-extrabold text-ow-lightText dark:text-ow-text tracking-tight mt-0.5">
            {isTenantAdmin ? 'Projects Management' : 'My Projects'}
          </h1>
          <p className="text-sm text-ow-lightMuted dark:text-ow-stone mt-1">
            {isTenantAdmin
              ? 'Oversee all organization projects, timelines, teams, and deliverables.'
              : 'Projects you are a member of or collaborate on.'}
          </p>
        </div>

        {isTenantAdmin && (
          <button
            onClick={() => {
              setFormData({
                name: '',
                description: '',
                priority: 'MEDIUM',
                startDate: '',
                dueDate: '',
                teamId: '',
              });
              setFormError('');
              setIsCreateModalOpen(true);
            }}
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-ow-grass hover:bg-ow-emerald text-ow-bg border-b-[3px] border-ow-emerald font-bold text-sm shadow-sm transition-colors"
          >
            <AddIcon sx={{ fontSize: 20 }} />
            <span>New Project</span>
          </button>
        )}
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-ow-lightCard dark:bg-ow-card p-4 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ow-lightMuted dark:text-ow-stone">
              <SearchIcon sx={{ fontSize: 20 }} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-10 pr-4 py-2 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text placeholder-ow-lightMuted dark:placeholder-ow-stone focus:outline-none focus:ring-2 focus:ring-ow-grass"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-ow-lightElevated hover:bg-ow-grass/20 dark:bg-ow-elevated dark:hover:bg-ow-grass/20 border border-ow-lightBorder dark:border-ow-stone/35 text-ow-lightText dark:text-ow-text text-sm font-semibold rounded-xl transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
          >
            <option value="">All Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>

          {(debouncedSearch || statusFilter || priorityFilter) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setDebouncedSearch('');
                setStatusFilter('');
                setPriorityFilter('');
                setPage(0);
              }}
              className="px-3 py-2 text-sm text-ow-lightMuted hover:text-ow-lightText dark:text-ow-stone dark:hover:text-ow-text"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-center">
          <p className="font-semibold">Failed to load projects</p>
          <p className="text-sm mt-1">{error?.response?.data?.message || error?.message}</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="py-16 text-center bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 p-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-ow-grass/15 border border-ow-grass/30 flex items-center justify-center text-ow-emerald dark:text-ow-grass mb-4">
            <FolderIcon sx={{ fontSize: 32 }} />
          </div>
          <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">
            {debouncedSearch || statusFilter || priorityFilter
              ? 'No matching projects found'
              : 'No projects yet'}
          </h3>
          <p className="text-sm text-ow-lightMuted dark:text-ow-stone mt-1 max-w-md mx-auto">
            {debouncedSearch || statusFilter || priorityFilter
              ? 'Try adjusting your search and filter criteria.'
              : isTenantAdmin
              ? 'Create your first project to start organizing tasks and tracking progress.'
              : 'You have not been added to any projects yet.'}
          </p>
          {isTenantAdmin && !debouncedSearch && !statusFilter && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-5 inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-ow-grass hover:bg-ow-emerald text-ow-bg font-bold text-sm transition-colors"
            >
              <AddIcon sx={{ fontSize: 18 }} />
              <span>Create First Project</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-b-[4px] p-6 flex flex-col justify-between hover:border-ow-grass/70 hover:-translate-y-0.5 transition-all group shadow-owLightCard dark:shadow-owCard"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(project.status)}
                      {getPriorityBadge(project.priority)}
                    </div>
                    {project.teamName && (
                      <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-ow-lightText dark:text-ow-text bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25 px-2 py-0.5 rounded-md">
                        <GroupsIcon sx={{ fontSize: 13 }} className="text-ow-oak" />
                        <span className="truncate max-w-[100px]">{project.teamName}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-extrabold text-ow-lightText dark:text-ow-text mt-4 tracking-tight group-hover:text-ow-emerald dark:group-hover:text-ow-grass transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-sm text-ow-lightMuted dark:text-ow-text/70 mt-1 line-clamp-2 min-h-[40px]">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-ow-lightBorder dark:border-ow-stone/25 space-y-3">
                  <div className="flex items-center justify-between text-xs text-ow-lightMuted dark:text-ow-stone font-semibold">
                    <span className="flex items-center space-x-1.5">
                      <TaskAltIcon sx={{ fontSize: 16 }} className="text-ow-emerald dark:text-ow-grass" />
                      <span>{project.taskCount || 0} tasks</span>
                    </span>
                    <span className="flex items-center space-x-1.5">
                      <PeopleAltIcon sx={{ fontSize: 16 }} className="text-ow-sky" />
                      <span>{project.memberCount || 0} members</span>
                    </span>
                  </div>

                  {project.dueDate && (
                    <div className="flex items-center space-x-1.5 text-xs text-ow-oak font-medium">
                      <CalendarMonthIcon sx={{ fontSize: 14 }} />
                      <span>Due: {new Date(project.dueDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </Link>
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

      {/* Create Project Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ow-bg/75 backdrop-blur-sm">
          <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl max-w-lg w-full p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-ow-lightBorder dark:border-ow-stone/25">
              <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">Create New Project</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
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
                  Project Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. NextGen Web Platform"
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
                  placeholder="High-level project scope and objectives"
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Assign Team (Optional)
                  </label>
                  <select
                    value={formData.teamId}
                    onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  >
                    <option value="">No Team Assigned</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-ow-lightBorder dark:border-ow-stone/25">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-ow-grass hover:bg-ow-emerald text-ow-bg disabled:opacity-50"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsList;
