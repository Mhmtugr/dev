'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { apiClient } from '@/lib/api-client';
import { useProjectSocket } from '@/hooks/useProjectSocket';
import ProjectForm from '@/components/forms/ProjectForm';
import Modal from '@/components/ui/modal';
import { Edit2, Trash2, Eye, Plus } from 'lucide-react';

interface Project {
  id: string;
  projectNo: string;
  name: string;
  pm: { fullName: string };
  startDate: string;
  deadline: string;
  status: string;
  priority: string;
}

export default function ProjectsPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { isConnected, onlineUsers, subscribeToDataUpdates } = useProjectSocket();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login');
      return;
    }

    fetchProjects();
  }, [isAuthenticated, router, page]);

  useEffect(() => {
    const unsubscribe = subscribeToDataUpdates((data) => {
      if (data.table === 'Project' || data.table === 'ProjectPhase' || data.table === 'TechnicalTest') {
        fetchProjects();
      }
    });

    return unsubscribe;
  }, [subscribeToDataUpdates]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<any>(`/projects?page=${page}&pageSize=10`);
      if (response.data.data) {
        setProjects(response.data.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (formData: any) => {
    try {
      setFormError('');
      await apiClient.post<any>('/projects', formData);
      setIsProjectModalOpen(false);
      fetchProjects();
    } catch (err: any) {
      setFormError(err?.response?.data?.message || 'Unable to create project.');
      throw err;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-600 mt-1">Manage R&D projects and phases</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-900">
              🟢 {onlineUsers?.count || 0} Online
            </p>
            <p className="text-xs text-slate-600">
              {isConnected ? 'Connected' : 'Connecting...'}
            </p>
          </div>
          {(user?.role === 'ADMIN' || user?.role === 'PM') && (
            <button
              onClick={() => setIsProjectModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          )}
        </div>
      </div>

      {formError ? (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {formError}
        </div>
      ) : null}

      <Modal
        open={isProjectModalOpen}
        onOpenChange={setIsProjectModalOpen}
        title="Create New Project"
      >
        <ProjectForm onSubmit={handleCreateProject} onCancel={() => setIsProjectModalOpen(false)} />
      </Modal>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-600">Loading projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
          <p className="text-slate-600">No projects found</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Project No
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Manager
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr
                  key={project.id}
                  className="border-b border-slate-200 hover:bg-slate-50 transition"
                >
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">
                    {project.projectNo}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{project.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {project.pm?.fullName || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {new Date(project.startDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => router.push(`/projects/${project.id}`)}
                        className="p-1 hover:bg-slate-200 rounded transition"
                        title="View"
                      >
                        <Eye className="w-4 h-4 text-slate-600" />
                      </button>
                      {(user?.role === 'ADMIN' || user?.role === 'PM') && (
                        <>
                          <button
                            className="p-1 hover:bg-slate-200 rounded transition"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4 text-slate-600" />
                          </button>
                          <button
                            className="p-1 hover:bg-red-100 rounded transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PLANNING: 'bg-yellow-100 text-yellow-800',
    ACTIVE: 'bg-blue-100 text-blue-800',
    ON_HOLD: 'bg-orange-100 text-orange-800',
    COMPLETED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-slate-100 text-slate-800';
}
