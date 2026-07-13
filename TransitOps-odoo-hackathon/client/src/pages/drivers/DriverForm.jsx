import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { driverSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import { DRIVER_STATUS } from '../../constants/status.js';
import { useNotification } from '../../hooks/useNotification.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import { driverApi } from '../../api/driver.api.js';

export default function DriverForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();
  
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEdit);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(driverSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      licenseNumber: '',
      licenseExpiryDate: '',
      status: 'active',
    },
  });

  useEffect(() => {
    const fetchDriver = async () => {
      if (!isEdit) return;
      try {
        setIsFetching(true);
        const res = await driverApi.getById(id);
        const d = res.data.data;
        reset({
          firstName: d.first_name || d.firstName || '',
          lastName: d.last_name || d.lastName || '',
          email: d.email || '',
          phone: d.phone || '',
          licenseNumber: d.license_number || d.licenseNumber || '',
          licenseExpiryDate: d.license_expiry_date ? d.license_expiry_date.split('T')[0] : '',
          status: d.status || 'active',
        });
      } catch (error) {
        notifyError(error.response?.data?.message || 'Failed to fetch driver details');
        navigate(ROUTES.DRIVERS);
      } finally {
        setIsFetching(false);
      }
    };
    fetchDriver();
  }, [id, isEdit, reset, navigate, notifyError]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const payload = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        licenseNumber: data.licenseNumber,
        licenseExpiryDate: data.licenseExpiryDate,
        status: data.status,
      };

      if (isEdit) {
        await driverApi.update(id, payload);
        notifySuccess('Driver updated successfully');
      } else {
        await driverApi.create(payload);
        notifySuccess('Driver created successfully');
      }
      navigate(ROUTES.DRIVERS);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to save driver');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) return <PageLoader />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate(ROUTES.DRIVERS)}
          className="text-slate-500"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isEdit ? 'Edit Driver' : 'Add New Driver'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isEdit ? 'Update existing driver license and profile details' : 'Register a new driver into the fleet system'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Personal Details" subtitle="Contact and identity details" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="First Name"
                placeholder="e.g. John"
                error={errors.firstName?.message}
                {...register('firstName')}
                required
              />
              
              <Input
                label="Last Name"
                placeholder="e.g. Doe"
                error={errors.lastName?.message}
                {...register('lastName')}
                required
              />
              
              <Input
                label="Email Address"
                type="email"
                placeholder="e.g. john.doe@example.com"
                error={errors.email?.message}
                {...register('email')}
                required
              />
              
              <Input
                label="Phone Number"
                placeholder="e.g. 9876543210 (Indian format)"
                error={errors.phone?.message}
                {...register('phone')}
                required
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="License & Status" subtitle="Driving permits, expiry, and status" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="License Number"
                placeholder="e.g. DL-142011006876"
                error={errors.licenseNumber?.message}
                {...register('licenseNumber')}
                required
              />
              
              <Input
                label="License Expiry Date"
                type="date"
                error={errors.licenseExpiryDate?.message}
                {...register('licenseExpiryDate')}
                required
              />
              
              {isEdit && (
                <Select
                  label="Driver Status"
                  options={Object.entries(DRIVER_STATUS).map(([k, v]) => ({ label: k.replace('_', ' '), value: v }))}
                  error={errors.status?.message}
                  {...register('status')}
                />
              )}
            </div>
          </Card>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.DRIVERS)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              disabled={isEdit && !isDirty}
              leftIcon={!isLoading && <Save size={16} />}
            >
              {isEdit ? 'Update Driver' : 'Save Driver'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
