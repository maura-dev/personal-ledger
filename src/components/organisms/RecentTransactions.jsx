import { Link } from 'react-router-dom';
import Panel from '../atoms/Panel.jsx';
import { formatMoney } from '../../data/ledger.js';

export default function RecentTransactions({ transactions, currency }) {
  const recent = transactions
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <Panel title="Recent transactions">
      {recent.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Description</th><th>Category</th><th className="right">Amount</th></tr></thead>
            <tbody>
              {recent.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="num">
                    {new Date(`${transaction.date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </td>
                  <td>{transaction.description}</td>
                  <td><span className="chip">{transaction.category}</span></td>
                  <td className={`amount ${transaction.type === 'inc' ? 'in' : 'out'}`}>
                    {transaction.type === 'inc' ? '+' : '-'}{formatMoney(transaction.amount, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">No transactions yet. Add one or import a statement.</div>
      )}
      <Link className="text-link" to="/transactions">View all transactions</Link>
    </Panel>
  );
}
