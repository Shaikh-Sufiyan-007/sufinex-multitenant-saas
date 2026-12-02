import React from 'react';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const Pagination = ({
  currentPage = 0,
  totalPages = 1,
  totalElements = 0,
  pageSize = 10,
  onPageChange,
}) => {
  if (totalPages <= 1 && totalElements <= pageSize) {
    return null;
  }

  const startRecord = totalElements === 0 ? 0 : currentPage * pageSize + 1;
  const endRecord = Math.min((currentPage + 1) * pageSize, totalElements);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 bg-ow-lightCard dark:bg-ow-card border-t border-ow-lightBorder dark:border-ow-stone/25 rounded-b-2xl">
      <div className="text-xs text-ow-lightMuted dark:text-ow-stone">
        Showing <span className="font-bold text-ow-lightText dark:text-ow-text">{startRecord}</span> to{' '}
        <span className="font-bold text-ow-lightText dark:text-ow-text">{endRecord}</span> of{' '}
        <span className="font-bold text-ow-lightText dark:text-ow-text">{totalElements}</span> results
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
          className="inline-flex items-center px-3 py-1.5 rounded-lg border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs font-semibold text-ow-lightText dark:text-ow-text hover:border-ow-grass/60 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <ChevronLeftIcon sx={{ fontSize: 16 }} className="mr-0.5" />
          Previous
        </button>

        <span className="text-xs text-ow-lightMuted dark:text-ow-stone px-2">
          Page {currentPage + 1} of {Math.max(totalPages, 1)}
        </span>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
          className="inline-flex items-center px-3 py-1.5 rounded-lg border border-ow-lightBorder dark:border-ow-stone/35 bg-ow-lightElevated dark:bg-ow-elevated text-xs font-semibold text-ow-lightText dark:text-ow-text hover:border-ow-grass/60 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Next
          <ChevronRightIcon sx={{ fontSize: 16 }} className="ml-0.5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
