import { useEffect, useState } from 'react';
import Button from '../atoms/Button.jsx';
import Panel from '../atoms/Panel.jsx';
import Pagination from '../molecules/Pagination.jsx';
import TransactionFilters from '../molecules/TransactionFilters.jsx';
import { formatMoney } from '../../data/ledger.js';

const PAGE_SIZE = 20;

export default function TransactionTable({
  transactions,
  month,
  currency,
  onDelete,
  categories,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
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
          <thead><tr><th>Date</th><th>Description</th><th>Category</th><th className="right">Amount</th><th></th></tr></thead>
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
                </td>
                <td>
                  <Button
                    type="button"
                    variant="link"
                    title="Delete"
                    aria-label={`Delete ${transaction.description}`}
                    onClick={() => onDelete(transaction.id)}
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
    </Panel>
  );
}
