import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';
import Button from '../../components/common/Button.jsx';

export default function Forbidden() {
  const navigate = useNavigate();
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 mb-6">
        <ShieldAlert size={40} />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white sm:text-5xl">403 - Forbidden Access</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400 max-w-md">
        You do not possess security access permissions to view this logistics module. Please request permissions from the administrator.
      </p>
      <div className="mt-8">
        <Button variant="primary" leftIcon={<Home size={18} />} onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
