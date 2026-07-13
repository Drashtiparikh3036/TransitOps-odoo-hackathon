import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, FileText, Upload, Download, Calendar, DollarSign } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { maintenanceApi } from '../../api/maintenance.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export default function MaintenanceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  
  const [record, setRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Complete work modal
  const [completeModal, setCompleteModal] = useState({ isOpen: false, finalCost: '' });
  const [actionLoading, setActionLoading] = useState(false);
  
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await maintenanceApi.getById(id);
      setRecord(res.data.data);
    } catch (error) {
      notifyError('Failed to load maintenance records');
      navigate(ROUTES.MAINTENANCE);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate, notifyError]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await maintenanceApi.update(id, { 
        status: 'completed', 
        cost: Number(completeModal.finalCost) 
      });
      notifySuccess('Maintenance record marked completed');
      setCompleteModal({ isOpen: false, finalCost: '' });
      fetchDetails();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to update record');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBillUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('bill', file);

    try {
      setIsUploading(true);
      await maintenanceApi.uploadBill(id, formData);
      notifySuccess('Invoice bill uploaded successfully');
      setFile(null);
      fetchDetails();
    } catch (err) {
      notifyError(err.response?.data?.message || 'Failed to upload bill');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading && !record) return <PageLoader />;
  if (!record) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate(ROUTES.MAINTENANCE)}
            className="text-slate-500"
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-bold text-slate-900 dark:text-white">
              Service Work Order
              <Badge variant={record.status === 'completed' ? 'green' : record.status === 'overdue' ? 'red' : 'yellow'} dot>
                {record.status.toUpperCase()}
              </Badge>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Type: <span className="capitalize">{record.type}</span>
            </p>
          </div>
        </div>
        
        {/* Controls */}
        {record.status !== 'completed' && can(PERMISSIONS.MAINTENANCE_UPDATE) && (
          <div className="flex items-center gap-3">
            <Button variant="primary" leftIcon={<Check size={16} />} onClick={() => setCompleteModal({ isOpen: true, finalCost: record.cost })}>
              Mark Completed
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Task Specifications" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 inline-flex items-center gap-1.5"><DollarSign size={16} /> Cost</span>
                  <span className="font-bold text-slate-900 dark:text-white text-lg">{formatCurrency(record.cost)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 inline-flex items-center gap-1.5"><Calendar size={16} /> Scheduled Date</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{formatDate(record.scheduled_date)}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 inline-flex items-center gap-1.5"><Calendar size={16} /> Next Service Schedule</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{formatDate(record.next_service_date || record.nextServiceDate)}</span>
                </div>
              </div>
            </div>

            {record.description && (
              <div className="mt-6 border-t pt-4">
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-1">Work Description</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-850 p-3 rounded-lg">{record.description}</p>
              </div>
            )}
          </Card>

          {/* Invoice bill attachments */}
          <Card>
            <CardHeader title="Invoice / Bills copy" subtitle="Upload service invoices" />
            
            {record.bill_path ? (
              <div className="flex items-center justify-between border rounded-xl p-4 bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Invoice Bill copy</h4>
                    <p className="text-xs text-slate-500">Service cost breakdown bill</p>
                  </div>
                </div>
                <a 
                  href={`http://localhost:8000/${record.bill_path}`} 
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
                  title="No invoice attached" 
                  description="Upload invoice bill image or PDF copy to archive expense reports."
                />
                
                {can(PERMISSIONS.MAINTENANCE_UPDATE) && (
                  <form onSubmit={handleBillUpload} className="flex flex-col sm:flex-row items-center gap-3 border-t pt-4 border-slate-100 dark:border-slate-800">
                    <input 
                      type="file" 
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="text-xs"
                      required
                    />
                    <Button type="submit" variant="outline" size="sm" isLoading={isUploading} leftIcon={<Upload size={14} />}>
                      Upload invoice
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
            <CardHeader title="Associated Asset" />
            <div className="space-y-4">
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-500">Registration Number</span>
                <span className="font-medium text-slate-800 dark:text-white">{record.registration_number || 'N/A'}</span>
              </div>
              <div className="flex justify-between border-b pb-2 text-sm">
                <span className="text-slate-500">Vehicle Info</span>
                <span className="font-medium text-slate-800 dark:text-white">
                  {record.vehicle_make} {record.vehicle_model}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Complete Modal */}
      <Modal isOpen={completeModal.isOpen} onClose={() => setCompleteModal(prev => ({ ...prev, isOpen: false }))} title="Mark Maintenance Completed">
        <form onSubmit={handleCompleteSubmit} className="space-y-4">
          <Input
            label="Final Work Cost (USD)"
            type="number"
            value={completeModal.finalCost}
            onChange={(e) => setCompleteModal(prev => ({ ...prev, finalCost: e.target.value }))}
            required
            placeholder="Record final billing amount"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setCompleteModal(prev => ({ ...prev, isOpen: false }))}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={actionLoading}>Submit Completion</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
