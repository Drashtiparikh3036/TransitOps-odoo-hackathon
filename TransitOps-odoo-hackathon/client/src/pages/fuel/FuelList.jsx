import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Fuel, Trash2, Calendar, FileText, Upload } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { fuelApi } from '../../api/fuel.api.js';

import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBox from '../../components/common/SearchBox.jsx';
import Badge from '../../components/common/Badge.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export default function FuelList() {
  const navigate = useNavigate();
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, id: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLogs = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fuelApi.getAll({
        page,
        limit,
        search: search || undefined,
      });
      setData(res.data.data || []);
      setTotal(res.data.meta?.total || 0);
    } catch (error) {
      notifyError('Failed to fetch fuel logs');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, search, notifyError]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await fuelApi.delete(deleteDialog.id);
      notifySuccess('Fuel log entry removed');
      setDeleteDialog({ isOpen: false, id: null });
      fetchLogs();
    } catch (error) {
      notifyError('Failed to delete fuel log entry');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    { 
      key: 'vehicle', 
      label: 'Vehicle',
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-slate-900 dark:text-white">{row.registration_number || 'N/A'}</span>
          <span className="text-xs text-slate-500">{row.vehicle_make} {row.vehicle_model}</span>
        </div>
      )
    },
    { key: 'driver_name', label: 'Logged By' },
    { 
      key: 'fuel_date', 
      label: 'Date & Time', 
      render: (val) => formatDate(val, true)
    },
    { 
      key: 'quantity_liters', 
      label: 'Volume', 
      render: (val) => `${val} Liters`
    },
    { 
      key: 'odometer', 
      label: 'Odometer', 
      render: (val) => `${val?.toLocaleString()} km`
    },
    { 
      key: 'total_amount', 
      label: 'Total Cost', 
      render: (val) => formatCurrency(val)
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-2">
          {can(PERMISSIONS.FUEL_DELETE) && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-red-500 hover:bg-red-50"
              onClick={() => setDeleteDialog({ isOpen: true, id: row.id })}
            >
              <Trash2 size={16} />
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Fuel Logs</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track fuel fills, log expenditures, and manage fuel usage efficiency metrics
          </p>
        </div>
        <div className="flex items-center gap-3">
          {can(PERMISSIONS.FUEL_CREATE) && (
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => navigate(ROUTES.FUEL_ADD)}>
              Log Refuelling
            </Button>
          )}
        </div>
      </div>

      <Card noPadding>
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
          <div className="w-full sm:w-72">
            <SearchBox 
              onSearch={setSearch} 
              placeholder="Search by registration number..." 
            />
          </div>
        </div>

        <Table 
          columns={columns}
          data={data}
          isLoading={isLoading}
          emptyMessage="No fuel log records registered yet."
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

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={() => setDeleteDialog({ isOpen: false, id: null })}
        onConfirm={handleDelete}
        title="Delete Fuel Log Entry"
        message="Are you sure you want to remove this log entry? This operation is permanent."
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
