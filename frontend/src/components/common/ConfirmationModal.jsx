import React from 'react';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const ConfirmationModal = ({
  isOpen,
  title,
  message,
  confirmText,
  confirmLabel,
  cancelText = 'Cancel',
  isDanger = false,
  isLoading = false,
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  const actionText = confirmText || confirmLabel || 'Confirm';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ow-bg/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-ow-lightCard dark:bg-ow-card p-6 shadow-xl border border-ow-lightBorder dark:border-ow-stone/35 transition-all">
        <div className="flex items-start space-x-4">
          <div
            className={`p-3 rounded-xl flex-shrink-0 border ${
              isDanger
                ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-900'
                : 'bg-ow-grass/15 text-ow-emerald border-ow-grass/35 dark:text-ow-grass'
            }`}
          >
            <WarningAmberIcon sx={{ fontSize: 24 }} />
          </div>

          <div className="flex-1">
            <h3 className="text-base font-bold text-ow-lightText dark:text-ow-text">
              {title}
            </h3>
            <p className="mt-1 text-sm text-ow-lightMuted dark:text-ow-text/75">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl border border-ow-lightBorder dark:border-ow-stone/40 bg-ow-lightElevated dark:bg-ow-elevated text-sm font-semibold text-ow-lightText dark:text-ow-text hover:opacity-90 disabled:opacity-50 transition"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 shadow-sm transition ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-ow-grass hover:bg-ow-emerald text-ow-bg border-b-2 border-ow-emerald'
            }`}
          >
            {isLoading ? 'Processing...' : actionText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
