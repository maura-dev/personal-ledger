import { useEffect, useState } from 'react';
import Button from '../atoms/Button.jsx';
import Panel from '../atoms/Panel.jsx';
import Pagination from '../molecules/Pagination.jsx';

const PAGE_SIZE = 20;

export default function ImportReview({ rows, categories, onRowsChange, onCancel, onSave }) {
  const [page, setPage] = useState(1);
  useEffect(() => {
    setPage(1);
  }, [rows.length]);
  if (!rows.length) return null;
  const selectedCount = rows.filter((row) => row.keep).length;
  const duplicateCount = rows.filter((row) => row.duplicate).length;
  const summary = `${rows.length} found, ${selectedCount} selected${duplicateCount ? ` (${duplicateCount} possible duplicates left unticked)` : ''}. Check types and amounts before saving.`;
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = rows.slice(firstIndex, firstIndex + PAGE_SIZE);

  function change(index, changes) {
    onRowsChange(rows.map((row, rowIndex) => rowIndex === index ? { ...row, ...changes } : row));
  }

  return (
    <Panel title="Review imported rows" className="review">
      <div className="review-actions">
        <span className="status">{summary}</span>
        <span className="button-group">
          <Button type="button" onClick={onCancel}>Discard</Button>
          <Button type="button" variant="primary" onClick={onSave}>Save selected</Button>
        </span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th></th><th>Date</th><th>Description</th><th>Type</th><th>Category</th><th className="right">Amount</th></tr>
          </thead>
          <tbody>
            {pageRows.map((row, rowIndex) => {
              const index = firstIndex + rowIndex;
              return (
              <tr key={`${row.date}-${index}`} className={row.duplicate ? 'possible-duplicate' : ''}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Keep ${row.description}`}
                    checked={row.keep}
                    onChange={(event) => change(index, { keep: event.target.checked })}
                  />
                </td>
                <td>
                  <input type="date" aria-label="Transaction date" value={row.date} onChange={(event) => change(index, { date: event.target.value })} />
                </td>
                <td>
                  <input
                    type="text"
                    aria-label="Transaction description"
                    title={row.duplicate ? 'Looks like a transaction you already have' : undefined}
                    value={row.description}
                    onChange={(event) => change(index, { description: event.target.value })}
                  />
                </td>
                <td>
                  <select aria-label="Transaction type" value={row.type} onChange={(event) => change(index, { type: event.target.value })}>
                    <option value="exp">Expense</option>
                    <option value="inc">Income</option>
                  </select>
                </td>
                <td>
                  <select aria-label="Transaction category" value={row.category} onChange={(event) => change(index, { category: event.target.value })}>
                    {categories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </td>
                <td>
                  <input
                    className="review-amount"
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label="Transaction amount"
                    value={row.amount}
                    onChange={(event) => change(index, { amount: Number(event.target.value) })}
                  />
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination
        page={currentPage}
        pageCount={pageCount}
        total={rows.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        label="Imported transactions"
      />
    </Panel>
  );
}
