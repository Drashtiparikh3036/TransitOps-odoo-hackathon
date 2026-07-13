import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { maintenanceSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import { useNotification } from '../../hooks/useNotification.js';
import { maintenanceApi } from '../../api/maintenance.api.js';
import { vehicleApi } from '../../api/vehicle.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import Textarea from '../../components/common/Textarea.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';

const MAINTENANCE_TYPES = [
  { value: 'routine', label: 'Routine Servicing' },
  { value: 'repair', label: 'Repair Work' },
  { value: 'inspection', label: 'Inspection / Audit' },
  { value: 'breakdown', label: 'Breakdown Recovery' },
  { value: 'other', label: 'Other Type' },
];

export default function MaintenanceAdd() {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();
  
  const [isLoading, setIsLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [isFetching, setIsFetching] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      vehicleId: '',
      scheduledDate: new Date().toISOString().split('T')[0],
      type: 'routine',
      cost: 0,
      description: '',
      nextServiceDate: '',
    },
  });

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setIsFetching(true);
        const res = await vehicleApi.getAll({ limit: 100 });
        setVehicles((res.data?.data || []).map(v => ({
          label: `${v.registration_number} (${v.make} ${v.model})`,
          value: v.id,
        })));
      } catch (err) {
        notifyError('Failed to load fleet vehicles');
      } finally {
        setIsFetching(false);
      }
    };
    fetchVehicles();
  }, [notifyError]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const payload = {
        vehicleId: Number(data.vehicleId),
        scheduledDate: new Date(data.scheduledDate).toISOString(),
        type: data.type,
        cost: Number(data.cost),
        description: data.description,
        status: 'scheduled',
        nextServiceDate: data.nextServiceDate ? new Date(data.nextServiceDate).toISOString() : null,
      };

      await maintenanceApi.create(payload);
      notifySuccess('Maintenance schedule created successfully');
      navigate(ROUTES.MAINTENANCE);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to schedule maintenance');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) return <PageLoader />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate(ROUTES.MAINTENANCE)}
          className="text-slate-500"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Schedule Maintenance Work
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Log routine checks, schedule repairs, or note inspections
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Asset Selection" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Select
                label="Select Vehicle"
                options={vehicles}
                error={errors.vehicleId?.message}
                {...register('vehicleId')}
                required
              />
              <Select
                label="Work Type"
                options={MAINTENANCE_TYPES}
                error={errors.type?.message}
                {...register('type')}
                required
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="Schedules & Expenditures" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Input
                label="Scheduled Date"
                type="date"
                error={errors.scheduledDate?.message}
                {...register('scheduledDate')}
                required
              />
              <Input
                label="Estimated Cost (USD)"
                type="number"
                step="0.01"
                error={errors.cost?.message}
                {...register('cost', { valueAsNumber: true })}
                required
              />
              <Input
                label="Next Service Schedule"
                type="date"
                error={errors.nextServiceDate?.message}
                {...register('nextServiceDate')}
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="Task Description / Details" />
            <Textarea
              placeholder="Detail issues reported, parts needed, or standard routine tasks..."
              rows={4}
              error={errors.description?.message}
              {...register('description')}
              required
            />
          </Card>

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => navigate(ROUTES.MAINTENANCE)} disabled={isLoading}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={isLoading} leftIcon={<Save size={16} />}>Schedule Task</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
