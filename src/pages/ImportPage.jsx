import ImportReview from '../components/organisms/ImportReview.jsx';
import StatementImport from '../components/organisms/StatementImport.jsx';

export default function ImportPage({ rows, categories, onFiles, onRowsChange, onCancel, onSave }) {
  return (
    <div className="import-page">
      <StatementImport onFiles={onFiles} />
      <ImportReview
        rows={rows}
        categories={categories}
        onRowsChange={onRowsChange}
        onCancel={onCancel}
        onSave={onSave}
      />
    </div>
  );
}
