'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';

interface ProjectFormValues {
  projectNo: string;
  name: string;
  description: string;
  type: string;
  requester: string;
  startDate: string;
  deadline: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

interface ProjectFormProps {
  onSubmit: (data: Omit<ProjectFormValues, 'priority'> & { priority: string; pmId: string }) => Promise<void>;
  onCancel: () => void;
  initialValues?: Partial<ProjectFormValues>;
}

const defaultValues: ProjectFormValues = {
  projectNo: '',
  name: '',
  description: '',
  type: '',
  requester: '',
  startDate: '',
  deadline: '',
  priority: 'MEDIUM',
};

export default function ProjectForm({ onSubmit, onCancel, initialValues = {} }: ProjectFormProps) {
  const user = useAuthStore((state) => state.user);
  const [values, setValues] = useState<ProjectFormValues>({ ...defaultValues, ...initialValues });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!user) {
      setError('Authentication required.');
      return;
    }

    if (new Date(values.startDate) >= new Date(values.deadline)) {
      setError('Start date must come before deadline.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...values,
        pmId: user.id,
      });
      onCancel();
    } catch (err: any) {
      setError(err?.message || 'Could not create project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof ProjectFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-slate-700">Project Number</span>
          <input
            value={values.projectNo}
            onChange={(e) => handleChange('projectNo', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            required
          />
        </label>

        <label className="block text-sm">
          <span className="text-slate-700">Name</span>
          <input
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            required
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-slate-700">Start Date</span>
          <input
            type="date"
            value={values.startDate}
            onChange={(e) => handleChange('startDate', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            required
          />
        </label>

        <label className="block text-sm">
          <span className="text-slate-700">Deadline</span>
          <input
            type="date"
            value={values.deadline}
            onChange={(e) => handleChange('deadline', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            required
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-slate-700">Priority</span>
          <select
            value={values.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="text-slate-700">Requester</span>
          <input
            value={values.requester}
            onChange={(e) => handleChange('requester', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="text-slate-700">Type</span>
        <input
          value={values.type}
          onChange={(e) => handleChange('type', e.target.value)}
          className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
        />
      </label>

      <label className="block text-sm">
        <span className="text-slate-700">Description</span>
        <textarea
          value={values.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={4}
          className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
        />
      </label>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-500/70 transition"
        >
          {isSubmitting ? 'Creating...' : 'Create Project'}
        </button>
      </div>
    </form>
  );
}
