import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Trash2, Calendar, File, Download, Upload } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { useNotification } from '../../hooks/useNotification.js';
import { vehicleApi } from '../../api/vehicle.api.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import Badge from '../../components/common/Badge.jsx';
import { formatDate } from '../../utils/formatters.js';

const DOC_TYPES = [
  { value: 'registration', label: 'Registration (RC)' },
  { value: 'insurance', label: 'Insurance Policy' },
  { value: 'fitness', label: 'Fitness Certificate' },
  { value: 'puc', label: 'PUC / Pollution Certificate' },
  { value: 'permit', label: 'National/State Permit' },
  { value: 'other', label: 'Other Document' },
];

export default function VehicleDocuments() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();
  
  const [vehicle, setVehicle] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  // Form states
  const [docType, setDocType] = useState('registration');
  const [docName, setDocName] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState(null);

  const fetchDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const vehicleRes = await vehicleApi.getById(id);
      setVehicle(vehicleRes.data.data);
      
      const docsRes = await vehicleApi.getDocuments(id);
      setDocuments(docsRes.data.data || []);
    } catch (error) {
      notifyError('Failed to load vehicle documents');
      navigate(ROUTES.VEHICLES);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate, notifyError]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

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
    if (notes) formData.append('notes', notes);

    try {
      setIsUploading(true);
      await vehicleApi.uploadDocument(id, formData);
      notifySuccess('Document uploaded successfully');
      
      // Reset Form
      setDocType('registration');
      setDocName('');
      setIssueDate('');
      setExpiryDate('');
      setNotes('');
      setFile(null);
      e.target.reset();

      // Refresh list
      const docsRes = await vehicleApi.getDocuments(id);
      setDocuments(docsRes.data.data || []);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to upload document');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      setIsLoading(true);
      await vehicleApi.deleteDocument(id, docId);
      notifySuccess('Document deleted successfully');
      
      // Refresh list
      const docsRes = await vehicleApi.getDocuments(id);
      setDocuments(docsRes.data.data || []);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to delete document');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !vehicle) return <PageLoader />;
  if (!vehicle) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate(ROUTES.VEHICLE_DETAILS.replace(':id', id))}
          className="text-slate-500"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Documents: {vehicle.make} {vehicle.model}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {vehicle.registration_number || vehicle.registrationNumber} • Manage compliance, insurance, and fitness papers
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upload Panel */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader title="Upload Document" subtitle="Add RC, fitness, insurance policies" />
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <Select
                label="Document Type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                options={DOC_TYPES}
                required
              />

              <Input
                label="Document Name"
                placeholder="e.g. FY26 Insurance Policy"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Issue Date"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                />
                <Input
                  label="Expiry Date"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>

              <Input
                label="Notes / Comments"
                placeholder="Add details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Select File
                </label>
                <div className="flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer relative">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="text-center">
                    <Upload className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {file ? file.name : 'Click to select or drag file here'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">PDF, JPG, PNG (Max 10MB)</p>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isUploading}
                leftIcon={<Upload size={16} />}
              >
                Upload Document
              </Button>
            </form>
          </Card>
        </div>

        {/* Listing Panel */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader title="Registered Documents" subtitle="Currently active records" />
            
            {documents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documents.map((doc) => {
                  const isExpired = doc.expiry_date && new Date(doc.expiry_date) < new Date();
                  return (
                    <div 
                      key={doc.id} 
                      className={`flex flex-col justify-between border rounded-xl p-4 hover:shadow-md transition-shadow bg-slate-50/50 dark:bg-slate-800/30
                        ${isExpired ? 'border-red-200 dark:border-red-950/40' : 'border-slate-100 dark:border-slate-800'}
                      `}
                    >
                      <div className="flex gap-3">
                        <div className={`p-3 rounded-lg self-start ${isExpired ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600 dark:bg-blue-950/40'}`}>
                          <FileText size={20} />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate max-w-[180px]">{doc.document_name}</h4>
                          <p className="text-xs text-slate-500 capitalize">{doc.document_type.replace('_', ' ')}</p>
                          {doc.expiry_date && (
                            <p className={`text-xs inline-flex items-center gap-1 mt-1 ${isExpired ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
                              <Calendar size={12} />
                              Expires: {formatDate(doc.expiry_date)}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-4">
                        <a 
                          href={`http://localhost:8000/${doc.file_path}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                        >
                          <Download size={14} />
                          Download
                        </a>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                          onClick={() => handleDelete(doc.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState 
                icon={FileText} 
                title="No documents found" 
                description="Upload compliance certificates, registration forms, or state permits using the panel on the left."
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
