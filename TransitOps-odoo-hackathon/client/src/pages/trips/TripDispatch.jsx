import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Navigation, Save } from 'lucide-react';
import { tripSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import { useNotification } from '../../hooks/useNotification.js';
import { tripApi } from '../../api/trip.api.js';
import { vehicleApi } from '../../api/vehicle.api.js';
import { driverApi } from '../../api/driver.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import Textarea from '../../components/common/Textarea.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';

export default function TripDispatch() {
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
    resolver: zodResolver(tripSchema),
    defaultValues: {
      vehicleId: '',
      driverId: '',
      routeName: '',
      scheduledStart: '',
      scheduledEnd: '',
      startOdometer: 0,
      notes: '',
    },
  });

  const selectedVehicleId = watch('vehicleId');

  // Pre-load active vehicles and available drivers
  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        setIsFetching(true);
        const [vehiclesRes, driversRes] = await Promise.all([
          vehicleApi.getAll({ limit: 100 }), // get all registered fleet vehicles
          driverApi.list({ limit: 100 }),   // get all driver list
        ]);
        
        // Filter by operational status
        const activeVehicles = (vehiclesRes.data?.data || []).filter(v => v.status === 'active' || v.status === 'idle');
        const activeDrivers = (driversRes.data?.data || []).filter(d => d.status === 'active' || d.status === 'available');

        setVehicles(activeVehicles.map(v => ({
          label: `${v.registration_number} (${v.make} ${v.model})`,
          value: v.id,
          odometer: v.odometer_km || v.odometer || 0
        })));

        setDrivers(activeDrivers.map(d => ({
          label: `${d.first_name} ${d.last_name} (${d.license_number})`,
          value: d.id,
        })));

      } catch (err) {
        notifyError('Failed to load vehicle/driver list for dispatch options');
      } finally {
        setIsFetching(false);
      }
    };
    loadDropdownData();
  }, [notifyError]);

  // Automatically update start odometer when vehicle changes
  useEffect(() => {
    if (selectedVehicleId) {
      const match = vehicles.find(v => String(v.value) === String(selectedVehicleId));
      if (match) {
        setValue('startOdometer', Number(match.odometer));
      }
    }
  }, [selectedVehicleId, vehicles, setValue]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const vehicleMatch = vehicles.find(v => String(v.value) === String(data.vehicleId));
      const regNo = vehicleMatch ? vehicleMatch.label.split(' ')[0] : '';
      
      const payload = {
        vehicleId: Number(data.vehicleId),
        driverId: Number(data.driverId),
        routeName: data.routeName,
        origin: data.origin || '',
        destination: data.destination || '',
        scheduledStart: new Date(data.scheduledStart).toISOString(),
        scheduledEnd: new Date(data.scheduledEnd).toISOString(),
        startOdometer: Number(data.startOdometer),
        notes: data.notes || '',
      };

      await tripApi.create(payload);
      notifySuccess('Trip dispatched successfully');
      navigate(ROUTES.TRIPS);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to dispatch trip');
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
          onClick={() => navigate(ROUTES.TRIPS)}
          className="text-slate-500"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Dispatch Cargo Transit
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Select vehicles, available drivers, and define routing schedules
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Transit Command" subtitle="Assign driver & vehicle assets" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Select
                label="Assign Vehicle"
                placeholder="Select vehicle registration..."
                options={vehicles}
                error={errors.vehicleId?.message}
                {...register('vehicleId')}
                required
              />
              
              <Select
                label="Assign Driver"
                placeholder="Select licensed driver..."
                options={drivers}
                error={errors.driverId?.message}
                {...register('driverId')}
                required
              />

              <Input
                label="Start Odometer (km)"
                type="number"
                error={errors.startOdometer?.message}
                {...register('startOdometer', { valueAsNumber: true })}
                required
                helperText="Auto-populated from vehicle's current mileage log"
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="Route Schedule" subtitle="Timeline schedules & locations" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="Route Name"
                placeholder="e.g. NH8 Mumbai to Delhi Express"
                error={errors.routeName?.message}
                {...register('routeName')}
                required
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Origin Location"
                  placeholder="e.g. Mumbai Port"
                  {...register('origin')}
                  required
                />
                <Input
                  label="Destination Point"
                  placeholder="e.g. Delhi Depot"
                  {...register('destination')}
                  required
                />
              </div>

              <Input
                label="Scheduled Departure"
                type="datetime-local"
                error={errors.scheduledStart?.message}
                {...register('scheduledStart')}
                required
              />
              
              <Input
                label="Scheduled Arrival"
                type="datetime-local"
                error={errors.scheduledEnd?.message}
                {...register('scheduledEnd')}
                required
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="Cargo / Dispatch Notes" />
            <Textarea
              placeholder="Provide payload descriptions, invoice reference logs, or handling guidelines..."
              rows={4}
              {...register('notes')}
            />
          </Card>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.TRIPS)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              leftIcon={!isLoading && <Navigation size={16} />}
            >
              Dispatch Transit
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
