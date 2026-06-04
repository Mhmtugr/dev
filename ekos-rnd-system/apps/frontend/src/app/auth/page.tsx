'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import LoginForm from '@/components/forms/LoginForm';

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated()) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-2">EKOS</h1>
          <p className="text-lg text-slate-300">R&D Project Management System</p>
          <p className="text-sm text-slate-400 mt-2">Enterprise Platform</p>
        </div>

        <LoginForm />

        <p className="text-center text-slate-400 text-sm">
          Don&apos;t have an account?{' '}
          <a href="#" className="text-blue-400 hover:text-blue-300">
            Contact Administrator
          </a>
        </p>
      </div>
    </div>
  );
}
