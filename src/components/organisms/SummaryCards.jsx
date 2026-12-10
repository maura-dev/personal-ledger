import { formatMoney } from '../../data/ledger.js';

export default function SummaryCards({ spent, income, currency, days }) {
  const net = income - spent;
  const summaries = [
    { label: 'Spent', value: formatMoney(spent, currency), className: 'out' },
    { label: 'Income', value: formatMoney(income, currency), className: 'in' },
    { label: 'Net', value: `${net < 0 ? '-' : ''}${formatMoney(Math.abs(net), currency)}`, className: net < 0 ? 'out' : 'in' },
    { label: 'Avg spent per day', value: formatMoney(spent / days, currency), className: '' },
  ];

  return (
    <section className="stats" aria-label="Month summary">
      {summaries.map((summary) => (
        <div className="stat" key={summary.label}>
          <div className="stat-label">{summary.label}</div>
          <div className={`stat-value ${summary.className}`.trim()}>{summary.value}</div>
        </div>
      ))}
    </section>
  );
}
