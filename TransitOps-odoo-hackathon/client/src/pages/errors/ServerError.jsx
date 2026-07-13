import { useNavigate } from 'react-router-dom';
import { AlertOctagon, RotateCw } from 'lucide-react';
import Button from '../../components/common/Button.jsx';

export default function ServerError() {
  const navigate = useNavigate();
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/40 mb-6">
        <AlertOctagon size={40} />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white sm:text-5xl">500 - Server Connection Failed</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400 max-w-md">
        An internal database server connection error occurred. Our fleet servers might be undergoing updates.
      </p>
      <div className="mt-8">
        <Button variant="primary" leftIcon={<RotateCw size={18} />} onClick={() => window.location.reload()}>
          Retry Connection
        </Button>
      </div>
    </div>
  );
}
