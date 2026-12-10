import Panel from '../atoms/Panel.jsx';
import { formatMoney } from '../../data/ledger.js';

const colors = ['--c1', '--c2', '--c3', '--c4', '--c5', '--c6', '--c7', '--c8'];

export default function CategoryBreakdown({ expenses, currency }) {
  const totals = Object.entries(expenses.reduce((result, transaction) => {
    result[transaction.category] = (result[transaction.category] || 0) + transaction.amount;
    return result;
  }, {})).sort((a, b) => b[1] - a[1]);
  const largest = totals[0]?.[1] || 0;

  return (
    <Panel title="Spending by category">
      <div className="bars">
        {totals.length === 0
          ? <div className="empty">No expenses in this period yet.</div>
          : totals.map(([category, amount], index) => (
            <div className="bar" key={category}>
              <span title={category}>{category}</span>
              <div className="bar-track">
                <i style={{ width: `${(amount / largest) * 100}%`, background: `var(${colors[index % colors.length]})` }} />
              </div>
              <span className="num">{formatMoney(amount, currency)}</span>
            </div>
          ))}
      </div>
    </Panel>
  );
}
