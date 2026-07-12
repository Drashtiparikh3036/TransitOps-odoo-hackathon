import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import Button from './Button.jsx';

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
  totalItems,
  startItem,
  endItem,
}) {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 px-6 py-4 sm:flex-row dark:border-slate-700">
      <div className="text-sm text-slate-500 dark:text-slate-400">
        Showing <span className="font-medium text-slate-900 dark:text-white">{startItem}</span> to{' '}
        <span className="font-medium text-slate-900 dark:text-white">{endItem}</span> of{' '}
        <span className="font-medium text-slate-900 dark:text-white">{totalItems}</span> results
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          onClick={prevPage}
          disabled={!hasPrevPage}
          className="h-8 w-8"
          title="Previous page"
        >
          <ChevronLeft size={16} />
        </Button>

        {getPageNumbers().map((page, index) => (
          <div key={index}>
            {page === '...' ? (
              <div className="flex h-8 w-8 items-center justify-center text-slate-400">
                <MoreHorizontal size={16} />
              </div>
            ) : (
              <Button
                variant={currentPage === page ? 'primary' : 'outline'}
                size="icon"
                onClick={() => onPageChange(page)}
                className={`h-8 w-8 text-sm ${currentPage === page ? '' : 'text-slate-600 dark:text-slate-300'}`}
              >
                {page}
              </Button>
            )}
          </div>
        ))}

        <Button
          variant="outline"
          size="icon"
          onClick={nextPage}
          disabled={!hasNextPage}
          className="h-8 w-8"
          title="Next page"
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
