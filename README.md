# Pocket Ledger

A browser-based personal ledger built with React and Vite. Add income and expenses, review monthly summaries and spending charts, import PDF or CSV statements, and export transactions to CSV.

The app is divided into Dashboard, Transactions, Import statements, and Reports pages. Long transaction and import-review tables are paginated.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Data and privacy

Transactions and the selected currency are saved in this browser's local storage. Statement files are parsed in the browser and are not uploaded. Data does not currently sync between browsers, devices, or financial apps; use CSV export/import to move records.

## Structure

- `src/components/atoms` — base buttons, fields, and panels
- `src/components/molecules` — small component combinations such as filters and type selectors
- `src/components/organisms` — complete ledger features such as forms, charts, and tables
- `src/data` — ledger formatting, statement parsing, and CSV export
- `src/pages` — routed dashboard, transactions, import, and reports views
- `src/templates` — shared app layout and navigation
- `src/App.jsx` — app entry and router
