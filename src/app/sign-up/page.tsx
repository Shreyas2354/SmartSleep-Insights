import { SignUpForm } from '@/components/auth/sign-up-form';
import { Logo } from '@/components/icons';

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Logo className="h-12 w-12 text-primary" />
          <h1 className="text-3xl font-bold mt-4 font-headline">Create an Account</h1>
          <p className="text-muted-foreground mt-2">Start your journey to better sleep.</p>
        </div>
        <SignUpForm />
      </div>
    </div>
  );
}
