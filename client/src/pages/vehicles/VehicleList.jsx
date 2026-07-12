import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Filter as FilterIcon, MoreVertical, Edit2, Eye, Trash2 } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { VEHICLE_STATUS, VEHICLE_TYPES, STATUS_COLORS } from '../../constants/status.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { vehicleApi } from '../../api/vehicle.api.js';

import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBox from '../../components/common/SearchBox.jsx';
import FilterPanel from '../../components/common/FilterPanel.jsx';
import Dropdown, { DropdownItem } from '../../components/common/Dropdown.jsx';
import Badge from '../../components/common/Badge.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

export default function VehicleList() {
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
  const [sortData, setSortData] = useState({ column: 'createdAt', direction: 'desc' });
  
  // Dialogs
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, id: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchVehicles = async () => {
    try {
      setIsLoading(true);
      // Actual API call
      // const response = await vehicleApi.getAll({
      //   page, limit, search, sort: sortData.column, order: sortData.direction, ...filters
      // });
      // setData(response.data);
      // setTotal(response.total);

      // MOCK DATA for Development
      setTimeout(() => {
        const mockData = Array.from({ length: limit }).map((_, i) => ({
          id: `VH-00${i + 1 + (page - 1) * limit}`,
          registrationNumber: `ABC-${1000 + i + (page - 1) * limit}`,
          make: 'Toyota',
          model: 'Camry',
          year: 2022,
          type: 'sedan',
          status: Object.values(VEHICLE_STATUS)[Math.floor(Math.random() * 6)],
          mileage: 15000 + Math.random() * 50000,
        }));
        
        setData(mockData);
        setTotal(45); // mock total records
        setIsLoading(false);
      }, 800);
      
    } catch (error) {
      notifyError('Failed to fetch vehicles');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [page, search, filters, sortData]);

  const handleSort = (column) => {
    setSortData(prev => ({
      column,
      direction: prev.column === column && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      // await vehicleApi.delete(deleteDialog.id);
      setTimeout(() => {
        notifySuccess('Vehicle deleted successfully');
        setIsDeleting(false);
        setDeleteDialog({ isOpen: false, id: null });
        fetchVehicles();
      }, 1000);
    } catch (error) {
      notifyError('Failed to delete vehicle');
      setIsDeleting(false);
    }
  };

  const columns = [
    { key: 'registrationNumber', label: 'Registration', sortable: true },
    { 
      key: 'make', 
      label: 'Vehicle Info',
      render: (val, row) => (
        <div className="flex flex-col">
          <span className="font-medium text-slate-900 dark:text-white">{row.make} {row.model}</span>
          <span className="text-xs text-slate-500">{row.year} • {row.type.toUpperCase()}</span>
        </div>
      )
    },
    { 
      key: 'mileage', 
      label: 'Mileage', 
      sortable: true,
      render: (val) => `${Math.floor(val).toLocaleString()} km`
    },
    { 
      key: 'status', 
      label: 'Status', 
      sortable: true,
      render: (val) => (
        <Badge variant={STATUS_COLORS[val] || 'default'} dot>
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
          {can(PERMISSIONS.VEHICLE_VIEW) && (
            <DropdownItem icon={<Eye size={16} />} onClick={() => navigate(ROUTES.VEHICLE_DETAILS.replace(':id', row.id))}>
              View Details
            </DropdownItem>
          )}
          {can(PERMISSIONS.VEHICLE_EDIT) && (
            <DropdownItem icon={<Edit2 size={16} />} onClick={() => navigate(ROUTES.VEHICLE_EDIT.replace(':id', row.id))}>
              Edit Vehicle
            </DropdownItem>
          )}
          {can(PERMISSIONS.VEHICLE_DELETE) && (
            <>
              <div className="my-1 border-t border-slate-100 dark:border-slate-700"></div>
              <DropdownItem icon={<Trash2 size={16} />} danger onClick={() => setDeleteDialog({ isOpen: true, id: row.id })}>
                Delete Vehicle
              </DropdownItem>
            </>
          )}
        </Dropdown>
      )
    }
  ];

  const filterConfig = [
    { key: 'status', label: 'Status', type: 'select', options: Object.entries(VEHICLE_STATUS).map(([k, v]) => ({ label: k.replace('_', ' '), value: v })) },
    { key: 'type', label: 'Vehicle Type', type: 'select', options: VEHICLE_TYPES },
  ];

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Vehicles</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your fleet's vehicles, statuses, and details
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" leftIcon={<Download size={16} />}>
            Export
          </Button>
          {can(PERMISSIONS.VEHICLE_CREATE) && (
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => navigate(ROUTES.VEHICLE_ADD)}>
              Add Vehicle
            </Button>
          )}
        </div>
      </div>

      <Card noPadding>
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
          <div className="w-full sm:w-72">
            <SearchBox 
              onSearch={setSearch} 
              placeholder="Search by registration, make, model..." 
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

        {/* Table */}
        <Table 
          columns={columns}
          data={data}
          isLoading={isLoading}
          onSort={handleSort}
          sortColumn={sortData.column}
          sortDirection={sortData.direction}
          emptyMessage={search ? "No vehicles found matching your search." : "No vehicles added yet."}
        />

        {/* Pagination */}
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

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={() => setDeleteDialog({ isOpen: false, id: null })}
        onConfirm={handleDelete}
        title="Delete Vehicle"
        message="Are you sure you want to delete this vehicle? This action cannot be undone and will remove all associated trip and maintenance records."
        type="danger"
        confirmText="Delete Vehicle"
        isLoading={isDeleting}
      />
    </div>
  );
}
