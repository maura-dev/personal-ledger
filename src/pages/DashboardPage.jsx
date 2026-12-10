import RecentTransactions from '../components/organisms/RecentTransactions.jsx';
import SummaryCards from '../components/organisms/SummaryCards.jsx';
import TransactionForm from '../components/organisms/TransactionForm.jsx';

export default function DashboardPage({ spent, earned, currency, days, transactions, categories, onAdd }) {
  return (
    <>
      <SummaryCards spent={spent} income={earned} currency={currency} days={days} />
      <div className="dashboard-grid">
        <div className="column">
          <TransactionForm categories={categories} onAdd={onAdd} />
        </div>
        <div className="column">
          <RecentTransactions transactions={transactions} currency={currency} />
        </div>
      </div>
    </>
  );
}
