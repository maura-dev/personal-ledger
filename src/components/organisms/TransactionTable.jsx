import { useEffect, useState } from 'react';
import Button from '../atoms/Button.jsx';
import Panel from '../atoms/Panel.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Pagination from '../molecules/Pagination.jsx';
import TransactionFilters from '../molecules/TransactionFilters.jsx';
import { CURRENCIES, formatMoney } from '../../data/ledger.js';

const PAGE_SIZE = 20;

export default function TransactionTable({
  transactions,
  month,
  currency,
  onDelete,
  onClear,
  categories,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const visible = transactions
    .filter((item) =>
      (month === 'all' || item.date.startsWith(month)) &&
      (!category || item.category === category) &&
      (!type || item.type === type) &&
      (!query || item.description.toLowerCase().includes(query.toLowerCase())))
    .sort((a, b) => b.date.localeCompare(a.date));
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageItems = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [month, query, category, type]);

  return (
    <Panel title="Transactions">
      <div className="transaction-toolbar">
        <span className="status">
          {transactions.length} saved transaction{transactions.length === 1 ? '' : 's'}
        </span>
        <Button
          type="button"
          variant="danger"
          disabled={!transactions.length}
          onClick={() => setConfirmClear(true)}
        >
          Clear ledger
        </Button>
      </div>
      <TransactionFilters
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        type={type}
        onTypeChange={setType}
        categories={categories}
      />
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Description</th><th>Category</th><th className="right">Amount</th><th className="right">Actions</th></tr></thead>
          <tbody>
            {!visible.length && (
              <tr>
                <td colSpan="5" className="empty">
                  {transactions.length
                    ? 'Nothing matches these filters.'
                    : 'No transactions yet. Add one on the left or import a statement.'}
                </td>
              </tr>
            )}
            {pageItems.map((transaction) => (
              <tr key={transaction.id}>
                <td className="num">
                  {new Date(`${transaction.date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </td>
                <td>{transaction.description}</td>
                <td><span className="chip">{transaction.category}</span></td>
                <td className={`amount ${transaction.type === 'inc' ? 'in' : 'out'}`}>
                  {transaction.type === 'inc' ? '+' : '-'}{formatMoney(transaction.amount, currency)}
                  {transaction.sourceCurrency && transaction.originalAmount !== undefined && (
                    <span className="conversion-note">
                      Original: {formatMoney(
                        transaction.originalAmount,
                        CURRENCIES.find((item) => item.code === transaction.sourceCurrency)?.symbol || transaction.sourceCurrency,
                      )} {transaction.sourceCurrency} · rate {transaction.exchangeRate}
                    </span>
                  )}
                </td>
                <td>
                  <Button
                    type="button"
                    variant="link"
                    title="Delete"
                    aria-label={`Delete ${transaction.description}`}
                    onClick={() => setPendingDelete(transaction)}
                  >
                    ×
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        page={currentPage}
        pageCount={pageCount}
        total={visible.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        label="Transactions"
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        id="delete-transaction"
        title="Delete transaction?"
        message={pendingDelete
          ? `Delete “${pendingDelete.description}”? This transaction will be removed from your ledger.`
          : ''}
        confirmLabel="Delete transaction"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) onDelete(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
      <ConfirmDialog
        open={confirmClear}
        id="clear-ledger"
        title="Clear your ledger?"
        message={`This will permanently remove all ${transactions.length} saved transaction${transactions.length === 1 ? '' : 's'} from this browser. You can’t undo this.`}
        confirmLabel="Clear ledger"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          onClear();
          setConfirmClear(false);
        }}
      />
    </Panel>
  );
}
