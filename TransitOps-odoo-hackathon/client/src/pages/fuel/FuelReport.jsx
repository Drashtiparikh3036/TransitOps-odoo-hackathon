import { useState, useEffect } from 'react';
import { ArrowLeft, Fuel, Award, Compass, Calculator } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.js';
import { useNotification } from '../../hooks/useNotification.js';
import { fuelApi } from '../../api/fuel.api.js';
import { vehicleApi } from '../../api/vehicle.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatCurrency, formatNumber } from '../../utils/formatters.js';

export default function FuelReport() {
  const navigate = useNavigate();
  const { notifyError } = useNotification();
  
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [summary, setSummary] = useState(null);
  
  const [isFetchingVehicles, setIsFetchingVehicles] = useState(true);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setIsFetchingVehicles(true);
        const res = await vehicleApi.getAll({ limit: 100 });
        setVehicles((res.data?.data || []).map(v => ({
          label: `${v.registration_number} (${v.make} ${v.model})`,
          value: v.id,
        })));
      } catch (err) {
        notifyError('Failed to fetch vehicle list');
      } finally {
        setIsFetchingVehicles(false);
      }
    };
    fetchVehicles();
  }, [notifyError]);

  useEffect(() => {
    const fetchSummary = async () => {
      if (!selectedVehicle) {
        setSummary(null);
        return;
      }
      try {
        setIsLoadingSummary(true);
        const res = await fuelApi.getVehicleSummary(selectedVehicle);
        setSummary(res.data.data);
      } catch (err) {
        notifyError('Failed to fetch fuel metrics summary');
      } finally {
        setIsLoadingSummary(false);
      }
    };
    fetchSummary();
  }, [selectedVehicle, notifyError]);

  if (isFetchingVehicles) return <PageLoader />;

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
            Fuel Metrics Summary
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Check fuel economy, total liters consumed, and efficiency rates by vehicle
          </p>
        </div>
      </div>

      <Card>
        <div className="w-full sm:w-72">
          <Select
            label="Filter by Vehicle"
            placeholder="Select a fleet vehicle..."
            value={selectedVehicle}
            onChange={(e) => setSelectedVehicle(e.target.value)}
            options={vehicles}
          />
        </div>
      </Card>

      {isLoadingSummary ? (
        <PageLoader />
      ) : summary ? (
        <div className="space-y-6">
          {/* Summary metrics cards */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
                <Fuel size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Volume</p>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatNumber(summary.total_liters || summary.totalLiters || 0)} L
                </h4>
              </div>
            </Card>

            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400">
                <Award size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Spent</p>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(summary.total_amount || summary.totalAmount || 0)}
                </h4>
              </div>
            </Card>

            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400">
                <Calculator size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Avg Cost / Liter</p>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(summary.avg_price_per_liter || summary.avgPricePerLiter || 0)}
                </h4>
              </div>
            </Card>

            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-900/50 dark:text-orange-400">
                <Compass size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Refuel Counts</p>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                  {summary.refuel_count || summary.refuelCount || 0} times
                </h4>
              </div>
            </Card>
          </div>

          {/* Efficiency detail */}
          <Card>
            <CardHeader title="Efficiency Summary" />
            <div className="space-y-4">
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500 text-sm">Odometer Range covered</span>
                <span className="font-semibold text-slate-800 dark:text-white">
                  {formatNumber(summary.distance_covered || 0)} km
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500 text-sm">Calculated Efficiency</span>
                <span className="font-bold text-emerald-600">
                  {formatNumber(summary.fuel_efficiency || 0, 2)} km / Liter
                </span>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <EmptyState
          icon={Fuel}
          title="Select a Vehicle"
          description="Choose a vehicle from the dropdown above to view aggregated fuel stats and consumption efficiency indicators."
        />
      )}
    </div>
  );
}
