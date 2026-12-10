import Panel from '../atoms/Panel.jsx';
import { shortMoney } from '../../data/ledger.js';

export default function TrendChart({ transactions, currency }) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
  const income = months.map((month) => transactions
    .filter((item) => item.type === 'inc' && item.date.startsWith(month))
    .reduce((sum, item) => sum + item.amount, 0));
  const spending = months.map((month) => transactions
    .filter((item) => item.type === 'exp' && item.date.startsWith(month))
    .reduce((sum, item) => sum + item.amount, 0));
  const maximum = Math.max(...income, ...spending);

  if (!maximum) {
    return <Panel title="Last 6 months"><div className="empty">Trends appear once you have a few months of data.</div></Panel>;
  }

  const width = 560;
  const height = 170;
  const left = 44;
  const bottom = 20;
  const top = 10;
  const groupWidth = (width - left) / months.length;
  const chartHeight = height - bottom - top;

  return (
    <Panel title="Last 6 months">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Income and spending by month" className="chart">
        {[0, 0.5, 1].map((fraction) => {
          const y = top + chartHeight * (1 - fraction);
          return (
            <g key={fraction}>
              <line x1={left} x2={width} y1={y} y2={y} className="gridline" />
              <text x={left - 4} y={y + 3} textAnchor="end">{shortMoney(maximum * fraction, currency)}</text>
            </g>
          );
        })}
        {months.map((month, index) => {
          const x = left + index * groupWidth + groupWidth * 0.15;
          const barWidth = groupWidth * 0.32;
          const incomeHeight = chartHeight * income[index] / maximum;
          const spendingHeight = chartHeight * spending[index] / maximum;
          return (
            <g key={month}>
              <rect x={x} y={height - bottom - incomeHeight} width={barWidth} height={incomeHeight} className="income-bar" rx="2" />
              <rect x={x + barWidth + 3} y={height - bottom - spendingHeight} width={barWidth} height={spendingHeight} className="expense-bar" rx="2" />
              <text x={x + barWidth} y={height - 5} textAnchor="middle">
                {new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'short' })}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="note"><span className="in">■</span> Income &nbsp; <span className="out">■</span> Spent</div>
    </Panel>
  );
}
