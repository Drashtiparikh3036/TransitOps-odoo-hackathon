import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { vehicleSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import { VEHICLE_STATUS, VEHICLE_TYPES, FUEL_TYPES } from '../../constants/status.js';
import { useNotification } from '../../hooks/useNotification.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';

export default function VehicleForm() {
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
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      registrationNumber: '',
      make: '',
      model: '',
      year: new Date().getFullYear(),
      type: '',
      fuelType: '',
      capacity: 0,
      status: VEHICLE_STATUS.IDLE,
      mileage: 0,
    },
  });

  useEffect(() => {
    const fetchVehicle = async () => {
      if (!isEdit) return;
      try {
        setIsFetching(true);
        const res = await vehicleApi.getById(id);
        const v = res.data.data;
        reset({
          registrationNumber: v.registration_number || v.registrationNumber || '',
          make: v.make || '',
          model: v.model || '',
          year: Number(v.year),
          type: v.vehicle_type || v.vehicleType || v.type || '',
          fuelType: v.fuel_type || v.fuelType || '',
          capacity: Number(v.seating_capacity || v.seatingCapacity || v.capacity || 0),
          status: v.status || VEHICLE_STATUS.IDLE,
          mileage: Number(v.odometer_km || v.odometer || v.mileage || 0),
        });
      } catch (error) {
        notifyError(error.response?.data?.message || 'Failed to fetch vehicle details');
        navigate(ROUTES.VEHICLES);
      } finally {
        setIsFetching(false);
      }
    };
    fetchVehicle();
  }, [id, isEdit, reset, navigate, notifyError]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const payload = {
        registrationNumber: data.registrationNumber,
        make: data.make,
        model: data.model,
        year: Number(data.year),
        vehicleType: data.type,
        fuelType: data.fuelType,
        seatingCapacity: Number(data.capacity),
        status: data.status,
        odometer: Number(data.mileage),
      };

      if (isEdit) {
        await vehicleApi.update(id, payload);
        notifySuccess('Vehicle updated successfully');
      } else {
        await vehicleApi.create(payload);
        notifySuccess('Vehicle created successfully');
      }
      navigate(ROUTES.VEHICLES);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to save vehicle');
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
          onClick={() => navigate(ROUTES.VEHICLES)}
          className="text-slate-500"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isEdit ? 'Update existing vehicle details' : 'Register a new vehicle into the fleet system'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Basic Information" subtitle="Primary identification and specs" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="Registration Number"
                placeholder="e.g. ABC-1234"
                error={errors.registrationNumber?.message}
                {...register('registrationNumber')}
                required
              />
              
              <Input
                label="Make"
                placeholder="e.g. Toyota"
                error={errors.make?.message}
                {...register('make')}
                required
              />
              
              <Input
                label="Model"
                placeholder="e.g. Camry"
                error={errors.model?.message}
                {...register('model')}
                required
              />
              
              <Input
                label="Manufacturing Year"
                type="number"
                error={errors.year?.message}
                {...register('year', { valueAsNumber: true })}
                required
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="Categorization & Status" subtitle="Vehicle type, fuel, and current status" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Select
                label="Vehicle Type"
                placeholder="Select type"
                options={VEHICLE_TYPES}
                error={errors.type?.message}
                {...register('type')}
                required
              />
              
              <Select
                label="Fuel Type"
                placeholder="Select fuel"
                options={FUEL_TYPES}
                error={errors.fuelType?.message}
                {...register('fuelType')}
                required
              />
              
              <Input
                label="Capacity (Seating/Payload)"
                type="number"
                placeholder="e.g. 5"
                error={errors.capacity?.message}
                {...register('capacity', { valueAsNumber: true })}
                required
              />
              
              {isEdit && (
                <Select
                  label="Status"
                  options={Object.entries(VEHICLE_STATUS).map(([k, v]) => ({ label: k.replace('_', ' '), value: v }))}
                  error={errors.status?.message}
                  {...register('status')}
                />
              )}
              
              <Input
                label="Current Mileage (km)"
                type="number"
                error={errors.mileage?.message}
                {...register('mileage', { valueAsNumber: true })}
              />
            </div>
          </Card>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.VEHICLES)}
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
              {isEdit ? 'Update Vehicle' : 'Save Vehicle'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
