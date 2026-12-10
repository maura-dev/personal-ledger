import TransactionTable from '../components/organisms/TransactionTable.jsx';

export default function TransactionsPage({ transactions, month, categories, currency, onDelete }) {
  return (
    <TransactionTable
      transactions={transactions}
      month={month}
      categories={categories}
      currency={currency}
      onDelete={onDelete}
    />
  );
}
