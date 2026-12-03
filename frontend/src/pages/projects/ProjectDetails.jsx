import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectApi } from '../../api/projectApi';
import { taskApi } from '../../api/taskApi';
import { userApi } from '../../api/userApi';
import { teamApi } from '../../api/teamApi';
import { useAuth } from '../../context/AuthContext';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PixelAvatar from '../../components/common/PixelAvatar';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FolderIcon from '@mui/icons-material/Folder';
import GroupsIcon from '@mui/icons-material/Groups';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AddTaskIcon from '@mui/icons-material/AddTask';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import ArchiveIcon from '@mui/icons-material/Archive';
import CloseIcon from '@mui/icons-material/Close';
import AssignmentIcon from '@mui/icons-material/Assignment';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckIcon from '@mui/icons-material/Check';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';

const getStatusBadge = (status) => {
  switch (status) {
    case 'ACTIVE':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-ow-grass/20 text-ow-emerald dark:text-ow-grass border border-ow-grass/35">
          Active
        </span>
      );
    case 'COMPLETED':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-ow-sky/15 text-ow-sky border border-ow-sky/35">
          Completed
        </span>
      );
    case 'ARCHIVED':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-ow-stone/20 text-ow-lightMuted dark:text-ow-stone border border-ow-stone/35">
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

const ProjectDetails = () => {
  const { projectId } = useParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isTenantAdmin = user?.role === 'TENANT_ADMIN';

  const [activeTab, setActiveTab] = useState('tasks');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const [removeMemberTarget, setRemoveMemberTarget] = useState(null);

  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    priority: 'MEDIUM',
    startDate: '',
    dueDate: '',
    teamId: '',
  });

  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    dueDate: '',
    assignedToUserId: '',
  });

  const [memberFormData, setMemberFormData] = useState({
    userId: '',
    role: 'MEMBER',
  });

  const [formError, setFormError] = useState('');

  const {
    data: projectResponse,
    isLoading: isProjectLoading,
    error: projectError,
  } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectApi.getProjectById(projectId),
  });

  const project = projectResponse?.data?.data || projectResponse?.data;

  const {
    data: membersResponse,
    isLoading: isMembersLoading,
  } = useQuery({
    queryKey: ['projectMembers', projectId],
    queryFn: () => projectApi.getProjectMembers(projectId),
  });

  const members = membersResponse?.data?.data || membersResponse?.data || [];

  const currentMember = members.find((m) => m.userId === user?.id);
  const isProjectManager = isTenantAdmin || currentMember?.role === 'MANAGER';
  const isArchived = project?.status === 'ARCHIVED';

  const {
    data: tasksResponse,
    isLoading: isTasksLoading,
  } = useQuery({
    queryKey: ['projectTasks', projectId],
    queryFn: () => taskApi.getProjectTasks(projectId, { size: 100 }),
  });

  const tasksData = tasksResponse?.data?.data || tasksResponse?.data || {};
  const tasks = tasksData.content || [];

  const {
    data: metricsResponse,
    isLoading: isMetricsLoading,
  } = useQuery({
    queryKey: ['projectDashboard', projectId],
    queryFn: () => projectApi.getProjectDashboard(projectId),
    enabled: activeTab === 'metrics',
  });

  const metrics = metricsResponse?.data?.data || metricsResponse?.data || {};

  const { data: teamsData } = useQuery({
    queryKey: ['teamsForProjectEdit'],
    queryFn: () => teamApi.getTeams({ size: 100 }),
    enabled: isProjectManager && isEditModalOpen,
  });
  const teams = teamsData?.data?.data?.content || teamsData?.data?.content || [];

  const { data: tenantUsersResponse } = useQuery({
    queryKey: ['tenantUsersForProject', projectId],
    queryFn: () => userApi.getTenantUsers({ size: 100, status: 'ACTIVE' }),
    enabled: isProjectManager && isAddMemberModalOpen,
  });
  const availableUsers = (tenantUsersResponse?.data?.content || []).filter(
    (u) => !members.some((m) => m.userId === u.id)
  );

  const editProjectMutation = useMutation({
    mutationFn: (data) => projectApi.updateProject(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsEditModalOpen(false);
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to update project');
    },
  });

  const statusMutation = useMutation({
    mutationFn: (status) => projectApi.updateProjectStatus(projectId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projectDashboard', projectId] });
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to update status');
    },
  });

  const archiveProjectMutation = useMutation({
    mutationFn: () => projectApi.archiveProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsArchiveModalOpen(false);
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to archive project');
      setIsArchiveModalOpen(false);
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (data) => taskApi.createTask(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectTasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projectDashboard', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setIsCreateTaskModalOpen(false);
      setTaskFormData({
        title: '',
        description: '',
        priority: 'MEDIUM',
        dueDate: '',
        assignedToUserId: '',
      });
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to create task');
    },
  });

  const updateTaskStatusMutation = useMutation({
    mutationFn: ({ taskId, status }) => taskApi.updateTaskStatus(taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectTasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projectDashboard', projectId] });
      queryClient.invalidateQueries({ queryKey: ['myTasks'] });
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to update task status');
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId) => taskApi.deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectTasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projectDashboard', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setDeleteTaskTarget(null);
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to delete task');
      setDeleteTaskTarget(null);
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (data) => projectApi.addProjectMember(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectMembers', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setIsAddMemberModalOpen(false);
      setMemberFormData({ userId: '', role: 'MEMBER' });
      setFormError('');
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || 'Failed to add member');
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId) => projectApi.removeProjectMember(projectId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectMembers', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setRemoveMemberTarget(null);
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to remove member');
      setRemoveMemberTarget(null);
    },
  });

  if (isProjectLoading) {
    return (
      <div className="py-24 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (projectError || !project) {
    return (
      <div className="p-8 text-center bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30">
        <h2 className="text-xl font-bold text-ow-lightText dark:text-ow-text mb-2">Project Not Found</h2>
        <p className="text-sm text-ow-lightMuted dark:text-ow-stone mb-6">
          {projectError?.response?.data?.message || 'The requested project does not exist or you do not have permission to view it.'}
        </p>
        <Link
          to="/projects"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-ow-grass text-ow-bg font-bold text-sm"
        >
          <ArrowBackIcon sx={{ fontSize: 18 }} />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  const todoTasks = tasks.filter((t) => t.status === 'TODO');
  const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS');
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED');

  return (
    <div className="space-y-6">
      {/* Top Navigation & Status controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/projects"
          className="inline-flex items-center space-x-1.5 text-sm font-semibold text-ow-lightMuted hover:text-ow-emerald dark:text-ow-stone dark:hover:text-ow-grass transition-colors"
        >
          <ArrowBackIcon sx={{ fontSize: 18 }} />
          <span>Back to Projects</span>
        </Link>

        {isProjectManager && !isArchived && (
          <div className="flex flex-wrap items-center gap-2.5">
            {project.status === 'ACTIVE' ? (
              <button
                onClick={() => statusMutation.mutate('COMPLETED')}
                disabled={statusMutation.isPending}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-ow-grass/20 hover:bg-ow-grass/30 border border-ow-grass/40 text-ow-emerald dark:text-ow-grass text-xs font-bold transition-colors"
              >
                <CheckIcon sx={{ fontSize: 16 }} />
                <span>Mark Completed</span>
              </button>
            ) : (
              <button
                onClick={() => statusMutation.mutate('ACTIVE')}
                disabled={statusMutation.isPending}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-ow-sky/15 hover:bg-ow-sky/25 border border-ow-sky/40 text-ow-sky text-xs font-bold transition-colors"
              >
                <PlayArrowIcon sx={{ fontSize: 16 }} />
                <span>Re-activate</span>
              </button>
            )}

            <button
              onClick={() => {
                setEditFormData({
                  name: project.name,
                  description: project.description || '',
                  priority: project.priority,
                  startDate: project.startDate || '',
                  dueDate: project.dueDate || '',
                  teamId: project.teamId ? String(project.teamId) : '',
                });
                setFormError('');
                setIsEditModalOpen(true);
              }}
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightCard dark:bg-ow-card hover:border-ow-grass/60 text-ow-lightText dark:text-ow-text text-xs font-bold transition-colors"
            >
              <EditIcon sx={{ fontSize: 15 }} />
              <span>Edit</span>
            </button>

            {isTenantAdmin && (
              <button
                onClick={() => setIsArchiveModalOpen(true)}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors"
              >
                <ArchiveIcon sx={{ fontSize: 15 }} />
                <span>Archive</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Project Banner Header */}
      <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-l-4 border-l-ow-oak p-6 md:p-8 shadow-owLightCard dark:shadow-owCard">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="h-14 w-14 rounded-2xl bg-ow-grass/20 border border-ow-grass/40 flex items-center justify-center text-ow-emerald dark:text-ow-grass font-bold text-2xl shadow-sm shrink-0">
              <FolderIcon sx={{ fontSize: 32 }} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h1 className="text-2xl font-extrabold text-ow-lightText dark:text-ow-text tracking-tight">
                  {project.name}
                </h1>
                {getStatusBadge(project.status)}
                {getPriorityBadge(project.priority)}
                {project.teamName && (
                  <span className="inline-flex items-center space-x-1 text-xs font-semibold text-ow-lightText dark:text-ow-text bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25 px-2.5 py-0.5 rounded-lg">
                    <GroupsIcon sx={{ fontSize: 14 }} className="text-ow-oak" />
                    <span>{project.teamName}</span>
                  </span>
                )}
              </div>
              <p className="text-sm text-ow-lightMuted dark:text-ow-text/75 max-w-3xl mt-1">
                {project.description || 'No detailed project description provided.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-ow-lightMuted dark:text-ow-stone">
                {project.startDate && (
                  <span>Starts: <strong className="text-ow-lightText dark:text-ow-text">{new Date(project.startDate).toLocaleDateString()}</strong></span>
                )}
                {project.dueDate && (
                  <span>Due: <strong className="text-ow-oak">{new Date(project.dueDate).toLocaleDateString()}</strong></span>
                )}
                <span>Created by <strong className="text-ow-lightText dark:text-ow-text">{project.createdByName}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Header Stats */}
          <div className="flex items-center space-x-3 shrink-0">
            <div className="px-4 py-3 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25 text-center min-w-[90px]">
              <span className="block text-2xl font-extrabold text-ow-lightText dark:text-ow-text">
                {project.taskCount || tasks.length}
              </span>
              <span className="text-[10px] font-bold text-ow-lightMuted dark:text-ow-stone uppercase tracking-wider">
                Tasks
              </span>
            </div>
            <div className="px-4 py-3 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/25 text-center min-w-[90px]">
              <span className="block text-2xl font-extrabold text-ow-emerald dark:text-ow-grass">
                {project.memberCount || members.length}
              </span>
              <span className="text-[10px] font-bold text-ow-lightMuted dark:text-ow-stone uppercase tracking-wider">
                Members
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 mt-8 pt-4 border-t border-ow-lightBorder dark:border-ow-stone/25">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'tasks'
                ? 'bg-ow-grass text-ow-bg border-b-2 border-ow-emerald shadow-xs'
                : 'text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated'
            }`}
          >
            Tasks Board ({tasks.length})
          </button>
          <button
            onClick={() => setActiveTab('metrics')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'metrics'
                ? 'bg-ow-grass text-ow-bg border-b-2 border-ow-emerald shadow-xs'
                : 'text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated'
            }`}
          >
            Dashboard &amp; Metrics
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'members'
                ? 'bg-ow-grass text-ow-bg border-b-2 border-ow-emerald shadow-xs'
                : 'text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated'
            }`}
          >
            Members ({members.length})
          </button>
        </div>
      </div>

      {/* ─────────────────── TAB 1: MODERN OVERWORLD 3-COLUMN KANBAN BOARD ─────────────────── */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-extrabold text-ow-lightText dark:text-ow-text tracking-tight">
                Task Workflow Board
              </h2>
              <span className="font-pixel text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-ow-lightElevated dark:bg-ow-elevated text-ow-emerald dark:text-ow-grass border border-ow-grass/30">
                3-STAGE
              </span>
            </div>

            {!isArchived && (
              <button
                onClick={() => {
                  setTaskFormData({
                    title: '',
                    description: '',
                    priority: 'MEDIUM',
                    dueDate: '',
                    assignedToUserId: '',
                  });
                  setFormError('');
                  setIsCreateTaskModalOpen(true);
                }}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-ow-grass hover:bg-ow-emerald text-ow-bg border-b-2 border-ow-emerald text-xs font-bold shadow-xs transition-colors"
              >
                <AddTaskIcon sx={{ fontSize: 16 }} />
                <span>Create Task</span>
              </button>
            )}
          </div>

          {isTasksLoading ? (
            <div className="py-16 flex justify-center">
              <LoadingSpinner size="md" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
              {/* Column 1: TO DO */}
              <div className="bg-ow-lightElevated/90 dark:bg-ow-sidebar rounded-2xl p-4 border border-ow-lightBorder dark:border-ow-stone/30">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-ow-lightBorder dark:border-ow-stone/25">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-ow-stone" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-ow-lightText dark:text-ow-text">
                      To Do
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 text-ow-lightText dark:text-ow-text">
                    {todoTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {todoTasks.length === 0 ? (
                    <div className="py-8 text-center text-xs text-ow-lightMuted dark:text-ow-stone">No tasks to do</div>
                  ) : (
                    todoTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isArchived={isArchived}
                        onUpdateStatus={(status) =>
                          updateTaskStatusMutation.mutate({ taskId: task.id, status })
                        }
                        onDelete={() => setDeleteTaskTarget(task)}
                        canDelete={isTenantAdmin || task.createdByName === user?.name}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Column 2: IN PROGRESS */}
              <div className="bg-ow-lightElevated/90 dark:bg-ow-sidebar rounded-2xl p-4 border border-ow-sky/35">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-ow-sky/25">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-ow-sky" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-ow-lightText dark:text-ow-sky">
                      In Progress
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-ow-lightCard dark:bg-ow-card border border-ow-sky/35 text-ow-sky">
                    {inProgressTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {inProgressTasks.length === 0 ? (
                    <div className="py-8 text-center text-xs text-ow-lightMuted dark:text-ow-stone">No tasks in progress</div>
                  ) : (
                    inProgressTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isArchived={isArchived}
                        onUpdateStatus={(status) =>
                          updateTaskStatusMutation.mutate({ taskId: task.id, status })
                        }
                        onDelete={() => setDeleteTaskTarget(task)}
                        canDelete={isTenantAdmin || task.createdByName === user?.name}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Column 3: COMPLETED */}
              <div className="bg-ow-lightElevated/90 dark:bg-ow-sidebar rounded-2xl p-4 border border-ow-grass/35">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-ow-grass/25">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-ow-grass" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
                      Completed
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-ow-lightCard dark:bg-ow-card border border-ow-grass/35 text-ow-emerald dark:text-ow-grass">
                    {completedTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {completedTasks.length === 0 ? (
                    <div className="py-8 text-center text-xs text-ow-lightMuted dark:text-ow-stone">No completed tasks</div>
                  ) : (
                    completedTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isArchived={isArchived}
                        onUpdateStatus={(status) =>
                          updateTaskStatusMutation.mutate({ taskId: task.id, status })
                        }
                        onDelete={() => setDeleteTaskTarget(task)}
                        canDelete={isTenantAdmin || task.createdByName === user?.name}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────── TAB 2: METRICS DASHBOARD ─────────────────── */}
      {activeTab === 'metrics' && (
        <div className="space-y-6">
          {isMetricsLoading ? (
            <div className="py-16 flex justify-center">
              <LoadingSpinner size="md" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="bg-ow-lightCard dark:bg-ow-card p-6 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-ow-lightMuted dark:text-ow-stone">
                      Total Tasks
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-ow-lightElevated dark:bg-ow-elevated flex items-center justify-center text-ow-lightText dark:text-ow-text">
                      <AssignmentIcon sx={{ fontSize: 20 }} />
                    </div>
                  </div>
                  <span className="block text-3xl font-extrabold text-ow-lightText dark:text-ow-text mt-3">
                    {metrics.totalTasks ?? 0}
                  </span>
                </div>

                <div className="bg-ow-lightCard dark:bg-ow-card p-6 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-ow-sky">
                      In Progress
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-ow-sky/15 flex items-center justify-center text-ow-sky">
                      <ScheduleIcon sx={{ fontSize: 20 }} />
                    </div>
                  </div>
                  <span className="block text-3xl font-extrabold text-ow-sky mt-3">
                    {metrics.inProgressTasks ?? 0}
                  </span>
                </div>

                <div className="bg-ow-lightCard dark:bg-ow-card p-6 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-ow-emerald dark:text-ow-grass">
                      Completed Tasks
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-ow-grass/15 flex items-center justify-center text-ow-emerald dark:text-ow-grass">
                      <CheckCircleOutlineIcon sx={{ fontSize: 20 }} />
                    </div>
                  </div>
                  <span className="block text-3xl font-extrabold text-ow-emerald dark:text-ow-grass mt-3">
                    {metrics.completedTasks ?? 0}
                  </span>
                </div>

                <div className="bg-ow-lightCard dark:bg-ow-card p-6 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-ow-oak">
                      Pending To Do
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-ow-oak/15 flex items-center justify-center text-ow-oak">
                      <ScheduleIcon sx={{ fontSize: 20 }} />
                    </div>
                  </div>
                  <span className="block text-3xl font-extrabold text-ow-oak mt-3">
                    {metrics.todoTasks ?? 0}
                  </span>
                </div>

                <div className="bg-ow-lightCard dark:bg-ow-card p-6 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      High Priority
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center text-rose-600 dark:text-rose-400">
                      <PriorityHighIcon sx={{ fontSize: 20 }} />
                    </div>
                  </div>
                  <span className="block text-3xl font-extrabold text-rose-600 dark:text-rose-400 mt-3">
                    {metrics.highPriorityTasks ?? 0}
                  </span>
                </div>

                <div className="bg-ow-lightCard dark:bg-ow-card p-6 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] shadow-owLightCard dark:shadow-owCard">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Overdue Tasks
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center text-rose-600 dark:text-rose-400">
                      <WarningAmberIcon sx={{ fontSize: 20 }} />
                    </div>
                  </div>
                  <span className={`block text-3xl font-extrabold mt-3 ${
                    (metrics.overdueTasks ?? 0) > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-ow-lightText dark:text-ow-text'
                  }`}>
                    {metrics.overdueTasks ?? 0}
                  </span>
                </div>
              </div>

              <div className="bg-ow-lightCard dark:bg-ow-card p-6 rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 shadow-owLightCard dark:shadow-owCard">
                <h3 className="text-base font-bold text-ow-lightText dark:text-ow-text mb-2">
                  Project Completion Progress
                </h3>
                {(() => {
                  const total = metrics.totalTasks || 0;
                  const completed = metrics.completedTasks || 0;
                  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
                  return (
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-ow-lightMuted dark:text-ow-stone mb-1.5">
                        <span>{percent}% Completed</span>
                        <span>{completed} of {total} tasks</span>
                      </div>
                      <div className="w-full h-3 bg-ow-lightElevated dark:bg-ow-elevated rounded-full overflow-hidden border border-ow-lightBorder dark:border-ow-stone/25">
                        <div
                          className="h-full bg-gradient-to-r from-ow-emerald to-ow-grass rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            </>
          )}
        </div>
      )}

      {/* ─────────────────── TAB 3: PROJECT MEMBERS WITH PIXEL AVATARS ─────────────────── */}
      {activeTab === 'members' && (
        <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 p-6 shadow-owLightCard dark:shadow-owCard">
          <div className="flex items-center justify-between pb-5 border-b border-ow-lightBorder dark:border-ow-stone/25">
            <div>
              <h2 className="text-lg font-extrabold text-ow-lightText dark:text-ow-text tracking-tight">
                Project Collaborators ({members.length})
              </h2>
              <p className="text-xs text-ow-lightMuted dark:text-ow-stone mt-0.5">
                Team members assigned to manage or execute tasks in this project.
              </p>
            </div>

            {isProjectManager && !isArchived && (
              <button
                onClick={() => {
                  setMemberFormData({ userId: '', role: 'MEMBER' });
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
              No members assigned to this project yet.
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
                        {member.projectRole === 'MANAGER' ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-ow-grass/20 text-ow-emerald dark:text-ow-grass border border-ow-grass/35">
                            <SecurityIcon sx={{ fontSize: 12 }} />
                            <span>Project Manager</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-ow-lightElevated dark:bg-ow-elevated text-ow-lightMuted dark:text-ow-stone border border-ow-lightBorder dark:border-ow-stone/25">
                            <PersonIcon sx={{ fontSize: 12 }} />
                            <span>Member</span>
                          </span>
                        )}
                        {member.userRole === 'TENANT_ADMIN' && (
                          <span className="text-[10px] text-ow-oak font-mono font-semibold">
                            (Tenant Admin)
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-ow-lightMuted dark:text-ow-stone">
                        {member.userEmail} &bull; Added {new Date(member.addedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {isProjectManager && !isArchived && member.userId !== user?.id && (
                    <button
                      onClick={() => setRemoveMemberTarget(member)}
                      className="p-1.5 text-ow-lightMuted dark:text-ow-stone hover:text-rose-500 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                      title="Remove member from project"
                    >
                      <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────── MODALS ─────────────────── */}

      {/* Create Task Modal */}
      {isCreateTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ow-bg/75 backdrop-blur-sm">
          <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl max-w-lg w-full p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-ow-lightBorder dark:border-ow-stone/25">
              <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">Create New Task</h3>
              <button
                onClick={() => setIsCreateTaskModalOpen(false)}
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
                if (!taskFormData.title.trim()) {
                  setFormError('Task title is required');
                  return;
                }
                const payload = {
                  title: taskFormData.title.trim(),
                  description: taskFormData.description.trim() || null,
                  priority: taskFormData.priority,
                  dueDate: taskFormData.dueDate || null,
                  assignedToUserId: taskFormData.assignedToUserId
                    ? Number(taskFormData.assignedToUserId)
                    : null,
                };
                createTaskMutation.mutate(payload);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={taskFormData.title}
                  onChange={(e) => setTaskFormData({ ...taskFormData, title: e.target.value })}
                  placeholder="e.g. Implement user dashboard charts"
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={taskFormData.description}
                  onChange={(e) =>
                    setTaskFormData({ ...taskFormData, description: e.target.value })
                  }
                  placeholder="Task details and acceptance criteria"
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Priority
                  </label>
                  <select
                    value={taskFormData.priority}
                    onChange={(e) =>
                      setTaskFormData({ ...taskFormData, priority: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={taskFormData.dueDate}
                    onChange={(e) =>
                      setTaskFormData({ ...taskFormData, dueDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Assign To (Project Members)
                </label>
                <select
                  value={taskFormData.assignedToUserId}
                  onChange={(e) =>
                    setTaskFormData({ ...taskFormData, assignedToUserId: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.userName} ({m.userEmail})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-ow-lightBorder dark:border-ow-stone/25">
                <button
                  type="button"
                  onClick={() => setIsCreateTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-ow-lightMuted dark:text-ow-stone hover:bg-ow-lightElevated dark:hover:bg-ow-elevated"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createTaskMutation.isPending}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-ow-grass hover:bg-ow-emerald text-ow-bg disabled:opacity-50"
                >
                  {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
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
              <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">Add Project Member</h3>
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
                if (!memberFormData.userId) {
                  setFormError('Please select a user');
                  return;
                }
                addMemberMutation.mutate({
                  userId: Number(memberFormData.userId),
                  role: memberFormData.role,
                });
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Select User *
                </label>
                {availableUsers.length === 0 ? (
                  <p className="text-sm text-ow-lightMuted dark:text-ow-stone py-3">
                    All users in your organization are already added to this project.
                  </p>
                ) : (
                  <select
                    value={memberFormData.userId}
                    onChange={(e) =>
                      setMemberFormData({ ...memberFormData, userId: e.target.value })
                    }
                    required
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  >
                    <option value="">-- Select user --</option>
                    {availableUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Project Role *
                </label>
                <select
                  value={memberFormData.role}
                  onChange={(e) =>
                    setMemberFormData({ ...memberFormData, role: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                >
                  <option value="MEMBER">Member (Task Collaborator)</option>
                  <option value="MANAGER">Manager (Full Project Access)</option>
                </select>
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
                  disabled={addMemberMutation.isPending || !memberFormData.userId}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-ow-grass hover:bg-ow-emerald text-ow-bg disabled:opacity-50"
                >
                  {addMemberMutation.isPending ? 'Adding...' : 'Add to Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ow-bg/75 backdrop-blur-sm">
          <div className="bg-ow-lightCard dark:bg-ow-card rounded-2xl max-w-lg w-full p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-ow-lightBorder dark:border-ow-stone/25">
              <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">Edit Project</h3>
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
                  setFormError('Project name is required');
                  return;
                }
                const payload = {
                  name: editFormData.name.trim(),
                  description: editFormData.description.trim() || null,
                  priority: editFormData.priority,
                  startDate: editFormData.startDate || null,
                  dueDate: editFormData.dueDate || null,
                  teamId: editFormData.teamId ? Number(editFormData.teamId) : null,
                };
                editProjectMutation.mutate(payload);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                  Project Name *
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
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Priority
                  </label>
                  <select
                    value={editFormData.priority}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, priority: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Assign Team
                  </label>
                  <select
                    value={editFormData.teamId}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, teamId: e.target.value })
                    }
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
                    value={editFormData.startDate}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, startDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ow-lightText dark:text-ow-text uppercase tracking-wider mb-1.5">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={editFormData.dueDate}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, dueDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
                  />
                </div>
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
                  disabled={editProjectMutation.isPending}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-ow-grass hover:bg-ow-emerald text-ow-bg disabled:opacity-50"
                >
                  {editProjectMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modals */}
      {isArchiveModalOpen && (
        <ConfirmationModal
          isOpen={isArchiveModalOpen}
          title="Archive Project"
          message={`Are you sure you want to archive "${project.name}"? Tasks and members will become read-only.`}
          confirmLabel="Archive"
          isDanger={true}
          isLoading={archiveProjectMutation.isPending}
          onConfirm={() => archiveProjectMutation.mutate()}
          onClose={() => setIsArchiveModalOpen(false)}
        />
      )}

      {deleteTaskTarget && (
        <ConfirmationModal
          isOpen={!!deleteTaskTarget}
          title="Delete Task"
          message={`Are you sure you want to delete the task "${deleteTaskTarget.title}"?`}
          confirmLabel="Delete"
          isDanger={true}
          isLoading={deleteTaskMutation.isPending}
          onConfirm={() => deleteTaskMutation.mutate(deleteTaskTarget.id)}
          onClose={() => setDeleteTaskTarget(null)}
        />
      )}

      {removeMemberTarget && (
        <ConfirmationModal
          isOpen={!!removeMemberTarget}
          title="Remove Project Member"
          message={`Are you sure you want to remove "${removeMemberTarget.userName}" from this project?`}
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

// ─── Subcomponent: Overworld Kanban TaskCard ──────────────────────────────────

const TaskCard = ({ task, isArchived, onUpdateStatus, onDelete, canDelete }) => {
  const isOverdue =
    task.dueDate &&
    task.status !== 'COMPLETED' &&
    new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

  return (
    <div className="bg-ow-lightCard dark:bg-ow-card rounded-xl p-4 border border-ow-lightBorder dark:border-ow-stone/30 border-b-[3px] hover:border-ow-grass/60 transition-all shadow-owLightCard dark:shadow-owCard">
      <div className="flex items-start justify-between gap-2">
        {getPriorityBadge(task.priority)}
        {canDelete && !isArchived && (
          <button
            onClick={onDelete}
            className="text-ow-lightMuted dark:text-ow-stone hover:text-rose-500 p-0.5 rounded transition-colors"
            title="Delete task"
          >
            <DeleteOutlineIcon sx={{ fontSize: 16 }} />
          </button>
        )}
      </div>

      <h4 className="text-sm font-extrabold text-ow-lightText dark:text-ow-text mt-2 leading-snug">
        {task.title}
      </h4>

      {task.description && (
        <p className="text-xs text-ow-lightMuted dark:text-ow-text/70 mt-1 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="mt-3 pt-2.5 border-t border-ow-lightBorder dark:border-ow-stone/20 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2">
          <PixelAvatar name={task.assignedToUserName || 'Unassigned'} size="xs" />
          <span className="text-[11px] text-ow-lightText dark:text-ow-text font-semibold truncate max-w-[95px]">
            {task.assignedToUserName || 'Unassigned'}
          </span>
        </div>

        {task.dueDate && (
          <span
            className={`text-[10px] font-bold flex items-center space-x-1 ${
              isOverdue
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-ow-oak'
            }`}
          >
            <CalendarMonthIcon sx={{ fontSize: 12 }} />
            <span>{new Date(task.dueDate).toLocaleDateString()}</span>
          </span>
        )}
      </div>

      {/* Quick Move Buttons */}
      {!isArchived && (
        <div className="mt-3 pt-2 border-t border-ow-lightBorder dark:border-ow-stone/20 flex items-center justify-between text-[11px]">
          {task.status !== 'TODO' && (
            <button
              onClick={() => onUpdateStatus('TODO')}
              className="text-ow-lightMuted hover:text-ow-lightText dark:text-ow-stone dark:hover:text-ow-text font-semibold transition-colors"
            >
              &larr; To Do
            </button>
          )}
          {task.status === 'TODO' && (
            <button
              onClick={() => onUpdateStatus('IN_PROGRESS')}
              className="text-ow-sky hover:underline font-bold transition-colors ml-auto"
            >
              Start &rarr;
            </button>
          )}
          {task.status === 'IN_PROGRESS' && (
            <button
              onClick={() => onUpdateStatus('COMPLETED')}
              className="text-ow-emerald dark:text-ow-grass hover:underline font-bold transition-colors ml-auto"
            >
              Complete &#10003;
            </button>
          )}
          {task.status === 'COMPLETED' && (
            <button
              onClick={() => onUpdateStatus('IN_PROGRESS')}
              className="text-ow-lightMuted hover:text-ow-sky dark:text-ow-stone font-semibold transition-colors ml-auto"
            >
              Reopen
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;
