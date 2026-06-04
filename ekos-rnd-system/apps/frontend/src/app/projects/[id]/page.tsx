'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { apiClient } from '@/lib/api-client';
import { sanitizeHtml } from '@/lib/security';
import { useProjectSocket } from '@/hooks/useProjectSocket';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Modal from '@/components/ui/modal';
import PhaseForm from '@/components/forms/PhaseForm';
import TestForm from '@/components/forms/TestForm';
import { ArrowLeft, Plus, Edit2, Trash2 } from 'lucide-react';

interface Project {
  id: string;
  projectNo: string;
  name: string;
  description?: string;
  pm: { id: string; fullName: string };
  startDate: string;
  deadline: string;
  status: string;
  priority: string;
  phases: Phase[];
  tests: Test[];
}

interface Phase {
  id: string;
  phaseName: string;
  responsible: { fullName: string };
  completionPct: number;
  status: string;
  startDate: string;
  endDate: string;
}

interface Test {
  id: string;
  testName: string;
  laboratory?: string;
  result: string;
  testDate: string;
}

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const { isAuthenticated, user } = useAuthStore();
  const { isConnected, onlineUsers, emitCursorStart, emitCursorEnd, subscribeToDataUpdates } = useProjectSocket();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [isPhaseModalOpen, setIsPhaseModalOpen] = useState(false);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login');
      return;
    }

    fetchProject();
  }, [isAuthenticated, router, projectId]);

  useEffect(() => {
    const unsubscribe = subscribeToDataUpdates((data) => {
      if (['Project', 'ProjectPhase', 'TechnicalTest'].includes(data.table)) {
        fetchProject();
      }
    });

    return unsubscribe;
  }, [subscribeToDataUpdates]);

  useEffect(() => {
    if (!project) {
      return;
    }

    emitCursorStart(project.id, 'ProjectDetail');
    return () => {
      emitCursorEnd(project.id, 'ProjectDetail');
    };
  }, [project, emitCursorStart, emitCursorEnd]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<Project>(`/projects/${projectId}`);
      if (response.data.data) {
        setProject(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch project:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePhase = async (phaseData: any) => {
    try {
      setActionError('');
      await apiClient.post<any>(`/projects/${projectId}/phases`, phaseData);
      setIsPhaseModalOpen(false);
      fetchProject();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || 'Unable to create phase.');
      throw err;
    }
  };

  const handleCreateTest = async (testData: any) => {
    try {
      setActionError('');
      await apiClient.post<any>(`/projects/${projectId}/tests`, testData);
      setIsTestModalOpen(false);
      fetchProject();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || 'Unable to create test.');
      throw err;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">Project not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
            <p className="text-slate-600 mt-1">Project No: {project.projectNo}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              project.status
            )}`}
          >
            {project.status}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <InfoCard label="Manager" value={project.pm.fullName} />
          <InfoCard label="Priority" value={project.priority} />
          <InfoCard label="Start Date" value={new Date(project.startDate).toLocaleDateString()} />
          <InfoCard label="Deadline" value={new Date(project.deadline).toLocaleDateString()} />
        </div>

        {project.description && (
          <div className="mb-4 p-3 bg-slate-50 rounded">
            <p className="text-sm text-slate-700">
              {/* ✅ XSS Prevention: Sanitize user input */}
              {sanitizeHtml(project.description)}
            </p>
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-slate-100">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="phases">Phases ({project.phases?.length || 0})</TabsTrigger>
          <TabsTrigger value="tests">Tests ({project.tests?.length || 0})</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4">Project Information</h3>
            <div className="space-y-3 text-sm">
              <InfoRow label="Project Number" value={project.projectNo} />
              <InfoRow label="Manager" value={project.pm.fullName} />
              <InfoRow label="Status" value={project.status} />
              <InfoRow label="Priority" value={project.priority} />
              <InfoRow
                label="Timeline"
                value={`${new Date(project.startDate).toLocaleDateString()} - ${new Date(project.deadline).toLocaleDateString()}`}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phases" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900">Project Phases</h3>
            {(user?.role === 'ADMIN' || user?.role === 'PM') && (
              <button
                onClick={() => setIsPhaseModalOpen(true)}
                className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4" />
                Add Phase
              </button>
            )}
          </div>

          {project.phases && project.phases.length > 0 ? (
            <div className="space-y-3">
              {project.phases.map((phase) => (
                <div
                  key={phase.id}
                  className="bg-white rounded-lg p-4 border border-slate-200 hover:shadow-sm transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-slate-900">{phase.phaseName}</h4>
                      <p className="text-xs text-slate-600 mt-1">
                        Responsible: {phase.responsible.fullName}
                      </p>
                      <p className="text-xs text-slate-600">
                        {new Date(phase.startDate).toLocaleDateString()} -{' '}
                        {new Date(phase.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-slate-900">{phase.completionPct}%</div>
                      <span className="text-xs text-slate-600">{phase.status}</span>
                    </div>
                  </div>
                  <div className="mt-3 w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${phase.completionPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center py-8">No phases added yet</p>
          )}
        </TabsContent>

        <TabsContent value="tests" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900">Technical Tests</h3>
            {(user?.role === 'ADMIN' || user?.role === 'PM' || user?.role === 'ENGINEER') && (
              <button
                onClick={() => setIsTestModalOpen(true)}
                className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4" />
                Add Test
              </button>
            )}
          </div>

          {project.tests && project.tests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-4 py-2 text-left font-medium text-slate-900">Test Name</th>
                    <th className="px-4 py-2 text-left font-medium text-slate-900">Laboratory</th>
                    <th className="px-4 py-2 text-left font-medium text-slate-900">Date</th>
                    <th className="px-4 py-2 text-left font-medium text-slate-900">Result</th>
                    <th className="px-4 py-2 text-right font-medium text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {project.tests.map((test) => (
                    <tr key={test.id} className="border-b border-slate-200 hover:bg-slate-50">
                      <td className="px-4 py-2 font-medium text-slate-900">{test.testName}</td>
                      <td className="px-4 py-2 text-slate-600">{test.laboratory || 'N/A'}</td>
                      <td className="px-4 py-2 text-slate-600">
                        {new Date(test.testDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            test.result === 'SUCCESS'
                              ? 'bg-green-100 text-green-800'
                              : test.result === 'FAIL'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {test.result}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-1 hover:bg-slate-200 rounded transition">
                            <Edit2 className="w-4 h-4 text-slate-600" />
                          </button>
                          <button className="p-1 hover:bg-red-100 rounded transition">
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-slate-600 text-center py-8">No tests added yet</p>
          )}
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <h3 className="font-semibold text-slate-900 mb-4">Change History</h3>
          <div className="bg-white rounded-lg p-4 border border-slate-200 text-center text-slate-600">
            <p>Audit log feature coming soon...</p>
          </div>
        </TabsContent>
      </Tabs>

      {actionError ? (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {actionError}
        </div>
      ) : null}

      <Modal
        open={isPhaseModalOpen}
        onOpenChange={setIsPhaseModalOpen}
        title="Add Project Phase"
      >
        <PhaseForm onSubmit={handleCreatePhase} onCancel={() => setIsPhaseModalOpen(false)} />
      </Modal>

      <Modal
        open={isTestModalOpen}
        onOpenChange={setIsTestModalOpen}
        title="Add Technical Test"
      >
        <TestForm onSubmit={handleCreateTest} onCancel={() => setIsTestModalOpen(false)} />
      </Modal>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded p-3">
      <p className="text-xs text-slate-600 font-medium">{label}</p>
      <p className="text-sm font-semibold text-slate-900 mt-1">{value}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-600">{label}:</span>
      <span className="font-medium text-slate-900">{value}</span>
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
