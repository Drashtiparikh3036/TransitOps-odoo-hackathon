import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { ROUTES } from '../../constants/routes.js';
import { useNotification } from '../../hooks/useNotification.js';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import FileUpload from '../../components/common/FileUpload.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';

export default function VehicleDocuments() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();
  
  const [vehicle, setVehicle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setIsLoading(true);
        setTimeout(() => {
          setVehicle({ id, registrationNumber: 'ABC-1234', make: 'Toyota', model: 'Camry' });
          setIsLoading(false);
        }, 800);
      } catch (error) {
        notifyError('Failed to load vehicle details');
        navigate(ROUTES.VEHICLES);
      }
    };
    fetchDetails();
  }, [id, navigate, notifyError]);

  const handleFileUpload = (files) => {
    notifySuccess('File(s) uploaded successfully (mock)');
  };

  if (isLoading) return <PageLoader />;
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
            {vehicle.registrationNumber} • Manage insurance, registration, and other docs
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader title="Upload Document" />
            <FileUpload 
              onFileSelect={handleFileUpload} 
              multiple 
              accept=".pdf,.jpg,.png,.jpeg"
              label="Select files to upload"
            />
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <EmptyState 
            icon={FileText} 
            title="No documents found" 
            description="Upload documents like insurance or registration using the panel on the left."
          />
        </div>
      </div>
    </div>
  );
}
