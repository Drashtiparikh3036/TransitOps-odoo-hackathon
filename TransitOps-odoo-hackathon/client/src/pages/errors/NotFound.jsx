import { useNavigate } from 'react-router-dom';
import { FileQuestion, Home } from 'lucide-react';
import Button from '../../components/common/Button.jsx';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/40 mb-6">
        <FileQuestion size={40} />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white sm:text-5xl">404 - Page Not Found</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400 max-w-md">
        The page you are looking for doesn't exist or has been relocated to another transit route.
      </p>
      <div className="mt-8">
        <Button variant="primary" leftIcon={<Home size={18} />} onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
