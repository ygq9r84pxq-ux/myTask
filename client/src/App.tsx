import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getWorkspaces, getProjects, getTasks, getSections, deleteWorkspace, deleteProject } from './api/client';
import { useState, useMemo } from 'react';
import { CreateWorkspaceDialog } from './components/CreateWorkspaceDialog';
import { CreateProjectDialog } from './components/CreateProjectDialog';
import { CreateTaskDialog } from './components/CreateTaskDialog';
import { CreateSectionDialog } from './components/CreateSectionDialog';
import { SectionList } from './components/SectionList';
import { TaskFilters } from './components/TaskFilters';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog';
import { SettingsPage } from './components/SettingsPage';
import { Trash2, Settings } from 'lucide-react';
import type { Task, Workspace, Project } from './api/client';

const API_BASE = 'http://localhost:3000/api';

function App() {
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'workspace' | 'project'; id: string; name: string } | null>(null);
  const [currentView, setCurrentView] = useState<'board' | 'settings'>('board');
  const queryClient = useQueryClient();

  const { data: workspaces, isLoading: loadingWorkspaces } = useQuery({
    queryKey: ['workspaces'],
    queryFn: getWorkspaces,
  });

  const { data: projects, isLoading: loadingProjects } = useQuery({
    queryKey: ['projects', selectedWorkspace],
    queryFn: () => getProjects(selectedWorkspace || undefined),
    enabled: !!selectedWorkspace,
  });

  const { data: tasks, isLoading: loadingTasks } = useQuery({
    queryKey: ['tasks', selectedProject],
    queryFn: () => getTasks(selectedProject || undefined),
    enabled: !!selectedProject,
  });

  const { data: sections } = useQuery({
    queryKey: ['sections', selectedProject],
    queryFn: () => getSections(selectedProject || undefined),
    enabled: !!selectedProject,
  });

  const { data: logoSetting } = useQuery({
    queryKey: ['settings', 'logo'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/settings/logo`);
      if (res.status === 404) return null;
      return res.json();
    },
  });

  const logoUrl = logoSetting?.value || null;

  const deleteWorkspaceMutation = useMutation({
    mutationFn: (id: string) => deleteWorkspace(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      if (deleteTarget?.type === 'workspace' && deleteTarget.id === selectedWorkspace) {
        setSelectedWorkspace(null);
        setSelectedProject(null);
      }
      setDeleteTarget(null);
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      if (deleteTarget?.type === 'project' && deleteTarget.id === selectedProject) {
        setSelectedProject(null);
      }
      setDeleteTarget(null);
    },
  });

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    if (!tasks) return [];

    let filtered = tasks.filter((task: Task) => {
      const statusMatch = statusFilter === 'all' || task.status === statusFilter;
      const priorityMatch = priorityFilter === 'all' || task.priority === priorityFilter;
      return statusMatch && priorityMatch;
    });

    // Sort tasks
    const sorted = [...filtered].sort((a: Task, b: Task) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'status':
          return a.status.localeCompare(b.status);
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case 'createdAt':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return sorted;
  }, [tasks, statusFilter, priorityFilter, sortBy]);

  if (loadingWorkspaces) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          {logoUrl && (
            <img src={logoUrl} alt="Logo" className="w-8 h-8 object-contain" />
          )}
          <h1 className="text-2xl font-bold text-primary">myTask</h1>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] flex flex-col">
          <div className="flex-1 p-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3">Workspaces</h2>
          {workspaces && workspaces.length > 0 ? (
            <ul className="space-y-1">
              {workspaces.map((workspace) => (
                <li key={workspace.id} className="group/ws flex items-center">
                  <button
                    onClick={() => {
                      setSelectedWorkspace(workspace.id);
                      setSelectedProject(null);
                    }}
                    className={`flex-1 text-left px-3 py-2 rounded-md transition-smooth ${selectedWorkspace === workspace.id
                      ? 'bg-primary text-white shadow-md'
                      : 'hover:bg-gray-100'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full transition-transform hover:scale-110"
                        style={{ backgroundColor: workspace.color }}
                      />
                      {workspace.name}
                    </div>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget({ type: 'workspace', id: workspace.id, name: workspace.name });
                    }}
                    className="p-1 rounded hover:bg-red-100 opacity-0 group-hover/ws:opacity-100 transition-opacity flex-shrink-0"
                    title="Delete workspace"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 text-sm">No workspaces yet</p>
          )}

          <div className="mt-2">
            <CreateWorkspaceDialog />
          </div>

          {selectedWorkspace && (
            <>
              <h2 className="text-sm font-semibold text-gray-500 uppercase mt-6 mb-3">Projects</h2>
              {loadingProjects ? (
                <p className="text-gray-400 text-sm">Loading...</p>
              ) : projects && projects.length > 0 ? (
                <ul className="space-y-1">
                  {projects.map((project) => (
                    <li key={project.id} className="group/proj flex items-center">
                      <button
                        onClick={() => setSelectedProject(project.id)}
                        className={`flex-1 text-left px-3 py-2 rounded-md transition-smooth text-sm ${selectedProject === project.id
                          ? 'bg-primary/10 text-primary font-medium shadow-sm'
                          : 'hover:bg-gray-100'
                          }`}
                      >
                        {project.name}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget({ type: 'project', id: project.id, name: project.name });
                        }}
                        className="p-1 rounded hover:bg-red-100 opacity-0 group-hover/proj:opacity-100 transition-opacity flex-shrink-0"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-400 text-sm">No projects yet</p>
              )}

              <div className="mt-2">
                <CreateProjectDialog defaultWorkspaceId={selectedWorkspace} />
              </div>
            </>
          )}
          </div>

          {/* Settings gear */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => setCurrentView(currentView === 'settings' ? 'board' : 'settings')}
              className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm transition-smooth ${
                currentView === 'settings'
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {currentView === 'settings' ? (
            <SettingsPage onBack={() => setCurrentView('board')} />
          ) : selectedProject ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Tasks</h2>
                <div className="flex items-center gap-2">
                  <CreateSectionDialog projectId={selectedProject} />
                  <CreateTaskDialog projectId={selectedProject} />
                </div>
              </div>

              <TaskFilters
                statusFilter={statusFilter}
                priorityFilter={priorityFilter}
                sortBy={sortBy}
                onStatusFilterChange={setStatusFilter}
                onPriorityFilterChange={setPriorityFilter}
                onSortChange={setSortBy}
              />

              {loadingTasks ? (
                <p className="animate-pulse">Loading tasks...</p>
              ) : filteredAndSortedTasks ? (
                <SectionList
                  sections={sections || []}
                  tasks={filteredAndSortedTasks}
                />
              ) : null}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full animate-fade-in">
              <div className="text-center">
                <h2 className="text-xl font-bold text-gray-400 mb-2">Select a project to view tasks</h2>
                <p className="text-gray-400">Choose a workspace and project from the sidebar</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {deleteTarget && (
        <DeleteConfirmDialog
          open={true}
          onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
          onConfirm={() => {
            if (deleteTarget.type === 'workspace') {
              deleteWorkspaceMutation.mutate(deleteTarget.id);
            } else {
              deleteProjectMutation.mutate(deleteTarget.id);
            }
          }}
          title={`Delete ${deleteTarget.type === 'workspace' ? 'Workspace' : 'Project'}`}
          description={
            deleteTarget.type === 'workspace'
              ? `This will permanently delete "${deleteTarget.name}" and all its projects, sections, and tasks.`
              : `This will permanently delete "${deleteTarget.name}" and all its sections and tasks.`
          }
          confirmName={deleteTarget.name}
          isDeleting={deleteWorkspaceMutation.isPending || deleteProjectMutation.isPending}
        />
      )}
    </div>
  );
}

export default App;
