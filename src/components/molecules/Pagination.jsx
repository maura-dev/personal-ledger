import Button from '../atoms/Button.jsx';

export default function Pagination({ page, pageCount, total, pageSize, onPageChange, label }) {
  if (total <= pageSize) return null;
  const firstItem = (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, total);

  return (
    <nav className="pagination" aria-label={`${label} pages`}>
      <span className="status">Showing {firstItem}–{lastItem} of {total}</span>
      <div className="button-group">
        <Button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button>
        <span className="page-count">Page {page} of {pageCount}</span>
        <Button type="button" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>Next</Button>
      </div>
    </nav>
  );
}
