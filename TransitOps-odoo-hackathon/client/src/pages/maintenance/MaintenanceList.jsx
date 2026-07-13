import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Check, Eye, Trash2, Wrench, MoreVertical } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { STATUS_COLORS } from '../../constants/status.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { maintenanceApi } from '../../api/maintenance.api.js';

import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBox from '../../components/common/SearchBox.jsx';
import FilterPanel from '../../components/common/FilterPanel.jsx';
import Badge from '../../components/common/Badge.jsx';
import Dropdown, { DropdownItem } from '../../components/common/Dropdown.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

const MAINTENANCE_TYPES = [
  { value: 'routine', label: 'Routine Servicing' },
  { value: 'repair', label: 'Repair Work' },
  { value: 'inspection', label: 'Inspection / Audit' },
  { value: 'breakdown', label: 'Breakdown Recovery' },
  { value: 'other', label: 'Other Type' },
];

export default function MaintenanceList() {
  const navigate = useNavigate();
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});

  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, id: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchRecords = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await maintenanceApi.getAll({
        page,
        limit,
        search: search || undefined,
        status: filters.status || undefined,
        type: filters.type || undefined,
      });
      setData(res.data.data || []);
      setTotal(res.data.meta?.total || 0);
    } catch (error) {
      notifyError('Failed to fetch maintenance records');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, filters, notifyError]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await maintenanceApi.delete(deleteDialog.id);
      notifySuccess('Maintenance record deleted');
      setDeleteDialog({ isOpen: false, id: null });
      fetchRecords();
    } catch (error) {
      notifyError('Failed to delete maintenance record');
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
    { 
      key: 'type', 
      label: 'Work Type', 
      render: (val) => <span className="capitalize">{val}</span>
    },
    { 
      key: 'scheduled_date', 
      label: 'Date Scheduled', 
      render: (val) => formatDate(val)
    },
    { 
      key: 'cost', 
      label: 'Cost', 
      render: (val) => formatCurrency(val)
    },
    { 
      key: 'status', 
      label: 'Status', 
      render: (val) => (
        <Badge variant={val === 'completed' ? 'green' : val === 'overdue' ? 'red' : 'yellow'} dot>
          {val.replace('_', ' ').toUpperCase()}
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
          {can(PERMISSIONS.MAINTENANCE_READ) && (
            <DropdownItem icon={<Eye size={16} />} onClick={() => navigate(ROUTES.MAINTENANCE_DETAILS.replace(':id', row.id))}>
              View Details
            </DropdownItem>
          )}
          {can(PERMISSIONS.MAINTENANCE_DELETE) && (
            <>
              <div className="my-1 border-t border-slate-100 dark:border-slate-700"></div>
              <DropdownItem icon={<Trash2 size={16} />} danger onClick={() => setDeleteDialog({ isOpen: true, id: row.id })}>
                Delete Record
              </DropdownItem>
            </>
          )}
        </Dropdown>
      )
    }
  ];

  const filterConfig = [
    { key: 'type', label: 'Type', type: 'select', options: MAINTENANCE_TYPES },
    { key: 'status', label: 'Status', type: 'select', options: [{ label: 'Scheduled', value: 'scheduled' }, { label: 'In Progress', value: 'in_progress' }, { label: 'Completed', value: 'completed' }, { label: 'Overdue', value: 'overdue' }] },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Maintenance Logging</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Schedule routine vehicle servicing, log repairs, and manage fleet health logs
          </p>
        </div>
        <div className="flex items-center gap-3">
          {can(PERMISSIONS.MAINTENANCE_CREATE) && (
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => navigate(ROUTES.MAINTENANCE_ADD)}>
              Schedule Work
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
          emptyMessage="No logged maintenance records matching filters."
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
        title="Delete Maintenance Record"
        message="Are you sure you want to delete this maintenance entry? This operation cannot be undone."
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
