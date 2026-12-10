import { BrowserRouter } from 'react-router-dom';
import PocketLedgerPage from './pages/PocketLedgerPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <PocketLedgerPage />
    </BrowserRouter>
  );
}
