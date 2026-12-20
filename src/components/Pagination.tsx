import { getPaginationRange } from '../utils/catalogParams.ts';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

interface PageButtonListProps {
  pageItems: (number | 'ellipsis')[];
  currentPage: number;
  onPageChange: (page: number) => void;
}

function PageButtonList({ pageItems, currentPage, onPageChange }: PageButtonListProps) {
  return pageItems.map((item, index) => {
    if (item === 'ellipsis') {
      return (
        <span key={`ellipsis-${index}`} className="page-ellipsis" aria-hidden="true">
          …
        </span>
      );
    }

    return (
      <button
        key={item}
        type="button"
        className="page-btn tabular-nums"
        aria-current={item === currentPage ? 'page' : undefined}
        aria-label={`Page ${item}`}
        onClick={() => {
          if (item !== currentPage) {
            onPageChange(item);
          }
        }}
      >
        {item}
      </button>
    );
  });
}

export function Pagination({ currentPage, totalPages, totalCount, onPageChange }: PaginationProps) {
  const pageItems = getPaginationRange(currentPage, totalPages);

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination-status tabular-nums">
        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> · {totalCount}{' '}
        characters
      </p>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </button>

        <PageButtonList
          pageItems={pageItems}
          currentPage={currentPage}
          onPageChange={onPageChange}
        />

        <button
          type="button"
          className="page-btn"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
