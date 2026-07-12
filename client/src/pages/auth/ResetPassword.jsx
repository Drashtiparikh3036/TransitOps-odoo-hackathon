import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { resetPasswordSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import { useNotification } from '../../hooks/useNotification.js';

export default function ResetPassword() {
  const { token } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { notifySuccess, notifyError } = useNotification();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      // Mock API call
      setTimeout(() => {
        setIsSuccess(true);
        notifySuccess('Password has been reset successfully');
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      notifyError(error.message || 'Failed to reset password');
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="w-full text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-500">
          <CheckCircle2 size={32} />
        </div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Password Reset Complete
        </h2>
        <p className="mb-8 text-sm text-slate-500 dark:text-slate-400">
          Your password has been successfully reset. You can now use your new password to sign in.
        </p>
        <Link to={ROUTES.LOGIN}>
          <Button variant="primary" fullWidth>
            Sign in now
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8 text-center lg:text-left">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Set new password
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Your new password must be different from previously used passwords.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="New Password"
          type="password"
          placeholder="••••••••"
          leftIcon={<Lock size={18} />}
          error={errors.password?.message}
          {...register('password')}
          required
          helperText="Must be at least 8 characters with upper, lower, and number."
        />

        <Input
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          leftIcon={<Lock size={18} />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
          required
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          isLoading={isLoading}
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
