'use client';

import { useState } from 'react';

interface TestFormValues {
  testName: string;
  laboratory: string;
  testDate: string;
  result: 'WAIT' | 'SUCCESS' | 'FAIL';
  notes: string;
}

interface TestFormProps {
  onSubmit: (data: { testName: string; laboratory?: string; testDate: string; result?: string; notes?: string }) => Promise<void>;
  onCancel: () => void;
}

const defaultValues: TestFormValues = {
  testName: '',
  laboratory: '',
  testDate: '',
  result: 'WAIT',
  notes: '',
};

export default function TestForm({ onSubmit, onCancel }: TestFormProps) {
  const [values, setValues] = useState<TestFormValues>(defaultValues);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!values.testName || !values.testDate) {
      setError('Please complete the required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        testName: values.testName,
        laboratory: values.laboratory || undefined,
        testDate: values.testDate,
        result: values.result,
        notes: values.notes || undefined,
      });
      onCancel();
    } catch (err: any) {
      setError(err?.message || 'Could not add test.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof TestFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value as any }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      ) : null}

      <label className="block text-sm">
        <span className="text-slate-700">Test Name</span>
        <input
          value={values.testName}
          onChange={(e) => handleChange('testName', e.target.value)}
          className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
          required
        />
      </label>

      <label className="block text-sm">
        <span className="text-slate-700">Laboratory</span>
        <input
          value={values.laboratory}
          onChange={(e) => handleChange('laboratory', e.target.value)}
          className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-slate-700">Test Date</span>
          <input
            type="date"
            value={values.testDate}
            onChange={(e) => handleChange('testDate', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            required
          />
        </label>

        <label className="block text-sm">
          <span className="text-slate-700">Result</span>
          <select
            value={values.result}
            onChange={(e) => handleChange('result', e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="WAIT">Waiting</option>
            <option value="SUCCESS">Success</option>
            <option value="FAIL">Fail</option>
          </select>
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
          {isSubmitting ? 'Adding...' : 'Add Test'}
        </button>
      </div>
    </form>
  );
}
