import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Play, CheckCircle, XCircle, Eye, Navigation, MoreVertical } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { TRIP_STATUS, STATUS_COLORS } from '../../constants/status.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { tripApi } from '../../api/trip.api.js';

import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBox from '../../components/common/SearchBox.jsx';
import FilterPanel from '../../components/common/FilterPanel.jsx';
import Dropdown, { DropdownItem } from '../../components/common/Dropdown.jsx';
import Badge from '../../components/common/Badge.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import { formatDate } from '../../utils/formatters.js';

export default function TripList() {
  const navigate = useNavigate();
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Pagination & Filtering
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});

  // Lifecycle action modals
  const [startModal, setStartModal] = useState({ isOpen: false, id: null, odometer: '' });
  const [completeModal, setCompleteModal] = useState({ isOpen: false, id: null, odometer: '' });
  const [cancelModal, setCancelModal] = useState({ isOpen: false, id: null, reason: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTrips = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await tripApi.getAll({
        page,
        limit,
        search: search || undefined,
        status: filters.status || undefined,
      });
      setData(res.data.data || []);
      setTotal(res.data.meta?.total || 0);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to fetch trips');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, filters, notifyError]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleStartTrip = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await tripApi.start(startModal.id, { startOdometer: Number(startModal.odometer) });
      notifySuccess('Trip started successfully');
      setStartModal({ isOpen: false, id: null, odometer: '' });
      fetchTrips();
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
      await tripApi.complete(completeModal.id, { 
        endOdometer: Number(completeModal.odometer),
        actualEnd: new Date().toISOString()
      });
      notifySuccess('Trip completed successfully');
      setCompleteModal({ isOpen: false, id: null, odometer: '' });
      fetchTrips();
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
      await tripApi.cancel(cancelModal.id, { cancellationReason: cancelModal.reason });
      notifySuccess('Trip cancelled successfully');
      setCancelModal({ isOpen: false, id: null, reason: '' });
      fetchTrips();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to cancel trip');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { key: 'trip_number', label: 'Trip #', sortable: true },
    { 
      key: 'vehicle', 
      label: 'Vehicle & Driver',
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-slate-900 dark:text-white">
            {row.registration_number || 'N/A'}
          </span>
          <span className="text-xs text-slate-500">
            {row.driver_name || 'N/A'}
          </span>
        </div>
      )
    },
    { 
      key: 'route', 
      label: 'Route / Path',
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="font-medium text-slate-700 dark:text-slate-300">{row.origin} → {row.destination}</span>
          <span className="text-xs text-slate-400">Route: {row.route_name || 'Direct'}</span>
        </div>
      )
    },
    { 
      key: 'scheduled_start', 
      label: 'Schedule',
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Start: {formatDate(row.scheduled_start, true)}
          </span>
          <span className="text-xs text-slate-400">
            End: {formatDate(row.scheduled_end, true)}
          </span>
        </div>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (val) => (
        <Badge variant={STATUS_COLORS[val] || 'default'} dot>
          {(val || 'dispatched').replace('_', ' ').toUpperCase()}
        </Badge>
      )
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (_, row) => (
        <Dropdown
          trigger={
            <button className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300">
              <MoreVertical size={18} />
            </button>
          }
        >
          {can(PERMISSIONS.TRIP_READ) && (
            <DropdownItem icon={<Eye size={16} />} onClick={() => navigate(ROUTES.TRIPS_DETAILS.replace(':id', row.id))}>
              View Details
            </DropdownItem>
          )}
          {can(PERMISSIONS.TRIP_UPDATE) && row.status === 'scheduled' && (
            <DropdownItem icon={<Play size={16} />} onClick={() => setStartModal({ isOpen: true, id: row.id, odometer: '' })}>
              Start Trip
            </DropdownItem>
          )}
          {can(PERMISSIONS.TRIP_COMPLETE) && row.status === 'in_progress' && (
            <DropdownItem icon={<CheckCircle size={16} />} onClick={() => setCompleteModal({ isOpen: true, id: row.id, odometer: '' })}>
              Complete Trip
            </DropdownItem>
          )}
          {can(PERMISSIONS.TRIP_CANCEL) && ['scheduled', 'in_progress'].includes(row.status) && (
            <DropdownItem icon={<XCircle size={16} />} danger onClick={() => setCancelModal({ isOpen: true, id: row.id, reason: '' })}>
              Cancel Trip
            </DropdownItem>
          )}
        </Dropdown>
      )
    }
  ];

  const filterConfig = [
    { key: 'status', label: 'Status', type: 'select', options: Object.entries(TRIP_STATUS).map(([k, v]) => ({ label: k.replace('_', ' '), value: v })) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Trips & Dispatch</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Dispatch vehicles, track active trips, and manage cargo transits
          </p>
        </div>
        <div className="flex items-center gap-3">
          {can(PERMISSIONS.TRIP_DISPATCH) && (
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => navigate(ROUTES.TRIPS_DISPATCH)}>
              Dispatch Trip
            </Button>
          )}
        </div>
      </div>

      <Card noPadding>
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
          <div className="w-full sm:w-72">
            <SearchBox 
              onSearch={setSearch} 
              placeholder="Search by trip #, route, or driver..." 
            />
          </div>
          <div className="flex items-center gap-3">
            <FilterPanel 
              filters={filterConfig}
              onApply={setFilters}
              onReset={() => setFilters({})}
            />
          </div>
        </div>

        <Table 
          columns={columns}
          data={data}
          isLoading={isLoading}
          emptyMessage={search ? "No trips found matching your filters." : "No transits dispatched yet."}
        />

        <Pagination
          currentPage={page}
          totalPages={Math.ceil(total / limit)}
          onPageChange={setPage}
          hasNextPage={page < Math.ceil(total / limit)}
          hasPrevPage={page > 1}
          nextPage={() => setPage(p => p + 1)}
          prevPage={() => setPage(p => p - 1)}
          totalItems={total}
          startItem={(page - 1) * limit + 1}
          endItem={Math.min(page * limit, total)}
        />
      </Card>

      {/* Start Trip Modal */}
      <Modal isOpen={startModal.isOpen} onClose={() => setStartModal({ isOpen: false, id: null, odometer: '' })} title="Start Dispatch Transit">
        <form onSubmit={handleStartTrip} className="space-y-4">
          <p className="text-sm text-slate-500">Record vehicle mileage to begin the transit log.</p>
          <Input
            label="Start Odometer (km)"
            type="number"
            value={startModal.odometer}
            onChange={(e) => setStartModal(prev => ({ ...prev, odometer: e.target.value }))}
            required
            placeholder="e.g. 24500"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setStartModal({ isOpen: false, id: null, odometer: '' })}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={actionLoading}>Start Trip</Button>
          </div>
        </form>
      </Modal>

      {/* Complete Trip Modal */}
      <Modal isOpen={completeModal.isOpen} onClose={() => setCompleteModal({ isOpen: false, id: null, odometer: '' })} title="Complete Transit Route">
        <form onSubmit={handleCompleteTrip} className="space-y-4">
          <p className="text-sm text-slate-500">Log ending mileage to complete the trip route records.</p>
          <Input
            label="End Odometer (km)"
            type="number"
            value={completeModal.odometer}
            onChange={(e) => setCompleteModal(prev => ({ ...prev, odometer: e.target.value }))}
            required
            placeholder="e.g. 24800"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setCompleteModal({ isOpen: false, id: null, odometer: '' })}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={actionLoading}>Complete Route</Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Trip Modal */}
      <Modal isOpen={cancelModal.isOpen} onClose={() => setCancelModal({ isOpen: false, id: null, reason: '' })} title="Cancel Dispatched Transit">
        <form onSubmit={handleCancelTrip} className="space-y-4">
          <p className="text-sm text-slate-500">Please provide a reason for cancelling this scheduled transit.</p>
          <Input
            label="Cancellation Reason"
            value={cancelModal.reason}
            onChange={(e) => setCancelModal(prev => ({ ...prev, reason: e.target.value }))}
            required
            placeholder="e.g. Breakdowns or route blocks"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setCancelModal({ isOpen: false, id: null, reason: '' })}>Cancel</Button>
            <Button type="submit" variant="danger" isLoading={actionLoading}>Cancel Trip</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
