import Modal from './Modal.jsx';
import Button from './Button.jsx';
import { AlertTriangle, Info, AlertCircle } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning', // warning, danger, info
  isLoading = false,
}) {
  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-500" />;
      case 'info':
        return <Info className="h-6 w-6 text-blue-600 dark:text-blue-500" />;
      case 'warning':
      default:
        return <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-500" />;
    }
  };

  const getIconBg = () => {
    switch (type) {
      case 'danger':
        return 'bg-red-100 dark:bg-red-900/30';
      case 'info':
        return 'bg-blue-100 dark:bg-blue-900/30';
      case 'warning':
      default:
        return 'bg-yellow-100 dark:bg-yellow-900/30';
    }
  };

  const getConfirmButtonVariant = () => {
    switch (type) {
      case 'danger':
        return 'danger';
      case 'info':
        return 'primary';
      case 'warning':
      default:
        return 'primary';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="flex flex-col items-center p-2 text-center sm:flex-row sm:items-start sm:text-left">
        <div className={`mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full sm:mx-0 sm:h-10 sm:w-10 ${getIconBg()}`}>
          {getIcon()}
        </div>
        <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
          <h3 className="text-lg font-semibold leading-6 text-slate-900 dark:text-white">
            {title}
          </h3>
          <div className="mt-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {message}
            </p>
          </div>
        </div>
      </div>
      
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={isLoading} className="w-full sm:w-auto">
          {cancelText}
        </Button>
        <Button variant={getConfirmButtonVariant()} onClick={onConfirm} isLoading={isLoading} className="w-full sm:w-auto">
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}
