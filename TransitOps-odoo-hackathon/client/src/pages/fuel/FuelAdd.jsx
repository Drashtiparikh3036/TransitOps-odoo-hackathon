import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { fuelSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import { useNotification } from '../../hooks/useNotification.js';
import { fuelApi } from '../../api/fuel.api.js';
import { vehicleApi } from '../../api/vehicle.api.js';
import { driverApi } from '../../api/driver.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import Checkbox from '../../components/common/Checkbox.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';

export default function FuelAdd() {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();
  
  const [isLoading, setIsLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [isFetching, setIsFetching] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(fuelSchema),
    defaultValues: {
      vehicleId: '',
      driverId: '',
      refuelDate: new Date().toISOString().split('T')[0],
      quantity: '',
      odometer: '',
      cost: '',
      isFullTank: false,
    },
  });

  const selectedVehicleId = watch('vehicleId');

  useEffect(() => {
    const loadAssets = async () => {
      try {
        setIsFetching(true);
        const [vehiclesRes, driversRes] = await Promise.all([
          vehicleApi.getAll({ limit: 100 }),
          driverApi.list({ limit: 100 }),
        ]);
        
        setVehicles((vehiclesRes.data?.data || []).map(v => ({
          label: `${v.registration_number} (${v.make} ${v.model})`,
          value: v.id,
          odometer: v.odometer_km || v.odometer || 0
        })));

        setDrivers((driversRes.data?.data || []).map(d => ({
          label: `${d.first_name} ${d.last_name}`,
          value: d.id,
        })));

      } catch (err) {
        notifyError('Failed to load assets');
      } finally {
        setIsFetching(false);
      }
    };
    loadAssets();
  }, [notifyError]);

  useEffect(() => {
    if (selectedVehicleId) {
      const match = vehicles.find(v => String(v.value) === String(selectedVehicleId));
      if (match) {
        setValue('odometer', Number(match.odometer));
      }
    }
  }, [selectedVehicleId, vehicles, setValue]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const payload = {
        vehicleId: Number(data.vehicleId),
        driverId: Number(data.driverId),
        fuelDate: new Date(data.refuelDate).toISOString(),
        quantityLiters: Number(data.quantity),
        odometer: Number(data.odometer),
        totalAmount: Number(data.cost),
        isFullTank: data.isFullTank ? 1 : 0,
      };

      await fuelApi.create(payload);
      notifySuccess('Fuel fill logged successfully');
      navigate(ROUTES.FUEL);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to save fuel log');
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
          onClick={() => navigate(ROUTES.FUEL)}
          className="text-slate-500"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Log Fleet Refuelling
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Log fuel volumes, receipt cost receipts, and tank fill logs
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Asset Information" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Select
                label="Select Vehicle"
                options={vehicles}
                error={errors.vehicleId?.message}
                {...register('vehicleId')}
                required
              />
              <Select
                label="Select Driver"
                options={drivers}
                error={errors.driverId?.message}
                {...register('driverId')}
                required
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="Fuel Details" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="Date of Refuelling"
                type="date"
                error={errors.refuelDate?.message}
                {...register('refuelDate')}
                required
              />
              <Input
                label="Quantity (Liters)"
                type="number"
                step="0.01"
                placeholder="e.g. 45.5"
                error={errors.quantity?.message}
                {...register('quantity', { valueAsNumber: true })}
                required
              />
              <Input
                label="Odometer Mileage (km)"
                type="number"
                error={errors.odometer?.message}
                {...register('odometer', { valueAsNumber: true })}
                required
              />
              <Input
                label="Total Cost Amount (USD)"
                type="number"
                step="0.01"
                placeholder="e.g. 62.50"
                error={errors.cost?.message}
                {...register('cost', { valueAsNumber: true })}
                required
              />
              <div className="flex items-center pt-6">
                <Checkbox
                  label="Filled to Full Tank"
                  {...register('isFullTank')}
                />
              </div>
            </div>
          </Card>

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => navigate(ROUTES.FUEL)} disabled={isLoading}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={isLoading} leftIcon={<Save size={16} />}>Log Fill</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
