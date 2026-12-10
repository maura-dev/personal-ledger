import { useState } from 'react';
import Button from '../atoms/Button.jsx';
import Field from '../atoms/Field.jsx';
import Panel from '../atoms/Panel.jsx';
import TypeSelector from '../molecules/TypeSelector.jsx';
import { todayString } from '../../data/ledger.js';

export default function TransactionForm({ categories, onAdd }) {
  const [type, setType] = useState('exp');
  const [date, setDate] = useState(todayString);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Food & Dining');

  function updateDescription(value) {
    setDescription(value);
    if (category === 'Other') {
      const match = categories.find((item) => item.toLowerCase() === value.toLowerCase());
      if (match) setCategory(match);
    }
  }

  async function submit(event) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!date || !description.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return;
    await onAdd({
      date,
      description: description.trim(),
      amount: numericAmount,
      type,
      category,
      source: 'manual',
    });
    setAmount('');
    setDescription('');
  }

  return (
    <Panel title="Add a transaction">
      <form className="transaction-form" onSubmit={submit}>
        <TypeSelector value={type} onChange={setType} />
        <Field label="Date">
          <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
        </Field>
        <Field label="Amount">
          <input
            type="number"
            step="0.01"
            min="0.01"
            inputMode="decimal"
            placeholder="0.00"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </Field>
        <Field label="Description" className="full">
          <input
            type="text"
            placeholder="e.g. Chicken Republic lunch"
            required
            value={description}
            onChange={(event) => updateDescription(event.target.value)}
          />
        </Field>
        <Field label="Category" className="full">
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <Button type="submit" variant="primary" className="full">Add</Button>
      </form>
    </Panel>
  );
}
