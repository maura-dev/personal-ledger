import ImportReview from '../components/organisms/ImportReview.jsx';
import StatementImport from '../components/organisms/StatementImport.jsx';

export default function ImportPage({ rows, categories, currency, onFiles, onRowsChange, onBatchChange, onCancel, onSave }) {
  return (
    <div className="import-page">
      <StatementImport onFiles={onFiles} />
      <ImportReview
        rows={rows}
        categories={categories}
        currency={currency}
        onRowsChange={onRowsChange}
        onBatchChange={onBatchChange}
        onCancel={onCancel}
        onSave={onSave}
      />
    </div>
  );
}
