import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { taskApi } from '../../api/taskApi';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import SearchIcon from '@mui/icons-material/Search';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import FolderIcon from '@mui/icons-material/Folder';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckIcon from '@mui/icons-material/Check';
import ReplayIcon from '@mui/icons-material/Replay';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const getStatusBadge = (status) => {
  switch (status) {
    case 'TODO':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-ow-stone/20 text-ow-lightMuted dark:text-ow-stone border border-ow-stone/35">
          To Do
        </span>
      );
    case 'IN_PROGRESS':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-ow-sky/15 text-ow-sky border border-ow-sky/35">
          In Progress
        </span>
      );
    case 'COMPLETED':
      return (
        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-ow-grass/20 text-ow-emerald dark:text-ow-grass border border-ow-grass/40">
          Completed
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

const MyTasks = () => {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const {
    data: tasksData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['myTasks', page, pageSize, statusFilter, debouncedSearch],
    queryFn: () =>
      taskApi.getMyTasks({
        page,
        size: pageSize,
        status: statusFilter || undefined,
        search: debouncedSearch || undefined,
      }),
  });

  const pageData = tasksData?.data?.data || tasksData?.data || {};
  const tasks = pageData.content || [];
  const totalPages = pageData.totalPages || 0;
  const totalElements = pageData.totalElements || 0;

  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }) => taskApi.updateTaskStatus(taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myTasks'] });
      queryClient.invalidateQueries({ queryKey: ['projectTasks'] });
      queryClient.invalidateQueries({ queryKey: ['projectDashboard'] });
    },
    onError: (err) => {
      alert(err.response?.data?.message || 'Failed to update status');
    },
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setDebouncedSearch(searchTerm);
    setPage(0);
  };

  return (
    <div className="space-y-6">
      {/* Quest Book Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-ow-lightBorder dark:border-ow-stone/30 border-l-[6px] border-l-ow-oak shadow-owLightCard dark:shadow-owCard">
        <div className="flex items-start gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-ow-oak/20 border border-ow-oak/40 text-ow-oak flex items-center justify-center shrink-0">
            <MenuBookIcon sx={{ fontSize: 24 }} />
          </div>
          <div>
            <span className="font-pixel text-[10px] uppercase tracking-wider text-ow-oak">
              QUEST LOG
            </span>
            <h1 className="text-2xl font-extrabold text-ow-lightText dark:text-ow-text tracking-tight">
              My Assigned Tasks
            </h1>
            <p className="text-sm text-ow-lightMuted dark:text-ow-stone mt-0.5">
              Track your active assignments across projects and update completion progress.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="px-3 py-1.5 rounded-lg bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/30 text-xs font-bold text-ow-lightText dark:text-ow-text">
            {totalElements} {totalElements === 1 ? 'Quest' : 'Quests'}
          </span>
        </div>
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
              placeholder="Search your quests..."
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

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 bg-ow-lightElevated dark:bg-ow-elevated border border-ow-lightBorder dark:border-ow-stone/35 rounded-xl text-sm text-ow-lightText dark:text-ow-text focus:outline-none focus:ring-2 focus:ring-ow-grass"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>

          {(debouncedSearch || statusFilter) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setDebouncedSearch('');
                setStatusFilter('');
                setPage(0);
              }}
              className="px-3 py-2 text-sm text-ow-lightMuted hover:text-ow-lightText dark:text-ow-stone dark:hover:text-ow-text"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Quest Book Pages Container */}
      {isLoading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-center">
          <p className="font-semibold">Failed to load tasks</p>
          <p className="text-sm mt-1">{error?.response?.data?.message || error?.message}</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="py-16 text-center bg-ow-lightCard dark:bg-ow-card rounded-2xl border border-ow-lightBorder dark:border-ow-stone/30 border-l-[6px] border-l-ow-oak p-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-ow-grass/15 border border-ow-grass/30 flex items-center justify-center text-ow-emerald dark:text-ow-grass mb-4">
            <TaskAltIcon sx={{ fontSize: 32 }} />
          </div>
          <h3 className="text-lg font-bold text-ow-lightText dark:text-ow-text">
            {debouncedSearch || statusFilter ? 'No matching tasks found' : 'Quest Log Clear'}
          </h3>
          <p className="text-sm text-ow-lightMuted dark:text-ow-stone mt-1 max-w-md mx-auto">
            {debouncedSearch || statusFilter
              ? 'Try adjusting your search and filter criteria.'
              : 'You have no pending tasks assigned in any of your active projects.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="ow-quest-book bg-[#FAF8F2] dark:bg-ow-card rounded-2xl border border-ow-oak/35 dark:border-ow-stone/35 border-l-[6px] border-l-ow-oak shadow-owLightCard dark:shadow-owCard divide-y divide-ow-oak/20 dark:divide-ow-stone/25 overflow-hidden">
            {tasks.map((task, idx) => {
              const isOverdue =
                task.dueDate &&
                task.status !== 'COMPLETED' &&
                new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

              return (
                <div
                  key={task.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-ow-oak/5 dark:hover:bg-ow-elevated/45 transition-colors"
                >
                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-pixel text-[9px] text-ow-oak">
                        #{String(page * pageSize + idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-base font-extrabold text-ow-lightText dark:text-ow-text">
                        {task.title}
                      </h3>
                      {getStatusBadge(task.status)}
                      {getPriorityBadge(task.priority)}
                    </div>

                    {task.description && (
                      <p className="text-xs text-ow-lightMuted dark:text-ow-text/75 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-ow-lightMuted dark:text-ow-stone pt-1">
                      <Link
                        to={`/projects/${task.projectId}`}
                        className="inline-flex items-center space-x-1 font-bold text-ow-emerald dark:text-ow-grass hover:underline"
                      >
                        <FolderIcon sx={{ fontSize: 14 }} />
                        <span>{task.projectName}</span>
                      </Link>

                      {task.dueDate && (
                        <span
                          className={`inline-flex items-center space-x-1 font-semibold ${
                            isOverdue
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-ow-oak'
                          }`}
                        >
                          <CalendarMonthIcon sx={{ fontSize: 13 }} />
                          <span>
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                            {isOverdue && ' (Overdue)'}
                          </span>
                        </span>
                      )}

                      <span>Assigned by {task.createdByName}</span>
                    </div>
                  </div>

                  {/* Quick Quest Completion Controls */}
                  <div className="flex items-center space-x-2 shrink-0">
                    {task.status !== 'IN_PROGRESS' && task.status !== 'COMPLETED' && (
                      <button
                        onClick={() =>
                          statusMutation.mutate({ taskId: task.id, status: 'IN_PROGRESS' })
                        }
                        disabled={statusMutation.isPending}
                        className="inline-flex items-center space-x-1 px-3.5 py-2 rounded-xl bg-ow-sky/15 hover:bg-ow-sky/25 border border-ow-sky/40 text-ow-lightText dark:text-ow-sky text-xs font-bold transition-colors"
                      >
                        <PlayArrowIcon sx={{ fontSize: 15 }} />
                        <span>Start</span>
                      </button>
                    )}

                    {task.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() =>
                          statusMutation.mutate({ taskId: task.id, status: 'COMPLETED' })
                        }
                        disabled={statusMutation.isPending}
                        className="inline-flex items-center space-x-1 px-3.5 py-2 rounded-xl bg-ow-grass hover:bg-ow-emerald text-ow-bg border-b-2 border-ow-emerald text-xs font-bold transition-colors"
                      >
                        <CheckIcon sx={{ fontSize: 15 }} />
                        <span>Mark Done</span>
                      </button>
                    )}

                    {task.status === 'COMPLETED' && (
                      <button
                        onClick={() =>
                          statusMutation.mutate({ taskId: task.id, status: 'IN_PROGRESS' })
                        }
                        disabled={statusMutation.isPending}
                        className="inline-flex items-center space-x-1 px-3.5 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated hover:border-ow-grass/50 text-ow-lightText dark:text-ow-text text-xs font-semibold transition-colors"
                      >
                        <ReplayIcon sx={{ fontSize: 14 }} />
                        <span>Reopen</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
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
    </div>
  );
};

export default MyTasks;
