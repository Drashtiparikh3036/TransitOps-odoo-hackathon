import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, MapPin, Wrench, Fuel, FileText, AlertTriangle } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { VEHICLE_STATUS, STATUS_COLORS } from '../../constants/status.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { formatNumber } from '../../utils/formatters.js';

import { vehicleApi } from '../../api/vehicle.api.js';

export default function VehicleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  
  const [vehicle, setVehicle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setIsLoading(true);
        const res = await vehicleApi.getById(id);
        const v = res.data.data;
        
        // Map database fields to the UI keys defensively
        setVehicle({
          id: v.id,
          registrationNumber: v.registration_number || v.registrationNumber,
          make: v.make,
          model: v.model,
          year: v.year,
          type: v.vehicle_type || v.vehicleType || v.type || '',
          fuelType: v.fuel_type || v.fuelType || '',
          capacity: v.seating_capacity || v.seatingCapacity || v.capacity || 0,
          status: v.status || VEHICLE_STATUS.IDLE,
          mileage: v.odometer_km || v.odometer || v.mileage || 0,
          recentTrips: v.trip_count || 0,
          totalFuel: v.total_fuel || 0,
          nextMaintenance: v.next_maintenance || 'N/A',
        });
      } catch (error) {
        notifyError(error.response?.data?.message || 'Failed to load vehicle details');
        navigate(ROUTES.VEHICLES);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetails();
  }, [id, navigate, notifyError]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await vehicleApi.delete(id);
      notifySuccess('Vehicle deleted successfully');
      setDeleteDialog(false);
      navigate(ROUTES.VEHICLES);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to delete vehicle');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) return <PageLoader />;
  if (!vehicle) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
            <h1 className="flex items-center gap-3 text-2xl font-bold text-slate-900 dark:text-white">
              {vehicle.make} {vehicle.model}
              <Badge variant={STATUS_COLORS[vehicle.status] || 'default'} dot>
                {vehicle.status.toUpperCase()}
              </Badge>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {vehicle.registrationNumber} • {vehicle.year} • {vehicle.type.toUpperCase()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {can(PERMISSIONS.VEHICLE_EDIT) && (
            <Button variant="outline" leftIcon={<Edit2 size={16} />} onClick={() => navigate(ROUTES.VEHICLE_EDIT.replace(':id', id))}>
              Edit
            </Button>
          )}
          {can(PERMISSIONS.VEHICLE_DELETE) && (
            <Button variant="danger" leftIcon={<Trash2 size={16} />} onClick={() => setDeleteDialog(true)}>
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
            <MapPin size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Current Mileage</p>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white">{formatNumber(vehicle.mileage)} km</h4>
          </div>
        </Card>
        
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400">
            <Fuel size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Fuel Logged</p>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white">{formatNumber(vehicle.totalFuel)} L</h4>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400">
            <MapPin size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Recent Trips</p>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white">{vehicle.recentTrips}</h4>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-900/50 dark:text-orange-400">
            <Wrench size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Next Maintenance</p>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">{vehicle.nextMaintenance}</h4>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Info Column */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader title="Vehicle Specifications" />
            <div className="space-y-4">
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <span className="text-sm text-slate-500">Make</span>
                <span className="font-medium text-slate-900 dark:text-white">{vehicle.make}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <span className="text-sm text-slate-500">Model</span>
                <span className="font-medium text-slate-900 dark:text-white">{vehicle.model}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <span className="text-sm text-slate-500">Year</span>
                <span className="font-medium text-slate-900 dark:text-white">{vehicle.year}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <span className="text-sm text-slate-500">Fuel Type</span>
                <span className="font-medium text-slate-900 dark:text-white">{vehicle.fuelType.toUpperCase()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <span className="text-sm text-slate-500">Capacity</span>
                <span className="font-medium text-slate-900 dark:text-white">{vehicle.capacity}</span>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              fullWidth 
              className="mt-6" 
              leftIcon={<FileText size={16} />}
              onClick={() => navigate(ROUTES.VEHICLE_DOCUMENTS.replace(':id', id))}
            >
              Manage Documents
            </Button>
          </Card>
        </div>

        {/* Activity / Charts Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Recent Activity" />
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <AlertTriangle className="mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Activity timeline module not fully implemented in mock.</p>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Vehicle"
        message="Are you sure you want to delete this vehicle? This action cannot be undone."
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
