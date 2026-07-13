import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, Shield, Calendar, Phone, Mail, FileText, Upload, Download } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { DRIVER_STATUS, STATUS_COLORS } from '../../constants/status.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { driverApi } from '../../api/driver.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import { formatDate } from '../../utils/formatters.js';

const DOC_TYPES = [
  { value: 'license', label: 'Driving License copy' },
  { value: 'medical', label: 'Medical Fitness Certificate' },
  { value: 'pcc', label: 'Police Clearance Certificate' },
  { value: 'other', label: 'Other Document' },
];

export default function DriverDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  
  const [driver, setDriver] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Document Upload form states
  const [docType, setDocType] = useState('license');
  const [docName, setDocName] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await driverApi.getById(id);
      const d = res.data.data;
      setDriver(d);
      setDocuments(d.documents || []);
    } catch (error) {
      notifyError('Failed to load driver details');
      navigate(ROUTES.DRIVERS);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate, notifyError]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await driverApi.delete(id);
      notifySuccess('Driver deleted successfully');
      setDeleteDialog(false);
      navigate(ROUTES.DRIVERS);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to delete driver');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      notifyError('Please select a file to upload');
      return;
    }

    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentType', docType);
    formData.append('documentName', docName || file.name);
    if (issueDate) formData.append('issueDate', issueDate);
    if (expiryDate) formData.append('expiryDate', expiryDate);

    try {
      setIsUploading(true);
      await driverApi.uploadDocument(id, formData);
      notifySuccess('Document uploaded successfully');
      
      setDocType('license');
      setDocName('');
      setIssueDate('');
      setExpiryDate('');
      setFile(null);
      
      // Refresh details to load new docs
      fetchDetails();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to upload document');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading && !driver) return <PageLoader />;
  if (!driver) return null;

  const fullName = `${driver.first_name || driver.firstName || ''} ${driver.last_name || driver.lastName || ''}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate(ROUTES.DRIVERS)}
            className="text-slate-500"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="flex items-center gap-3">
            <Avatar name={fullName} size="lg" />
            <div>
              <h1 className="flex items-center gap-3 text-2xl font-bold text-slate-900 dark:text-white">
                {fullName}
                <Badge variant={STATUS_COLORS[driver.status] || 'default'} dot>
                  {driver.status.toUpperCase()}
                </Badge>
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                License No: {driver.license_number || driver.licenseNumber}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {can(PERMISSIONS.DRIVER_UPDATE) && (
            <Button variant="outline" leftIcon={<Edit2 size={16} />} onClick={() => navigate(ROUTES.DRIVER_EDIT.replace(':id', id))}>
              Edit
            </Button>
          )}
          {can(PERMISSIONS.DRIVER_DELETE) && (
            <Button variant="danger" leftIcon={<Trash2 size={16} />} onClick={() => setDeleteDialog(true)}>
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Info Column */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader title="Contact Info" />
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                <Mail size={18} className="text-slate-400" />
                <span className="text-sm truncate">{driver.email || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                <Phone size={18} className="text-slate-400" />
                <span className="text-sm">{driver.phone || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                <Calendar size={18} className="text-slate-400" />
                <span className="text-sm">License Expiry: {formatDate(driver.license_expiry_date || driver.licenseExpiryDate)}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Documents Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Upload Document Copy" subtitle="Verification files or driving permits" />
            <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Document Type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                options={DOC_TYPES}
                required
              />
              <Input
                label="Document Name"
                placeholder="e.g. DL Front/Back Page"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                required
              />
              <Input
                label="Expiry Date"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Select File
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    required
                  />
                </div>
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isUploading}
                  leftIcon={<Upload size={16} />}
                >
                  Upload File
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <CardHeader title="Driver Documents" />
            {documents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documents.map((doc) => {
                  const isExpired = doc.expiry_date && new Date(doc.expiry_date) < new Date();
                  return (
                    <div 
                      key={doc.id} 
                      className={`flex flex-col justify-between border rounded-xl p-4 bg-slate-50/50 dark:bg-slate-800/30
                        ${isExpired ? 'border-red-200 dark:border-red-950/40' : 'border-slate-100 dark:border-slate-800'}
                      `}
                    >
                      <div className="flex gap-3">
                        <div className="p-3 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40">
                          <FileText size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate max-w-[180px]">{doc.document_name}</h4>
                          <p className="text-xs text-slate-500 capitalize">{doc.document_type.replace('_', ' ')}</p>
                          {doc.expiry_date && (
                            <p className={`text-xs mt-1 ${isExpired ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
                              Expiry: {formatDate(doc.expiry_date)}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-4">
                        <a 
                          href={`http://localhost:8000/${doc.file_path}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
                        >
                          <Download size={14} />
                          Download
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState 
                icon={FileText} 
                title="No documents uploaded" 
                description="Upload the driver's commercial license verification files above."
              />
            )}
          </Card>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Driver"
        message="Are you sure you want to delete this driver? This action cannot be undone."
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
