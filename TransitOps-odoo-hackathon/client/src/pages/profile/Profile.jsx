import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, Phone, Camera, Shield } from 'lucide-react';
import { profileSchema } from '../../utils/validators.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useNotification } from '../../hooks/useNotification.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const { notifySuccess, notifyError } = useNotification();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const res = await authApi.updateProfile(user.id, {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || null,
      });
      const updatedUser = res.data.data;
      
      // Map database snake_case keys back to camelCase for the frontend user state
      const mappedUser = {
        ...user,
        firstName: updatedUser.first_name || updatedUser.firstName,
        lastName: updatedUser.last_name || updatedUser.lastName,
        name: `${updatedUser.first_name || updatedUser.firstName} ${updatedUser.last_name || updatedUser.lastName}`,
        phone: updatedUser.phone,
      };

      updateUser(mappedUser);
      notifySuccess('Profile updated successfully');
      reset({
        firstName: mappedUser.firstName,
        lastName: mappedUser.lastName,
        phone: mappedUser.phone || '',
      });
    } catch (error) {
      notifyError(error.response?.data?.message || error.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    try {
      setIsLoading(true);
      const res = await authApi.uploadAvatar(user.id, formData);
      const updatedUser = res.data.data;
      updateUser({
        profilePhoto: updatedUser.profile_photo || updatedUser.profilePhoto
      });
      notifySuccess('Profile photo updated successfully');
    } catch (err) {
      notifyError(err.response?.data?.message || err.message || 'Failed to upload photo');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Profile</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your personal information and account settings
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Left Column - Avatar & Role */}
        <div className="col-span-1 space-y-6">
          <Card>
            <div className="flex flex-col items-center p-4 text-center">
              <div className="relative mb-4">
                <Avatar name={user?.name} src={user?.profilePhoto ? `http://localhost:8000/${user.profilePhoto}` : null} size="xl" className="h-24 w-24 text-2xl" />
                <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-sm hover:bg-blue-700 dark:border-slate-900 transition-colors">
                  <Camera size={14} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                    disabled={isLoading}
                  />
                </label>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{user?.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
              
              <div className="mt-4 flex items-center justify-center gap-2">
                <Badge variant="primary" className="uppercase">
                  <Shield size={12} className="mr-1" />
                  {user?.role?.replace('_', ' ')}
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Form */}
        <div className="col-span-1 md:col-span-2">
          <Card>
            <CardHeader title="Personal Information" />
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Input
                  label="First Name"
                  leftIcon={<User size={18} />}
                  error={errors.firstName?.message}
                  {...register('firstName')}
                  required
                />
                <Input
                  label="Last Name"
                  leftIcon={<User size={18} />}
                  error={errors.lastName?.message}
                  {...register('lastName')}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  leftIcon={<Mail size={18} />}
                  value={user?.email || ''}
                  disabled
                  helperText="Contact administrator to change your email"
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  leftIcon={<Phone size={18} />}
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => reset()}
                  disabled={!isDirty || isLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isLoading}
                  disabled={!isDirty}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
