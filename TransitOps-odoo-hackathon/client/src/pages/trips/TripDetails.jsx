import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Clock, Truck, User, AlertCircle, Play, CheckCircle, XCircle } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { TRIP_STATUS, STATUS_COLORS } from '../../constants/status.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { tripApi } from '../../api/trip.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import { formatDate, formatDistance } from '../../utils/formatters.js';

export default function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  
  const [trip, setTrip] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Status updates modals
  const [startModal, setStartModal] = useState({ isOpen: false, odometer: '' });
  const [completeModal, setCompleteModal] = useState({ isOpen: false, odometer: '' });
  const [cancelModal, setCancelModal] = useState({ isOpen: false, reason: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await tripApi.getById(id);
      setTrip(res.data.data);
    } catch (error) {
      notifyError('Failed to load trip details');
      navigate(ROUTES.TRIPS);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate, notifyError]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleStartTrip = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await tripApi.start(id, { startOdometer: Number(startModal.odometer) });
      notifySuccess('Trip started');
      setStartModal({ isOpen: false, odometer: '' });
      fetchDetails();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to start trip');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteTrip = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await tripApi.complete(id, { 
        endOdometer: Number(completeModal.odometer),
        actualEnd: new Date().toISOString()
      });
      notifySuccess('Trip completed');
      setCompleteModal({ isOpen: false, odometer: '' });
      fetchDetails();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to complete trip');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelTrip = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await tripApi.cancel(id, { cancellationReason: cancelModal.reason });
      notifySuccess('Trip cancelled');
      setCancelModal({ isOpen: false, reason: '' });
      fetchDetails();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to cancel trip');
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading && !trip) return <PageLoader />;
  if (!trip) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
            <h1 className="flex items-center gap-3 text-2xl font-bold text-slate-900 dark:text-white">
              Trip: {trip.trip_number}
              <Badge variant={STATUS_COLORS[trip.status] || 'default'} dot>
                {trip.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {trip.origin} to {trip.destination} • {trip.route_name}
            </p>
          </div>
        </div>
        
        {/* Status controls */}
        <div className="flex items-center gap-3">
          {can(PERMISSIONS.TRIP_UPDATE) && trip.status === 'scheduled' && (
            <Button variant="primary" leftIcon={<Play size={16} />} onClick={() => setStartModal({ isOpen: true, odometer: '' })}>
              Start Trip
            </Button>
          )}
          {can(PERMISSIONS.TRIP_COMPLETE) && trip.status === 'in_progress' && (
            <Button variant="primary" leftIcon={<CheckCircle size={16} />} onClick={() => setCompleteModal({ isOpen: true, odometer: '' })}>
              Complete Trip
            </Button>
          )}
          {can(PERMISSIONS.TRIP_CANCEL) && ['scheduled', 'in_progress'].includes(trip.status) && (
            <Button variant="danger" leftIcon={<XCircle size={16} />} onClick={() => setCancelModal({ isOpen: true, reason: '' })}>
              Cancel Trip
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Primary details card */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Transit Manifest Details" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-slate-900 dark:text-white border-b pb-1">Routing & Manifest</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Origin Point</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{trip.origin}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Destination</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{trip.destination}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Distance Completed</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{formatDistance(trip.distance_km || 0)}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-slate-900 dark:text-white border-b pb-1">Milestones & Odometer</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Start Odometer</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{trip.start_odometer || 0} km</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">End Odometer</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{trip.end_odometer || 'N/A'} km</span>
                </div>
              </div>
            </div>

            {trip.notes && (
              <div className="mt-6 border-t pt-4">
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-1">Cargo/Dispatch Notes</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-800">{trip.notes}</p>
              </div>
            )}
          </Card>

          {/* Timing details */}
          <Card>
            <CardHeader title="Transit Timelines" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Scheduled Schedules</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Departure</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{formatDate(trip.scheduled_start, true)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Arrival</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{formatDate(trip.scheduled_end, true)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Actual Transits</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Actual Start</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{trip.actual_start ? formatDate(trip.actual_start, true) : 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Actual End</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{trip.actual_end ? formatDate(trip.actual_end, true) : 'N/A'}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Assets & Timeline Column */}
        <div className="lg:col-span-1 space-y-6">
          {/* Assigned vehicle */}
          <Card>
            <CardHeader title="Assigned Assets" />
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b pb-4 last:border-b-0 last:pb-0">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl dark:bg-blue-900/40">
                  <Truck size={24} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Vehicle</p>
                  <h4 className="font-bold text-slate-900 dark:text-white">{trip.registration_number || 'N/A'}</h4>
                  <p className="text-xs text-slate-500">{trip.vehicle_make} {trip.vehicle_model}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-50 text-green-600 rounded-xl dark:bg-green-900/40">
                  <User size={24} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Driver</p>
                  <h4 className="font-bold text-slate-900 dark:text-white">{trip.driver_name || 'N/A'}</h4>
                  <p className="text-xs text-slate-500">License: {trip.driver_license || 'N/A'}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Start Trip Modal */}
      <Modal isOpen={startModal.isOpen} onClose={() => setStartModal(prev => ({ ...prev, isOpen: false }))} title="Start Cargo Transit">
        <form onSubmit={handleStartTrip} className="space-y-4">
          <Input
            label="Start Odometer (km)"
            type="number"
            value={startModal.odometer}
            onChange={(e) => setStartModal(prev => ({ ...prev, odometer: e.target.value }))}
            required
            placeholder="Record current odometer mileage"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setStartModal(prev => ({ ...prev, isOpen: false }))}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={actionLoading}>Start Trip</Button>
          </div>
        </form>
      </Modal>

      {/* Complete Trip Modal */}
      <Modal isOpen={completeModal.isOpen} onClose={() => setCompleteModal(prev => ({ ...prev, isOpen: false }))} title="Complete Cargo Transit">
        <form onSubmit={handleCompleteTrip} className="space-y-4">
          <Input
            label="End Odometer (km)"
            type="number"
            value={completeModal.odometer}
            onChange={(e) => setCompleteModal(prev => ({ ...prev, odometer: e.target.value }))}
            required
            placeholder="Record ending odometer mileage"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setCompleteModal(prev => ({ ...prev, isOpen: false }))}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={actionLoading}>Complete Trip</Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Trip Modal */}
      <Modal isOpen={cancelModal.isOpen} onClose={() => setCancelModal(prev => ({ ...prev, isOpen: false }))} title="Cancel Dispatched Transit">
        <form onSubmit={handleCancelTrip} className="space-y-4">
          <Input
            label="Cancellation Reason"
            value={cancelModal.reason}
            onChange={(e) => setCancelModal(prev => ({ ...prev, reason: e.target.value }))}
            required
            placeholder="Reason for cancellation"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setCancelModal(prev => ({ ...prev, isOpen: false }))}>Cancel</Button>
            <Button type="submit" variant="danger" isLoading={actionLoading}>Cancel Trip</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
