import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { forgotPasswordSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import { useNotification } from '../../hooks/useNotification.js';

export default function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { notifySuccess, notifyError } = useNotification();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      // Mock API Call
      setTimeout(() => {
        setIsSent(true);
        notifySuccess('Password reset link sent to your email');
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      notifyError(error.message || 'Failed to send reset link');
      setIsLoading(false);
    }
  };

  if (isSent) {
    return (
      <div className="w-full text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-500">
          <Mail size={32} />
        </div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Check your email
        </h2>
        <p className="mb-8 text-sm text-slate-500 dark:text-slate-400">
          We've sent a password reset link to your email address. Please check your inbox and spam folder.
        </p>
        <Link to={ROUTES.LOGIN}>
          <Button variant="outline" fullWidth leftIcon={<ArrowLeft size={16} />}>
            Back to login
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8 text-center lg:text-left">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Forgot password?
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          No worries, we'll send you reset instructions.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email Address"
          type="email"
          placeholder="Enter your email"
          leftIcon={<Mail size={18} />}
          error={errors.email?.message}
          {...register('email')}
          required
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          isLoading={isLoading}
          leftIcon={!isLoading && <Send size={18} />}
          className="mt-2"
        >
          Reset Password
        </Button>
      </form>

      <div className="mt-8 text-center">
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>
      </div>
    </div>
  );
}
