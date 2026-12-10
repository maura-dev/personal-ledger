import { useEffect, useRef, useState } from 'react';
import Button from '../atoms/Button.jsx';
import Panel from '../atoms/Panel.jsx';
import Pagination from '../molecules/Pagination.jsx';
import { CURRENCIES, formatMoney } from '../../data/ledger.js';

const PAGE_SIZE = 20;
const COLUMNS = ['Selection', 'Date', 'Description', 'Type', 'Category', 'Original amount', 'Converted amount'];
const DEFAULT_WIDTHS = [52, 140, 260, 100, 150, 155, 160];
const MIN_WIDTHS = [42, 100, 150, 90, 120, 110, 110];

export default function ImportReview({
  rows,
  categories,
  currency,
  onRowsChange,
  onBatchChange,
  onCancel,
  onSave,
}) {
  const [page, setPage] = useState(1);
  const [widths, setWidths] = useState(DEFAULT_WIDTHS);
  const resizeStart = useRef(null);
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
  const targetCurrency = CURRENCIES.find((item) => item.symbol === currency) || CURRENCIES[0];
  const statements = [...new Map(rows.map((row) => [row.batchId, {
    batchId: row.batchId,
    name: row.statementName,
    sourceCurrency: row.sourceCurrency,
    exchangeRate: row.exchangeRate,
  }])).values()];

  function change(index, changes) {
    onRowsChange(rows.map((row, rowIndex) => rowIndex === index ? { ...row, ...changes } : row));
  }

  function startResize(event, index) {
    if (event.button !== 0) return;
    event.preventDefault();
    resizeStart.current = { index, x: event.clientX, width: widths[index] };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function resizeColumn(event) {
    if (!resizeStart.current) return;
    const { index, x, width } = resizeStart.current;
    const nextWidth = Math.max(MIN_WIDTHS[index], Math.min(700, width + event.clientX - x));
    setWidths((current) => current.map((value, columnIndex) => columnIndex === index ? nextWidth : value));
  }

  function resizeWithKeyboard(event, index) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const amount = event.key === 'ArrowRight' ? 16 : -16;
    setWidths((current) => current.map((width, columnIndex) => (
      columnIndex === index
        ? Math.max(MIN_WIDTHS[index], Math.min(700, width + amount))
        : width
    )));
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
      <div className="conversion-settings">
        {statements.map((statement) => {
          const sourceCurrency = CURRENCIES.find((item) => item.code === statement.sourceCurrency) || targetCurrency;
          const sameCurrency = sourceCurrency.code === targetCurrency.code;
          return (
            <section className="conversion-batch" key={statement.batchId}>
              <div className="conversion-file">
                <strong>{statement.name}</strong>
                <span className="status">Set the statement currency and rate for this file.</span>
              </div>
              <label className="field">
                <span>Statement currency</span>
                <select
                  value={sourceCurrency.code}
                  onChange={(event) => {
                    const nextSource = event.target.value;
                    onBatchChange(statement.batchId, {
                      sourceCurrency: nextSource,
                      exchangeRate: nextSource === targetCurrency.code ? '1' : '',
                    });
                  }}
                >
                  {CURRENCIES.map((item) => (
                    <option key={item.code} value={item.code}>{item.code} · {item.symbol} {item.name}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Rate to {targetCurrency.code}</span>
                <span className="conversion-rate">
                  <span>1 {sourceCurrency.code} =</span>
                  <input
                    type="number"
                    min="0.000001"
                    step="any"
                    inputMode="decimal"
                    aria-label={`Rate from ${sourceCurrency.code} to ${targetCurrency.code}`}
                    value={sameCurrency ? '1' : statement.exchangeRate}
                    disabled={sameCurrency}
                    onChange={(event) => onBatchChange(statement.batchId, { exchangeRate: event.target.value })}
                  />
                  <span>{targetCurrency.symbol}</span>
                </span>
              </label>
            </section>
          );
        })}
      </div>
      <div className="table-wrap">
        <table className="review-table">
          <colgroup>
            {widths.map((width, index) => <col key={COLUMNS[index]} style={{ width }} />)}
          </colgroup>
          <thead>
            <tr>
              {COLUMNS.map((column, index) => (
                <th key={column} scope="col" className={column === 'Converted amount' ? 'right' : ''}>
                  {column === 'Selection'
                    ? <span className="visually-hidden">Selection</span>
                    : column === 'Converted amount'
                      ? `${column} (${targetCurrency.code})`
                      : column}
                  <button
                    type="button"
                    className="column-resizer"
                    role="separator"
                    aria-label={`Resize ${column} column`}
                    aria-orientation="vertical"
                    aria-valuemin={MIN_WIDTHS[index]}
                    aria-valuemax="700"
                    aria-valuenow={Math.round(widths[index])}
                    title={`Drag to resize ${column}; use left and right arrow keys`}
                    onPointerDown={(event) => startResize(event, index)}
                    onPointerMove={resizeColumn}
                    onPointerUp={() => { resizeStart.current = null; }}
                    onPointerCancel={() => { resizeStart.current = null; }}
                    onKeyDown={(event) => resizeWithKeyboard(event, index)}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, rowIndex) => {
              const index = firstIndex + rowIndex;
              const rowCurrency = CURRENCIES.find((item) => item.code === row.sourceCurrency) || targetCurrency;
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
                <td className="amount original-amount">
                  {formatMoney(row.originalAmount, rowCurrency.symbol)}
                  <span className="currency-code">{rowCurrency.code}</span>
                </td>
                <td>
                  <input
                    className="review-amount"
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label="Converted transaction amount"
                    value={row.amount ?? ''}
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
