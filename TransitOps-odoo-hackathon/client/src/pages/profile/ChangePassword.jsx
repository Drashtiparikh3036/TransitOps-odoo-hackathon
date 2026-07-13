import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { changePasswordSchema } from '../../utils/validators.js';
import { useNotification } from '../../hooks/useNotification.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';

import { authApi } from '../../api/auth.api.js';

export default function ChangePassword() {
  const { notifySuccess, notifyError } = useNotification();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      await authApi.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      notifySuccess('Password changed successfully');
      reset(); // clear form
    } catch (error) {
      notifyError(error.response?.data?.message || error.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Security Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Ensure your account is using a long, random password to stay secure
          </p>
        </div>
      </div>

      <Card>
        <CardHeader title="Change Password" />
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            label="Current Password"
            type="password"
            leftIcon={<Lock size={18} />}
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
            required
            fullWidth={false}
            className="md:w-3/4"
          />
          
          <div className="border-t border-slate-100 py-2 dark:border-slate-800"></div>

          <Input
            label="New Password"
            type="password"
            leftIcon={<Lock size={18} />}
            error={errors.newPassword?.message}
            {...register('newPassword')}
            required
            helperText="Must be at least 8 characters with upper, lower, and number."
            fullWidth={false}
            className="md:w-3/4"
          />

          <Input
            label="Confirm New Password"
            type="password"
            leftIcon={<Lock size={18} />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
            required
            fullWidth={false}
            className="md:w-3/4"
          />

          <div className="flex justify-start gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
            >
              Update Password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
