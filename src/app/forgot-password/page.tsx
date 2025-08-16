import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import { Logo } from '@/components/icons';

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Logo className="h-12 w-12 text-primary" />
          <h1 className="text-3xl font-bold mt-4 font-headline">Forgot Your Password?</h1>
          <p className="text-muted-foreground mt-2 text-center">
            No problem. Enter your email below and we'll send you a link to reset it.
          </p>
        </div>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
