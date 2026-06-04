'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';

interface PhaseFormValues {
  phaseName: string;
  startDate: string;
  endDate: string;
  notes: string;
}

interface PhaseFormProps {
  onSubmit: (data: { phaseName: string; responsibleId: string; startDate: string; endDate: string; notes?: string }) => Promise<void>;
  onCancel: () => void;
}

const defaultValues: PhaseFormValues = {
  phaseName: '',
  startDate: '',
  endDate: '',
  notes: '',
};

export default function PhaseForm({ onSubmit, onCancel }: PhaseFormProps) {
  const user = useAuthStore((state) => state.user);
  const [values, setValues] = useState<PhaseFormValues>(defaultValues);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!user) {
      setError('Authentication required.');
      return;
    }

    if (!values.phaseName || !values.startDate || !values.endDate) {
      setError('Please fill all required fields.');
      return;
    }

    if (new Date(values.startDate) >= new Date(values.endDate)) {
      setError('Start date must be before end date.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        phaseName: values.phaseName,
        responsibleId: user.id,
        startDate: values.startDate,
        endDate: values.endDate,
        notes: values.notes,
      });
      onCancel();
    } catch (err: any) {
      setError(err?.message || 'Could not add phase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof PhaseFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      ) : null}

      <label className="block text-sm">
        <span className="text-slate-700">Phase Name</span>
        <input
          value={values.phaseName}
          onChange={(e) => handleChange('phaseName', e.target.value)}
          className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
          required
        />
      </label>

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
          <span className="text-slate-700">End Date</span>
          <input
            type="date"
            value={values.endDate}
            onChange={(e) => handleChange('endDate', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            required
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="text-slate-700">Notes</span>
        <textarea
          value={values.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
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
          {isSubmitting ? 'Adding phase...' : 'Add Phase'}
        </button>
      </div>
    </form>
  );
}
