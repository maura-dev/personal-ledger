import Panel from '../atoms/Panel.jsx';
import { shortMoney } from '../../data/ledger.js';

export default function DailyChart({ expenses, month, currency }) {
  if (month === 'all') {
    return <Panel title="Daily spending"><div className="empty">Pick a month to see daily spending.</div></Panel>;
  }
  if (!expenses.length) {
    return <Panel title="Daily spending"><div className="empty">No expenses in this month yet.</div></Panel>;
  }

  const [year, monthNumber] = month.split('-').map(Number);
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const values = Array(daysInMonth).fill(0);
  for (const expense of expenses) values[Number(expense.date.slice(8)) - 1] += expense.amount;
  const maximum = Math.max(...values);
  const width = 340;
  const height = 130;
  const left = 38;
  const bottom = 18;
  const top = 8;
  const barWidth = (width - left) / daysInMonth;
  const chartHeight = height - bottom - top;

  return (
    <Panel title="Daily spending">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily spending" className="chart">
        {[0, 0.5, 1].map((fraction) => {
          const y = top + chartHeight * (1 - fraction);
          return (
            <g key={fraction}>
              <line x1={left} x2={width} y1={y} y2={y} className="gridline" />
              <text x={left - 4} y={y + 3} textAnchor="end">{shortMoney(maximum * fraction, currency)}</text>
            </g>
          );
        })}
        {values.map((value, index) => {
          const barHeight = chartHeight * value / maximum;
          return (
            <rect
              key={index}
              x={left + index * barWidth + 1}
              y={height - bottom - barHeight}
              width={Math.max(1, barWidth - 2)}
              height={barHeight}
              className="daily-bar"
              rx="1"
            />
          );
        })}
        {[1, Math.ceil(daysInMonth / 2), daysInMonth].map((day) => (
          <text key={day} x={left + (day - 0.5) * barWidth} y={height - 4} textAnchor="middle">{day}</text>
        ))}
      </svg>
    </Panel>
  );
}
