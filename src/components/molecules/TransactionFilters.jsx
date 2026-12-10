export default function TransactionFilters({ query, onQueryChange, category, onCategoryChange, type, onTypeChange, categories }) {
  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search description"
        aria-label="Search description"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <select aria-label="Filter category" value={category} onChange={(event) => onCategoryChange(event.target.value)}>
        <option value="">All categories</option>
        {categories.map((item) => <option key={item}>{item}</option>)}
      </select>
      <select aria-label="Filter type" value={type} onChange={(event) => onTypeChange(event.target.value)}>
        <option value="">All types</option>
        <option value="exp">Expenses</option>
        <option value="inc">Income</option>
      </select>
    </div>
  );
}
