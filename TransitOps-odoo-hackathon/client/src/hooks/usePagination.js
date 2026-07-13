import { useState, useMemo } from 'react';
export const usePagination = (data = [], itemsPerPage = 10) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalItems = data.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const paginatedData = useMemo(() => { const s = (currentPage-1)*itemsPerPage; return data.slice(s, s+itemsPerPage); }, [data, currentPage, itemsPerPage]);
  const goToPage = (p) => { if (p>=1 && p<=totalPages) setCurrentPage(p); };
  const nextPage = () => goToPage(currentPage+1);
  const prevPage = () => goToPage(currentPage-1);
  const resetPage = () => setCurrentPage(1);
  return { currentPage, totalPages, totalItems, paginatedData, itemsPerPage, goToPage, nextPage, prevPage, resetPage, hasNextPage: currentPage<totalPages, hasPrevPage: currentPage>1, startItem: (currentPage-1)*itemsPerPage+1, endItem: Math.min(currentPage*itemsPerPage, totalItems) };
};
