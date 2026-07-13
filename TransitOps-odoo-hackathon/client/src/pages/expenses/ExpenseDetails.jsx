import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, X, FileText, Upload, Download, Calendar, Tag, Shield, DollarSign } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { expenseApi } from '../../api/expense.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export default function ExpenseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  
  const [expense, setExpense] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Reject modal
  const [rejectModal, setRejectModal] = useState({ isOpen: false, reason: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await expenseApi.getById(id);
      setExpense(res.data.data);
    } catch (error) {
      notifyError('Failed to load expense details');
      navigate(ROUTES.EXPENSES);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate, notifyError]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleApprove = async () => {
    if (!window.confirm('Approve this expense record?')) return;
    try {
      setActionLoading(true);
      await expenseApi.approve(id);
      notifySuccess('Expense approved');
      fetchDetails();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to approve expense');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await expenseApi.reject(id, rejectModal.reason);
      notifySuccess('Expense rejected');
      setRejectModal({ isOpen: false, reason: '' });
      fetchDetails();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to reject expense');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReceiptUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('receipt', file);

    try {
      setIsUploading(true);
      await expenseApi.uploadReceipt(id, formData);
      notifySuccess('Receipt uploaded successfully');
      setFile(null);
      fetchDetails();
    } catch (err) {
      notifyError(err.response?.data?.message || 'Failed to upload receipt');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading && !expense) return <PageLoader />;
  if (!expense) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
            <h1 className="flex items-center gap-3 text-2xl font-bold text-slate-900 dark:text-white">
              Expense Voucher
              <Badge variant={expense.status === 'approved' ? 'green' : expense.status === 'rejected' ? 'red' : 'yellow'} dot>
                {expense.status.toUpperCase()}
              </Badge>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Claim Category: <span className="capitalize">{expense.category}</span>
            </p>
          </div>
        </div>
        
        {/* Claim Controls */}
        {expense.status === 'pending' && (
          <div className="flex items-center gap-3">
            {can(PERMISSIONS.EXPENSE_APPROVE) && (
              <Button variant="primary" leftIcon={<Check size={16} />} onClick={handleApprove} isLoading={actionLoading}>
                Approve claim
              </Button>
            )}
            {can(PERMISSIONS.EXPENSE_REJECT) && (
              <Button variant="danger" leftIcon={<X size={16} />} onClick={() => setRejectModal({ isOpen: true, reason: '' })}>
                Reject claim
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Expenditure Details" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 inline-flex items-center gap-1.5"><DollarSign size={16} /> Claim Amount</span>
                  <span className="font-bold text-slate-900 dark:text-white text-lg">{formatCurrency(expense.amount, expense.currency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 inline-flex items-center gap-1.5"><Calendar size={16} /> Date of Expense</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{formatDate(expense.expense_date)}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 inline-flex items-center gap-1.5"><Tag size={16} /> Category</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{expense.category}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 inline-flex items-center gap-1.5"><Shield size={16} /> Status</span>
                  <Badge variant={expense.status === 'approved' ? 'green' : expense.status === 'rejected' ? 'red' : 'yellow'}>
                    {expense.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>

            {expense.description && (
              <div className="mt-6 border-t pt-4">
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-1">Audit description</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-850 p-3 rounded-lg">{expense.description}</p>
              </div>
            )}

            {expense.status === 'rejected' && expense.rejection_reason && (
              <div className="mt-4 border-l-4 border-red-500 bg-red-50 dark:bg-red-950/20 p-4">
                <h4 className="font-semibold text-sm text-red-800 dark:text-red-400 mb-1">Rejection Reason</h4>
                <p className="text-sm text-red-700 dark:text-red-300">{expense.rejection_reason}</p>
              </div>
            )}
          </Card>

          {/* Receipt attachments */}
          <Card>
            <CardHeader title="Claim Receipt Attachment" subtitle="Voucher proof files" />
            
            {expense.receipt_path ? (
              <div className="flex items-center justify-between border rounded-xl p-4 bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Receipt copy</h4>
                    <p className="text-xs text-slate-500">File uploaded for claims validation</p>
                  </div>
                </div>
                <a 
                  href={`http://localhost:8000/${expense.receipt_path}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-semibold"
                >
                  <Download size={14} />
                  Download
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                <EmptyState 
                  icon={FileText} 
                  title="No receipt attached" 
                  description="Upload expense receipt image or PDF file to backup this reimbursement claim."
                />
                
                {expense.status === 'pending' && (
                  <form onSubmit={handleReceiptUpload} className="flex flex-col sm:flex-row items-center gap-3 border-t pt-4 border-slate-100 dark:border-slate-800">
                    <input 
                      type="file" 
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="text-xs"
                      required
                    />
                    <Button type="submit" variant="outline" size="sm" isLoading={isUploading} leftIcon={<Upload size={14} />}>
                      Upload receipt
                    </Button>
                  </form>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Link info */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader title="Associated Assets" />
            <div className="space-y-4">
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-500">Vehicle</span>
                <span className="font-medium text-slate-800 dark:text-white">{expense.registration_number || 'N/A'}</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-500">Driver</span>
                <span className="font-medium text-slate-800 dark:text-white">{expense.driver_name || 'N/A'}</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-500">Trip Reference</span>
                <span className="font-medium text-slate-800 dark:text-white">
                  {expense.trip_number ? `Trip #${expense.trip_number}` : 'N/A'}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal isOpen={rejectModal.isOpen} onClose={() => setRejectModal(prev => ({ ...prev, isOpen: false }))} title="Reject Reimbursement Request">
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <Input
            label="Reason for Rejection"
            value={rejectModal.reason}
            onChange={(e) => setRejectModal(prev => ({ ...prev, reason: e.target.value }))}
            required
            placeholder="State why claim is rejected"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setRejectModal(prev => ({ ...prev, isOpen: false }))}>Cancel</Button>
            <Button type="submit" variant="danger" isLoading={actionLoading}>Reject Claim</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
