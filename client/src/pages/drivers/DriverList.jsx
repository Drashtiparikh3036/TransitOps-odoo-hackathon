import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, MoreVertical, Edit2, Eye, Trash2 } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { DRIVER_STATUS, STATUS_COLORS } from '../../constants/status.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { driverApi } from '../../api/driver.api.js';

import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBox from '../../components/common/SearchBox.jsx';
import FilterPanel from '../../components/common/FilterPanel.jsx';
import Dropdown, { DropdownItem } from '../../components/common/Dropdown.jsx';
import Badge from '../../components/common/Badge.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

export default function DriverList() {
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

  const fetchDrivers = async () => {
    try {
      setIsLoading(true);
      // MOCK DATA for Development
      setTimeout(() => {
        const mockData = Array.from({ length: limit }).map((_, i) => ({
          id: `DR-00${i + 1 + (page - 1) * limit}`,
          firstName: ['John', 'Jane', 'Mike', 'Sarah', 'David'][Math.floor(Math.random() * 5)],
          lastName: ['Doe', 'Smith', 'Johnson', 'Williams', 'Brown'][Math.floor(Math.random() * 5)],
          licenseNumber: `DL-${Math.floor(100000 + Math.random() * 900000)}`,
          phone: `+1 555-01${Math.floor(10 + Math.random() * 89)}`,
          status: Object.values(DRIVER_STATUS)[Math.floor(Math.random() * 5)],
          tripsCompleted: Math.floor(10 + Math.random() * 200),
        }));
        
        setData(mockData);
        setTotal(62); // mock total records
        setIsLoading(false);
      }, 800);
      
    } catch (error) {
      notifyError('Failed to fetch drivers');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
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
      setTimeout(() => {
        notifySuccess('Driver deleted successfully');
        setIsDeleting(false);
        setDeleteDialog({ isOpen: false, id: null });
        fetchDrivers();
      }, 1000);
    } catch (error) {
      notifyError('Failed to delete driver');
      setIsDeleting(false);
    }
  };

  const columns = [
    { 
      key: 'name', 
      label: 'Driver Name', 
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <Avatar name={`${row.firstName} ${row.lastName}`} size="sm" />
          <div className="flex flex-col">
            <span className="font-medium text-slate-900 dark:text-white">{row.firstName} {row.lastName}</span>
            <span className="text-xs text-slate-500">{row.id}</span>
          </div>
        </div>
      )
    },
    { key: 'licenseNumber', label: 'License No.', sortable: true },
    { key: 'phone', label: 'Phone' },
    { 
      key: 'tripsCompleted', 
      label: 'Trips', 
      sortable: true,
      align: 'center'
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
          {can(PERMISSIONS.DRIVER_VIEW) && (
            <DropdownItem icon={<Eye size={16} />} onClick={() => navigate(ROUTES.DRIVER_DETAILS.replace(':id', row.id))}>
              View Details
            </DropdownItem>
          )}
          {can(PERMISSIONS.DRIVER_EDIT) && (
            <DropdownItem icon={<Edit2 size={16} />} onClick={() => navigate(ROUTES.DRIVER_EDIT.replace(':id', row.id))}>
              Edit Driver
            </DropdownItem>
          )}
          {can(PERMISSIONS.DRIVER_DELETE) && (
            <>
              <div className="my-1 border-t border-slate-100 dark:border-slate-700"></div>
              <DropdownItem icon={<Trash2 size={16} />} danger onClick={() => setDeleteDialog({ isOpen: true, id: row.id })}>
                Delete Driver
              </DropdownItem>
            </>
          )}
        </Dropdown>
      )
    }
  ];

  const filterConfig = [
    { key: 'status', label: 'Status', type: 'select', options: Object.entries(DRIVER_STATUS).map(([k, v]) => ({ label: k.replace('_', ' '), value: v })) },
  ];

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Drivers</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your fleet's drivers and view their performance
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" leftIcon={<Download size={16} />}>
            Export
          </Button>
          {can(PERMISSIONS.DRIVER_CREATE) && (
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => navigate(ROUTES.DRIVER_ADD)}>
              Add Driver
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
              placeholder="Search by name, license..." 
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
          emptyMessage={search ? "No drivers found matching your search." : "No drivers added yet."}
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
        title="Delete Driver"
        message="Are you sure you want to delete this driver? This action cannot be undone."
        type="danger"
        confirmText="Delete Driver"
        isLoading={isDeleting}
      />
    </div>
  );
}
