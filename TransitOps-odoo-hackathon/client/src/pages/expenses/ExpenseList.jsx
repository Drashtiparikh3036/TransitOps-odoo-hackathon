import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Check, X, Eye, Receipt, MoreVertical } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { STATUS_COLORS } from '../../constants/status.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { expenseApi } from '../../api/expense.api.js';

import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBox from '../../components/common/SearchBox.jsx';
import FilterPanel from '../../components/common/FilterPanel.jsx';
import Badge from '../../components/common/Badge.jsx';
import Dropdown, { DropdownItem } from '../../components/common/Dropdown.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

const EXPENSE_CATEGORIES = [
  { value: 'fuel', label: 'Fuel' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'toll', label: 'Toll Fees' },
  { value: 'food', label: 'Food / Meals' },
  { value: 'lodging', label: 'Lodging / Accommodation' },
  { value: 'fine', label: 'Traffic Fines' },
  { value: 'other', label: 'Other Miscellaneous' },
];

export default function ExpenseList() {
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

  // Reject modal
  const [rejectModal, setRejectModal] = useState({ isOpen: false, id: null, reason: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchExpenses = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await expenseApi.getAll({
        page,
        limit,
        search: search || undefined,
        category: filters.category || undefined,
        status: filters.status || undefined,
      });
      setData(res.data.data || []);
      setTotal(res.data.meta?.total || 0);
    } catch (error) {
      notifyError('Failed to fetch expenses');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, filters, notifyError]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this expense record?')) return;
    try {
      setIsLoading(true);
      await expenseApi.approve(id);
      notifySuccess('Expense approved');
      fetchExpenses();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to approve expense');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await expenseApi.reject(rejectModal.id, rejectModal.reason);
      notifySuccess('Expense rejected');
      setRejectModal({ isOpen: false, id: null, reason: '' });
      fetchExpenses();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to reject expense');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { 
      key: 'vehicle', 
      label: 'Vehicle/Trip',
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-slate-900 dark:text-white">{row.registration_number || 'General'}</span>
          <span className="text-xs text-slate-500">Trip #: {row.trip_number || 'N/A'}</span>
        </div>
      )
    },
    { key: 'driver_name', label: 'Driver' },
    { 
      key: 'category', 
      label: 'Category', 
      render: (val) => <span className="capitalize">{val}</span>
    },
    { 
      key: 'expense_date', 
      label: 'Date', 
      render: (val) => formatDate(val)
    },
    { 
      key: 'amount', 
      label: 'Amount', 
      render: (val, row) => formatCurrency(val, row.currency)
    },
    { 
      key: 'status', 
      label: 'Status', 
      render: (val) => (
        <Badge variant={val === 'approved' ? 'green' : val === 'rejected' ? 'red' : 'yellow'} dot>
          {val.toUpperCase()}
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
          {can(PERMISSIONS.EXPENSE_READ) && (
            <DropdownItem icon={<Eye size={16} />} onClick={() => navigate(ROUTES.EXPENSES_DETAILS.replace(':id', row.id))}>
              View Details
            </DropdownItem>
          )}
          {can(PERMISSIONS.EXPENSE_APPROVE) && row.status === 'pending' && (
            <DropdownItem icon={<Check size={16} />} onClick={() => handleApprove(row.id)}>
              Approve Expense
            </DropdownItem>
          )}
          {can(PERMISSIONS.EXPENSE_REJECT) && row.status === 'pending' && (
            <DropdownItem icon={<X size={16} />} danger onClick={() => setRejectModal({ isOpen: true, id: row.id, reason: '' })}>
              Reject Expense
            </DropdownItem>
          )}
        </Dropdown>
      )
    }
  ];

  const filterConfig = [
    { key: 'category', label: 'Category', type: 'select', options: EXPENSE_CATEGORIES },
    { key: 'status', label: 'Status', type: 'select', options: [{ label: 'Pending', value: 'pending' }, { label: 'Approved', value: 'approved' }, { label: 'Rejected', value: 'rejected' }] },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Expense Reimbursements</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Audit cargo tolls, driver accommodations, and log fleet expenses
          </p>
        </div>
        <div className="flex items-center gap-3">
          {can(PERMISSIONS.EXPENSE_CREATE) && (
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => navigate(ROUTES.EXPENSES_ADD)}>
              Log Expense
            </Button>
          )}
        </div>
      </div>

      <Card noPadding>
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
          <div className="w-full sm:w-72">
            <SearchBox 
              onSearch={setSearch} 
              placeholder="Search by registration or driver..." 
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
          emptyMessage="No logged expenses matching your query."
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

      {/* Reject Modal */}
      <Modal isOpen={rejectModal.isOpen} onClose={() => setRejectModal({ isOpen: false, id: null, reason: '' })} title="Reject Expense Record">
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <p className="text-sm text-slate-500">Provide an audit reason for rejecting this claim request.</p>
          <Input
            label="Rejection Reason"
            value={rejectModal.reason}
            onChange={(e) => setRejectModal(prev => ({ ...prev, reason: e.target.value }))}
            required
            placeholder="e.g. Missing receipts or invoice discrepancy"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setRejectModal({ isOpen: false, id: null, reason: '' })}>Cancel</Button>
            <Button type="submit" variant="danger" isLoading={actionLoading}>Reject Claim</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
