import CategoryBreakdown from '../components/organisms/CategoryBreakdown.jsx';
import DailyChart from '../components/organisms/DailyChart.jsx';
import TrendChart from '../components/organisms/TrendChart.jsx';

export default function ReportsPage({ expenses, month, transactions, currency }) {
  return (
    <div className="reports-grid">
      <CategoryBreakdown expenses={expenses} currency={currency} />
      <DailyChart expenses={expenses} month={month} currency={currency} />
      <TrendChart transactions={transactions} currency={currency} />
    </div>
  );
}
