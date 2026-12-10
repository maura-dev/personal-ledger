import { NavLink } from 'react-router-dom';
import Button from '../components/atoms/Button.jsx';
import { CURRENCIES } from '../data/ledger.js';

function monthLabel(value) {
  return new Date(`${value}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export default function LedgerLayout({
  children,
  status,
  month,
  months,
  currency,
  onMonthChange,
  onCurrencyChange,
  onExport,
}) {
  return (
    <main className="wrap">
      <header className="app-header">
        <div>
          <h1>Pocket Ledger</h1>
          <div className="status" role="status">{status}</div>
        </div>
        <div className="tools">
          <label className="visually-hidden" htmlFor="month-select">Month</label>
          <select id="month-select" value={month} onChange={(event) => onMonthChange(event.target.value)}>
            {months.map((value) => <option key={value} value={value}>{monthLabel(value)}</option>)}
            <option value="all">All time</option>
          </select>
          <label className="visually-hidden" htmlFor="currency-select">Currency</label>
          <select id="currency-select" value={currency} onChange={(event) => onCurrencyChange(event.target.value)}>
            {CURRENCIES.map((item) => (
              <option key={item.symbol} value={item.symbol}>{item.symbol} {item.name}</option>
            ))}
          </select>
          <Button type="button" onClick={onExport}>Export CSV</Button>
        </div>
      </header>

      <nav className="primary-nav" aria-label="Main navigation">
        <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Dashboard</NavLink>
        <NavLink to="/transactions" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Transactions</NavLink>
        <NavLink to="/import" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Import statements</NavLink>
        <NavLink to="/reports" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Reports</NavLink>
      </nav>

      <div className="page-content">{children}</div>
    </main>
  );
}
