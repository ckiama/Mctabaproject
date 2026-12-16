import { useNotifications } from '../context/NotificationContext';

export default function ToastNotification() {
  const { toasts, dismissToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const isFailure = toast.type === 'payment_failed';
        return (
          <div
            key={toast.toastId}
            className={`pointer-events-auto bg-white rounded-xl shadow-lg border-l-4 p-4 flex items-start justify-between gap-3 ${
              isFailure ? 'border-red-500' : 'border-green-600'
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900">{toast.title}</p>
              <p className="text-xs text-gray-600 mt-0.5 break-words">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.toastId)}
              aria-label="Dismiss notification"
              className="text-gray-400 hover:text-gray-600 text-sm leading-none cursor-pointer"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
