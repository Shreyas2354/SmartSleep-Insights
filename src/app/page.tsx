
"use client";

import dynamic from 'next/dynamic';
import { Logo } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';

const LoginForm = dynamic(() => import('@/components/auth/login-form').then(mod => mod.LoginForm), {
  ssr: false,
  loading: () => (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  ),
});

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Logo className="h-12 w-12 text-primary" />
          <h1 className="text-3xl font-bold mt-4 font-headline">SmartSleep Insights</h1>
          <p className="text-muted-foreground mt-2">Welcome back! Please login to your account.</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
