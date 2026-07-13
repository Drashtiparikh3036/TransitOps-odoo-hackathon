import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { expenseSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import { useNotification } from '../../hooks/useNotification.js';
import { expenseApi } from '../../api/expense.api.js';
import { vehicleApi } from '../../api/vehicle.api.js';
import { driverApi } from '../../api/driver.api.js';
import { tripApi } from '../../api/trip.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import Textarea from '../../components/common/Textarea.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';

const EXPENSE_CATEGORIES = [
  { value: 'fuel', label: 'Fuel' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'toll', label: 'Toll Fees' },
  { value: 'food', label: 'Food / Meals' },
  { value: 'lodging', label: 'Lodging / Accommodation' },
  { value: 'fine', label: 'Traffic Fines' },
  { value: 'other', label: 'Other Miscellaneous' },
];

export default function ExpenseAdd() {
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();
  
  const [isLoading, setIsLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [isFetching, setIsFetching] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      vehicleId: '',
      driverId: '',
      tripId: '',
      category: 'other',
      amount: '',
      currency: 'USD',
      expenseDate: new Date().toISOString().split('T')[0],
      description: '',
    },
  });

  useEffect(() => {
    const loadAssets = async () => {
      try {
        setIsFetching(true);
        const [vehiclesRes, driversRes, tripsRes] = await Promise.all([
          vehicleApi.getAll({ limit: 100 }),
          driverApi.list({ limit: 100 }),
          tripApi.getAll({ limit: 100 }),
        ]);

        setVehicles((vehiclesRes.data?.data || []).map(v => ({
          label: `${v.registration_number} (${v.make} ${v.model})`,
          value: v.id,
        })));

        setDrivers((driversRes.data?.data || []).map(d => ({
          label: `${d.first_name} ${d.last_name}`,
          value: d.id,
        })));

        setTrips((tripsRes.data?.data || []).map(t => ({
          label: `Trip #${t.trip_number} (${t.origin} → ${t.destination})`,
          value: t.id,
        })));

      } catch (err) {
        notifyError('Failed to load asset links for expense options');
      } finally {
        setIsFetching(false);
      }
    };
    loadAssets();
  }, [notifyError]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const payload = {
        vehicleId: data.vehicleId ? Number(data.vehicleId) : null,
        driverId: data.driverId ? Number(data.driverId) : null,
        tripId: data.tripId ? Number(data.tripId) : null,
        category: data.category,
        amount: Number(data.amount),
        currency: data.currency,
        expenseDate: new Date(data.expenseDate).toISOString(),
        description: data.description || '',
      };

      await expenseApi.create(payload);
      notifySuccess('Expense claim logged successfully');
      navigate(ROUTES.EXPENSES);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to submit expense claim');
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
          onClick={() => navigate(ROUTES.EXPENSES)}
          className="text-slate-500"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Log Fleet Expenditure
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Submit expense logs for tolls, fuel charges, cargo handling, or accommodation claims
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Asset Allocations" subtitle="Link this expense claim to fleet assets (optional)" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Select
                label="Link to Vehicle"
                options={vehicles}
                error={errors.vehicleId?.message}
                {...register('vehicleId')}
              />
              <Select
                label="Link to Driver"
                options={drivers}
                error={errors.driverId?.message}
                {...register('driverId')}
              />
              <Select
                label="Link to Transit Trip"
                options={trips}
                error={errors.tripId?.message}
                {...register('tripId')}
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="Claim Information" subtitle="Voucher values and dates" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Select
                label="Expense Category"
                options={EXPENSE_CATEGORIES}
                error={errors.category?.message}
                {...register('category')}
                required
              />
              <Input
                label="Expense Date"
                type="date"
                error={errors.expenseDate?.message}
                {...register('expenseDate')}
                required
              />
              <Input
                label="Amount"
                type="number"
                step="0.01"
                placeholder="e.g. 150.00"
                error={errors.amount?.message}
                {...register('amount', { valueAsNumber: true })}
                required
              />
              <Input
                label="Currency Code"
                placeholder="USD"
                error={errors.currency?.message}
                {...register('currency')}
                required
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="Supporting Description" />
            <Textarea
              placeholder="Provide claim descriptions, voucher reference numbers, or explanations..."
              rows={4}
              {...register('description')}
            />
          </Card>

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => navigate(ROUTES.EXPENSES)} disabled={isLoading}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={isLoading} leftIcon={<Save size={16} />}>Save Expense</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
