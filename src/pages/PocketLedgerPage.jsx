import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import LedgerLayout from '../templates/LedgerLayout.jsx';
import DashboardPage from './DashboardPage.jsx';
import ImportPage from './ImportPage.jsx';
import ReportsPage from './ReportsPage.jsx';
import TransactionsPage from './TransactionsPage.jsx';
import {
  CATEGORIES,
  CURRENCIES,
  exportTransactions,
  readStatement,
  todayString,
} from '../data/ledger.js';

const STORAGE_KEY = 'pocket-ledger-v1';

function loadLedger() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return {
      transactions: Array.isArray(saved?.items) ? saved.items : [],
      currency: CURRENCIES.some(({ symbol }) => symbol === saved?.cur) ? saved.cur : '₦',
      warning: '',
    };
  } catch {
    return {
      transactions: [],
      currency: '₦',
      warning: 'Saved data could not be read. New changes will be saved in this browser.',
    };
  }
}

function getTransactionKey(transaction) {
  return `${transaction.date}|${Number(transaction.amount).toFixed(2)}|${transaction.type}`;
}

export default function PocketLedgerPage() {
  const [initial] = useState(loadLedger);
  const [transactions, setTransactions] = useState(initial.transactions);
  const [currency, setCurrency] = useState(initial.currency);
  const [month, setMonth] = useState(() => todayString().slice(0, 7));
  const [pendingRows, setPendingRows] = useState([]);
  const [status, setStatus] = useState(initial.warning || 'Saved in this browser');

  useEffect(() => {
    if (initial.warning && transactions.length === 0 && currency === initial.currency) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: transactions, cur: currency }));
      if (!initial.warning) setStatus('Saved in this browser');
    } catch (error) {
      setStatus(`Could not save in this browser: ${error.message}`);
    }
  }, [transactions, currency, initial.warning]);

  const months = useMemo(() => {
    const options = new Set(transactions.map((transaction) => transaction.date.slice(0, 7)));
    options.add(todayString().slice(0, 7));
    if (month !== 'all') options.add(month);
    return [...options].sort().reverse();
  }, [transactions, month]);

  const periodTransactions = useMemo(
    () => transactions.filter((item) => month === 'all' || item.date.startsWith(month)),
    [transactions, month],
  );
  const expenses = periodTransactions.filter((item) => item.type === 'exp');
  const income = periodTransactions.filter((item) => item.type === 'inc');
  const spent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const earned = income.reduce((sum, item) => sum + item.amount, 0);
  const days = useMemo(() => {
    if (month === 'all') return Math.max(1, new Set(expenses.map((item) => item.date)).size);
    const [year, monthNumber] = month.split('-').map(Number);
    const daysInMonth = new Date(year, monthNumber, 0).getDate();
    const currentMonth = todayString().slice(0, 7);
    return month === currentMonth ? Number(todayString().slice(8)) : daysInMonth;
  }, [expenses, month]);

  async function addTransaction(transaction) {
    setTransactions((current) => [...current, {
      ...transaction,
      id: `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    }]);
  }

  function deleteTransaction(id) {
    setTransactions((current) => current.filter((transaction) => transaction.id !== id));
  }

  function changeCurrency(nextCurrency) {
    const targetCurrency = CURRENCIES.find((item) => item.symbol === nextCurrency);
    const existing = new Set(transactions.map(getTransactionKey));
    setCurrency(nextCurrency);
    setPendingRows((current) => current.map((row) => {
      const exchangeRate = row.sourceCurrency === targetCurrency?.code ? '1' : '';
      const rate = Number(exchangeRate);
      const amount = Number.isFinite(rate) && rate > 0
        ? Math.round((row.originalAmount * rate + Number.EPSILON) * 100) / 100
        : null;
      const updated = { ...row, exchangeRate, amount };
      const duplicate = amount !== null && existing.has(getTransactionKey(updated));
      return {
        ...updated,
        duplicate,
        keep: duplicate ? false : row.keep,
      };
    }));
  }

  function clearLedger() {
    setTransactions([]);
  }

  async function importFiles(files) {
    setStatus('Reading statement…');
    const imported = [];
    for (const file of files) {
      try {
        const batchId = `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        const sourceCurrency = CURRENCIES.find((item) => item.symbol === currency)?.code;
        const fileRows = await readStatement(file);
        imported.push(...fileRows.map((row) => ({
          ...row,
          batchId,
          statementName: file.name,
          originalAmount: row.amount,
          sourceCurrency,
          exchangeRate: '1',
        })));
      } catch (error) {
        setStatus(`Could not read ${file.name}: ${error.message}`);
        return;
      }
    }
    const existing = new Set(transactions.map(getTransactionKey));
    setPendingRows(imported.map((row) => {
      const duplicate = existing.has(getTransactionKey(row));
      return { ...row, duplicate, keep: !duplicate };
    }));
    setStatus(imported.length
      ? 'Statement ready to review.'
      : 'No transactions found. If this is a scanned PDF, use your bank’s CSV export instead.');
  }

  function updateImportBatch(batchId, changes) {
    const existing = new Set(transactions.map(getTransactionKey));
    setPendingRows((current) => current.map((row) => {
      if (row.batchId !== batchId) return row;
      const sourceCurrency = changes.sourceCurrency ?? row.sourceCurrency;
      const exchangeRate = changes.exchangeRate ?? row.exchangeRate;
      const rate = Number(exchangeRate);
      const amount = Number.isFinite(rate) && rate > 0
        ? Math.round((row.originalAmount * rate + Number.EPSILON) * 100) / 100
        : null;
      const updated = { ...row, sourceCurrency, exchangeRate, amount };
      const duplicate = amount !== null && existing.has(getTransactionKey(updated));
      return { ...updated, duplicate, keep: duplicate ? false : row.keep };
    }));
  }

  async function saveImported() {
    const selectedRows = pendingRows.filter((row) => row.keep);
    if (selectedRows.some((row) =>
      !Number.isFinite(Number(row.exchangeRate)) || Number(row.exchangeRate) <= 0 ||
      !Number.isFinite(row.amount) || row.amount <= 0)) {
      setStatus('Enter a positive conversion rate and valid amount for each selected transaction.');
      return;
    }
    const selected = selectedRows.filter((row) => row.date && row.description.trim());
    if (!selected.length) {
      setStatus('Select at least one valid transaction to save.');
      return;
    }
    setTransactions((current) => [
      ...current,
      ...selected.map(({ keep, duplicate, batchId, statementName, ...transaction }) => ({
        ...transaction,
        description: transaction.description.trim(),
        exchangeRate: Number(transaction.exchangeRate),
        source: 'import',
        id: `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      })),
    ]);
    setMonth(selected.map((row) => row.date.slice(0, 7)).sort().at(-1));
    setPendingRows([]);
    setStatus(`${selected.length} transaction${selected.length === 1 ? '' : 's'} added.`);
  }

  function exportCsv() {
    const ledgerCurrency = CURRENCIES.find((item) => item.symbol === currency)?.code ?? currency;
    const csv = exportTransactions(transactions, ledgerCurrency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ledger-${todayString()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus('CSV exported.');
  }

  return (
    <LedgerLayout
      status={status}
      month={month}
      months={months}
      currency={currency}
      onMonthChange={setMonth}
      onCurrencyChange={changeCurrency}
      onExport={exportCsv}
    >
      <Routes>
        <Route
          path="/"
          element={(
            <DashboardPage
              spent={spent}
              earned={earned}
              currency={currency}
              days={days}
              transactions={periodTransactions}
              categories={CATEGORIES}
              onAdd={addTransaction}
            />
          )}
        />
        <Route
          path="/transactions"
          element={(
            <TransactionsPage
              transactions={transactions}
              month={month}
              categories={CATEGORIES}
              currency={currency}
              onDelete={deleteTransaction}
              onClear={clearLedger}
            />
          )}
        />
        <Route
          path="/import"
          element={(
            <ImportPage
              rows={pendingRows}
              categories={CATEGORIES}
              currency={currency}
              onFiles={importFiles}
              onRowsChange={setPendingRows}
              onBatchChange={updateImportBatch}
              onCancel={() => setPendingRows([])}
              onSave={saveImported}
            />
          )}
        />
        <Route
          path="/reports"
          element={(
            <ReportsPage
              expenses={expenses}
              month={month}
              transactions={transactions}
              currency={currency}
            />
          )}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </LedgerLayout>
  );
}
