import Button from '../atoms/Button.jsx';

export default function TypeSelector({ value, onChange }) {
  return (
    <div className="segmented full" role="group" aria-label="Transaction type">
      <Button type="button" className="expense-option" aria-pressed={value === 'exp'} onClick={() => onChange('exp')}>
        Expense
      </Button>
      <Button type="button" className="income-option" aria-pressed={value === 'inc'} onClick={() => onChange('inc')}>
        Income
      </Button>
    </div>
  );
}
