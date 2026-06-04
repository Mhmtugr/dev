'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <DashboardCard title="Total Projects" value="8" trend="+2" />
        <DashboardCard title="Active Phases" value="12" trend="+1" />
        <DashboardCard title="Completed Tests" value="45" trend="+5" />
        <DashboardCard title="On-time Rate" value="92%" trend="+3%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
          <h3 className="font-semibold text-slate-900 mb-4">Recent Projects</h3>
          <p className="text-slate-600">View detailed dashboard in project list</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200">
          <h3 className="font-semibold text-slate-900 mb-4">Active Team Members</h3>
          <p className="text-slate-600">Real-time collaboration enabled</p>
        </div>
      </div>
    </div>
  );
}

function DashboardCard({
  title,
  value,
  trend,
}: {
  title: string;
  value: string;
  trend: string;
}) {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
      <p className="text-sm text-slate-600">{title}</p>
      <p className="text-2xl font-bold text-slate-900 mt-2">{value}</p>
      <p className="text-xs text-green-600 mt-1">{trend} this month</p>
    </div>
  );
}
